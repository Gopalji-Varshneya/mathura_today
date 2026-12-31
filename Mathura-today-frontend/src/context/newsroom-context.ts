import { createContext, useContext } from 'react';
import type {
  AccountStatus,
  NewsCategory,
  NewsCategoryId,
  NewsroomArticle,
  NewsroomNotification,
  NewsroomUser,
  UserRole,
  WorkflowStatus,
} from '../types/news';

export type LoginResult =
  | { ok: true; user: NewsroomUser }
  | { ok: false; reason: 'invalid_credentials' }
  | { ok: false; reason: 'pending_approval'; user: NewsroomUser }
  | { ok: false; reason: 'rejected'; user: NewsroomUser };

export interface RegisterPayload {
  fullName: string;
  email: string;
  phone: string;
  password: string;
  role: 'editor' | 'reporter';
  city?: string;
  state?: string;
  profileImage?: string;
  bio?: string;
  otp: string;
}

export interface ArticleUpsertPayload {
  id?: string;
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
}

export interface NewsroomContextValue {
  users: NewsroomUser[];
  articles: NewsroomArticle[];
  categories: NewsCategory[];
  notifications: NewsroomNotification[];
  currentUser: NewsroomUser | null;
  isAuthLoading: boolean;
  isPublicLoading: boolean;
  isWorkspaceLoading: boolean;
  loginWithCredentials: (email: string, password: string) => Promise<LoginResult>;
  logout: () => Promise<void>;
  registerUser: (
    payload: RegisterPayload,
  ) => Promise<{ ok: true; user: NewsroomUser } | { ok: false; message: string }>;
  sendRegistrationOtp: (email: string) => Promise<{ ok: true } | { ok: false; message: string }>;
  approveRegistration: (userId: string) => Promise<void>;
  rejectRegistration: (userId: string, reason?: string) => Promise<void>;
  setUserAccountStatus: (userId: string, status: AccountStatus) => Promise<void>;
  saveArticle: (
    payload: ArticleUpsertPayload,
    targetStatus: WorkflowStatus,
  ) => Promise<{ ok: true; article: NewsroomArticle } | { ok: false; message: string }>;
  editorUpdateArticle: (
    articleId: string,
    updates: Partial<ArticleUpsertPayload>,
    nextStatus?: WorkflowStatus,
  ) => Promise<void>;
  editorRequestCorrections: (articleId: string, feedback: string) => Promise<void>;
  editorRejectArticle: (articleId: string, reason: string) => Promise<void>;
  editorApproveReview: (articleId: string) => Promise<void>;
  editorForwardToSuperAdmin: (articleId: string) => Promise<void>;
  superAdminApproveAndPublish: (articleId: string) => Promise<void>;
  superAdminRejectArticle: (articleId: string, reason: string) => Promise<void>;
  superAdminUnpublishArticle: (articleId: string) => Promise<void>;
  deleteArticle: (articleId: string, reason: string) => Promise<void>;
  fetchArchivedArticles: () => Promise<NewsroomArticle[]>;
  restoreArticle: (articleId: string) => Promise<void>;
  addCategory: (labelHi: string, labelEn: string) => Promise<void>;
  deleteCategory: (categoryId: string) => Promise<void>;
  markNotificationsRead: (role: UserRole) => void;
  resetDemoData: () => Promise<void>;
  trackArticleView: (articleId: string) => Promise<void>;
  fetchArticleById: (articleId: string) => Promise<NewsroomArticle | null>;
  updateArticleShowcase: (
    articleId: string,
    type: 'video' | 'photo',
    updates: { visible?: boolean; position?: number },
  ) => Promise<void>;
}

export const NewsroomContext = createContext<NewsroomContextValue | null>(null);

export function useNewsroom(): NewsroomContextValue {
  const ctx = useContext(NewsroomContext);
  if (!ctx) {
    throw new Error('useNewsroom must be used within a NewsroomProvider');
  }
  return ctx;
}
