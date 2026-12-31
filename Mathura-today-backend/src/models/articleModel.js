const { query, withTransaction } = require('../config/database');
const { buildSignedMediaUrl } = require('../utils/mediaToken');

let schemaReadyPromise;

function ensureViewsSchema() {
  if (!schemaReadyPromise) {
    schemaReadyPromise = (async () => {
      await query('ALTER TABLE articles ADD COLUMN IF NOT EXISTS views_count INTEGER NOT NULL DEFAULT 0');
      await query('ALTER TABLE articles ADD COLUMN IF NOT EXISTS show_in_video_bulletins BOOLEAN NOT NULL DEFAULT TRUE');
      await query('ALTER TABLE articles ADD COLUMN IF NOT EXISTS video_bulletin_order INTEGER');
      await query('ALTER TABLE articles ADD COLUMN IF NOT EXISTS show_in_photo_gallery BOOLEAN NOT NULL DEFAULT TRUE');
      await query('ALTER TABLE articles ADD COLUMN IF NOT EXISTS photo_gallery_order INTEGER');
      await query('ALTER TABLE articles ADD COLUMN IF NOT EXISTS archived_at TIMESTAMPTZ');
      await query('ALTER TABLE articles ADD COLUMN IF NOT EXISTS archived_reason TEXT');
      await query('ALTER TABLE articles ADD COLUMN IF NOT EXISTS archived_by_id UUID REFERENCES users(id) ON DELETE SET NULL');
      await query('ALTER TABLE articles ADD COLUMN IF NOT EXISTS archived_by_name TEXT');
      await query(`
        CREATE TABLE IF NOT EXISTS article_views (
          id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
          article_id UUID NOT NULL REFERENCES articles(id) ON DELETE CASCADE,
          viewed_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        )
      `);
      await query(`
        CREATE INDEX IF NOT EXISTS article_views_article_viewed_idx
          ON article_views (article_id, viewed_at DESC)
      `);
    })().catch((error) => {
      schemaReadyPromise = null;
      throw error;
    });
  }
  return schemaReadyPromise;
}

function toArticle(row, options = {}) {
  if (!row) return null;
  const mediaBaseUrl = options.mediaBaseUrl || '';
  let featuredImage = row.featured_image;
  if (
    mediaBaseUrl &&
    (featuredImage === '__STREAM_IMAGE__' ||
      (typeof featuredImage === 'string' && featuredImage.startsWith('data:image/')))
  ) {
    featuredImage = row.status === 'Published' && !row.archived_at
      ? `${mediaBaseUrl}/api/articles/${row.id}/image`
      : buildSignedMediaUrl(mediaBaseUrl, `/api/articles/${row.id}/image`, 'article_image', row.id) || '';
  }
  let videoUrl = row.video_url;
  if (
    mediaBaseUrl &&
    (videoUrl === '__STREAM_VIDEO__' ||
      videoUrl === '__HAS_UPLOADED_VIDEO__' ||
      (typeof videoUrl === 'string' && videoUrl.startsWith('data:video/')))
  ) {
    videoUrl = row.status === 'Published' && !row.archived_at
      ? `${mediaBaseUrl}/api/articles/${row.id}/video`
      : buildSignedMediaUrl(mediaBaseUrl, `/api/articles/${row.id}/video`, 'article_video', row.id) || '__HAS_UPLOADED_VIDEO__';
  }
  const additionalImages = row.additional_images || [];
  const additionalImagesCount =
    row.additional_images_count !== undefined
      ? Number(row.additional_images_count)
      : additionalImages.length;

  return {
    id: row.id,
    slug: row.slug,
    headline: row.headline,
    shortDescription: row.short_description,
    content: row.content,
    categoryId: row.category_id,
    state: row.state,
    city: row.city,
    featuredImage,
    additionalImages,
    additionalImagesCount,
    ...(videoUrl ? { videoUrl } : {}),
    sourceLinks: row.source_links || [],
    authorId: row.author_id,
    authorName: row.author_name,
    authorRole: row.author_role,
    ...(row.assigned_editor_id ? { assignedEditorId: row.assigned_editor_id } : {}),
    ...(row.assigned_editor_name ? { assignedEditorName: row.assigned_editor_name } : {}),
    status: row.status,
    ...(row.editor_feedback ? { editorFeedback: row.editor_feedback } : {}),
    ...(row.rejection_reason ? { rejectionReason: row.rejection_reason } : {}),
    viewsCount: Number(row.views_count || 0),
    views24h: Number(row.views_24h || 0),
    viewsWeek: Number(row.views_week || 0),
    viewsMonth: Number(row.views_month || 0),
    showInVideoBulletins: row.show_in_video_bulletins !== false,
    ...(row.video_bulletin_order != null ? { videoBulletinOrder: Number(row.video_bulletin_order) } : {}),
    showInPhotoGallery: row.show_in_photo_gallery !== false,
    ...(row.photo_gallery_order != null ? { photoGalleryOrder: Number(row.photo_gallery_order) } : {}),
    createdAt: row.created_at.toISOString(),
    updatedAt: row.updated_at.toISOString(),
    ...(row.submitted_at ? { submittedAt: row.submitted_at.toISOString() } : {}),
    ...(row.published_at ? { publishedAt: row.published_at.toISOString() } : {}),
    ...(row.archived_at ? { archivedAt: row.archived_at.toISOString() } : {}),
    ...(row.archived_reason ? { archivedReason: row.archived_reason } : {}),
    ...(row.archived_by_name ? { archivedByName: row.archived_by_name } : {}),
  };
}

