const { randomUUID } = require('node:crypto');
const asyncHandler = require('../middleware/asyncHandler');
const { AppError } = require('../middleware/errorHandler');
const { withTransaction } = require('../config/database');
const articleModel = require('../models/articleModel');
const notificationModel = require('../models/notificationModel');

function makeSlug(headline) {
  const slug = headline
    .normalize('NFKD')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 150);
  return `${slug || 'article'}-${randomUUID().slice(0, 8)}`;
}

function articleVisibility(article, user) {
  if (article.status === 'Published' || user?.role === 'super_admin') return true;
  if (!user) return false;
  if (user.role === 'reporter') return article.author_id === user.id;
  if (user.role === 'editor') return article.status !== 'Draft' || article.author_id === user.id;
  return false;
}

const list = asyncHandler(async (req, res) => {
  const requestedLimit = Number.parseInt(req.query.limit, 10);
  const requestedOffset = Number.parseInt(req.query.offset, 10);
  const articles = await articleModel.list({
    user: req.user || null,
    status: req.query.status,
    categoryId: req.query.categoryId,
    city: req.query.city,
    search: req.query.search,
    limit: Number.isInteger(requestedLimit) ? Math.max(1, Math.min(requestedLimit, 100)) : 50,
    offset: Number.isInteger(requestedOffset) ? Math.max(0, requestedOffset) : 0,
  });
  res.json({ articles });
});

const getById = asyncHandler(async (req, res) => {
  const row = await articleModel.findById(req.params.id);
  if (!row || !articleVisibility(row, req.user)) {
    throw new AppError(404, 'Article not found.', 'ARTICLE_NOT_FOUND');
  }
  res.json({ article: articleModel.toArticle(row) });
});

const create = asyncHandler(async (req, res) => {
  const data = req.validatedBody;
  const status = data.status || 'Draft';
  const allowedStatuses = req.user.role === 'reporter'
    ? ['Draft', 'Submitted to Editor']
    : ['Draft', 'Pending Super Admin Approval'];
  if (!allowedStatuses.includes(status)) {
    throw new AppError(400, 'The requested initial article status is not allowed.', 'INVALID_INITIAL_STATUS');
  }

  const article = await withTransaction(async (client) => {
    const created = await articleModel.insert(data, req.user, status, makeSlug(data.headline), client);
    if (status === 'Submitted to Editor') {
      await notificationModel.create(client, {
        targetRole: 'editor',
        message: `${req.user.fullName} submitted "${created.headline}" for editorial review.`,
      });
    } else if (status === 'Pending Super Admin Approval') {
      await notificationModel.create(client, {
        targetRole: 'super_admin',
        message: `${req.user.fullName} sent "${created.headline}" for final approval.`,
      });
    }
    return created;
  });
  res.status(201).json({ article });
});

const update = asyncHandler(async (req, res) => {
  const article = await withTransaction(async (client) => {
    const existing = await articleModel.findById(req.params.id, client);
    if (!existing) throw new AppError(404, 'Article not found.', 'ARTICLE_NOT_FOUND');

    let status = existing.status;
    if (req.user.role === 'reporter') {
      if (existing.author_id !== req.user.id || !['Draft', 'Changes Requested'].includes(existing.status)) {
        throw new AppError(403, 'You may only edit your own drafts or articles needing changes.', 'ARTICLE_EDIT_FORBIDDEN');
      }
      status = req.validatedBody.status || existing.status;
      if (!['Draft', 'Submitted to Editor'].includes(status)) {
        throw new AppError(400, 'Reporters can save drafts or submit articles for review.', 'INVALID_ARTICLE_STATUS');
      }
    } else if (req.user.role === 'editor') {
      if (existing.status === 'Published') {
        throw new AppError(403, 'Published articles cannot be edited here.', 'ARTICLE_EDIT_FORBIDDEN');
      }
      status = req.validatedBody.status || existing.status;
      if (!['Draft', 'Under Editorial Review', 'Pending Super Admin Approval'].includes(status)) {
        throw new AppError(400, 'The requested editor status is not allowed.', 'INVALID_ARTICLE_STATUS');
      }
    } else {
      throw new AppError(403, 'Use the moderation actions to manage articles.', 'ARTICLE_EDIT_FORBIDDEN');
    }

    const changes = { ...req.validatedBody, status };
    delete changes.status;
    changes.status = status;
    if (req.user.role === 'editor') {
      changes.assignedEditorId = req.user.id;
      changes.assignedEditorName = req.user.fullName;
    }
    if (status === 'Submitted to Editor' && existing.status !== status) changes.setSubmittedAt = true;
    const updated = await articleModel.update(existing.id, changes, client);
    if (status !== existing.status) {
      const targetRole = status === 'Submitted to Editor' ? 'editor' : 'super_admin';
      await notificationModel.create(client, {
        targetRole,
        message: `${req.user.fullName} sent "${updated.headline}" for ${status === 'Submitted to Editor' ? 'editorial review' : 'final approval'}.`,
      });
    }
    return updated;
  });
  res.json({ article });
});

