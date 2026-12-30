import type { NewsArticle, NewsCategory, NewsroomArticle } from '../types/news';

/**
 * Converts a backend/workflow NewsroomArticle into a public bilingual NewsArticle card/reader item.
 */
export function toPublicNewsArticle(
  item: NewsroomArticle,
  categories: NewsCategory[],
): NewsArticle {
  const catMeta = categories.find((c) => c.id === item.categoryId);
  const categoryLabel = catMeta
    ? catMeta.label
    : { hi: item.categoryId, en: item.categoryId };
  const paragraphs = item.content
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);

  return {
    id: item.id,
    slug: item.id,
    title: { hi: item.headline, en: item.headline },
    subtitle: { hi: item.shortDescription, en: item.shortDescription },
    summary: { hi: item.shortDescription, en: item.shortDescription },
    content: {
      hi: paragraphs.length > 0 ? paragraphs : [item.content],
      en: paragraphs.length > 0 ? paragraphs : [item.content],
    },
    categoryId: item.categoryId,
    categoryLabel,
    region: { hi: item.city || item.state, en: item.city || item.state },
    imageUrl: item.featuredImage || '/images/news-national.jpg',
    imageCaption: { hi: item.headline, en: item.headline },
    additionalImages: item.additionalImages,
    additionalImagesCount: item.additionalImagesCount ?? item.additionalImages.length,
    videoUrl: item.videoUrl,
    sourceLinks: item.sourceLinks,
    authorName: { hi: item.authorName, en: item.authorName },
    authorRole: { hi: 'संवाददाता', en: 'Correspondent' },
    publishedAt: {
      hi: item.publishedAt ?? item.updatedAt,
      en: item.publishedAt ?? item.updatedAt,
    },
    publishedIso: item.publishedAt ?? item.updatedAt ?? item.createdAt,
    readTime: { hi: '2 मिनट', en: '2 min read' },
    viewsCount: item.viewsCount ?? 0,
    views24h: item.views24h ?? 0,
    viewsWeek: item.viewsWeek ?? 0,
    viewsMonth: item.viewsMonth ?? 0,
    showInVideoBulletins: item.showInVideoBulletins !== false,
    videoBulletinOrder: item.videoBulletinOrder,
    showInPhotoGallery: item.showInPhotoGallery !== false,
    photoGalleryOrder: item.photoGalleryOrder,
    isTrending: (item.viewsCount ?? 0) > 0,
    status: 'published',
  };
}
