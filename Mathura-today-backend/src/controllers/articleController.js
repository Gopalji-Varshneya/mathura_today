const { randomUUID } = require('node:crypto');
const asyncHandler = require('../middleware/asyncHandler');
const { AppError } = require('../middleware/errorHandler');
const { withTransaction } = require('../config/database');
const articleModel = require('../models/articleModel');
const notificationModel = require('../models/notificationModel');
const { getMediaBaseUrl } = require('../utils/mediaUrl');
const { verifyMediaAccess } = require('../utils/mediaToken');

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
  if (article.archived_at && user?.role !== 'super_admin') return false;
  if (article.status === 'Published' || user?.role === 'super_admin') return true;
  if (!user) return false;
  if (user.role === 'reporter') return article.author_id === user.id;
  if (user.role === 'editor') return article.status !== 'Draft' || article.author_id === user.id;
  return false;
}

function parseDataUri(dataUri) {
  const match = typeof dataUri === 'string' && dataUri.match(/^data:([^;]+);base64,(.+)$/s);
  if (!match) return null;
  return {
    mimeType: match[1],
    buffer: Buffer.from(match[2], 'base64'),
  };
}

const list = asyncHandler(async (req, res) => {
  const requestedLimit = Number.parseInt(req.query.limit, 10);
  const requestedOffset = Number.parseInt(req.query.offset, 10);
  const articles = await articleModel.list({
    user: req.user || null,
    archived: req.path === '/archive',
    status: req.query.status,
    categoryId: req.query.categoryId,
    city: req.query.city,
    search: req.query.search,
    sort: req.query.sort,
    period: req.query.period,
    mediaBaseUrl: getMediaBaseUrl(req),
    limit: Number.isInteger(requestedLimit) ? Math.max(1, Math.min(requestedLimit, 200)) : 100,
    offset: Number.isInteger(requestedOffset) ? Math.max(0, requestedOffset) : 0,
  });
  res.json({ articles });
});

const getFeaturedImage = asyncHandler(async (req, res) => {
  const row = await articleModel.findById(req.params.id);
  const hasSignedAccess =
    (row?.status === 'Published' && !row.archived_at) ||
    verifyMediaAccess('article_image', req.params.id, req.query.exp, req.query.sig);
  if (!row || !hasSignedAccess || !row.featured_image) {
    throw new AppError(404, 'Image not found.', 'IMAGE_NOT_FOUND');
  }
  const parsed = parseDataUri(row.featured_image);
  res.set('Cross-Origin-Resource-Policy', 'cross-origin');
  res.set('Cache-Control', row.status === 'Published' ? 'public, max-age=604800' : 'private, max-age=3600');
  if (!parsed) {
    return res.redirect(302, row.featured_image);
  }
  res.set('Content-Type', parsed.mimeType);
  res.set('Content-Length', String(parsed.buffer.length));
  return res.end(parsed.buffer);
});

const getVideo = asyncHandler(async (req, res) => {
  const row = await articleModel.findById(req.params.id);
  const hasSignedAccess =
    (row?.status === 'Published' && !row.archived_at) ||
    verifyMediaAccess('article_video', req.params.id, req.query.exp, req.query.sig);
  if (!row || !hasSignedAccess || !row.video_url) {
    throw new AppError(404, 'Video not found.', 'VIDEO_NOT_FOUND');
  }
  const parsed = parseDataUri(row.video_url);
  res.set('Cross-Origin-Resource-Policy', 'cross-origin');
  res.set('Cache-Control', row.status === 'Published' ? 'public, max-age=604800' : 'private, max-age=3600');
  if (!parsed) {
    return res.redirect(302, row.video_url);
  }
  const { buffer, mimeType } = parsed;
  const total = buffer.length;
  res.set('Accept-Ranges', 'bytes');
  res.set('Content-Type', mimeType);

  const range = req.get('range');
  if (range) {
    const match = range.match(/bytes=(\d*)-(\d*)/);
    const start = match?.[1] ? Number.parseInt(match[1], 10) : 0;
    const end = match?.[2] ? Math.min(Number.parseInt(match[2], 10), total - 1) : total - 1;
    if (!Number.isInteger(start) || !Number.isInteger(end) || start >= total || end < start) {
      return res.status(416).set('Content-Range', `bytes */${total}`).end();
    }
    res.status(206);
    res.set('Content-Range', `bytes ${start}-${end}/${total}`);
    res.set('Content-Length', String(end - start + 1));
    return res.end(buffer.subarray(start, end + 1));
  }

  res.set('Content-Length', String(total));
  return res.end(buffer);
});

