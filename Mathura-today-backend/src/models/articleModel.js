const { query } = require('../config/database');

function toArticle(row) {
  if (!row) return null;
  return {
    id: row.id,
    slug: row.slug,
    headline: row.headline,
    shortDescription: row.short_description,
    content: row.content,
    categoryId: row.category_id,
    state: row.state,
    city: row.city,
    featuredImage: row.featured_image,
    additionalImages: row.additional_images || [],
    ...(row.video_url ? { videoUrl: row.video_url } : {}),
    sourceLinks: row.source_links || [],
    authorId: row.author_id,
    authorName: row.author_name,
    authorRole: row.author_role,
    ...(row.assigned_editor_id ? { assignedEditorId: row.assigned_editor_id } : {}),
    ...(row.assigned_editor_name ? { assignedEditorName: row.assigned_editor_name } : {}),
    status: row.status,
    ...(row.editor_feedback ? { editorFeedback: row.editor_feedback } : {}),
    ...(row.rejection_reason ? { rejectionReason: row.rejection_reason } : {}),
    createdAt: row.created_at.toISOString(),
    updatedAt: row.updated_at.toISOString(),
    ...(row.submitted_at ? { submittedAt: row.submitted_at.toISOString() } : {}),
    ...(row.published_at ? { publishedAt: row.published_at.toISOString() } : {}),
  };
}

async function findById(id, client = { query }) {
  const result = await client.query('SELECT * FROM articles WHERE id = $1', [id]);
  return result.rows[0] || null;
}

async function list({ user, status, categoryId, city, search, limit = 50, offset = 0 }) {
  const values = [];
  const conditions = [];
  if (!user) {
    conditions.push("status = 'Published'");
  } else if (user.role === 'reporter') {
    values.push(user.id);
    conditions.push(`author_id = $${values.length}`);
  } else if (user.role === 'editor') {
    values.push(user.id);
    conditions.push(`(status <> 'Draft' OR author_id = $${values.length})`);
  }
  if (!conditions.length) conditions.push('TRUE');
  if (status) {
    values.push(status);
    conditions.push(`status = $${values.length}`);
  }
  if (categoryId) {
    values.push(categoryId);
    conditions.push(`category_id = $${values.length}`);
  }
  if (city) {
    values.push(`%${city}%`);
    conditions.push(`city ILIKE $${values.length}`);
  }
  if (search) {
    values.push(`%${search}%`);
    conditions.push(`(headline ILIKE $${values.length} OR short_description ILIKE $${values.length} OR content ILIKE $${values.length})`);
  }
  values.push(limit);
  const limitParam = values.length;
  values.push(offset);
  const offsetParam = values.length;
  const result = await query(
    `SELECT * FROM articles
     WHERE ${conditions.join(' AND ')}
     ORDER BY COALESCE(published_at, created_at) DESC
     LIMIT $${limitParam} OFFSET $${offsetParam}`,
    values,
  );
  return result.rows.map(toArticle);
}

async function insert(data, user, status, slug, client) {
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
  return toArticle(result.rows[0]);
}

async function update(id, data, client) {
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
  return toArticle(result.rows[0]);
}

module.exports = { toArticle, findById, list, insert, update };
