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
import { ArticleForm } from '../../components/dashboard/ArticleForm';
import { ArticlePreviewModal } from '../../components/dashboard/ArticlePreviewModal';
import { StatsGrid, type StatItem } from '../../components/dashboard/StatsGrid';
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

/**
 * Dedicated Editor Workspace (/dashboard/editor).
 * Supports reviewing & editing Reporter submissions, requesting corrections with mandatory feedback,
 * editorial approval, and forwarding to Super Admin.
 */
export function EditorDashboard() {
  const { language, pickText } = useLanguage();
  const {
    currentUser,
    articles,
    categories,
    saveArticle,
    editorUpdateArticle,
    editorRequestCorrections,
    editorRejectArticle,
    editorApproveReview,
    editorForwardToSuperAdmin,
  } = useNewsroom();

  const [activeTab, setActiveTab] = useState<EditorTab>('overview');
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
    { id: 'overview', label: 'Overview', icon: <LayoutDashboard className="h-4 w-4" /> },
    {
      id: 'submissions',
      label: 'Reporter Submissions',
      icon: <Inbox className="h-4 w-4" />,
      badgeCount: newSubmissions.length,
    },
    { id: 'my-articles', label: 'My Articles', icon: <FileText className="h-4 w-4" /> },
    { id: 'create', label: 'Create New Article', icon: <FilePlus2 className="h-4 w-4" /> },
    {
      id: 'changes-requested',
      label: 'Changes Requested',
      icon: <AlertTriangle className="h-4 w-4" />,
      badgeCount: changesRequestedList.length,
    },
    { id: 'forwarded', label: 'Forwarded Articles', icon: <SendHorizontal className="h-4 w-4" /> },
    { id: 'logout', label: 'Logout', icon: <LogOut className="h-4 w-4" /> },
  ];

  const stats: StatItem[] = [
    {
      label: 'Total Articles',
      value: articles.length,
      icon: <FileText className="h-5 w-5" />,
      accent: 'charcoal',
    },
    {
      label: 'New Submissions',
      value: newSubmissions.length,
      icon: <Inbox className="h-5 w-5" />,
      accent: 'red',
    },
    {
      label: 'Under Review',
      value: underReview.length,
      icon: <FilePenLine className="h-5 w-5" />,
      accent: 'amber',
    },
    {
      label: 'Forwarded to Super Admin',
      value: forwardedArticles.length,
      icon: <SendHorizontal className="h-5 w-5" />,
      accent: 'emerald',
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
    setFeedbackText(art.editorFeedback ?? '');
    setFeedbackError('');
    if (art.status === 'Submitted to Editor') {
      editorUpdateArticle(art.id, {}, 'Under Editorial Review');
    }
  };

  const handleSaveInlineChanges = () => {
    if (!activeReviewArticle) return;
    editorUpdateArticle(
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
    showToast('लेख में किए गए बदलाव सुरक्षित कर दिए गए हैं।');
  };

  const handleRequestCorrections = () => {
    if (!activeReviewArticle) return;
    if (feedbackText.trim().length < 8) {
      setFeedbackError('सुधार का अनुरोध भेजने के लिए कम से कम 8 अक्षरों का फीडबैक लिखना अनिवार्य है।');
      return;
    }
    editorRequestCorrections(activeReviewArticle.id, feedbackText);
    setFeedbackError('');
    showToast('रिपोर्टर को सुधार का अनुरोध भेज दिया गया है।');
  };

  const handleRejectArticle = () => {
    if (!activeReviewArticle) return;
    if (feedbackText.trim().length < 8) {
      setFeedbackError('लेख अस्वीकार करने से पहले ऊपर फीडबैक बॉक्स में स्पष्ट कारण लिखें।');
      return;
    }
    editorRejectArticle(activeReviewArticle.id, feedbackText);
    setFeedbackError('');
    showToast('लेख अस्वीकार कर दिया गया है।');
  };

  return (
    <WorkspaceLayout
      role="editor"
      workspaceTitle="Editor Workspace"
      workspaceSubtitle="रिपोर्टर समाचार समीक्षा, संपादन एवं प्रकाशन अनुमोदन"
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
            बंद करें
          </button>
        </div>
      ) : null}

      {/* DETAILED EDITORIAL REVIEW VIEW */}
      {activeReviewArticle ? (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => setReviewArticleId(null)}
              className="inline-flex items-center gap-1.5 rounded border border-[#D0CCC2] bg-white px-3 py-1.5 text-xs font-semibold text-[#252525] hover:border-[#C62828] hover:text-[#C62828] cursor-pointer"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>सूची पर वापस जाएं</span>
            </button>
            <WorkflowStatusBadge status={activeReviewArticle.status} language={language} />
          </div>

          <div className="rounded-md border border-[#E5E2DA] bg-white p-5 sm:p-6">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-[#E5E2DA] pb-3">
              <div className="text-xs text-[#595959]">
                <span className="font-bold text-[#252525]">रिपोर्टर:</span>{' '}
                {activeReviewArticle.authorName} · {activeReviewArticle.city},{' '}
                {activeReviewArticle.state} · {activeReviewArticle.submittedAt ?? activeReviewArticle.updatedAt}
              </div>
              <Button
                size="sm"
                variant={isEditingInline ? 'secondary' : 'outline'}
                onClick={() => setIsEditingInline((prev) => !prev)}
              >
                <FilePenLine className="h-3.5 w-3.5" />
                {isEditingInline ? 'Preview View' : 'Edit Article'}
              </Button>
            </div>

            {isEditingInline ? (
              <div className="space-y-4">
                <div>
                  <label className="mb-1 block text-xs font-bold text-[#252525]">
                    शीर्षक (Headline)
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
                    श्रेणी (Category)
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
                    संक्षिप्त विवरण (Short Description)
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
                    पूर्ण सामग्री (Article Content)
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
                  Save Changes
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
            <div className="mt-6 border-t border-[#E5E2DA] pt-5">
              <label
                htmlFor="editor-feedback-box"
                className="mb-1.5 block text-xs font-bold text-[#252525]"
              >
                संपादकीय टिप्पणी / सुधार निर्देश (Corrections या Rejection के लिए अनिवार्य)
              </label>
              <textarea
                id="editor-feedback-box"
                rows={3}
                value={feedbackText}
                onChange={(e) => {
                  setFeedbackText(e.target.value);
                  setFeedbackError('');
                }}
                placeholder="यदि सुधार चाहिए या लेख अस्वीकार करना है तो यहाँ स्पष्ट संदेश लिखें..."
                className="w-full rounded-md border border-[#D0CCC2] bg-[#FAFAF8] p-3 text-sm focus:border-[#C62828] focus:bg-white focus:outline-none"
              />
              {feedbackError ? (
                <p className="mt-1 text-xs font-medium text-[#C62828]">{feedbackError}</p>
              ) : null}

              <div className="mt-4 flex flex-wrap gap-2.5">
                <Button size="sm" variant="outline" onClick={handleRequestCorrections}>
                  <AlertTriangle className="h-3.5 w-3.5 text-amber-700" />
                  Request Corrections
                </Button>
                <Button size="sm" variant="secondary" onClick={handleRejectArticle}>
                  <XCircle className="h-3.5 w-3.5" />
                  Reject Article
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    editorApproveReview(activeReviewArticle.id);
                    showToast('संपादकीय समीक्षा स्वीकृत (Editor Approved) कर दी गई है।');
                  }}
                >
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-700" />
                  Approve Editorial Review
                </Button>
                <Button
                  size="sm"
                  variant="primary"
                  onClick={() => {
                    editorForwardToSuperAdmin(activeReviewArticle.id);
                    showToast('लेख अंतिम प्रकाशन अनुमोदन के लिए Super Admin को भेज दिया गया है।');
                  }}
                >
                  <Send className="h-3.5 w-3.5" />
                  Forward to Super Admin
                </Button>
              </div>
            </div>
          </div>
        </div>
      ) : null}

      {/* OVERVIEW */}
      {!activeReviewArticle && activeTab === 'overview' ? (
        <div className="space-y-6">
          <StatsGrid items={stats} />

          <div className="rounded-md border border-[#E5E2DA] bg-white p-4 sm:p-5">
            <div className="mb-3 flex items-center justify-between border-b border-[#E5E2DA] pb-2.5">
              <h2 className="hindi-headline text-lg font-bold text-[#252525]">
                ताज़ा रिपोर्टर प्रस्तुतियां (Incoming Submissions)
              </h2>
              <button
                type="button"
                onClick={() => setActiveTab('submissions')}
                className="text-xs font-bold text-[#C62828] hover:underline cursor-pointer"
              >
                सभी देखें
              </button>
            </div>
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
                      रिपोर्टर: {art.authorName} · {art.submittedAt ?? art.updatedAt}
                    </p>
                  </div>
                  <Button size="sm" variant="primary" onClick={() => openDetailedReview(art)}>
                    View Details
                  </Button>
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : null}

      {/* REPORTER SUBMISSIONS */}
      {!activeReviewArticle && activeTab === 'submissions' ? (
        <div className="space-y-4">
          <h2 className="hindi-headline text-xl font-bold text-[#252525]">
            रिपोर्टर समाचार प्रस्तुतियां (Reporter Submissions)
          </h2>

          <div className="overflow-x-auto rounded-md border border-[#E5E2DA] bg-white">
            <table className="w-full min-w-[700px] border-collapse text-left text-xs">
              <thead className="border-b border-[#E5E2DA] bg-[#FAFAF8]">
                <tr>
                  <th className="px-4 py-3 font-bold">Headline</th>
                  <th className="px-4 py-3 font-bold">Reporter</th>
                  <th className="px-4 py-3 font-bold">Category</th>
                  <th className="px-4 py-3 font-bold">Date</th>
                  <th className="px-4 py-3 font-bold">Status</th>
                  <th className="px-4 py-3 font-bold">Action</th>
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
                        View Details
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : null}

      {/* MY ARTICLES */}
      {!activeReviewArticle && activeTab === 'my-articles' ? (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="hindi-headline text-xl font-bold text-[#252525]">
              मेरे लेख (My Articles)
            </h2>
            <Button size="sm" onClick={() => setActiveTab('create')}>
              <FilePlus2 className="h-4 w-4" />
              नया लेख लिखें
            </Button>
          </div>
          {myArticles.length === 0 ? (
            <div className="rounded-md border border-[#E5E2DA] bg-white p-8 text-center text-sm text-[#6B6B6B]">
              आपने अभी तक कोई लेख नहीं लिखा है।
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
                      Review / Edit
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
            नया संपादकीय लेख लिखें (Create New Article)
          </h2>
          <ArticleForm
            secondaryActionLabel="ड्राफ्ट सहेजें (Save Draft)"
            primaryActionLabel="Super Admin को भेजें (Forward)"
            onSaveSecondary={(payload) => {
              saveArticle(payload, 'Draft');
              showToast('लेख ड्राफ्ट के रूप में सहेजा गया।');
              setActiveTab('my-articles');
            }}
            onSavePrimary={(payload) => {
              saveArticle(payload, 'Pending Super Admin Approval');
              showToast('लेख Super Admin की अंतिम स्वीकृति के लिए भेज दिया गया है।');
              setActiveTab('forwarded');
            }}
          />
        </div>
      ) : null}

      {/* CHANGES REQUESTED */}
      {!activeReviewArticle && activeTab === 'changes-requested' ? (
        <div className="space-y-4">
          <h2 className="hindi-headline text-xl font-bold text-[#252525]">
            सुधार हेतु वापस किए गए लेख (Changes Requested)
          </h2>
          {changesRequestedList.length === 0 ? (
            <div className="rounded-md border border-[#E5E2DA] bg-white p-8 text-center text-sm text-[#6B6B6B]">
              अभी कोई लेख सुधार के लिए लंबित नहीं है।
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
                  <p className="mt-1 text-xs text-[#595959]">रिपोर्टर: {art.authorName}</p>
                  {art.editorFeedback ? (
                    <p className="mt-2 rounded bg-amber-50 p-2.5 text-xs text-amber-950">
                      <strong>फीडबैक:</strong> {art.editorFeedback}
                    </p>
                  ) : null}
                  <div className="mt-3">
                    <Button size="sm" variant="outline" onClick={() => openDetailedReview(art)}>
                      View Details
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      ) : null}

      {/* FORWARDED ARTICLES & FINAL DECISION */}
      {!activeReviewArticle && activeTab === 'forwarded' ? (
        <div className="space-y-4">
          <h2 className="hindi-headline text-xl font-bold text-[#252525]">
            Super Admin को भेजे गए लेख और अंतिम निर्णय (Forwarded Articles)
          </h2>
          {forwardedArticles.length === 0 ? (
            <div className="rounded-md border border-[#E5E2DA] bg-white p-8 text-center text-sm text-[#6B6B6B]">
              अभी तक कोई लेख Super Admin को नहीं भेजा गया है।
            </div>
          ) : (
            <div className="overflow-x-auto rounded-md border border-[#E5E2DA] bg-white">
              <table className="w-full min-w-[680px] border-collapse text-left text-xs">
                <thead className="border-b border-[#E5E2DA] bg-[#FAFAF8]">
                  <tr>
                    <th className="px-4 py-3 font-bold">Headline</th>
                    <th className="px-4 py-3 font-bold">Reporter</th>
                    <th className="px-4 py-3 font-bold">Updated</th>
                    <th className="px-4 py-3 font-bold">Final Decision / Status</th>
                    <th className="px-4 py-3 font-bold">Preview</th>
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
                        <Button size="sm" variant="outline" onClick={() => setPreviewArticle(art)}>
                          <Eye className="h-3.5 w-3.5" />
                          View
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

      <ArticlePreviewModal
        article={previewArticle}
        onClose={() => setPreviewArticle(null)}
      />
    </WorkspaceLayout>
  );
}