const trackView = asyncHandler(async (req, res) => {
  const views = await articleModel.recordView(req.params.id);
  if (!views) {
    throw new AppError(404, 'Article not found.', 'ARTICLE_NOT_FOUND');
  }
  res.json({ views });
});

const getById = asyncHandler(async (req, res) => {
  const row = await articleModel.findById(req.params.id);
  if (!row || !articleVisibility(row, req.user)) {
    throw new AppError(404, 'Article not found.', 'ARTICLE_NOT_FOUND');
  }
  res.json({ article: articleModel.toArticle(row, { mediaBaseUrl: getMediaBaseUrl(req) }) });
});

const create = asyncHandler(async (req, res) => {
  const data = req.validatedBody;
  const status = data.status || 'Draft';
  const allowedStatuses = req.user.role === 'reporter'
    ? ['Draft', 'Submitted to Editor']
    : req.user.role === 'editor'
      ? ['Draft', 'Pending Super Admin Approval']
      : ['Draft', 'Pending Super Admin Approval', 'Published'];
  if (!allowedStatuses.includes(status)) {
    throw new AppError(400, 'The requested initial article status is not allowed.', 'INVALID_INITIAL_STATUS');
  }

  const mediaBaseUrl = getMediaBaseUrl(req);
  const article = await withTransaction(async (client) => {
    const created = await articleModel.insert(data, req.user, status, makeSlug(data.headline), client, { mediaBaseUrl });
    if (status === 'Submitted to Editor') {
      await notificationModel.create(client, {
        targetRole: 'editor',
        message: `${req.user.fullName} submitted "${created.headline}" for editorial review.`,
      });
      await notificationModel.create(client, {
        targetRole: 'super_admin',
        message: `${req.user.fullName} submitted "${created.headline}" for review & approval.`,
      });
    } else if (status === 'Pending Super Admin Approval') {
      await notificationModel.create(client, {
        targetRole: 'super_admin',
        message: `${req.user.fullName} sent "${created.headline}" for final approval.`,
      });
    } else if (status === 'Published') {
      await notificationModel.create(client, {
        targetRole: 'editor',
        message: `Super Admin ${req.user.fullName} published "${created.headline}".`,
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
    } else if (req.user.role === 'editor' || req.user.role === 'super_admin') {
      if (existing.status === 'Draft' && existing.author_id !== req.user.id) {
        throw new AppError(403, 'Private drafts can only be edited by their author.', 'ARTICLE_EDIT_FORBIDDEN');
      }
      status = req.validatedBody.status || existing.status;
      const allowedStatuses = req.user.role === 'super_admin'
        ? [existing.status, 'Draft', 'Under Editorial Review', 'Editor Approved', 'Pending Super Admin Approval', 'Published']
        : [existing.status, 'Draft', 'Under Editorial Review', 'Pending Super Admin Approval'];
      if (!allowedStatuses.includes(status)) {
        throw new AppError(400, 'The requested article status is not allowed.', 'INVALID_ARTICLE_STATUS');
      }
    } else {
      throw new AppError(403, 'Use the moderation actions to manage articles.', 'ARTICLE_EDIT_FORBIDDEN');
    }

    const changes = { ...req.validatedBody, status };
    delete changes.status;
    changes.status = status;
    if (typeof changes.featuredImage === 'string' && changes.featuredImage.includes(`/articles/${existing.id}/image`)) {
      delete changes.featuredImage;
    }
    if (
      typeof changes.videoUrl === 'string' &&
      (changes.videoUrl === '__HAS_UPLOADED_VIDEO__' || changes.videoUrl.includes(`/articles/${existing.id}/video`))
    ) {
      delete changes.videoUrl;
    }
    if (status !== 'Draft') {
      const mergedHeadline = (changes.headline ?? existing.headline ?? '').trim();
      const mergedShortDesc = (changes.shortDescription ?? existing.short_description ?? '').trim();
      const mergedContent = (changes.content ?? existing.content ?? '').trim();
      const mergedState = (changes.state ?? existing.state ?? '').trim();
      const mergedCity = (changes.city ?? existing.city ?? '').trim();
      if (
        mergedHeadline.length < 10 ||
        mergedShortDesc.length < 20 ||
        mergedContent.length < 50 ||
        mergedState.length < 2 ||
        mergedCity.length < 2
      ) {
        throw new AppError(
          400,
          'Headline (10+ chars), short description (20+ chars), content (50+ chars), state, and city are required before submitting.',
          'VALIDATION_ERROR',
        );
      }
    }
    if (req.user.role === 'editor') {
      changes.assignedEditorId = req.user.id;
      changes.assignedEditorName = req.user.fullName;
    }
    if (status === 'Submitted to Editor' && existing.status !== status) changes.setSubmittedAt = true;
    if (status === 'Published' && existing.status !== 'Published') {
      changes.setPublishedAt = true;
      changes.rejectionReason = null;
    }
    const updated = await articleModel.update(existing.id, changes, client, { mediaBaseUrl: getMediaBaseUrl(req) });
    if (status !== existing.status) {
      if (status === 'Submitted to Editor') {
        await notificationModel.create(client, {
          targetRole: 'editor',
          message: `${req.user.fullName} submitted "${updated.headline}" for editorial review.`,
        });
        await notificationModel.create(client, {
          targetRole: 'super_admin',
          message: `${req.user.fullName} submitted "${updated.headline}" for review & approval.`,
        });
      } else if (status === 'Published') {
        await notificationModel.create(client, {
          targetRole: 'editor',
          message: `The Super Admin published "${updated.headline}".`,
        });
        if (existing.author_role === 'reporter') {
          await notificationModel.create(client, {
            targetRole: 'reporter',
            targetUserId: existing.author_id,
            message: `Your article "${updated.headline}" has been published.`,
          });
        }
      } else {
        await notificationModel.create(client, {
          targetRole: 'super_admin',
          message: `${req.user.fullName} sent "${updated.headline}" for final approval.`,
        });
      }
    }
    return updated;
  });
  res.json({ article });
});

const remove = asyncHandler(async (req, res) => {
  const reason = typeof req.body?.reason === 'string' ? req.body.reason.trim() : '';
  if (!reason) throw new AppError(400, 'A deletion reason is required.', 'ARCHIVE_REASON_REQUIRED');
  if (reason.length > 1000) throw new AppError(400, 'Deletion reason is too long.', 'ARCHIVE_REASON_TOO_LONG');
  const deleted = await withTransaction(async (client) => {
    const existing = await articleModel.findById(req.params.id, client);
    if (!existing) throw new AppError(404, 'Article not found.', 'ARTICLE_NOT_FOUND');
    return articleModel.remove(existing.id, reason, req.user, client);
  });
  if (!deleted) throw new AppError(404, 'Article not found.', 'ARTICLE_NOT_FOUND');
  res.status(204).end();
});

const restore = asyncHandler(async (req, res) => {
  const article = await withTransaction(async (client) => {
    const existing = await articleModel.findById(req.params.id, client);
    if (!existing) throw new AppError(404, 'Article not found.', 'ARTICLE_NOT_FOUND');
    const restored = await articleModel.restore(existing.id, client);
    if (!restored) throw new AppError(400, 'Article is not archived.', 'ARTICLE_NOT_ARCHIVED');
    return articleModel.findById(existing.id, client);
  });
  res.json({ article: articleModel.toArticle(article, { mediaBaseUrl: getMediaBaseUrl(req) }) });
});

const action = asyncHandler(async (req, res) => {
  const { action, feedback, reason } = req.validatedBody;
  const article = await withTransaction(async (client) => {
    const existing = await articleModel.findById(req.params.id, client);
    if (!existing) throw new AppError(404, 'Article not found.', 'ARTICLE_NOT_FOUND');
    const isEditor = req.user.role === 'editor';
    const isAdmin = req.user.role === 'super_admin';
    const canModerateEditorial = isEditor || isAdmin;
    const isNonForeignDraft = existing.status !== 'Draft' || existing.author_id === req.user.id;
    const editorAttribution = isEditor
      ? { assignedEditorId: req.user.id, assignedEditorName: req.user.fullName }
      : {};
    let changes;
    let notice;

    if (action === 'take_review' && canModerateEditorial && existing.status === 'Submitted to Editor') {
      changes = { status: 'Under Editorial Review', ...editorAttribution };
    } else if (action === 'request_corrections' && canModerateEditorial &&
      ['Submitted to Editor', 'Under Editorial Review', 'Editor Approved', 'Pending Super Admin Approval'].includes(existing.status)) {
      if (!feedback || feedback.length < 8) throw new AppError(400, 'Feedback must contain at least 8 characters.', 'FEEDBACK_REQUIRED');
      changes = {
        status: 'Changes Requested',
        ...editorAttribution,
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
    } else if (action === 'approve_review' && canModerateEditorial &&
      ['Submitted to Editor', 'Under Editorial Review'].includes(existing.status)) {
      changes = {
        status: 'Editor Approved',
        ...editorAttribution,
        rejectionReason: null,
      };
    } else if (action === 'forward' && canModerateEditorial &&
      (['Submitted to Editor', 'Under Editorial Review', 'Editor Approved'].includes(existing.status) ||
        (existing.status === 'Draft' && existing.author_id === req.user.id))) {
      changes = {
        status: 'Pending Super Admin Approval',
        ...editorAttribution,
        rejectionReason: null,
      };
      if (isEditor) {
        notice = { targetRole: 'super_admin', message: `Editor ${req.user.fullName} forwarded "${existing.headline}" for final approval.` };
      }
    } else if (action === 'publish' && isAdmin && existing.status !== 'Published' && isNonForeignDraft) {
      changes = { status: 'Published', setPublishedAt: true, rejectionReason: null };
      notice = { targetRole: 'editor', message: `The Super Admin published "${existing.headline}".` };
      if (existing.author_id !== req.user.id) {
        await notificationModel.create(client, {
          targetRole: existing.author_role === 'editor' ? 'editor' : 'reporter',
          targetUserId: existing.author_id,
          message: `Your article "${existing.headline}" has been published.`,
        });
      }
    } else if (action === 'reject' && isAdmin && existing.status !== 'Published' && isNonForeignDraft) {
      const rejectionReason = reason || feedback;
      if (!rejectionReason || rejectionReason.length < 5) throw new AppError(400, 'A rejection reason of at least 5 characters is required.', 'REJECTION_REASON_REQUIRED');
      changes = { status: 'Super Admin Rejected', rejectionReason };
      notice = { targetRole: 'editor', message: `The Super Admin rejected "${existing.headline}": ${rejectionReason}` };
      if (existing.author_id !== req.user.id) {
        await notificationModel.create(client, {
          targetRole: existing.author_role === 'editor' ? 'editor' : 'reporter',
          targetUserId: existing.author_id,
          message: `Your article "${existing.headline}" was rejected by the Super Admin: ${rejectionReason}`,
        });
      }
    } else if (action === 'unpublish' && isAdmin && existing.status === 'Published') {
      changes = { status: 'Pending Super Admin Approval', clearPublishedAt: true };
    } else {
      throw new AppError(403, 'This action is not permitted for your role or the current article status.', 'ARTICLE_ACTION_FORBIDDEN');
    }

    const updated = await articleModel.update(existing.id, changes, client, { mediaBaseUrl: getMediaBaseUrl(req) });
    if (action === 'unpublish' || action === 'publish') {
      await articleModel.rebalanceShowcase('video', client);
      await articleModel.rebalanceShowcase('photo', client);
    }
    if (notice) await notificationModel.create(client, notice);
    return updated;
  });
  res.json({ article });
});

const updateShowcase = asyncHandler(async (req, res) => {
  const result = await withTransaction((client) =>
    articleModel.updateShowcase(req.params.id, req.validatedBody, client),
  );
  if (result.error === 'ARTICLE_NOT_FOUND') {
    throw new AppError(404, 'Article not found.', 'ARTICLE_NOT_FOUND');
  }
  if (result.error === 'SHOWCASE_ELIGIBLE_ONLY') {
    throw new AppError(
      400,
      'Only published articles with matching video/photo media can be configured here.',
      'SHOWCASE_NOT_ELIGIBLE',
    );
  }
  const articles = await articleModel.list({
    user: req.user,
    mediaBaseUrl: getMediaBaseUrl(req),
    limit: 100,
    offset: 0,
  });
  res.json({ articles });
});

module.exports = { list, getById, getFeaturedImage, getVideo, trackView, create, update, remove, restore, action, updateShowcase };