async function findById(id, client = { query }) {
  await ensureViewsSchema();
  const result = await client.query('SELECT * FROM articles WHERE id = $1', [id]);
  return result.rows[0] || null;
}

async function list({ user, status, categoryId, city, search, sort, period, archived = false, mediaBaseUrl = '', limit = 100, offset = 0 }) {
  await ensureViewsSchema();
  const values = [];
  const conditions = [];
  if (!user) {
    conditions.push("a.status = 'Published'");
  } else if (user.role === 'reporter') {
    values.push(user.id);
    conditions.push(`a.author_id = $${values.length}`);
  } else if (user.role === 'editor') {
    values.push(user.id);
    conditions.push(`(a.status <> 'Draft' OR a.author_id = $${values.length})`);
  }
  conditions.push(archived ? 'a.archived_at IS NOT NULL' : 'a.archived_at IS NULL');
  if (!conditions.length) conditions.push('TRUE');
  if (status) {
    values.push(status);
    conditions.push(`a.status = $${values.length}`);
  }
  if (categoryId) {
    values.push(categoryId);
    conditions.push(`a.category_id = $${values.length}`);
  }
  if (city) {
    values.push(`%${city}%`);
    conditions.push(`a.city ILIKE $${values.length}`);
  }
  if (search) {
    values.push(`%${search}%`);
    conditions.push(`(a.headline ILIKE $${values.length} OR a.short_description ILIKE $${values.length} OR a.content ILIKE $${values.length})`);
  }
  values.push(limit);
  const limitParam = values.length;
  values.push(offset);
  const offsetParam = values.length;

  let orderBy = 'COALESCE(a.published_at, a.created_at) DESC';
  if (sort === 'trending') {
    const periodCol = period === '24h'
      ? 'COALESCE(v.views_24h, 0)'
      : period === 'week'
        ? 'COALESCE(v.views_week, 0)'
        : period === 'month'
          ? 'COALESCE(v.views_month, 0)'
          : 'a.views_count';
    orderBy = `${periodCol} DESC, a.views_count DESC, COALESCE(a.published_at, a.created_at) DESC`;
  }

  const result = await query(
    `SELECT
       a.id, a.slug, a.headline, a.short_description, a.content,
       a.category_id, a.state, a.city,
       CASE
         WHEN a.featured_image LIKE 'data:image/%' THEN '__STREAM_IMAGE__'
         ELSE a.featured_image
       END AS featured_image,
       '{}'::text[] AS additional_images,
       COALESCE(cardinality(a.additional_images), 0)::int AS additional_images_count,
       CASE
         WHEN a.video_url LIKE 'data:video/%' THEN '__STREAM_VIDEO__'
         ELSE a.video_url
       END AS video_url,
       a.source_links, a.author_id, a.author_name, a.author_role,
       a.assigned_editor_id, a.assigned_editor_name, a.status,
       a.editor_feedback, a.rejection_reason,
       a.views_count, a.show_in_video_bulletins, a.video_bulletin_order,
       a.show_in_photo_gallery, a.photo_gallery_order,
       a.created_at, a.updated_at, a.submitted_at, a.published_at,
       a.archived_at, a.archived_reason, a.archived_by_name,
       COALESCE(v.views_24h, 0)::int AS views_24h,
       COALESCE(v.views_week, 0)::int AS views_week,
       COALESCE(v.views_month, 0)::int AS views_month
     FROM articles a
     LEFT JOIN (
       SELECT article_id,
         COUNT(*) FILTER (WHERE viewed_at >= NOW() - INTERVAL '24 hours') AS views_24h,
         COUNT(*) FILTER (WHERE viewed_at >= NOW() - INTERVAL '7 days') AS views_week,
         COUNT(*) FILTER (WHERE viewed_at >= NOW() - INTERVAL '30 days') AS views_month
       FROM article_views
       WHERE viewed_at >= NOW() - INTERVAL '30 days'
       GROUP BY article_id
     ) v ON v.article_id = a.id
     WHERE ${conditions.join(' AND ')}
     ORDER BY ${orderBy}
     LIMIT $${limitParam} OFFSET $${offsetParam}`,
    values,
  );
  return result.rows.map((row) => toArticle(row, { mediaBaseUrl }));
}

