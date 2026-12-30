import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  ClipboardCheck,
  Eye,
  FileCheck2,
  FilePenLine,
  FilePlus2,
  FileText,
  FolderKanban,
  Inbox,
  LayoutDashboard,
  LogOut,
  Plus,
  Save,
  Search,
  ShieldCheck,
  Trash2,
  UserCheck,
  Users,
  X,
  XCircle,
} from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { ArticleForm } from '../../components/dashboard/ArticleForm';
import { ArticlePreviewModal } from '../../components/dashboard/ArticlePreviewModal';
import { StatsGrid, type StatItem } from '../../components/dashboard/StatsGrid';
import {
  AccountStatusBadge,
  WorkflowStatusBadge,
} from '../../components/dashboard/StatusBadge';
import {
  WorkspaceLayout,
  type WorkspaceNavItem,
} from '../../components/dashboard/WorkspaceLayout';
import { ArticleMediaBlock } from '../../components/ui/ArticleMediaBlock';
import { Button } from '../../components/ui/Button';
import { useLanguage } from '../../context/language-context';
import { useNewsroom } from '../../context/newsroom-context';
import type { NewsCategoryId, NewsroomArticle, NewsroomUser } from '../../types/news';

type AdminTab =
  | 'overview'
  | 'submissions'
  | 'approvals'
  | 'published'
  | 'my-articles'
  | 'create'
  | 'editors'
  | 'reporters'
  | 'categories';

type StaffStatusFilter = 'all' | 'approved' | 'pending' | 'rejected';

/**
 * Super Admin Workspace (/dashboard/super-admin).
 * Includes full Editorial capabilities (view/review/edit reporter submissions, request corrections,
 * create articles, approve) plus final publishing, staff management, and category management.
 */
