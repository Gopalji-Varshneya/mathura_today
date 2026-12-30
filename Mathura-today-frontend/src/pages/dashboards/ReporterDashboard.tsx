import {
  AlertTriangle,
  Clock,
  Eye,
  FileCheck2,
  FileEdit,
  FilePlus2,
  FileText,
  LayoutDashboard,
  ListChecks,
  LogOut,
  UserCircle2,
} from 'lucide-react';
import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ArticleForm } from '../../components/dashboard/ArticleForm';
import { ArticlePreviewModal } from '../../components/dashboard/ArticlePreviewModal';
import { StatsGrid, type StatItem } from '../../components/dashboard/StatsGrid';
import { WorkspaceSkeleton } from '../../components/dashboard/WorkspaceSkeleton';
import {
  AccountStatusBadge,
  WorkflowStatusBadge,
} from '../../components/dashboard/StatusBadge';
import {
  WorkspaceLayout,
  type WorkspaceNavItem,
} from '../../components/dashboard/WorkspaceLayout';
import { Button } from '../../components/ui/Button';
import { useLanguage } from '../../context/language-context';
import { useNewsroom } from '../../context/newsroom-context';
import type { NewsroomArticle } from '../../types/news';

type ReporterTab =
  | 'overview'
  | 'submit'
  | 'submissions'
  | 'drafts'
  | 'changes-requested'
  | 'published'
  | 'profile';

const VALID_REPORTER_TABS: ReporterTab[] = [
  'overview',
  'submit',
  'submissions',
  'drafts',
  'changes-requested',
  'published',
  'profile',
];

/**
 * Dedicated News Reporter Workspace (/dashboard/reporter).
 * Allows drafting, submitting new reports with media, tracking editorial status,
 * and revising articles when changes are requested.
 */