async function recordView(id) {
  await ensureViewsSchema();
  return withTransaction(async (client) => {
    const articleRes = await client.query(
      `UPDATE articles
       SET views_count = views_count + 1
       WHERE id = $1 AND status = 'Published' AND archived_at IS NULL
       RETURNING views_count`,
      [id],
    );
    if (!articleRes.rows[0]) return null;
    await client.query('INSERT INTO article_views (article_id) VALUES ($1)', [id]);
    const countsRes = await client.query(
      `SELECT
         COUNT(*) FILTER (WHERE viewed_at >= NOW() - INTERVAL '24 hours')::int AS views_24h,
         COUNT(*) FILTER (WHERE viewed_at >= NOW() - INTERVAL '7 days')::int AS views_week,
         COUNT(*) FILTER (WHERE viewed_at >= NOW() - INTERVAL '30 days')::int AS views_month
       FROM article_views
       WHERE article_id = $1 AND viewed_at >= NOW() - INTERVAL '30 days'`,
      [id],
    );
    const counts = countsRes.rows[0] || {};
    return {
      viewsCount: Number(articleRes.rows[0].views_count || 0),
      views24h: Number(counts.views_24h || 0),
      viewsWeek: Number(counts.views_week || 0),
      viewsMonth: Number(counts.views_month || 0),
    };
  });
}

async function insert(data, user, status, slug, client, options = {}) {
  const result = await client.query(
    `INSERT INTO articles
      (slug, headline, short_description, content, category_id, state, city, featured_image,
       additional_images, video_url, source_links, author_id, author_name, author_role,
       assigned_editor_id, assigned_editor_name, status, submitted_at, published_at)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,
       CASE WHEN $17 <> 'Draft' THEN NOW() ELSE NULL END,
       CASE WHEN $17 = 'Published' THEN NOW() ELSE NULL END)
     RETURNING *`,
    [
      slug, data.headline, data.shortDescription, data.content, data.categoryId, data.state,
      data.city, data.featuredImage || '', data.additionalImages || [], data.videoUrl || null,
      data.sourceLinks || [], user.id, user.fullName, user.role,
      user.role === 'editor' ? user.id : null, user.role === 'editor' ? user.fullName : null, status,
    ],
  );
  return toArticle(result.rows[0], options);
}

async function update(id, data, client, options = {}) {
  const result = await client.query(
    `UPDATE articles SET
       headline = COALESCE($2, headline),
       short_description = COALESCE($3, short_description),
       content = COALESCE($4, content),
       category_id = COALESCE($5, category_id),
       state = COALESCE($6, state),
       city = COALESCE($7, city),
       featured_image = COALESCE($8, featured_image),
       additional_images = COALESCE($9, additional_images),
       video_url = CASE WHEN $10::boolean THEN $11 ELSE video_url END,
       source_links = COALESCE($12, source_links),
       status = COALESCE($13, status),
       assigned_editor_id = COALESCE($14, assigned_editor_id),
       assigned_editor_name = COALESCE($15, assigned_editor_name),
       editor_feedback = CASE WHEN $16::boolean THEN $17 ELSE editor_feedback END,
       rejection_reason = CASE WHEN $18::boolean THEN $19 ELSE rejection_reason END,
       submitted_at = CASE WHEN $20::boolean THEN NOW() ELSE submitted_at END,
       published_at = CASE WHEN $21::boolean THEN NOW()
                           WHEN $22::boolean THEN NULL ELSE published_at END,
       updated_at = NOW()
     WHERE id = $1
     RETURNING *`,
    [
      id, data.headline ?? null, data.shortDescription ?? null, data.content ?? null,
      data.categoryId ?? null, data.state ?? null, data.city ?? null, data.featuredImage ?? null,
      data.additionalImages ?? null, Object.hasOwn(data, 'videoUrl'), data.videoUrl ?? null,
      data.sourceLinks ?? null, data.status ?? null, data.assignedEditorId ?? null,
      data.assignedEditorName ?? null, Object.hasOwn(data, 'editorFeedback'),
      data.editorFeedback ?? null, Object.hasOwn(data, 'rejectionReason'),
      data.rejectionReason ?? null, data.setSubmittedAt === true,
      data.setPublishedAt === true, data.clearPublishedAt === true,
    ],
  );
  return toArticle(result.rows[0], options);
}