export function SuperAdminDashboard() {
  const { language, pickText } = useLanguage();
  const isHi = language === 'hi';
  const {
    currentUser,
    users,
    articles,
    categories,
    approveRegistration,
    rejectRegistration,
    setUserAccountStatus,
    saveArticle,
    editorUpdateArticle,
    editorRequestCorrections,
    editorApproveReview,
    superAdminApproveAndPublish,
    superAdminRejectArticle,
    superAdminUnpublishArticle,
    addCategory,
    deleteCategory,
  } = useNewsroom();

  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [staffFilter, setStaffFilter] = useState<StaffStatusFilter>('all');
  const [staffSearchQuery, setStaffSearchQuery] = useState('');
  const [articleSearchQuery, setArticleSearchQuery] = useState('');
  const [previewArticle, setPreviewArticle] = useState<NewsroomArticle | null>(null);
  const [reviewArticleId, setReviewArticleId] = useState<string | null>(null);
  const [isEditingInline, setIsEditingInline] = useState(false);
  const [editHeadline, setEditHeadline] = useState('');
  const [editShortDesc, setEditShortDesc] = useState('');
  const [editContent, setEditContent] = useState('');
  const [editCategory, setEditCategory] = useState<NewsCategoryId>('uttar-pradesh');
  const [feedbackText, setFeedbackText] = useState('');
  const [feedbackError, setFeedbackError] = useState('');
  const [createSubmitError, setCreateSubmitError] = useState('');
  const [viewUser, setViewUser] = useState<NewsroomUser | null>(null);
  const [rejectModalArticle, setRejectModalArticle] = useState<NewsroomArticle | null>(null);
  const [rejectReason, setRejectReason] = useState('');
  const [rejectError, setRejectError] = useState('');
  const [actionToast, setActionToast] = useState<string>('');
  const [newCatHi, setNewCatHi] = useState('');
  const [newCatEn, setNewCatEn] = useState('');
  const [categoryError, setCategoryError] = useState('');

  const showToast = (msg: string) => {
    setActionToast(msg);
    window.setTimeout(() => setActionToast(''), 3500);
  };

  const pendingRegistrations = users.filter(
    (u) => u.status === 'pending' && (u.role === 'editor' || u.role === 'reporter'),
  );
  const editorRequests = users.filter((u) => u.role === 'editor');
  const reporterRequests = users.filter((u) => u.role === 'reporter');
  const pendingEditors = editorRequests.filter((u) => u.status === 'pending');
  const pendingReporters = reporterRequests.filter((u) => u.status === 'pending');
  const reporterSubmissions = articles.filter(
    (a) => a.authorRole === 'reporter' && a.status !== 'Draft',
  );
  const newSubmissions = reporterSubmissions.filter(
    (a) => a.status === 'Submitted to Editor' || a.status === 'Under Editorial Review',
  );
  const approvalQueue = articles.filter((a) =>
    [
      'Submitted to Editor',
      'Under Editorial Review',
      'Editor Approved',
      'Pending Super Admin Approval',
    ].includes(a.status),
  );
  const publishedArticles = articles.filter((a) => a.status === 'Published');
  const myArticles = articles.filter((a) => a.authorId === currentUser?.id);

  const activeReviewArticle = reviewArticleId
    ? articles.find((a) => a.id === reviewArticleId) ?? null
    : null;

  const navItems: WorkspaceNavItem[] = [
    { id: 'overview', label: isHi ? 'सारांश' : 'Overview', icon: <LayoutDashboard className="h-4 w-4" /> },
    {
      id: 'submissions',
      label: isHi ? 'रिपोर्टर प्रस्तुतियां' : 'Reporter Submissions',
      icon: <Inbox className="h-4 w-4" />,
      badgeCount: newSubmissions.length,
    },
    {
      id: 'approvals',
      label: isHi ? 'लेख स्वीकृति अनुरोध' : 'Article Approval Requests',
      icon: <ClipboardCheck className="h-4 w-4" />,
      badgeCount: approvalQueue.length,
    },
    { id: 'published', label: isHi ? 'प्रकाशित लेख' : 'Published Articles', icon: <FileCheck2 className="h-4 w-4" /> },
    { id: 'my-articles', label: isHi ? 'मेरे लेख' : 'My Articles', icon: <FileText className="h-4 w-4" /> },
    { id: 'create', label: isHi ? 'नया लेख लिखें' : 'Create New Article', icon: <FilePlus2 className="h-4 w-4" /> },
    {
      id: 'editors',
      label: isHi ? 'संपादक प्रबंधन' : 'Manage Editors',
      icon: <Users className="h-4 w-4" />,
      badgeCount: pendingEditors.length,
    },
    {
      id: 'reporters',
      label: isHi ? 'रिपोर्टर प्रबंधन' : 'Manage Reporters',
      icon: <Users className="h-4 w-4" />,
      badgeCount: pendingReporters.length,
    },
    { id: 'categories', label: isHi ? 'समाचार श्रेणियां' : 'News Categories', icon: <FolderKanban className="h-4 w-4" /> },
    { id: 'logout', label: isHi ? 'लॉगआउट' : 'Logout', icon: <LogOut className="h-4 w-4" /> },
  ];

  const stats: StatItem[] = [
    {
      label: isHi ? 'कुल लेख' : 'Total Articles',
      value: articles.length,
      icon: <FileText className="h-5 w-5" />,
      accent: 'charcoal',
    },
    {
      label: isHi ? 'प्रकाशित लेख' : 'Published Articles',
      value: publishedArticles.length,
      icon: <FileCheck2 className="h-5 w-5" />,
      accent: 'emerald',
    },
    {
      label: isHi ? 'लंबित अंतिम स्वीकृतियां' : 'Pending Final Approvals',
      value: approvalQueue.length,
      icon: <ClipboardCheck className="h-5 w-5" />,
      accent: 'red',
    },
    {
      label: isHi ? 'लंबित पंजीकरण आवेदन' : 'Pending Registration Requests',
      value: pendingRegistrations.length,
      icon: <UserCheck className="h-5 w-5" />,
      accent: 'amber',
    },
  ];

  const getCategoryLabel = (categoryId: string) => {
    const found = categories.find((c) => c.id === categoryId);
    return found ? pickText(found.label) : categoryId;
  };

  const openDetailedReview = (art: NewsroomArticle) => {
    setReviewArticleId(art.id);
    setEditHeadline(art.headline);
    setEditShortDesc(art.shortDescription);
    setEditContent(art.content);
    setEditCategory(art.categoryId);
    setIsEditingInline(false);
    setFeedbackText(art.editorFeedback ?? art.rejectionReason ?? '');
    setFeedbackError('');
  };

  const handleSaveInlineChanges = async () => {
    if (!activeReviewArticle) return;
    try {
      await editorUpdateArticle(
        activeReviewArticle.id,
        {
          headline: editHeadline,
          shortDescription: editShortDesc,
          content: editContent,
          categoryId: editCategory,
        },
        activeReviewArticle.status,
      );
      setIsEditingInline(false);
      setFeedbackError('');
      showToast(isHi ? 'लेख में किए गए बदलाव सुरक्षित कर दिए गए हैं।' : 'Article changes have been saved.');
    } catch (error) {
      setFeedbackError(error instanceof Error ? error.message : 'Failed to save changes.');
    }
  };

  const handleRequestCorrections = async () => {
    if (!activeReviewArticle) return;
    if (feedbackText.trim().length < 8) {
      setFeedbackError(
        isHi
          ? 'सुधार का अनुरोध भेजने के लिए कम से कम 8 अक्षरों का फीडबैक लिखना अनिवार्य है।'
          : 'Feedback must be at least 8 characters to request corrections.',
      );
      return;
    }
    try {
      await editorRequestCorrections(activeReviewArticle.id, feedbackText);
      setFeedbackError('');
      showToast(isHi ? 'रिपोर्टर को सुधार का अनुरोध भेज दिया गया है।' : 'Correction request sent to the reporter.');
    } catch (error) {
      setFeedbackError(error instanceof Error ? error.message : 'Failed to request corrections.');
    }
  };

  const handleRejectFromReview = async () => {
    if (!activeReviewArticle) return;
    if (feedbackText.trim().length < 5) {
      setFeedbackError(
        isHi
          ? 'लेख अस्वीकार करने से पहले ऊपर फीडबैक बॉक्स में कम से कम 5 अक्षरों का कारण लिखें।'
          : 'Please write a clear rejection reason (at least 5 characters) in the feedback box above.',
      );
      return;
    }
    try {
      await superAdminRejectArticle(activeReviewArticle.id, feedbackText);
      setFeedbackError('');
      showToast(isHi ? 'लेख अस्वीकार कर दिया गया है।' : 'Article has been rejected.');
    } catch (error) {
      setFeedbackError(error instanceof Error ? error.message : 'Failed to reject article.');
    }
  };

  const handleConfirmRejectArticle = async (e: FormEvent) => {
    e.preventDefault();
    if (!rejectModalArticle) return;
    if (rejectReason.trim().length < 5) {
      setRejectError(
        isHi
          ? 'अस्वीकार करने का कारण लिखना अनिवार्य है (कम से कम 5 अक्षर)।'
          : 'A rejection reason of at least 5 characters is required.',
      );
      return;
    }
    try {
      await superAdminRejectArticle(rejectModalArticle.id, rejectReason);
      showToast(
        isHi
          ? `लेख "${rejectModalArticle.headline}" कारण सहित अस्वीकार किया गया।`
          : `Article "${rejectModalArticle.headline}" was rejected with a reason.`,
      );
      setRejectModalArticle(null);
      setRejectReason('');
      setRejectError('');
    } catch (error) {
      setRejectError(error instanceof Error ? error.message : 'Failed to reject article.');
    }
  };

  const handleAddCategory = async (e: FormEvent) => {
    e.preventDefault();
    if (!newCatHi.trim() || !newCatEn.trim()) return;
    setCategoryError('');
    try {
      await addCategory(newCatHi, newCatEn);
      showToast(
        isHi
          ? `नई श्रेणी "${newCatHi.trim()}" जोड़ी गई।`
          : `New category "${newCatEn.trim()}" added.`,
      );
      setNewCatHi('');
      setNewCatEn('');
    } catch (error) {
      setCategoryError(
        error instanceof Error
          ? error.message
          : isHi
            ? 'श्रेणी जोड़ने में त्रुटि हुई।'
            : 'Failed to add category.',
      );
    }
  };

  const handleDeleteCategory = async (categoryId: string, label: string) => {
    setCategoryError('');
    try {
      await deleteCategory(categoryId);
      showToast(
        isHi
          ? `श्रेणी "${label}" हटा दी गई।`
          : `Category "${label}" deleted.`,
      );
    } catch (error) {
      setCategoryError(
        error instanceof Error
          ? error.message
          : isHi
            ? 'श्रेणी हटाने में त्रुटि हुई।'
            : 'Failed to delete category.',
      );
    }
  };

  const matchesArticleSearch = (art: NewsroomArticle) => {
    const q = articleSearchQuery.trim().toLowerCase();
    if (!q) return true;
    const cat = categories.find((c) => c.id === art.categoryId);
    const haystack = [
      art.headline,
      art.shortDescription,
      art.authorName,
      art.assignedEditorName,
      art.city,
      art.state,
      art.status,
      art.categoryId,
      cat?.label.hi,
      cat?.label.en,
      art.submittedAt,
      art.publishedAt,
      art.updatedAt,
    ]
      .filter(Boolean)
      .join(' ')
      .toLowerCase();
    return haystack.includes(q);
  };

  const filteredReporterSubmissions = reporterSubmissions.filter(matchesArticleSearch);
  const filteredApprovalQueue = approvalQueue.filter(matchesArticleSearch);
  const filteredPublishedArticles = publishedArticles.filter(matchesArticleSearch);

  const staffBaseList = activeTab === 'editors' ? editorRequests : reporterRequests;
  const staffCounts = {
    all: staffBaseList.length,
    approved: staffBaseList.filter((u) => u.status === 'approved').length,
    pending: staffBaseList.filter((u) => u.status === 'pending').length,
    rejected: staffBaseList.filter((u) => u.status === 'rejected').length,
  };
  const filteredStaffList = staffBaseList.filter((u) => {
    if (staffFilter !== 'all' && u.status !== staffFilter) return false;
    const q = staffSearchQuery.trim().toLowerCase();
    if (!q) return true;
    const statusTerms =
      u.status === 'approved'
        ? 'approved active स्वीकृत सक्रिय'
        : u.status === 'pending'
          ? 'pending request requests लंबित अनुरोध'
          : 'rejected suspended inactive अस्वीकृत निष्क्रिय सस्पेंड';
    const haystack = [
      u.fullName,
      u.email,
      u.phone,
      u.city,
      u.state,
      u.bio,
      u.registeredAt,
      u.role,
      statusTerms,
    ]
      .filter(Boolean)
      .join(' ')
      .toLowerCase();
    return haystack.includes(q);
  });

  return (
    <WorkspaceLayout
      role="super_admin"
      workspaceTitle={isHi ? 'सुपर एडमिन कार्यक्षेत्र' : 'Super Admin Workspace'}
      workspaceSubtitle={
        isHi
          ? 'प्रकाशन अनुमोदन, यूज़र स्वीकृति एवं पूर्ण संपादकीय नियंत्रण'
          : 'Publishing approvals, user onboarding & full editorial control'
      }
      navItems={navItems}
      activeTab={activeTab}
      onSelectTab={(tab) => {
        const nextTab = tab as AdminTab;
        if (nextTab === 'editors' || nextTab === 'reporters') {
          setStaffFilter('all');
          setStaffSearchQuery('');
        }
        setActiveTab(nextTab);
        setReviewArticleId(null);
      }}
    >
      {actionToast ? (
        <div
          role="status"
          className="mb-4 flex items-center justify-between rounded-md border border-emerald-300 bg-emerald-50 px-4 py-2.5 text-xs font-semibold text-emerald-900"
        >
          <span>{actionToast}</span>
          <button
            type="button"
            onClick={() => setActionToast('')}
            className="text-emerald-800 hover:underline cursor-pointer"
          >
            {isHi ? 'बंद करें' : 'Close'}
          </button>
        </div>
      ) : null}

      {/* DETAILED EDITORIAL REVIEW & EDIT VIEW */}
      {activeReviewArticle ? (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => setReviewArticleId(null)}
              className="inline-flex items-center gap-1.5 rounded border border-[#D0CCC2] bg-white px-3 py-1.5 text-xs font-semibold text-[#252525] hover:border-[#C62828] hover:text-[#C62828] cursor-pointer"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>{isHi ? 'सूची पर वापस जाएं' : 'Back to List'}</span>
            </button>
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded bg-[#C62828] px-2 py-0.5 text-[11px] font-bold text-white">
                {getCategoryLabel(activeReviewArticle.categoryId)}
              </span>
              <WorkflowStatusBadge status={activeReviewArticle.status} language={language} />
            </div>
          </div>

          <div className="rounded-md border border-[#E5E2DA] bg-white p-5 sm:p-6">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-[#E5E2DA] pb-3">
              <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-[#595959]">
                <span>
                  <strong className="text-[#252525]">{isHi ? 'लेखक:' : 'Author:'}</strong>{' '}
                  {activeReviewArticle.authorName} ({activeReviewArticle.city}, {activeReviewArticle.state})
                </span>
                <span>
                  <strong className="text-[#252525]">{isHi ? 'संपादक:' : 'Assigned Editor:'}</strong>{' '}
                  {activeReviewArticle.assignedEditorName ?? (isHi ? 'नियुक्त नहीं (संपादकीय डेस्क)' : 'Unassigned (Editorial Desk)')}
                </span>
                <span>
                  <strong className="text-[#252525]">{isHi ? 'तिथि:' : 'Submitted:'}</strong>{' '}
                  {activeReviewArticle.submittedAt ?? activeReviewArticle.updatedAt}
                </span>
              </div>
              <Button
                size="sm"
                variant={isEditingInline ? 'secondary' : 'outline'}
                onClick={() => setIsEditingInline((prev) => !prev)}
              >
                <FilePenLine className="h-3.5 w-3.5" />
                {isEditingInline
                  ? isHi
                    ? 'पूर्वावलोकन देखें'
                    : 'Preview View'
                  : isHi
                    ? 'लेख संपादित करें'
                    : 'Edit Article'}
              </Button>
            </div>

            {isEditingInline ? (
              <div className="space-y-4">
                <div>
                  <label className="mb-1 block text-xs font-bold text-[#252525]">
                    {isHi ? 'शीर्षक' : 'Headline'}
                  </label>
                  <input
                    type="text"
                    value={editHeadline}
                    onChange={(e) => setEditHeadline(e.target.value)}
                    className="w-full rounded border border-[#D0CCC2] px-3 py-2 text-sm focus:border-[#C62828] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold text-[#252525]">
                    {isHi ? 'श्रेणी' : 'Category'}
                  </label>
                  <select
                    value={editCategory}
                    onChange={(e) => setEditCategory(e.target.value as NewsCategoryId)}
                    className="w-full rounded border border-[#D0CCC2] px-3 py-2 text-sm focus:border-[#C62828] focus:outline-none"
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {pickText(c.label)}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold text-[#252525]">
                    {isHi ? 'संक्षिप्त विवरण' : 'Short Description'}
                  </label>
                  <textarea
                    rows={2}
                    value={editShortDesc}
                    onChange={(e) => setEditShortDesc(e.target.value)}
                    className="w-full rounded border border-[#D0CCC2] px-3 py-2 text-sm focus:border-[#C62828] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold text-[#252525]">
                    {isHi ? 'पूर्ण सामग्री' : 'Article Content'}
                  </label>
                  <textarea
                    rows={7}
                    value={editContent}
                    onChange={(e) => setEditContent(e.target.value)}
                    className="w-full rounded border border-[#D0CCC2] px-3 py-2 text-sm focus:border-[#C62828] focus:outline-none"
                  />
                </div>
                <Button size="md" variant="primary" onClick={handleSaveInlineChanges}>
                  <Save className="h-4 w-4" />
                  {isHi ? 'बदलाव सहेजें' : 'Save Changes'}
                </Button>
              </div>
            ) : (
              <div className="space-y-4">
                <h2 className="hindi-headline text-2xl font-bold text-[#252525]">
                  {activeReviewArticle.headline}
                </h2>
                <p className="text-sm font-medium text-[#4A4A4A]">
                  {activeReviewArticle.shortDescription}
                </p>
                {activeReviewArticle.featuredImage ? (
                  <img
                    src={activeReviewArticle.featuredImage}
                    alt={activeReviewArticle.headline}
                    className="aspect-[16/9] max-h-80 w-full rounded border border-[#E5E2DA] object-cover"
                  />
                ) : null}
                <div className="space-y-3 text-sm leading-relaxed text-[#252525]">
                  {activeReviewArticle.content
                    .split(/\n\s*\n/)
                    .filter(Boolean)
                    .map((p, i) => (
                      <p key={i}>{p}</p>
                    ))}
                </div>
                <ArticleMediaBlock
                  title={activeReviewArticle.headline}
                  additionalImages={activeReviewArticle.additionalImages}
                  videoUrl={activeReviewArticle.videoUrl}
                  sourceLinks={activeReviewArticle.sourceLinks}
                />
              </div>
            )}

            {/* Editorial & Publishing Controls */}
            {activeReviewArticle.status !== 'Published' ? (
              <div className="mt-6 border-t border-[#E5E2DA] pt-5">
                <label
                  htmlFor="sa-feedback-box"
                  className="mb-1.5 block text-xs font-bold text-[#252525]"
                >
                  {isHi
                    ? 'संपादकीय टिप्पणी / सुधार या अस्वीकृति कारण (सुधार/अस्वीकृति के लिए अनिवार्य)'
                    : 'Editorial Feedback / Rejection Reason (Required for corrections or rejection)'}
                </label>
                <textarea
                  id="sa-feedback-box"
                  rows={3}
                  value={feedbackText}
                  onChange={(e) => {
                    setFeedbackText(e.target.value);
                    setFeedbackError('');
                  }}
                  placeholder={
                    isHi
                      ? 'यदि सुधार चाहिए या लेख अस्वीकार करना है तो यहाँ स्पष्ट संदेश लिखें...'
                      : 'Write clear feedback if requesting corrections or rejecting this article...'
                  }
                  className="w-full rounded-md border border-[#D0CCC2] bg-[#FAFAF8] p-3 text-sm focus:border-[#C62828] focus:bg-white focus:outline-none"
                />
                {feedbackError ? (
                  <p className="mt-1 text-xs font-medium text-[#C62828]">{feedbackError}</p>
                ) : null}

                <div className="mt-4 flex flex-wrap gap-2.5">
                  {['Submitted to Editor', 'Under Editorial Review', 'Editor Approved', 'Pending Super Admin Approval'].includes(
                    activeReviewArticle.status,
                  ) ? (
                    <Button size="sm" variant="outline" onClick={handleRequestCorrections}>
                      <AlertTriangle className="h-3.5 w-3.5 text-amber-700" />
                      {isHi ? 'सुधार मांगें' : 'Request Corrections'}
                    </Button>
                  ) : null}
                  <Button size="sm" variant="secondary" onClick={handleRejectFromReview}>
                    <XCircle className="h-3.5 w-3.5" />
                    {isHi ? 'लेख अस्वीकार करें' : 'Reject Article'}
                  </Button>
                  {['Submitted to Editor', 'Under Editorial Review'].includes(
                    activeReviewArticle.status,
                  ) ? (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={async () => {
                        try {
                          await editorApproveReview(activeReviewArticle.id);
                          setFeedbackError('');
                          showToast(
                            isHi
                              ? 'संपादकीय समीक्षा स्वीकृत कर दी गई है।'
                              : 'Editorial review marked as approved.',
                          );
                        } catch (error) {
                          setFeedbackError(
                            error instanceof Error ? error.message : 'Failed to approve review.',
                          );
                        }
                      }}
                    >
                      <CheckCircle2 className="h-3.5 w-3.5 text-emerald-700" />
                      {isHi ? 'संपादकीय स्वीकृति दें' : 'Approve Editorial Review'}
                    </Button>
                  ) : null}
                  <Button
                    size="sm"
                    variant="primary"
                    onClick={async () => {
                      try {
                        await superAdminApproveAndPublish(activeReviewArticle.id);
                        setFeedbackError('');
                        showToast(
                          isHi
                            ? `"${activeReviewArticle.headline}" स्वीकृत होकर पब्लिक वेबसाइट पर प्रकाशित हो गया!`
                            : `"${activeReviewArticle.headline}" approved and published on Mathura Today!`,
                        );
                        setReviewArticleId(null);
                      } catch (error) {
                        setFeedbackError(
                          error instanceof Error ? error.message : 'Failed to publish article.',
                        );
                      }
                    }}
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    {isHi ? 'स्वीकृत कर प्रकाशित करें' : 'Approve & Publish'}
                  </Button>
                </div>
              </div>
            ) : (
              <div className="mt-6 flex justify-end border-t border-[#E5E2DA] pt-4">
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={async () => {
                    await superAdminUnpublishArticle(activeReviewArticle.id);
                    showToast(
                      isHi
                        ? `"${activeReviewArticle.headline}" को पब्लिक वेबसाइट से हटाया गया।`
                        : `"${activeReviewArticle.headline}" has been unpublished.`,
                    );
                  }}
                >
                  {isHi ? 'अप्रकाशित करें' : 'Unpublish'}
                </Button>
              </div>
            )}
          </div>
        </div>
      ) : null}

      {/* OVERVIEW */}
      {!activeReviewArticle && activeTab === 'overview' ? (
        <div className="space-y-6">
          <StatsGrid items={stats} />

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            {/* Pending Article Approvals Summary */}
            <div className="rounded-md border border-[#E5E2DA] bg-white p-4 sm:p-5">
              <div className="mb-3 flex items-center justify-between border-b border-[#E5E2DA] pb-2.5">
                <h2 className="hindi-headline text-lg font-bold text-[#252525]">
                  {isHi
                    ? `अंतिम प्रकाशन हेतु लंबित लेख (${approvalQueue.length})`
                    : `Pending Final Approvals (${approvalQueue.length})`}
                </h2>
                <button
                  type="button"
                  onClick={() => setActiveTab('approvals')}
                  className="text-xs font-bold text-[#C62828] hover:underline cursor-pointer"
                >
                  {isHi ? 'सभी देखें' : 'View All'}
                </button>
              </div>
              {approvalQueue.length === 0 ? (
                <p className="py-6 text-center text-sm text-[#6B6B6B]">
                  {isHi
                    ? 'अभी कोई लेख अंतिम अनुमोदन के लिए लंबित नहीं है।'
                    : 'No articles currently pending final approval.'}
                </p>
              ) : (
                <div className="space-y-3">
                  {approvalQueue.slice(0, 4).map((art) => (
                    <div
                      key={art.id}
                      className="rounded border border-[#E5E2DA] bg-[#FAFAF8] p-3"
                    >
                      <p className="text-sm font-bold text-[#252525]">{art.headline}</p>
                      <p className="mt-1 text-xs text-[#595959]">
                        {isHi ? 'रिपोर्टर:' : 'Author:'} {art.authorName} ·{' '}
                        {isHi ? 'श्रेणी:' : 'Category:'} {getCategoryLabel(art.categoryId)} ·{' '}
                        {isHi ? 'संपादक:' : 'Editor:'} {art.assignedEditorName ?? (isHi ? 'नियुक्त नहीं' : 'Unassigned')}
                      </p>
                      <div className="mt-2.5 flex flex-wrap gap-2">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => openDetailedReview(art)}
                        >
                          <FilePenLine className="h-3.5 w-3.5" />
                          {isHi ? 'समीक्षा / संपादन' : 'Review / Edit'}
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => setPreviewArticle(art)}
                        >
                          <Eye className="h-3.5 w-3.5" />
                          {isHi ? 'पूर्वावलोकन' : 'Preview'}
                        </Button>
                        <Button
                          size="sm"
                          variant="primary"
                          onClick={() => {
                            superAdminApproveAndPublish(art.id);
                            showToast(
                              isHi
                                ? `"${art.headline}" अब पब्लिक वेबसाइट पर प्रकाशित हो गया है।`
                                : `"${art.headline}" is now published on the public website.`,
                            );
                          }}
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          {isHi ? 'स्वीकृत कर प्रकाशित करें' : 'Approve & Publish'}
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Pending Registration Summary */}
            <div className="rounded-md border border-[#E5E2DA] bg-white p-4 sm:p-5">
              <div className="mb-3 flex items-center justify-between border-b border-[#E5E2DA] pb-2.5">
                <h2 className="hindi-headline text-lg font-bold text-[#252525]">
                  {isHi
                    ? `लंबित पंजीकरण आवेदन (${pendingRegistrations.length})`
                    : `Pending Registration Requests (${pendingRegistrations.length})`}
                </h2>
                <button
                  type="button"
                  onClick={() => {
                    setStaffFilter('pending');
                    setStaffSearchQuery('');
                    setActiveTab(pendingEditors.length > 0 ? 'editors' : 'reporters');
                  }}
                  className="text-xs font-bold text-[#C62828] hover:underline cursor-pointer"
                >
                  {isHi ? 'सभी देखें' : 'View All'}
                </button>
              </div>
              {pendingRegistrations.length === 0 ? (
                <p className="py-6 text-center text-sm text-[#6B6B6B]">
                  {isHi ? 'कोई लंबित पंजीकरण आवेदन नहीं है।' : 'No pending registration requests.'}
                </p>
              ) : (
                <div className="space-y-3">
                  {pendingRegistrations.slice(0, 4).map((u) => (
                    <div
                      key={u.id}
                      className="flex flex-wrap items-center justify-between gap-2 rounded border border-[#E5E2DA] bg-[#FAFAF8] p-3"
                    >
                      <div>
                        <p className="text-sm font-bold text-[#252525]">{u.fullName}</p>
                        <p className="text-xs text-[#595959]">
                          {u.role === 'editor'
                            ? isHi
                              ? 'संपादक'
                              : 'Editor'
                            : isHi
                              ? 'रिपोर्टर'
                              : 'Reporter'}{' '}
                          · {u.email}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <Button
                          size="sm"
                          variant="primary"
                          onClick={() => {
                            approveRegistration(u.id);
                            showToast(
                              isHi
                                ? `${u.fullName} का खाता स्वीकृत किया गया।`
                                : `${u.fullName}'s account has been approved.`,
                            );
                          }}
                        >
                          {isHi ? 'स्वीकृत करें' : 'Approve'}
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => {
                            rejectRegistration(u.id);
                            showToast(
                              isHi
                                ? `${u.fullName} का आवेदन अस्वीकृत किया गया।`
                                : `${u.fullName}'s application was rejected.`,
                            );
                          }}
                        >
                          {isHi ? 'अस्वीकार करें' : 'Reject'}
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      ) : null}

      {/* REPORTER SUBMISSIONS */}
      {!activeReviewArticle && activeTab === 'submissions' ? (
        <div className="space-y-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2 className="hindi-headline text-xl font-bold text-[#252525]">
                {isHi ? 'रिपोर्टर समाचार प्रस्तुतियां' : 'Reporter Submissions'}
              </h2>
              <p className="text-xs text-[#595959]">
                {isHi
                  ? 'रिपोर्टरों द्वारा भेजी गई सभी खबरें। सुपर एडमिन किसी भी रिपोर्ट की समीक्षा, संपादन, सुधार अनुरोध या सीधे प्रकाशन कर सकता है।'
                  : 'All reports filed by Reporters. Super Admin can review, edit, request corrections, reject, or approve & publish directly.'}
              </p>
            </div>
            <div className="relative w-full sm:w-80">
              <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#6B6B6B]" />
              <input
                type="search"
                value={articleSearchQuery}
                onChange={(e) => setArticleSearchQuery(e.target.value)}
                placeholder={isHi ? 'शीर्षक, रिपोर्टर, श्रेणी, संपादक या स्थिति खोजें...' : 'Search headline, reporter, category, editor...'}
                className="w-full rounded-md border border-[#D0CCC2] bg-white py-2 pr-8 pl-9 text-xs text-[#252525] focus:border-[#C62828] focus:outline-none"
              />
              {articleSearchQuery ? (
                <button
                  type="button"
                  onClick={() => setArticleSearchQuery('')}
                  aria-label="Clear search"
                  className="absolute top-1/2 right-2.5 -translate-y-1/2 text-[#6B6B6B] hover:text-[#252525] cursor-pointer"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              ) : null}
            </div>
          </div>

          {filteredReporterSubmissions.length === 0 ? (
            <div className="rounded-md border border-[#E5E2DA] bg-white p-8 text-center text-sm text-[#6B6B6B]">
              {articleSearchQuery
                ? isHi
                  ? 'खोज से मेल खाने वाली कोई रिपोर्टर प्रस्तुति नहीं मिली।'
                  : 'No reporter submissions match your search.'
                : isHi
                  ? 'अभी कोई रिपोर्टर प्रस्तुति उपलब्ध नहीं है।'
                  : 'No reporter submissions available.'}
            </div>
          ) : (
            <div className="overflow-x-auto rounded-md border border-[#E5E2DA] bg-white">
              <table className="w-full min-w-[760px] border-collapse text-left text-xs">
                <thead className="border-b border-[#E5E2DA] bg-[#FAFAF8]">
                  <tr>
                    <th className="px-4 py-3 font-bold">{isHi ? 'शीर्षक' : 'Headline'}</th>
                    <th className="px-4 py-3 font-bold">{isHi ? 'रिपोर्टर' : 'Reporter'}</th>
                    <th className="px-4 py-3 font-bold">{isHi ? 'श्रेणी' : 'Category'}</th>
                    <th className="px-4 py-3 font-bold">{isHi ? 'संपादक' : 'Editor'}</th>
                    <th className="px-4 py-3 font-bold">{isHi ? 'तिथि' : 'Date'}</th>
                    <th className="px-4 py-3 font-bold">{isHi ? 'स्थिति' : 'Status'}</th>
                    <th className="px-4 py-3 font-bold">{isHi ? 'कार्रवाई' : 'Actions'}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E5E2DA]">
                  {filteredReporterSubmissions.map((art) => (
                    <tr key={art.id} className="hover:bg-[#FAFAF8]">
                      <td className="px-4 py-3 font-semibold text-[#252525]">{art.headline}</td>
                      <td className="px-4 py-3">{art.authorName}</td>
                      <td className="px-4 py-3">{getCategoryLabel(art.categoryId)}</td>
                      <td className="px-4 py-3">
                        {art.assignedEditorName ?? (isHi ? 'नियुक्त नहीं' : 'Unassigned')}
                      </td>
                      <td className="px-4 py-3 font-[Inter,sans-serif]">
                        {art.submittedAt ?? art.updatedAt}
                      </td>
                      <td className="px-4 py-3">
                        <WorkflowStatusBadge status={art.status} language={language} />
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex flex-wrap gap-1.5">
                          <Button size="sm" variant="outline" onClick={() => openDetailedReview(art)}>
                            <FilePenLine className="h-3.5 w-3.5" />
                            {isHi ? 'समीक्षा / संपादन' : 'Review / Edit'}
                          </Button>
                          {art.status !== 'Published' ? (
                            <Button
                              size="sm"
                              variant="primary"
                              onClick={() => {
                                superAdminApproveAndPublish(art.id);
                                showToast(
                                  isHi
                                    ? `"${art.headline}" स्वीकृत होकर प्रकाशित हो गया!`
                                    : `"${art.headline}" approved and published!`,
                                );
                              }}
                            >
                              <CheckCircle2 className="h-3.5 w-3.5" />
                              {isHi ? 'स्वीकृत कर प्रकाशित करें' : 'Approve & Publish'}
                            </Button>
                          ) : null}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      ) : null}

      {/* MY ARTICLES */}
      {!activeReviewArticle && activeTab === 'my-articles' ? (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="hindi-headline text-xl font-bold text-[#252525]">
              {isHi ? 'मेरे लेख' : 'My Articles'}
            </h2>
            <Button size="sm" onClick={() => setActiveTab('create')}>
              <FilePlus2 className="h-4 w-4" />
              {isHi ? 'नया लेख लिखें' : 'Create New Article'}
            </Button>
          </div>
          {myArticles.length === 0 ? (
            <div className="rounded-md border border-[#E5E2DA] bg-white p-8 text-center text-sm text-[#6B6B6B]">
              {isHi ? 'आपने अभी तक कोई लेख नहीं लिखा है।' : 'You have not written any articles yet.'}
            </div>
          ) : (
            <div className="space-y-3">
              {myArticles.map((art) => (
                <div
                  key={art.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-[#E5E2DA] bg-white p-4"
                >
                  <div>
                    <div className="mb-1 flex items-center gap-2">
                      <span className="text-xs font-bold text-[#C62828]">
                        {getCategoryLabel(art.categoryId)}
                      </span>
                      <WorkflowStatusBadge status={art.status} language={language} />
                    </div>
                    <h3 className="text-sm font-bold text-[#252525]">{art.headline}</h3>
                  </div>
                  <div className="flex gap-2">
                    <Button size="sm" variant="outline" onClick={() => openDetailedReview(art)}>
                      {isHi ? 'समीक्षा / संपादन' : 'Review / Edit'}
                    </Button>
                    <Button size="sm" variant="ghost" onClick={() => setPreviewArticle(art)}>
                      <Eye className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      ) : null}

      {/* CREATE NEW ARTICLE */}
      {!activeReviewArticle && activeTab === 'create' ? (
        <div className="space-y-4">
          <h2 className="hindi-headline text-xl font-bold text-[#252525]">
            {isHi ? 'नया समाचार लेख लिखें' : 'Create New Article'}
          </h2>
          <ArticleForm
            secondaryActionLabel={isHi ? 'ड्राफ्ट सहेजें' : 'Save Draft'}
            primaryActionLabel={isHi ? 'स्वीकृत कर प्रकाशित करें' : 'Approve & Publish'}
            submitError={createSubmitError}
            onSaveSecondary={async (payload) => {
              setCreateSubmitError('');
              const result = await saveArticle(payload, 'Draft');
              if (!result.ok) {
                setCreateSubmitError(result.message);
                return;
              }
              showToast(isHi ? 'लेख ड्राफ्ट के रूप में सहेजा गया।' : 'Article saved as draft.');
              setActiveTab('my-articles');
            }}
            onSavePrimary={async (payload) => {
              setCreateSubmitError('');
              const result = await saveArticle(payload, 'Published');
              if (!result.ok) {
                setCreateSubmitError(result.message);
                return;
              }
              showToast(
                isHi
                  ? 'लेख स्वीकृत होकर पब्लिक वेबसाइट पर प्रकाशित हो गया!'
                  : 'Article approved and published on Mathura Today!',
              );
              setActiveTab('published');
            }}
          />
        </div>
      ) : null}

      {/* ARTICLE APPROVAL REQUESTS */}
      {!activeReviewArticle && activeTab === 'approvals' ? (
        <div className="space-y-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2 className="hindi-headline text-xl font-bold text-[#252525]">
                {isHi ? 'लेख प्रकाशन अनुमोदन अनुरोध' : 'Article Approval Requests'}
              </h2>
              <p className="text-xs text-[#595959]">
                {isHi
                  ? 'रिपोर्टरों द्वारा भेजी गई एवं संपादकों द्वारा आगे भेजी गई सभी लंबित खबरें। सुपर एडमिन सीधे समीक्षा, संपादन और प्रकाशन कर सकता है।'
                  : 'Stories submitted by Reporters or forwarded by Editors. Super Admin can review, edit, reject, or approve & publish directly.'}
              </p>
            </div>
            <div className="relative w-full sm:w-80">
              <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#6B6B6B]" />
              <input
                type="search"
                value={articleSearchQuery}
                onChange={(e) => setArticleSearchQuery(e.target.value)}
                placeholder={isHi ? 'शीर्षक, रिपोर्टर, श्रेणी या स्थिति खोजें...' : 'Search headline, reporter, category...'}
                className="w-full rounded-md border border-[#D0CCC2] bg-white py-2 pr-8 pl-9 text-xs text-[#252525] focus:border-[#C62828] focus:outline-none"
              />
              {articleSearchQuery ? (
                <button
                  type="button"
                  onClick={() => setArticleSearchQuery('')}
                  aria-label="Clear search"
                  className="absolute top-1/2 right-2.5 -translate-y-1/2 text-[#6B6B6B] hover:text-[#252525] cursor-pointer"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              ) : null}
            </div>
          </div>

          {filteredApprovalQueue.length === 0 ? (
            <div className="rounded-md border border-[#E5E2DA] bg-white p-10 text-center text-sm text-[#6B6B6B]">
              {articleSearchQuery
                ? isHi
                  ? 'खोज से मेल खाने वाला कोई लेख नहीं मिला।'
                  : 'No approval requests match your search.'
                : isHi
                  ? 'अंतिम स्वीकृति के लिए कोई लेख लंबित नहीं है।'
                  : 'No articles pending final approval.'}
            </div>
          ) : (
            <div className="space-y-4">
              {filteredApprovalQueue.map((art) => (
                <article
                  key={art.id}
                  className="rounded-md border border-[#E5E2DA] bg-white p-4 shadow-[0_1px_2px_rgba(37,37,37,0.04)] sm:p-5"
                >
                  <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
                    <div className="flex flex-1 gap-4">
                      <img
                        src={art.featuredImage || '/images/news-national.jpg'}
                        alt={art.headline}
                        className="hidden h-24 w-36 shrink-0 rounded border border-[#E5E2DA] object-cover sm:block"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="mb-1.5 flex flex-wrap items-center gap-2">
                          <span className="rounded bg-[#C62828] px-2 py-0.5 text-[11px] font-bold text-white">
                            {getCategoryLabel(art.categoryId)}
                          </span>
                          <WorkflowStatusBadge status={art.status} language={language} />
                        </div>
                        <h3 className="hindi-headline text-lg font-bold text-[#252525]">
                          {art.headline}
                        </h3>
                        <p className="mt-1 line-clamp-2 text-xs text-[#4A4A4A]">
                          {art.shortDescription}
                        </p>
                        <div className="mt-2 flex flex-wrap gap-4 text-xs text-[#595959]">
                          <span>
                            <strong>{isHi ? 'लेखक:' : 'Author:'}</strong> {art.authorName}
                          </span>
                          <span>
                            <strong>{isHi ? 'संपादक:' : 'Editor:'}</strong>{' '}
                            {art.assignedEditorName ?? (isHi ? 'नियुक्त नहीं' : 'Unassigned')}
                          </span>
                          <span>
                            <strong>{isHi ? 'प्रेषित:' : 'Submitted:'}</strong> {art.submittedAt ?? art.updatedAt}
                          </span>
                          {art.videoUrl ? (
                            <span className="font-semibold text-[#C62828]">
                              {isHi ? 'वीडियो संलग्न' : 'Video Attached'}
                            </span>
                          ) : null}
                          {art.sourceLinks.length > 0 ? (
                            <span>
                              {isHi ? `स्रोत लिंक: ${art.sourceLinks.length}` : `Source Links: ${art.sourceLinks.length}`}
                            </span>
                          ) : null}
                        </div>
                      </div>
                    </div>

                    <div className="flex shrink-0 flex-wrap gap-2">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => openDetailedReview(art)}
                      >
                        <FilePenLine className="h-3.5 w-3.5" />
                        {isHi ? 'समीक्षा / संपादन' : 'Review / Edit'}
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => setPreviewArticle(art)}
                      >
                        <Eye className="h-3.5 w-3.5" />
                        {isHi ? 'लेख देखें' : 'Preview Article'}
                      </Button>
                      <Button
                        size="sm"
                        variant="primary"
                        onClick={() => {
                          superAdminApproveAndPublish(art.id);
                          showToast(
                            isHi
                              ? `"${art.headline}" स्वीकृत होकर Mathura Today मुख्य वेबसाइट पर प्रकाशित हो गया!`
                              : `"${art.headline}" has been approved and published on Mathura Today!`,
                          );
                        }}
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        {isHi ? 'अंतिम स्वीकृति व प्रकाशन' : 'Final Approve & Publish'}
                      </Button>
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={() => {
                          setRejectModalArticle(art);
                          setRejectReason('');
                          setRejectError('');
                        }}
                      >
                        <XCircle className="h-3.5 w-3.5" />
                        {isHi ? 'अस्वीकार करें' : 'Reject'}
                      </Button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      ) : null}

      {/* PUBLISHED ARTICLES */}
      {!activeReviewArticle && activeTab === 'published' ? (
        <div className="space-y-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <h2 className="hindi-headline text-xl font-bold text-[#252525]">
              {isHi ? `प्रकाशित समाचार (${filteredPublishedArticles.length})` : `Published Articles (${filteredPublishedArticles.length})`}
            </h2>
            <div className="relative w-full sm:w-80">
              <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#6B6B6B]" />
              <input
                type="search"
                value={articleSearchQuery}
                onChange={(e) => setArticleSearchQuery(e.target.value)}
                placeholder={isHi ? 'शीर्षक, लेखक, श्रेणी या शहर खोजें...' : 'Search headline, author, category, city...'}
                className="w-full rounded-md border border-[#D0CCC2] bg-white py-2 pr-8 pl-9 text-xs text-[#252525] focus:border-[#C62828] focus:outline-none"
              />
              {articleSearchQuery ? (
                <button
                  type="button"
                  onClick={() => setArticleSearchQuery('')}
                  aria-label="Clear search"
                  className="absolute top-1/2 right-2.5 -translate-y-1/2 text-[#6B6B6B] hover:text-[#252525] cursor-pointer"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              ) : null}
            </div>
          </div>
          <div className="overflow-x-auto rounded-md border border-[#E5E2DA] bg-white">
            <table className="w-full min-w-[680px] border-collapse text-left text-xs">
              <thead className="border-b border-[#E5E2DA] bg-[#FAFAF8]">
                <tr>
                  <th className="px-4 py-3 font-bold">{isHi ? 'शीर्षक' : 'Headline'}</th>
                  <th className="px-4 py-3 font-bold">{isHi ? 'श्रेणी' : 'Category'}</th>
                  <th className="px-4 py-3 font-bold">{isHi ? 'लेखक' : 'Author'}</th>
                  <th className="px-4 py-3 font-bold">{isHi ? 'प्रकाशन तिथि' : 'Published At'}</th>
                  <th className="px-4 py-3 font-bold">{isHi ? 'स्थिति' : 'Status'}</th>
                  <th className="px-4 py-3 font-bold">{isHi ? 'कार्रवाई' : 'Actions'}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5E2DA]">
                {filteredPublishedArticles.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-4 py-8 text-center text-sm text-[#6B6B6B]">
                      {articleSearchQuery
                        ? isHi
                          ? 'खोज से मेल खाने वाला कोई प्रकाशित लेख नहीं मिला।'
                          : 'No published articles match your search.'
                        : isHi
                          ? 'अभी कोई प्रकाशित लेख उपलब्ध नहीं है।'
                          : 'No published articles yet.'}
                    </td>
                  </tr>
                ) : (
                  filteredPublishedArticles.map((art) => (
                    <tr key={art.id}>
                      <td className="px-4 py-3 font-semibold text-[#252525]">{art.headline}</td>
                      <td className="px-4 py-3">{getCategoryLabel(art.categoryId)}</td>
                      <td className="px-4 py-3">{art.authorName}</td>
                      <td className="px-4 py-3 font-[Inter,sans-serif]">{art.publishedAt ?? art.updatedAt}</td>
                      <td className="px-4 py-3">
                        <WorkflowStatusBadge status={art.status} language={language} />
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex gap-2">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => setPreviewArticle(art)}
                          >
                            {isHi ? 'पूर्वावलोकन' : 'Preview'}
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => {
                              superAdminUnpublishArticle(art.id);
                              showToast(
                                isHi
                                  ? `"${art.headline}" को पब्लिक वेबसाइट से हटाया गया।`
                                  : `"${art.headline}" has been unpublished.`,
                              );
                            }}
                          >
                            {isHi ? 'अप्रकाशित करें' : 'Unpublish'}
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      ) : null}

      {/* MANAGE EDITORS / REPORTERS */}
      {!activeReviewArticle && (activeTab === 'editors' || activeTab === 'reporters') ? (
        <div className="space-y-4">
          <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <div>
              <h2 className="hindi-headline text-xl font-bold text-[#252525]">
                {activeTab === 'editors'
                  ? isHi
                    ? 'संपादक प्रबंधन'
                    : 'Manage Editors'
                  : isHi
                    ? 'रिपोर्टर प्रबंधन'
                    : 'Manage Reporters'}
              </h2>
              <p className="text-xs text-[#595959]">
                {activeTab === 'editors'
                  ? isHi
                    ? 'सभी संपादक, नए पंजीकरण अनुरोध और निलंबित खाते प्रबंधित करें।'
                    : 'Search editors, review pending registration requests, and manage suspended accounts.'
                  : isHi
                    ? 'सभी रिपोर्टर, नए पंजीकरण अनुरोध और निलंबित खाते प्रबंधित करें।'
                    : 'Search reporters, review pending registration requests, and manage suspended accounts.'}
              </p>
            </div>

            {/* Dynamic Multi-Field Search Bar */}
            <div className="relative w-full md:w-80">
              <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#6B6B6B]" />
              <input
                type="search"
                value={staffSearchQuery}
                onChange={(e) => setStaffSearchQuery(e.target.value)}
                placeholder={
                  isHi
                    ? 'नाम, ईमेल, फ़ोन, शहर, स्थिति से खोजें...'
                    : 'Search by name, email, phone, city, status...'
                }
                className="w-full rounded-md border border-[#D0CCC2] bg-white py-2 pr-8 pl-9 text-xs text-[#252525] focus:border-[#C62828] focus:outline-none"
              />
              {staffSearchQuery ? (
                <button
                  type="button"
                  onClick={() => setStaffSearchQuery('')}
                  aria-label="Clear search"
                  className="absolute top-1/2 right-2.5 -translate-y-1/2 text-[#6B6B6B] hover:text-[#252525] cursor-pointer"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              ) : null}
            </div>
          </div>

          {/* Toggle Pills: All | Requests | Approved | Suspended */}
          <div className="flex flex-wrap gap-2">
            {(
              [
                {
                  id: 'all',
                  label: isHi ? 'सभी' : 'All',
                  count: staffCounts.all,
                },
                {
                  id: 'pending',
                  label: isHi ? 'अनुरोध (लंबित)' : 'Requests',
                  count: staffCounts.pending,
                },
                {
                  id: 'approved',
                  label: isHi ? 'स्वीकृत / सक्रिय' : 'Approved',
                  count: staffCounts.approved,
                },
                {
                  id: 'rejected',
                  label: isHi ? 'सस्पेंडेड / अस्वीकृत' : 'Suspended',
                  count: staffCounts.rejected,
                },
              ] as const
            ).map((pill) => {
              const isSelected = staffFilter === pill.id;
              return (
                <button
                  key={pill.id}
                  type="button"
                  onClick={() => setStaffFilter(pill.id)}
                  className={`inline-flex items-center gap-1.5 rounded-md border px-3.5 py-1.5 text-xs font-bold transition-colors cursor-pointer ${
                    isSelected
                      ? 'border-[#C62828] bg-[#C62828] text-white'
                      : 'border-[#D0CCC2] bg-white text-[#252525] hover:border-[#C62828] hover:text-[#C62828]'
                  }`}
                >
                  <span>{pill.label}</span>
                  <span
                    className={`rounded-full px-1.5 py-0.5 font-[Inter,sans-serif] text-[11px] ${
                      isSelected ? 'bg-white/20 text-white' : 'bg-[#F3F1EC] text-[#4A4A4A]'
                    }`}
                  >
                    {pill.count}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="overflow-x-auto rounded-md border border-[#E5E2DA] bg-white">
            <table className="w-full min-w-[760px] border-collapse text-left text-xs">
              <thead className="border-b border-[#E5E2DA] bg-[#FAFAF8]">
                <tr>
                  <th className="px-4 py-3 font-bold">{isHi ? 'नाम' : 'Name'}</th>
                  <th className="px-4 py-3 font-bold">{isHi ? 'ईमेल' : 'Email'}</th>
                  <th className="px-4 py-3 font-bold">{isHi ? 'फ़ोन' : 'Phone'}</th>
                  <th className="px-4 py-3 font-bold">{isHi ? 'स्थान' : 'Location'}</th>
                  <th className="px-4 py-3 font-bold">{isHi ? 'तिथि' : 'Registered'}</th>
                  <th className="px-4 py-3 font-bold">{isHi ? 'स्थिति' : 'Status'}</th>
                  <th className="px-4 py-3 font-bold">{isHi ? 'कार्रवाई' : 'Actions'}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5E2DA]">
                {filteredStaffList.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-4 py-8 text-center text-sm text-[#6B6B6B]">
                      {staffSearchQuery
                        ? isHi
                          ? 'खोज से मेल खाने वाला कोई उपयोगकर्ता नहीं मिला।'
                          : 'No matching users found.'
                        : staffFilter === 'pending'
                          ? isHi
                            ? 'कोई लंबित पंजीकरण अनुरोध नहीं है।'
                            : 'No pending registration requests.'
                          : staffFilter === 'rejected'
                            ? isHi
                              ? 'कोई सस्पेंडेड या अस्वीकृत खाता नहीं है।'
                              : 'No suspended or rejected accounts.'
                            : isHi
                              ? 'कोई खाता उपलब्ध नहीं है।'
                              : 'No accounts found.'}
                    </td>
                  </tr>
                ) : (
                  filteredStaffList.map((u) => (
                    <tr key={u.id} className="hover:bg-[#FAFAF8]">
                      <td className="px-4 py-3 font-semibold text-[#252525]">{u.fullName}</td>
                      <td className="px-4 py-3 font-[Inter,sans-serif]">{u.email}</td>
                      <td className="px-4 py-3 font-[Inter,sans-serif]">{u.phone}</td>
                      <td className="px-4 py-3">
                        {u.city || u.state
                          ? `${u.city ?? ''}${u.city && u.state ? ', ' : ''}${u.state ?? ''}`
                          : '—'}
                      </td>
                      <td className="px-4 py-3 font-[Inter,sans-serif] text-[#595959]">
                        {u.registeredAt}
                      </td>
                      <td className="px-4 py-3">
                        <AccountStatusBadge status={u.status} language={language} />
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex flex-wrap gap-2">
                          <Button size="sm" variant="outline" onClick={() => setViewUser(u)}>
                            {isHi ? 'विवरण' : 'Details'}
                          </Button>
                          {u.status === 'pending' ? (
                            <>
                              <Button
                                size="sm"
                                variant="primary"
                                onClick={() => {
                                  approveRegistration(u.id);
                                  showToast(
                                    isHi
                                      ? `${u.fullName} को स्वीकृत किया गया।`
                                      : `${u.fullName} has been approved.`,
                                  );
                                }}
                              >
                                {isHi ? 'स्वीकृत करें' : 'Approve'}
                              </Button>
                              <Button
                                size="sm"
                                variant="ghost"
                                onClick={() => {
                                  rejectRegistration(u.id);
                                  showToast(
                                    isHi
                                      ? `${u.fullName} का आवेदन अस्वीकृत किया गया।`
                                      : `${u.fullName}'s application was rejected.`,
                                  );
                                }}
                              >
                                {isHi ? 'अस्वीकार करें' : 'Reject'}
                              </Button>
                            </>
                          ) : u.status === 'approved' ? (
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => {
                                setUserAccountStatus(u.id, 'rejected');
                                showToast(
                                  isHi
                                    ? `${u.fullName} को निष्क्रिय किया गया।`
                                    : `${u.fullName} has been suspended.`,
                                );
                              }}
                            >
                              {isHi ? 'निष्क्रिय करें' : 'Suspend'}
                            </Button>
                          ) : (
                            <Button
                              size="sm"
                              variant="primary"
                              onClick={() => {
                                setUserAccountStatus(u.id, 'approved');
                                showToast(
                                  isHi
                                    ? `${u.fullName} को सक्रिय किया गया।`
                                    : `${u.fullName} has been activated.`,
                                );
                              }}
                            >
                              {isHi ? 'सक्रिय करें' : 'Activate'}
                            </Button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      ) : null}

      {/* NEWS CATEGORIES */}
      {!activeReviewArticle && activeTab === 'categories' ? (
        <div className="space-y-5">
          <h2 className="hindi-headline text-xl font-bold text-[#252525]">
            {isHi ? 'समाचार श्रेणियां' : 'News Categories'}
          </h2>

          <form
            onSubmit={handleAddCategory}
            className="flex flex-wrap items-end gap-3 rounded-md border border-[#E5E2DA] bg-white p-4"
          >
            <div>
              <label htmlFor="cat-hi" className="mb-1 block text-xs font-semibold text-[#252525]">
                {isHi ? 'श्रेणी नाम (हिंदी)' : 'Category Name (Hindi)'}
              </label>
              <input
                id="cat-hi"
                type="text"
                value={newCatHi}
                onChange={(e) => setNewCatHi(e.target.value)}
                placeholder={isHi ? 'उदा. स्वास्थ्य' : 'e.g. स्वास्थ्य'}
                className="rounded border border-[#D0CCC2] px-3 py-1.5 text-sm focus:border-[#C62828] focus:outline-none"
              />
            </div>
            <div>
              <label htmlFor="cat-en" className="mb-1 block text-xs font-semibold text-[#252525]">
                {isHi ? 'श्रेणी नाम (अंग्रेज़ी)' : 'Category Name (English)'}
              </label>
              <input
                id="cat-en"
                type="text"
                value={newCatEn}
                onChange={(e) => setNewCatEn(e.target.value)}
                placeholder="e.g. Health"
                className="rounded border border-[#D0CCC2] px-3 py-1.5 text-sm focus:border-[#C62828] focus:outline-none"
              />
            </div>
            <Button type="submit" size="md">
              <Plus className="h-4 w-4" />
              {isHi ? 'श्रेणी जोड़ें' : 'Add Category'}
            </Button>
          </form>

          {categoryError ? (
            <div
              role="alert"
              className="rounded-md border border-[#C62828]/40 bg-[#FDF1F1] p-3 text-xs font-medium text-[#C62828]"
            >
              {categoryError}
            </div>
          ) : null}

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-3">
            {categories.map((cat) => (
              <div
                key={cat.id}
                className="flex items-center justify-between gap-2 rounded-md border border-[#E5E2DA] bg-white p-3.5"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-bold text-[#252525]">{cat.label.hi}</p>
                  <p className="truncate font-[Inter,sans-serif] text-xs text-[#6B6B6B]">{cat.label.en}</p>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <span className="rounded bg-[#F3F1EC] px-2 py-0.5 font-[Inter,sans-serif] text-[11px] text-[#595959]">
                    {cat.slug}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleDeleteCategory(cat.id, isHi ? cat.label.hi : cat.label.en)}
                    aria-label={isHi ? `${cat.label.hi} श्रेणी हटाएं` : `Delete ${cat.label.en} category`}
                    title={isHi ? 'श्रेणी हटाएं' : 'Delete category'}
                    className="rounded p-1.5 text-[#6B6B6B] transition-colors hover:bg-[#FDF1F1] hover:text-[#C62828] cursor-pointer"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : null}

      {/* Applicant Details Modal */}
      {viewUser ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
          role="dialog"
          aria-modal="true"
          onClick={() => setViewUser(null)}
        >
          <div
            className="w-full max-w-lg rounded-lg border border-[#E5E2DA] bg-white p-5 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[#E5E2DA] pb-3">
              <h3 className="hindi-headline text-lg font-bold text-[#252525]">
                {isHi ? 'आवेदक विवरण' : 'Applicant Details'}
              </h3>
              <button
                type="button"
                onClick={() => setViewUser(null)}
                className="rounded p-1 text-[#4A4A4A] hover:bg-[#F3F1EC] cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="mt-4 space-y-2.5 text-sm">
              {viewUser.profileImage ? (
                <img
                  src={viewUser.profileImage}
                  alt={viewUser.fullName}
                  className="h-16 w-16 rounded-md border border-[#E5E2DA] object-cover"
                />
              ) : null}
              <p>
                <strong>{isHi ? 'नाम:' : 'Name:'}</strong> {viewUser.fullName}
              </p>
              <p>
                <strong>{isHi ? 'भूमिका:' : 'Role:'}</strong>{' '}
                {viewUser.role === 'editor'
                  ? isHi
                    ? 'संपादक'
                    : 'Editor'
                  : isHi
                    ? 'रिपोर्टर'
                    : 'Reporter'}
              </p>
              <p>
                <strong>{isHi ? 'ईमेल:' : 'Email:'}</strong> {viewUser.email}
              </p>
              <p>
                <strong>{isHi ? 'फ़ोन:' : 'Phone:'}</strong> {viewUser.phone}
              </p>
              {viewUser.city || viewUser.state ? (
                <p>
                  <strong>{isHi ? 'स्थान:' : 'Location:'}</strong> {viewUser.city}, {viewUser.state}
                </p>
              ) : null}
              <p>
                <strong>{isHi ? 'पंजीकरण तिथि:' : 'Registered Date:'}</strong> {viewUser.registeredAt}
              </p>
              <p>
                <strong>{isHi ? 'परिचय:' : 'Bio:'}</strong> {viewUser.bio ?? '—'}
              </p>
              <div className="pt-1">
                <AccountStatusBadge status={viewUser.status} language={language} />
              </div>
            </div>
          </div>
        </div>
      ) : null}

      {/* Mandatory Rejection Reason Modal */}
      {rejectModalArticle ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
          role="dialog"
          aria-modal="true"
          onClick={() => setRejectModalArticle(null)}
        >
          <form
            onSubmit={handleConfirmRejectArticle}
            className="w-full max-w-md rounded-lg border border-[#E5E2DA] bg-white p-5 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[#E5E2DA] pb-3">
              <div className="flex items-center gap-2 text-[#C62828]">
                <ShieldCheck className="h-5 w-5" />
                <h3 className="text-base font-bold">
                  {isHi ? 'लेख अस्वीकार करें (कारण अनिवार्य)' : 'Reject Article (Mandatory Reason)'}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setRejectModalArticle(null)}
                className="rounded p-1 text-[#4A4A4A] hover:bg-[#F3F1EC] cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <p className="mt-3 text-xs font-semibold text-[#252525]">
              {rejectModalArticle.headline}
            </p>
            <label
              htmlFor="sa-reject-reason"
              className="mt-3 mb-1.5 block text-xs font-semibold text-[#4A4A4A]"
            >
              {isHi ? 'अस्वीकृति कारण (अनिवार्य) *' : 'Rejection Reason (Required) *'}
            </label>
            <textarea
              id="sa-reject-reason"
              rows={3}
              value={rejectReason}
              onChange={(e) => {
                setRejectReason(e.target.value);
                setRejectError('');
              }}
              placeholder={
                isHi
                  ? 'संपादक और रिपोर्टर के लिए स्पष्ट कारण लिखें...'
                  : 'Write a clear reason for the Editor and Reporter...'
              }
              className="w-full rounded border border-[#D0CCC2] p-2.5 text-sm focus:border-[#C62828] focus:outline-none"
            />
            {rejectError ? <p className="mt-1 text-xs text-[#C62828]">{rejectError}</p> : null}
            <div className="mt-4 flex justify-end gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setRejectModalArticle(null)}
              >
                {isHi ? 'रद्द करें' : 'Cancel'}
              </Button>
              <Button type="submit" variant="primary" size="sm">
                {isHi ? 'अस्वीकार करें' : 'Reject'}
              </Button>
            </div>
          </form>
        </div>
      ) : null}

      <ArticlePreviewModal
        article={previewArticle}
        onClose={() => setPreviewArticle(null)}
      />
    </WorkspaceLayout>
  );
}
