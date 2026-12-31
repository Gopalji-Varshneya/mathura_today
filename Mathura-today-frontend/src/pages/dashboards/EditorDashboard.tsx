import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  Eye,
  FilePenLine,
  FilePlus2,
  FileText,
  Inbox,
  LayoutDashboard,
  LogOut,
  Save,
  Send,
  SendHorizontal,
  XCircle,
} from 'lucide-react';
import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ArticleForm } from '../../components/dashboard/ArticleForm';
import { ArticlePreviewModal } from '../../components/dashboard/ArticlePreviewModal';
import { StatsGrid, type StatItem } from '../../components/dashboard/StatsGrid';
import { WorkspaceSkeleton } from '../../components/dashboard/WorkspaceSkeleton';
import { WorkflowStatusBadge } from '../../components/dashboard/StatusBadge';
import {
  WorkspaceLayout,
  type WorkspaceNavItem,
} from '../../components/dashboard/WorkspaceLayout';
import { Button } from '../../components/ui/Button';
import { useLanguage } from '../../context/language-context';
import { useNewsroom } from '../../context/newsroom-context';
import type { NewsCategoryId, NewsroomArticle } from '../../types/news';

type EditorTab =
  | 'overview'
  | 'submissions'
  | 'my-articles'
  | 'create'
  | 'changes-requested'
  | 'forwarded';

const VALID_EDITOR_TABS: EditorTab[] = [
  'overview',
  'submissions',
  'my-articles',
  'create',
  'changes-requested',
  'forwarded',
];

/**
 * Dedicated Editor Workspace (/dashboard/editor).
 * Supports reviewing & editing Reporter submissions, requesting corrections with mandatory feedback,
 * editorial approval, and forwarding to Super Admin.
 */