export function ReporterDashboard() {
  const { language } = useLanguage();
  const isHi = language === 'hi';
  const { currentUser, articles, isWorkspaceLoading, saveArticle, fetchArticleById } = useNewsroom();

  const [searchParams, setSearchParams] = useSearchParams();
  const rawTab = searchParams.get('tab') as ReporterTab | null;
  const activeTab: ReporterTab = rawTab && VALID_REPORTER_TABS.includes(rawTab) ? rawTab : 'overview';
  const setActiveTab = (tab: ReporterTab) => {
    setSearchParams(tab === 'overview' ? {} : { tab }, { replace: true });
  };
  const [editingArticle, setEditingArticle] = useState<NewsroomArticle | null>(null);
  const [previewArticle, setPreviewArticle] = useState<NewsroomArticle | null>(null);
  const [toastMsg, setToastMsg] = useState('');
  const [submitError, setSubmitError] = useState('');

  const showToast = (msg: string) => {
    setToastMsg(msg);
    window.setTimeout(() => setToastMsg(''), 3500);
  };

  const myAllArticles = articles.filter((a) => a.authorId === currentUser?.id);
  const submittedReports = myAllArticles.filter((a) => a.status !== 'Draft');
  const draftReports = myAllArticles.filter((a) => a.status === 'Draft');
  const changesRequestedReports = myAllArticles.filter((a) => a.status === 'Changes Requested');
  const publishedReports = myAllArticles.filter((a) => a.status === 'Published');
  const pendingReviewReports = myAllArticles.filter((a) =>
    [
      'Submitted to Editor',
      'Under Editorial Review',
      'Editor Approved',
      'Pending Super Admin Approval',
    ].includes(a.status),
  );

  const navItems: WorkspaceNavItem[] = [
    { id: 'overview', label: isHi ? 'सारांश' : 'Overview', icon: <LayoutDashboard className="h-4 w-4" /> },
    { id: 'submit', label: isHi ? 'नई रिपोर्ट भेजें' : 'Submit New Report', icon: <FilePlus2 className="h-4 w-4" /> },
    {
      id: 'submissions',
      label: isHi ? 'भेजी गई रिपोर्ट्स' : 'My Submitted Reports',
      icon: <ListChecks className="h-4 w-4" />,
    },
    {
      id: 'drafts',
      label: isHi ? 'ड्राफ्ट' : 'Drafts',
      icon: <FileText className="h-4 w-4" />,
      badgeCount: draftReports.length,
    },
    {
      id: 'changes-requested',
      label: isHi ? 'सुधार अपेक्षित' : 'Changes Requested',
      icon: <AlertTriangle className="h-4 w-4" />,
      badgeCount: changesRequestedReports.length,
    },
    { id: 'published', label: isHi ? 'प्रकाशित रिपोर्ट्स' : 'Published Reports', icon: <FileCheck2 className="h-4 w-4" /> },
    { id: 'profile', label: isHi ? 'मेरी प्रोफ़ाइल' : 'My Profile', icon: <UserCircle2 className="h-4 w-4" /> },
    { id: 'logout', label: isHi ? 'लॉगआउट' : 'Logout', icon: <LogOut className="h-4 w-4" /> },
  ];

  const stats: StatItem[] = [
    {
      label: isHi ? 'कुल प्रस्तुतियां' : 'Total Submissions',
      value: submittedReports.length,
      icon: <FileText className="h-5 w-5" />,
      accent: 'charcoal',
    },
    {
      label: isHi ? 'समीक्षाधीन' : 'Pending Review',
      value: pendingReviewReports.length,
      icon: <Clock className="h-5 w-5" />,
      accent: 'amber',
    },
    {
      label: isHi ? 'सुधार अपेक्षित' : 'Changes Requested',
      value: changesRequestedReports.length,
      icon: <AlertTriangle className="h-5 w-5" />,
      accent: 'red',
    },
    {
      label: isHi ? 'प्रकाशित रिपोर्ट्स' : 'Published Reports',
      value: publishedReports.length,
      icon: <FileCheck2 className="h-5 w-5" />,
      accent: 'emerald',
    },
  ];

  const handleEditReport = async (art: NewsroomArticle) => {
    setEditingArticle(art);
    setSubmitError('');
    setActiveTab('submit');
    if ((art.additionalImagesCount ?? 0) > art.additionalImages.length || art.videoUrl === '__HAS_UPLOADED_VIDEO__') {
      const full = await fetchArticleById(art.id);
      if (full) setEditingArticle(full);
    }
  };

  return (
    <WorkspaceLayout
      role="reporter"
      workspaceTitle={isHi ? 'रिपोर्टर कार्यक्षेत्र' : 'Reporter Workspace'}
      workspaceSubtitle={
        isHi
          ? 'समाचार प्रेषण, मीडिया अपलोड एवं अनुमोदन स्थिति ट्रैकिंग'
          : 'Story filing, media uploads & approval tracking'
      }
      navItems={navItems}
      activeTab={activeTab}
      onSelectTab={(tab) => {
        if (tab === 'submit') {
          setEditingArticle(null);
          setSubmitError('');
        }
        setActiveTab(tab as ReporterTab);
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

      {/* OVERVIEW */}
      {!(isWorkspaceLoading && articles.length === 0) && activeTab === 'overview' ? (
        <div className="space-y-6">
          <StatsGrid items={stats} />

          <div className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-[#E5E2DA] bg-white p-4 sm:p-5">
            <div>
              <h2 className="hindi-headline text-lg font-bold text-[#252525]">
                {isHi
                  ? 'नई खबर भेजें या पिछली रिपोर्ट की स्थिति देखें'
                  : 'Submit a new story or track your previous reports'}
              </h2>
              <p className="text-xs text-[#595959]">
                {isHi
                  ? 'आपकी भेजी गई रिपोर्ट पहले संपादक के पास समीक्षा हेतु जाती है, फिर सुपर एडमिन अंतिम प्रकाशन करते हैं।'
                  : 'Your submitted report is first reviewed by an Editor and then approved by the Super Admin before publishing.'}
              </p>
            </div>
            <Button
              variant="primary"
              onClick={() => {
                setEditingArticle(null);
                setSubmitError('');
                setActiveTab('submit');
              }}
            >
              <FilePlus2 className="h-4 w-4" />
              {isHi ? 'नई रिपोर्ट भेजें' : 'Submit New Report'}
            </Button>
          </div>

          <div className="rounded-md border border-[#E5E2DA] bg-white p-4 sm:p-5">
            <h3 className="hindi-headline mb-3 text-base font-bold text-[#252525]">
              {isHi ? 'हालिया रिपोर्ट्स' : 'Recent Reports'}
            </h3>
            {myAllArticles.length === 0 ? (
              <p className="py-6 text-center text-sm text-[#6B6B6B]">
                {isHi ? 'अभी कोई रिपोर्ट उपलब्ध नहीं है।' : 'No reports available yet.'}
              </p>
            ) : (
              <div className="space-y-3">
                {myAllArticles.slice(0, 4).map((art) => (
                  <div
                    key={art.id}
                    className="flex flex-wrap items-center justify-between gap-3 rounded border border-[#E5E2DA] bg-[#FAFAF8] p-3"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="mb-1 flex items-center gap-2">
                        <WorkflowStatusBadge status={art.status} language={language} />
                        <span className="text-[11px] text-[#6B6B6B]">{art.updatedAt}</span>
                      </div>
                      <p className="text-sm font-bold text-[#252525]">{art.headline}</p>
                    </div>
                    <div className="flex gap-2">
                      {art.status === 'Changes Requested' || art.status === 'Draft' ? (
                        <Button size="sm" variant="primary" onClick={() => handleEditReport(art)}>
                          {isHi ? 'संपादित कर पुनः भेजें' : 'Edit & Resubmit'}
                        </Button>
                      ) : null}
                      <Button size="sm" variant="outline" onClick={() => setPreviewArticle(art)}>
                        {isHi ? 'लेख देखें' : 'View Article'}
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      ) : null}

      {/* SUBMIT NEW REPORT / EDIT & RESUBMIT */}
      {!(isWorkspaceLoading && articles.length === 0) && activeTab === 'submit' ? (
        <div className="space-y-4">
          <div>
            <h2 className="hindi-headline text-xl font-bold text-[#252525]">
              {editingArticle
                ? isHi
                  ? 'समाचार रिपोर्ट संपादित कर पुनः भेजें'
                  : 'Edit & Resubmit News Report'
                : isHi
                  ? 'नई समाचार रिपोर्ट भेजें'
                  : 'Submit New News Report'}
            </h2>
            <p className="text-xs text-[#595959]">
              {isHi
                ? 'शीर्षक, विवरण, श्रेणी, स्थान, फोटो/वीडियो और स्रोत लिंक जोड़कर संपादक को भेजें।'
                : 'Add headline, summary, category, location, media, and source links to send for editorial review.'}
            </p>
          </div>

          <ArticleForm
            key={`${editingArticle?.id ?? 'new-report'}:${editingArticle?.additionalImages.length ?? 0}:${editingArticle?.videoUrl === '__HAS_UPLOADED_VIDEO__' ? 'pending' : 'ready'}`}
            initialArticle={editingArticle}
            secondaryActionLabel={isHi ? 'ड्राफ्ट सहेजें' : 'Save as Draft'}
            primaryActionLabel={isHi ? 'संपादक को भेजें' : 'Submit to Editor'}
            submitError={submitError}
            onSaveSecondary={async (payload) => {
              setSubmitError('');
              const result = await saveArticle(payload, 'Draft');
              if (!result.ok) {
                setSubmitError(result.message);
                return;
              }
              setEditingArticle(null);
              showToast(isHi ? 'रिपोर्ट ड्राफ्ट में सुरक्षित हो गई है।' : 'Report saved to drafts.');
              setActiveTab('drafts');
            }}
            onSavePrimary={async (payload) => {
              setSubmitError('');
              const result = await saveArticle(payload, 'Submitted to Editor');
              if (!result.ok) {
                setSubmitError(result.message);
                return;
              }
              setEditingArticle(null);
              showToast(
                isHi
                  ? 'आपकी रिपोर्ट सफलतापूर्वक संपादक को समीक्षा के लिए भेज दी गई है।'
                  : 'Your report has been submitted to the Editor for review.',
              );
              setActiveTab('submissions');
            }}
            onCancel={
              editingArticle
                ? () => {
                    setEditingArticle(null);
                    setSubmitError('');
                    setActiveTab('submissions');
                  }
                : undefined
            }
          />
        </div>
      ) : null}

      {/* MY SUBMITTED REPORTS */}
      {!(isWorkspaceLoading && articles.length === 0) && activeTab === 'submissions' ? (
        <div className="space-y-4">
          <h2 className="hindi-headline text-xl font-bold text-[#252525]">
            {isHi ? 'मेरी भेजी गई रिपोर्ट्स' : 'My Submitted Reports'}
          </h2>

          {submittedReports.length === 0 ? (
            <div className="rounded-md border border-[#E5E2DA] bg-white p-8 text-center text-sm text-[#6B6B6B]">
              {isHi ? 'आपने अभी तक कोई रिपोर्ट सबमिट नहीं की है।' : 'You have not submitted any reports yet.'}
            </div>
          ) : (
            <div className="overflow-x-auto rounded-md border border-[#E5E2DA] bg-white">
              <table className="w-full min-w-[740px] border-collapse text-left text-xs">
                <thead className="border-b border-[#E5E2DA] bg-[#FAFAF8]">
                  <tr>
                    <th className="px-4 py-3 font-bold">{isHi ? 'शीर्षक' : 'Article Headline'}</th>
                    <th className="px-4 py-3 font-bold">{isHi ? 'प्रेषण तिथि' : 'Submission Date'}</th>
                    <th className="px-4 py-3 font-bold">{isHi ? 'वर्तमान स्थिति' : 'Current Status'}</th>
                    <th className="px-4 py-3 font-bold">{isHi ? 'नियुक्त संपादक' : 'Assigned Editor'}</th>
                    <th className="px-4 py-3 font-bold">{isHi ? 'फीडबैक / टिप्पणी' : 'Feedback / Note'}</th>
                    <th className="px-4 py-3 font-bold">{isHi ? 'कार्रवाई' : 'Actions'}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E5E2DA]">
                  {submittedReports.map((art) => (
                    <tr key={art.id} className="hover:bg-[#FAFAF8]">
                      <td className="px-4 py-3 font-semibold text-[#252525]">{art.headline}</td>
                      <td className="px-4 py-3 font-[Inter,sans-serif]">
                        {art.submittedAt ?? art.updatedAt}
                      </td>
                      <td className="px-4 py-3">
                        <WorkflowStatusBadge status={art.status} language={language} />
                      </td>
                      <td className="px-4 py-3">
                        {art.assignedEditorName ?? (isHi ? 'निर्धारित नहीं' : 'Not assigned')}
                      </td>
                      <td className="max-w-xs px-4 py-3 text-[#4A4A4A]">
                        {art.rejectionReason || art.editorFeedback || '—'}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex flex-wrap gap-1.5">
                          <Button size="sm" variant="outline" onClick={() => setPreviewArticle(art)}>
                            <Eye className="h-3.5 w-3.5" />
                            {isHi ? 'लेख देखें' : 'View Article'}
                          </Button>
                          {art.status === 'Changes Requested' ? (
                            <Button
                              size="sm"
                              variant="primary"
                              onClick={() => handleEditReport(art)}
                            >
                              <FileEdit className="h-3.5 w-3.5" />
                              {isHi ? 'संपादित कर पुनः भेजें' : 'Edit & Resubmit'}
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

      {/* DRAFTS */}
      {!(isWorkspaceLoading && articles.length === 0) && activeTab === 'drafts' ? (
        <div className="space-y-4">
          <h2 className="hindi-headline text-xl font-bold text-[#252525]">
            {isHi ? 'ड्राफ्ट रिपोर्ट्स' : 'Drafts'}
          </h2>
          {draftReports.length === 0 ? (
            <div className="rounded-md border border-[#E5E2DA] bg-white p-8 text-center text-sm text-[#6B6B6B]">
              {isHi ? 'कोई ड्राफ्ट सुरक्षित नहीं है।' : 'No saved drafts.'}
            </div>
          ) : (
            <div className="space-y-3">
              {draftReports.map((art) => (
                <div
                  key={art.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-[#E5E2DA] bg-white p-4"
                >
                  <div>
                    <WorkflowStatusBadge status={art.status} language={language} />
                    <h3 className="mt-1.5 text-sm font-bold text-[#252525]">{art.headline}</h3>
                    <p className="text-xs text-[#6B6B6B]">
                      {isHi ? 'अंतिम अपडेट:' : 'Last updated:'} {art.updatedAt}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <Button size="sm" variant="outline" onClick={() => setPreviewArticle(art)}>
                      {isHi ? 'देखें' : 'View'}
                    </Button>
                    <Button size="sm" variant="primary" onClick={() => handleEditReport(art)}>
                      {isHi ? 'संपादित कर भेजें' : 'Edit & Submit'}
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      ) : null}

      {/* CHANGES REQUESTED */}
      {!(isWorkspaceLoading && articles.length === 0) && activeTab === 'changes-requested' ? (
        <div className="space-y-4">
          <h2 className="hindi-headline text-xl font-bold text-[#252525]">
            {isHi ? 'सुधार अपेक्षित रिपोर्ट्स' : 'Changes Requested Reports'}
          </h2>
          {changesRequestedReports.length === 0 ? (
            <div className="rounded-md border border-[#E5E2DA] bg-white p-8 text-center text-sm text-[#6B6B6B]">
              {isHi ? 'आपकी किसी भी रिपोर्ट में सुधार लंबित नहीं है।' : 'No reports currently require changes.'}
            </div>
          ) : (
            <div className="space-y-3">
              {changesRequestedReports.map((art) => (
                <div key={art.id} className="rounded-md border border-[#E5E2DA] bg-white p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="text-sm font-bold text-[#252525]">{art.headline}</h3>
                    <WorkflowStatusBadge status={art.status} language={language} />
                  </div>
                  {art.editorFeedback ? (
                    <div className="mt-2 rounded border border-amber-300 bg-amber-50 p-3 text-xs text-amber-950">
                      <strong>
                        {isHi ? 'संपादक फीडबैक' : 'Editor Feedback'} (
                        {art.assignedEditorName ?? (isHi ? 'संपादक' : 'Editor')}):
                      </strong>{' '}
                      {art.editorFeedback}
                    </div>
                  ) : null}
                  <div className="mt-3 flex gap-2">
                    <Button size="sm" variant="primary" onClick={() => handleEditReport(art)}>
                      <FileEdit className="h-3.5 w-3.5" />
                      {isHi ? 'संपादित कर संपादक को भेजें' : 'Edit & Resubmit to Editor'}
                    </Button>
                    <Button size="sm" variant="outline" onClick={() => setPreviewArticle(art)}>
                      {isHi ? 'लेख देखें' : 'View Article'}
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      ) : null}

      {/* PUBLISHED REPORTS */}
      {!(isWorkspaceLoading && articles.length === 0) && activeTab === 'published' ? (
        <div className="space-y-4">
          <h2 className="hindi-headline text-xl font-bold text-[#252525]">
            {isHi ? 'प्रकाशित रिपोर्ट्स' : 'Published Reports'}
          </h2>
          {publishedReports.length === 0 ? (
            <div className="rounded-md border border-[#E5E2DA] bg-white p-8 text-center text-sm text-[#6B6B6B]">
              {isHi ? 'अभी आपकी कोई रिपोर्ट प्रकाशित नहीं हुई है।' : 'None of your reports have been published yet.'}
            </div>
          ) : (
            <div className="space-y-3">
              {publishedReports.map((art) => (
                <div
                  key={art.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-[#E5E2DA] bg-white p-4"
                >
                  <div>
                    <WorkflowStatusBadge status={art.status} language={language} />
                    <h3 className="mt-1.5 text-sm font-bold text-[#252525]">{art.headline}</h3>
                    <p className="text-xs text-[#6B6B6B]">
                      {isHi ? 'प्रकाशित:' : 'Published:'} {art.publishedAt ?? art.updatedAt}
                    </p>
                  </div>
                  <Button size="sm" variant="outline" onClick={() => setPreviewArticle(art)}>
                    {isHi ? 'लेख देखें' : 'View Article'}
                  </Button>
                </div>
              ))}
            </div>
          )}
        </div>
      ) : null}

      {/* MY PROFILE */}
      {!(isWorkspaceLoading && articles.length === 0) && activeTab === 'profile' && currentUser ? (
        <div className="max-w-xl rounded-md border border-[#E5E2DA] bg-white p-5 sm:p-6">
          <div className="flex items-center gap-4 border-b border-[#E5E2DA] pb-4">
            {currentUser.profileImage ? (
              <img
                src={currentUser.profileImage}
                alt={currentUser.fullName}
                className="h-16 w-16 rounded-full border border-[#E5E2DA] object-cover"
              />
            ) : (
              <span className="flex h-16 w-16 items-center justify-center rounded-full bg-[#C62828] text-xl font-bold text-white">
                {currentUser.fullName.charAt(0)}
              </span>
            )}
            <div>
              <h2 className="hindi-headline text-xl font-bold text-[#252525]">
                {currentUser.fullName}
              </h2>
              <p className="text-xs font-semibold text-[#C62828]">
                {isHi ? 'समाचार संवाददाता' : 'News Reporter'}
              </p>
              <div className="mt-1">
                <AccountStatusBadge status={currentUser.status} language={language} />
              </div>
            </div>
          </div>

          <dl className="mt-4 space-y-2.5 text-sm">
            <div>
              <dt className="text-xs font-bold text-[#6B6B6B]">{isHi ? 'ईमेल' : 'Email'}</dt>
              <dd className="font-[Inter,sans-serif] text-[#252525]">{currentUser.email}</dd>
            </div>
            <div>
              <dt className="text-xs font-bold text-[#6B6B6B]">{isHi ? 'फ़ोन' : 'Phone'}</dt>
              <dd className="font-[Inter,sans-serif] text-[#252525]">{currentUser.phone}</dd>
            </div>
            <div>
              <dt className="text-xs font-bold text-[#6B6B6B]">{isHi ? 'कार्यक्षेत्र' : 'City & State'}</dt>
              <dd className="text-[#252525]">
                {currentUser.city ?? '—'}, {currentUser.state ?? '—'}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-bold text-[#6B6B6B]">{isHi ? 'परिचय' : 'Introduction'}</dt>
              <dd className="text-[#4A4A4A]">{currentUser.bio ?? '—'}</dd>
            </div>
          </dl>
        </div>
      ) : null}

      <ArticlePreviewModal
        article={previewArticle}
        onClose={() => setPreviewArticle(null)}
      />
    </WorkspaceLayout>
  );
}