const action = asyncHandler(async (req, res) => {
  const { action, feedback, reason } = req.validatedBody;
  const article = await withTransaction(async (client) => {
    const existing = await articleModel.findById(req.params.id, client);
    if (!existing) throw new AppError(404, 'Article not found.', 'ARTICLE_NOT_FOUND');
    const isEditor = req.user.role === 'editor';
    const isAdmin = req.user.role === 'super_admin';
    let changes;
    let notice;

    if (action === 'take_review' && isEditor && existing.status === 'Submitted to Editor') {
      changes = { status: 'Under Editorial Review', assignedEditorId: req.user.id, assignedEditorName: req.user.fullName };
    } else if (action === 'request_corrections' && isEditor &&
      ['Submitted to Editor', 'Under Editorial Review'].includes(existing.status)) {
      if (!feedback || feedback.length < 8) throw new AppError(400, 'Feedback must contain at least 8 characters.', 'FEEDBACK_REQUIRED');
      changes = {
        status: 'Changes Requested',
        assignedEditorId: req.user.id,
        assignedEditorName: req.user.fullName,
        editorFeedback: feedback,
      };
      notice = { targetRole: 'reporter', targetUserId: existing.author_id, message: `Changes were requested for "${existing.headline}": ${feedback}` };
    } else if (action === 'reject' && isEditor && existing.status !== 'Published' &&
      ['Submitted to Editor', 'Under Editorial Review'].includes(existing.status)) {
      const rejectionReason = reason || feedback;
      if (!rejectionReason || rejectionReason.length < 8) throw new AppError(400, 'A rejection reason of at least 8 characters is required.', 'REJECTION_REASON_REQUIRED');
      changes = {
        status: 'Editor Rejected',
        assignedEditorId: req.user.id,
        assignedEditorName: req.user.fullName,
        editorFeedback: rejectionReason,
        rejectionReason,
      };
      notice = { targetRole: 'reporter', targetUserId: existing.author_id, message: `Your article "${existing.headline}" was rejected by the editor.` };
    } else if (action === 'approve_review' && isEditor &&
      ['Submitted to Editor', 'Under Editorial Review'].includes(existing.status)) {
      changes = {
        status: 'Editor Approved',
        assignedEditorId: req.user.id,
        assignedEditorName: req.user.fullName,
        rejectionReason: null,
      };
    } else if (action === 'forward' && isEditor &&
      (['Submitted to Editor', 'Under Editorial Review', 'Editor Approved'].includes(existing.status) ||
        (existing.status === 'Draft' && existing.author_id === req.user.id))) {
      changes = {
        status: 'Pending Super Admin Approval',
        assignedEditorId: req.user.id,
        assignedEditorName: req.user.fullName,
        rejectionReason: null,
      };
      notice = { targetRole: 'super_admin', message: `Editor ${req.user.fullName} forwarded "${existing.headline}" for final approval.` };
    } else if (action === 'publish' && isAdmin &&
      ['Editor Approved', 'Pending Super Admin Approval'].includes(existing.status)) {
      changes = { status: 'Published', setPublishedAt: true, rejectionReason: null };
      notice = { targetRole: 'editor', message: `The Super Admin published "${existing.headline}".` };
      await notificationModel.create(client, {
        targetRole: 'reporter',
        targetUserId: existing.author_id,
        message: `Your article "${existing.headline}" has been published.`,
      });
    } else if (action === 'reject' && isAdmin &&
      ['Editor Approved', 'Pending Super Admin Approval'].includes(existing.status)) {
      const rejectionReason = reason || feedback;
      if (!rejectionReason || rejectionReason.length < 5) throw new AppError(400, 'A rejection reason of at least 5 characters is required.', 'REJECTION_REASON_REQUIRED');
      changes = { status: 'Super Admin Rejected', rejectionReason };
      notice = { targetRole: 'editor', message: `The Super Admin rejected "${existing.headline}": ${rejectionReason}` };
      await notificationModel.create(client, {
        targetRole: 'reporter',
        targetUserId: existing.author_id,
        message: `Your article "${existing.headline}" was rejected by the Super Admin: ${rejectionReason}`,
      });
    } else if (action === 'unpublish' && isAdmin && existing.status === 'Published') {
      changes = { status: 'Pending Super Admin Approval', clearPublishedAt: true };
    } else {
      throw new AppError(403, 'This action is not permitted for your role or the current article status.', 'ARTICLE_ACTION_FORBIDDEN');
    }

    const updated = await articleModel.update(existing.id, changes, client);
    if (notice) await notificationModel.create(client, notice);
    return updated;
  });
  res.json({ article });
});

module.exports = { list, getById, create, update, action };