export function EditorDashboard() {
  const { language, pickText } = useLanguage();
  const isHi = language === 'hi';
  const {
    currentUser,
    articles,
    categories,
    isWorkspaceLoading,
    saveArticle,
    editorUpdateArticle,
    editorRequestCorrections,
    editorRejectArticle,
    editorApproveReview,
    editorForwardToSuperAdmin,
    fetchArticleById,
  } = useNewsroom();

  const [searchParams, setSearchParams] = useSearchParams();
  const rawTab = searchParams.get('tab') as EditorTab | null;
  const activeTab: EditorTab = rawTab && VALID_EDITOR_TABS.includes(rawTab) ? rawTab : 'overview';
  const setActiveTab = (tab: EditorTab) => {
    setSearchParams(tab === 'overview' ? {} : { tab }, { replace: true });
  };
  const [reviewArticleId, setReviewArticleId] = useState<string | null>(null);
  const [isEditingInline, setIsEditingInline] = useState(false);
  const [editHeadline, setEditHeadline] = useState('');
  const [editShortDesc, setEditShortDesc] = useState('');
  const [editContent, setEditContent] = useState('');
  const [editCategory, setEditCategory] = useState<NewsCategoryId>('uttar-pradesh');
  const [feedbackText, setFeedbackText] = useState('');
  const [feedbackError, setFeedbackError] = useState('');
  const [previewArticle, setPreviewArticle] = useState<NewsroomArticle | null>(null);
  const [toastMsg, setToastMsg] = useState('');
  const [createSubmitError, setCreateSubmitError] = useState('');

  const showToast = (msg: string) => {
    setToastMsg(msg);
    window.setTimeout(() => setToastMsg(''), 3500);
  };

  const reporterSubmissions = articles.filter((a) => a.authorRole === 'reporter' && a.status !== 'Draft');
  const newSubmissions = reporterSubmissions.filter((a) => a.status === 'Submitted to Editor');
  const underReview = articles.filter(
    (a) => a.status === 'Under Editorial Review' || a.status === 'Editor Approved',
  );
  const changesRequestedList = articles.filter((a) => a.status === 'Changes Requested');
  const forwardedArticles = articles.filter((a) =>
    ['Pending Super Admin Approval', 'Published', 'Super Admin Rejected'].includes(a.status),
  );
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
    { id: 'my-articles', label: isHi ? 'मेरे लेख' : 'My Articles', icon: <FileText className="h-4 w-4" /> },
    { id: 'create', label: isHi ? 'नया लेख लिखें' : 'Create New Article', icon: <FilePlus2 className="h-4 w-4" /> },
    {
      id: 'changes-requested',
      label: isHi ? 'सुधार हेतु भेजे गए' : 'Changes Requested',
      icon: <AlertTriangle className="h-4 w-4" />,
      badgeCount: changesRequestedList.length,
    },
    { id: 'forwarded', label: isHi ? 'फॉरवर्ड किए गए लेख' : 'Forwarded Articles', icon: <SendHorizontal className="h-4 w-4" /> },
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
      label: isHi ? 'नई प्रस्तुतियां' : 'New Submissions',
      value: newSubmissions.length,
      icon: <Inbox className="h-5 w-5" />,
      accent: 'red',
    },
    {
      label: isHi ? 'समीक्षाधीन' : 'Under Review',
      value: underReview.length,
      icon: <FilePenLine className="h-5 w-5" />,
      accent: 'amber',
    },
    {
      label: isHi ? 'सुपर एडमिन को भेजे गए' : 'Forwarded to Super Admin',
      value: forwardedArticles.length,
      icon: <SendHorizontal className="h-5 w-5" />,
      accent: 'emerald',
    },
  ];

  const getCategoryLabel = (categoryId: string) => {
    const found = categories.find((c) => c.id === categoryId);
    return found ? pickText(found.label) : categoryId;
  };

  const openDetailedReview = (art: NewsroomArticle, startEditing = false) => {
    setReviewArticleId(art.id);
    setEditHeadline(art.headline);
    setEditShortDesc(art.shortDescription);
    setEditContent(art.content);
    setEditCategory(art.categoryId);
    setIsEditingInline(startEditing);
    setFeedbackText(art.editorFeedback ?? '');
    setFeedbackError('');
    if ((art.additionalImagesCount ?? 0) > art.additionalImages.length || art.videoUrl === '__HAS_UPLOADED_VIDEO__') {
      void fetchArticleById(art.id);
    }
    if (art.status === 'Submitted to Editor') {
      editorUpdateArticle(art.id, {}, 'Under Editorial Review');
    }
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
        activeReviewArticle.status === 'Submitted to Editor'
          ? 'Under Editorial Review'
          : activeReviewArticle.status,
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

  const handleRejectArticle = async () => {
    if (!activeReviewArticle) return;
    if (feedbackText.trim().length < 8) {
      setFeedbackError(
        isHi
          ? 'लेख अस्वीकार करने से पहले ऊपर फीडबैक बॉक्स में स्पष्ट कारण लिखें।'
          : 'Please write a clear rejection reason (at least 8 characters) in the feedback box above.',
      );
      return;
    }
    try {
      await editorRejectArticle(activeReviewArticle.id, feedbackText);
      setFeedbackError('');
      showToast(isHi ? 'लेख अस्वीकार कर दिया गया है।' : 'Article has been rejected.');
    } catch (error) {
      setFeedbackError(error instanceof Error ? error.message : 'Failed to reject article.');
    }
  };

  return (
    <WorkspaceLayout
      role="editor"
      workspaceTitle={isHi ? 'संपादक कार्यक्षेत्र' : 'Editor Workspace'}
      workspaceSubtitle={
        isHi
          ? 'रिपोर्टर समाचार समीक्षा, संपादन एवं प्रकाशन अनुमोदन'
          : 'Reporter story review, editing & publishing approval'
      }
      navItems={navItems}
      activeTab={activeTab}
      onSelectTab={(tab) => {
        setActiveTab(tab as EditorTab);
        setReviewArticleId(null);
      }}
    >
      {toastMsg ? (
        <div
          role="status"
          className="mb-4 flex items-center justify-between rounded-md border border-emerald-300 bg-emerald-50 px-4 py-2.5 text-xs font-semibold text-emerald-900"
        >
          <span>{toastMsg}</span>
          <button
            type="button"
            onClick={() => setToastMsg('')}
            className="text-emerald-800 hover:underline cursor-pointer"
          >
            {isHi ? 'बंद करें' : 'Close'}
          </button>
        </div>
      ) : null}

      {isWorkspaceLoading && articles.length === 0 ? (
        <WorkspaceSkeleton />
      ) : null}

      {/* DETAILED EDITORIAL REVIEW VIEW */}
      {!(isWorkspaceLoading && articles.length === 0) && activeReviewArticle ? (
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
            <WorkflowStatusBadge status={activeReviewArticle.status} language={language} />
          </div>

          <div className="rounded-md border border-[#E5E2DA] bg-white p-5 sm:p-6">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-[#E5E2DA] pb-3">
              <div className="text-xs text-[#595959]">
                <span className="font-bold text-[#252525]">{isHi ? 'रिपोर्टर:' : 'Reporter:'}</span>{' '}
                {activeReviewArticle.authorName} · {activeReviewArticle.city},{' '}
                {activeReviewArticle.state} · {activeReviewArticle.submittedAt ?? activeReviewArticle.updatedAt}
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
              </div>
            )}

            {/* Editorial Decision & Feedback Box */}
            {activeReviewArticle.status !== 'Published' ? (
            <div className="mt-6 border-t border-[#E5E2DA] pt-5">
              <label
                htmlFor="editor-feedback-box"
                className="mb-1.5 block text-xs font-bold text-[#252525]"
              >
                {isHi
                  ? 'संपादकीय टिप्पणी / सुधार निर्देश (सुधार या अस्वीकृति के लिए अनिवार्य)'
                  : 'Editorial Feedback / Instructions (Required for corrections or rejection)'}
              </label>
              <textarea
                id="editor-feedback-box"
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
                <Button size="sm" variant="outline" onClick={handleRequestCorrections}>
                  <AlertTriangle className="h-3.5 w-3.5 text-amber-700" />
                  {isHi ? 'सुधार मांगें' : 'Request Corrections'}
                </Button>
                <Button size="sm" variant="secondary" onClick={handleRejectArticle}>
                  <XCircle className="h-3.5 w-3.5" />
                  {isHi ? 'लेख अस्वीकार करें' : 'Reject Article'}
                </Button>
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
                      setFeedbackError(error instanceof Error ? error.message : 'Failed to approve review.');
                    }
                  }}
                >
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-700" />
                  {isHi ? 'संपादकीय स्वीकृति दें' : 'Approve Editorial Review'}
                </Button>
                <Button
                  size="sm"
                  variant="primary"
                  onClick={async () => {
                    try {
                      await editorForwardToSuperAdmin(activeReviewArticle.id);
                      setFeedbackError('');
                      showToast(
                        isHi
                          ? 'लेख अंतिम प्रकाशन अनुमोदन के लिए सुपर एडमिन को भेज दिया गया है।'
                          : 'Article forwarded to Super Admin for final approval.',
                      );
                    } catch (error) {
                      setFeedbackError(error instanceof Error ? error.message : 'Failed to forward article.');
                    }
                  }}
                >
                  <Send className="h-3.5 w-3.5" />
                  {isHi ? 'सुपर एडमिन को भेजें' : 'Forward to Super Admin'}
                </Button>
              </div>
            </div>
            ) : null}
          </div>
        </div>
      ) : null}

      {/* OVERVIEW */}
      {!(isWorkspaceLoading && articles.length === 0) && !activeReviewArticle && activeTab === 'overview' ? (
        <div className="space-y-6">
          <StatsGrid items={stats} />

          <div className="rounded-md border border-[#E5E2DA] bg-white p-4 sm:p-5">
            <div className="mb-3 flex items-center justify-between border-b border-[#E5E2DA] pb-2.5">
              <h2 className="hindi-headline text-lg font-bold text-[#252525]">
                {isHi ? 'ताज़ा रिपोर्टर प्रस्तुतियां' : 'Incoming Reporter Submissions'}
              </h2>
              <button
                type="button"
                onClick={() => setActiveTab('submissions')}
                className="text-xs font-bold text-[#C62828] hover:underline cursor-pointer"
              >
                {isHi ? 'सभी देखें' : 'View All'}
              </button>
            </div>
            {reporterSubmissions.length === 0 ? (
              <p className="py-6 text-center text-sm text-[#6B6B6B]">
                {isHi ? 'अभी कोई रिपोर्टर प्रस्तुति उपलब्ध नहीं है।' : 'No reporter submissions yet.'}
              </p>
            ) : (
              <div className="space-y-3">
                {reporterSubmissions.slice(0, 4).map((art) => (
                  <div
                    key={art.id}
                    className="flex flex-wrap items-center justify-between gap-3 rounded border border-[#E5E2DA] bg-[#FAFAF8] p-3"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="mb-1 flex flex-wrap items-center gap-2">
                        <span className="text-[11px] font-bold text-[#C62828]">
                          {getCategoryLabel(art.categoryId)}
                        </span>
                        <WorkflowStatusBadge status={art.status} language={language} />
                      </div>
                      <p className="text-sm font-bold text-[#252525]">{art.headline}</p>
                      <p className="text-xs text-[#595959]">
                        {isHi ? 'रिपोर्टर:' : 'Reporter:'} {art.authorName} · {art.submittedAt ?? art.updatedAt}
                      </p>
                    </div>
                    <Button size="sm" variant="primary" onClick={() => openDetailedReview(art)}>
                      {isHi ? 'विवरण देखें' : 'View Details'}
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      ) : null}

      {/* REPORTER SUBMISSIONS */}
      {!(isWorkspaceLoading && articles.length === 0) && !activeReviewArticle && activeTab === 'submissions' ? (
        <div className="space-y-4">
          <h2 className="hindi-headline text-xl font-bold text-[#252525]">
            {isHi ? 'रिपोर्टर समाचार प्रस्तुतियां' : 'Reporter Submissions'}
          </h2>

          {reporterSubmissions.length === 0 ? (
            <div className="rounded-md border border-[#E5E2DA] bg-white p-8 text-center text-sm text-[#6B6B6B]">
              {isHi ? 'अभी कोई रिपोर्टर प्रस्तुति उपलब्ध नहीं है।' : 'No reporter submissions available.'}
            </div>
          ) : (
            <div className="overflow-x-auto rounded-md border border-[#E5E2DA] bg-white">
              <table className="w-full min-w-[700px] border-collapse text-left text-xs">
                <thead className="border-b border-[#E5E2DA] bg-[#FAFAF8]">
                  <tr>
                    <th className="px-4 py-3 font-bold">{isHi ? 'शीर्षक' : 'Headline'}</th>
                    <th className="px-4 py-3 font-bold">{isHi ? 'रिपोर्टर' : 'Reporter'}</th>
                    <th className="px-4 py-3 font-bold">{isHi ? 'श्रेणी' : 'Category'}</th>
                    <th className="px-4 py-3 font-bold">{isHi ? 'तिथि' : 'Date'}</th>
                    <th className="px-4 py-3 font-bold">{isHi ? 'स्थिति' : 'Status'}</th>
                    <th className="px-4 py-3 font-bold">{isHi ? 'कार्रवाई' : 'Action'}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E5E2DA]">
                  {reporterSubmissions.map((art) => (
                    <tr key={art.id} className="hover:bg-[#FAFAF8]">
                      <td className="px-4 py-3 font-semibold text-[#252525]">{art.headline}</td>
                      <td className="px-4 py-3">{art.authorName}</td>
                      <td className="px-4 py-3">{getCategoryLabel(art.categoryId)}</td>
                      <td className="px-4 py-3 font-[Inter,sans-serif]">
                        {art.submittedAt ?? art.updatedAt}
                      </td>
                      <td className="px-4 py-3">
                        <WorkflowStatusBadge status={art.status} language={language} />
                      </td>
                      <td className="px-4 py-3">
                        <Button size="sm" variant="primary" onClick={() => openDetailedReview(art)}>
                          {isHi ? 'विवरण देखें' : 'View Details'}
                        </Button>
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
      {!(isWorkspaceLoading && articles.length === 0) && !activeReviewArticle && activeTab === 'my-articles' ? (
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
      {!(isWorkspaceLoading && articles.length === 0) && !activeReviewArticle && activeTab === 'create' ? (
        <div className="space-y-4">
          <h2 className="hindi-headline text-xl font-bold text-[#252525]">
            {isHi ? 'नया संपादकीय लेख लिखें' : 'Create New Editorial Article'}
          </h2>
          <ArticleForm
            secondaryActionLabel={isHi ? 'ड्राफ्ट सहेजें' : 'Save Draft'}
            primaryActionLabel={isHi ? 'सुपर एडमिन को भेजें' : 'Forward to Super Admin'}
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
              const result = await saveArticle(payload, 'Pending Super Admin Approval');
              if (!result.ok) {
                setCreateSubmitError(result.message);
                return;
              }
              showToast(
                isHi
                  ? 'लेख सुपर एडमिन की अंतिम स्वीकृति के लिए भेज दिया गया है।'
                  : 'Article forwarded to Super Admin for final approval.',
              );
              setActiveTab('forwarded');
            }}
          />
        </div>
      ) : null}

      {/* CHANGES REQUESTED */}
      {!(isWorkspaceLoading && articles.length === 0) && !activeReviewArticle && activeTab === 'changes-requested' ? (
        <div className="space-y-4">
          <h2 className="hindi-headline text-xl font-bold text-[#252525]">
            {isHi ? 'सुधार हेतु वापस किए गए लेख' : 'Changes Requested'}
          </h2>
          {changesRequestedList.length === 0 ? (
            <div className="rounded-md border border-[#E5E2DA] bg-white p-8 text-center text-sm text-[#6B6B6B]">
              {isHi ? 'अभी कोई लेख सुधार के लिए लंबित नहीं है।' : 'No articles currently awaiting changes.'}
            </div>
          ) : (
            <div className="space-y-3">
              {changesRequestedList.map((art) => (
                <div
                  key={art.id}
                  className="rounded-md border border-[#E5E2DA] bg-white p-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="text-sm font-bold text-[#252525]">{art.headline}</h3>
                    <WorkflowStatusBadge status={art.status} language={language} />
                  </div>
                  <p className="mt-1 text-xs text-[#595959]">
                    {isHi ? 'रिपोर्टर:' : 'Reporter:'} {art.authorName}
                  </p>
                  {art.editorFeedback ? (
                    <p className="mt-2 rounded bg-amber-50 p-2.5 text-xs text-amber-950">
                      <strong>{isHi ? 'फीडबैक:' : 'Feedback:'}</strong> {art.editorFeedback}
                    </p>
                  ) : null}
                  <div className="mt-3">
                    <Button size="sm" variant="outline" onClick={() => openDetailedReview(art)}>
                      {isHi ? 'विवरण देखें' : 'View Details'}
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      ) : null}

      {/* FORWARDED ARTICLES & FINAL DECISION */}
      {!(isWorkspaceLoading && articles.length === 0) && !activeReviewArticle && activeTab === 'forwarded' ? (
        <div className="space-y-4">
          <h2 className="hindi-headline text-xl font-bold text-[#252525]">
            {isHi ? 'सुपर एडमिन को भेजे गए लेख और अंतिम निर्णय' : 'Forwarded Articles & Final Decisions'}
          </h2>
          {forwardedArticles.length === 0 ? (
            <div className="rounded-md border border-[#E5E2DA] bg-white p-8 text-center text-sm text-[#6B6B6B]">
              {isHi
                ? 'अभी तक कोई लेख सुपर एडमिन को नहीं भेजा गया है।'
                : 'No articles have been forwarded to Super Admin yet.'}
            </div>
          ) : (
            <div className="overflow-x-auto rounded-md border border-[#E5E2DA] bg-white">
              <table className="w-full min-w-[680px] border-collapse text-left text-xs">
                <thead className="border-b border-[#E5E2DA] bg-[#FAFAF8]">
                  <tr>
                    <th className="px-4 py-3 font-bold">{isHi ? 'शीर्षक' : 'Headline'}</th>
                    <th className="px-4 py-3 font-bold">{isHi ? 'लेखक' : 'Author'}</th>
                    <th className="px-4 py-3 font-bold">{isHi ? 'अपडेट' : 'Updated'}</th>
                    <th className="px-4 py-3 font-bold">{isHi ? 'अंतिम निर्णय / स्थिति' : 'Final Decision / Status'}</th>
                    <th className="px-4 py-3 font-bold">{isHi ? 'पूर्वावलोकन' : 'Preview'}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E5E2DA]">
                  {forwardedArticles.map((art) => (
                    <tr key={art.id}>
                      <td className="px-4 py-3 font-semibold text-[#252525]">{art.headline}</td>
                      <td className="px-4 py-3">{art.authorName}</td>
                      <td className="px-4 py-3 font-[Inter,sans-serif]">{art.updatedAt}</td>
                      <td className="px-4 py-3">
                        <WorkflowStatusBadge status={art.status} language={language} />
                        {art.rejectionReason ? (
                          <p className="mt-1 text-[11px] text-[#C62828]">{art.rejectionReason}</p>
                        ) : null}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex flex-wrap gap-2">
                          <Button size="sm" variant="outline" onClick={() => setPreviewArticle(art)}>
                            <Eye className="h-3.5 w-3.5" />
                            {isHi ? 'देखें' : 'View'}
                          </Button>
                          {art.status === 'Published' ? (
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => openDetailedReview(art, true)}
                            >
                              <FilePenLine className="h-3.5 w-3.5" />
                              {isHi ? 'संपादित करें' : 'Edit'}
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

      <ArticlePreviewModal
        article={previewArticle}
        onClose={() => setPreviewArticle(null)}
      />
    </WorkspaceLayout>
  );
}
