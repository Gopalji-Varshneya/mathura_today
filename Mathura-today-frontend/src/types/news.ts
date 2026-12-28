export type Language = 'hi' | 'en';

export interface BilingualText {
  hi: string;
  en: string;
}

export interface BilingualParagraphs {
  hi: string[];
  en: string[];
}

export type UserRole = 'super_admin' | 'editor' | 'reporter';

export type AccountStatus = 'approved' | 'pending' | 'rejected';

export type WorkflowStatus =
  | 'Draft'
  | 'Submitted to Editor'
  | 'Under Editorial Review'
  | 'Changes Requested'
  | 'Editor Rejected'
  | 'Editor Approved'
  | 'Pending Super Admin Approval'
  | 'Published'
  | 'Super Admin Rejected';

export type ArticleStatus =
  | 'draft'
  | 'submitted'
  | 'needs_correction'
  | 'editor_approved'
  | 'published'
  | 'rejected';

export type NewsCategoryId =
  | 'uttar-pradesh'
  | 'national'
  | 'international'
  | 'politics'
  | 'sports'
  | 'education'
  | 'business'
  | 'technology'
  | 'entertainment';

export type EditionId = 'all' | 'up' | 'delhi-ncr' | 'national';

export interface EditionOption {
  id: EditionId;
  label: BilingualText;
}

export interface NewsCategory {
  id: NewsCategoryId;
  label: BilingualText;
  slug: string;
}

export interface NewsArticle {
  id: string;
  slug: string;
  title: BilingualText;
  subtitle: BilingualText;
  summary: BilingualText;
  content: BilingualParagraphs;
  categoryId: NewsCategoryId;
  categoryLabel: BilingualText;
  region?: BilingualText;
  imageUrl: string;
  imageCaption: BilingualText;
  additionalImages?: string[];
  videoUrl?: string;
  sourceLinks?: string[];
  authorName: BilingualText;
  authorRole: BilingualText;
  publishedAt: BilingualText;
  readTime: BilingualText;
  isBreaking?: boolean;
  isFeatured?: boolean;
  isTrending?: boolean;
  viewsCount?: number;
  status: ArticleStatus;
}

export interface VideoNewsItem {
  id: string;
  title: BilingualText;
  categoryLabel: BilingualText;
  duration: string;
  publishedAt: BilingualText;
  thumbnailUrl: string;
  reporter: BilingualText;
  summary: BilingualText;
}

export interface PhotoGalleryItem {
  id: string;
  title: BilingualText;
  location: BilingualText;
  categoryLabel: BilingualText;
  imageUrl: string;
  photographer: BilingualText;
  caption: BilingualText;
  photoCount: number;
}

export interface NewsroomUser {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  password: string;
  role: UserRole;
  status: AccountStatus;
  city?: string;
  state?: string;
  profileImage?: string;
  bio?: string;
  registeredAt: string;
  rejectionReason?: string;
}

export interface NewsroomArticle {
  id: string;
  headline: string;
  shortDescription: string;
  content: string;
  categoryId: NewsCategoryId;
  state: string;
  city: string;
  featuredImage: string;
  additionalImages: string[];
  videoUrl?: string;
  sourceLinks: string[];
  authorId: string;
  authorName: string;
  authorRole: UserRole;
  assignedEditorId?: string;
  assignedEditorName?: string;
  status: WorkflowStatus;
  editorFeedback?: string;
  rejectionReason?: string;
  createdAt: string;
  updatedAt: string;
  submittedAt?: string;
  publishedAt?: string;
}

export interface NewsroomNotification {
  id: string;
  targetRole: UserRole;
  message: string;
  createdAt: string;
  read: boolean;
}