async function remove(id, reason, user, client) {
  const result = await client.query(
    `UPDATE articles
     SET archived_at = NOW(), archived_reason = $2, archived_by_id = $3, archived_by_name = $4, updated_at = NOW()
     WHERE id = $1 AND archived_at IS NULL
     RETURNING id`,
    [id, reason, user.id, user.fullName],
  );
  return result.rows[0] || null;
}

async function restore(id, client) {
  const result = await client.query(
    `UPDATE articles
     SET archived_at = NULL, archived_reason = NULL, archived_by_id = NULL, archived_by_name = NULL, updated_at = NOW()
     WHERE id = $1 AND archived_at IS NOT NULL
     RETURNING id`,
    [id],
  );
  return result.rows[0] || null;
}

const SHOWCASE_CONFIG = {
  video: {
    showCol: 'show_in_video_bulletins',
    orderCol: 'video_bulletin_order',
    mediaPredicate: "COALESCE(TRIM(video_url), '') <> '' AND video_url NOT LIKE 'demo-upload://%'",
  },
  photo: {
    showCol: 'show_in_photo_gallery',
    orderCol: 'photo_gallery_order',
    mediaPredicate: "COALESCE(TRIM(featured_image), '') <> ''",
  },
};

async function persistShowcaseOrder(cfg, orderedIds, client) {
  if (!orderedIds.length) return;
  const positions = orderedIds.map((_, idx) => idx + 1);
  await client.query(
    `UPDATE articles AS a
     SET ${cfg.showCol} = TRUE,
         ${cfg.orderCol} = v.pos
     FROM unnest($1::uuid[], $2::int[]) AS v(id, pos)
     WHERE a.id = v.id`,
    [orderedIds, positions],
  );
}

async function rebalanceShowcase(type, client) {
  const cfg = SHOWCASE_CONFIG[type];
  if (!cfg) return;
  const enabledRes = await client.query(
    `SELECT id FROM articles
     WHERE status = 'Published' AND ${cfg.mediaPredicate} AND ${cfg.showCol} = TRUE
     ORDER BY COALESCE(${cfg.orderCol}, 2147483647) ASC, COALESCE(published_at, created_at) DESC`,
  );
  await persistShowcaseOrder(cfg, enabledRes.rows.map((r) => r.id), client);
  await client.query(
    `UPDATE articles
     SET ${cfg.orderCol} = NULL
     WHERE (${cfg.showCol} = FALSE OR status <> 'Published') AND ${cfg.orderCol} IS NOT NULL`,
  );
}

async function updateShowcase(articleId, { type, visible, position }, client) {
  await ensureViewsSchema();
  const cfg = SHOWCASE_CONFIG[type];
  if (!cfg) throw new Error('Invalid showcase type');

  const checkRes = await client.query(
    `SELECT id, status, (${cfg.mediaPredicate}) AS has_media, ${cfg.showCol} AS is_visible
     FROM articles
     WHERE id = $1`,
    [articleId],
  );
  const target = checkRes.rows[0];
  if (!target) return { error: 'ARTICLE_NOT_FOUND' };
  if (target.status !== 'Published' || !target.has_media) {
    return { error: 'SHOWCASE_ELIGIBLE_ONLY' };
  }

  const enabledRes = await client.query(
    `SELECT id FROM articles
     WHERE status = 'Published' AND ${cfg.mediaPredicate} AND ${cfg.showCol} = TRUE
     ORDER BY COALESCE(${cfg.orderCol}, 2147483647) ASC, COALESCE(published_at, created_at) DESC`,
  );
  let orderedIds = enabledRes.rows.map((r) => r.id);
  const nextVisible = visible !== undefined ? visible : target.is_visible;

  if (!nextVisible) {
    orderedIds = orderedIds.filter((id) => id !== articleId);
    await client.query(
      `UPDATE articles SET ${cfg.showCol} = FALSE, ${cfg.orderCol} = NULL WHERE id = $1`,
      [articleId],
    );
  } else {
    orderedIds = orderedIds.filter((id) => id !== articleId);
    if (position !== undefined) {
      const insertIdx = Math.max(0, Math.min(position - 1, orderedIds.length));
      orderedIds.splice(insertIdx, 0, articleId);
    } else {
      orderedIds.push(articleId);
    }
  }

  await persistShowcaseOrder(cfg, orderedIds, client);
  await client.query(
    `UPDATE articles
     SET ${cfg.orderCol} = NULL
     WHERE (${cfg.showCol} = FALSE OR status <> 'Published') AND ${cfg.orderCol} IS NOT NULL`,
  );
  return { ok: true };
}

module.exports = {
  toArticle,
  findById,
  list,
  insert,
  update,
  remove,
  restore,
  recordView,
  ensureViewsSchema,
  rebalanceShowcase,
  updateShowcase,
};
