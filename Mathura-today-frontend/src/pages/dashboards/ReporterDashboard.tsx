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

/**
 * Dedicated News Reporter Workspace (/dashboard/reporter).
 * Allows drafting, submitting new reports with media, tracking editorial status,
 * and revising articles when changes are requested.
 */
export function ReporterDashboard() {
  const { language } = useLanguage();
  const { currentUser, articles, saveArticle } = useNewsroom();

  const [activeTab, setActiveTab] = useState<ReporterTab>('overview');
  const [editingArticle, setEditingArticle] = useState<NewsroomArticle | null>(null);
  const [previewArticle, setPreviewArticle] = useState<NewsroomArticle | null>(null);
  const [toastMsg, setToastMsg] = useState('');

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
    { id: 'overview', label: 'Overview', icon: <LayoutDashboard className="h-4 w-4" /> },
    { id: 'submit', label: 'Submit New Report', icon: <FilePlus2 className="h-4 w-4" /> },
    {
      id: 'submissions',
      label: 'My Submitted Reports',
      icon: <ListChecks className="h-4 w-4" />,
    },
    {
      id: 'drafts',
      label: 'Drafts',
      icon: <FileText className="h-4 w-4" />,
      badgeCount: draftReports.length,
    },
    {
      id: 'changes-requested',
      label: 'Changes Requested',
      icon: <AlertTriangle className="h-4 w-4" />,
      badgeCount: changesRequestedReports.length,
    },
    { id: 'published', label: 'Published Reports', icon: <FileCheck2 className="h-4 w-4" /> },
    { id: 'profile', label: 'My Profile', icon: <UserCircle2 className="h-4 w-4" /> },
    { id: 'logout', label: 'Logout', icon: <LogOut className="h-4 w-4" /> },
  ];

  const stats: StatItem[] = [
    {
      label: 'Total Submissions',
      value: submittedReports.length,
      icon: <FileText className="h-5 w-5" />,
      accent: 'charcoal',
    },
    {
      label: 'Pending Review',
      value: pendingReviewReports.length,
      icon: <Clock className="h-5 w-5" />,
      accent: 'amber',
    },
    {
      label: 'Changes Requested',
      value: changesRequestedReports.length,
      icon: <AlertTriangle className="h-5 w-5" />,
      accent: 'red',
    },
    {
      label: 'Published Reports',
      value: publishedReports.length,
      icon: <FileCheck2 className="h-5 w-5" />,
      accent: 'emerald',
    },
  ];

  const handleEditReport = (art: NewsroomArticle) => {
    setEditingArticle(art);
    setActiveTab('submit');
  };

  return (
    <WorkspaceLayout
      role="reporter"
      workspaceTitle="Reporter Workspace"
      workspaceSubtitle="समाचार प्रेषण, मीडिया अपलोड एवं अनुमोदन स्थिति ट्रैकिंग"
      navItems={navItems}
      activeTab={activeTab}
      onSelectTab={(tab) => {
        if (tab === 'submit') {
          setEditingArticle(null);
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
            बंद करें
          </button>
        </div>
      ) : null}

      {/* OVERVIEW */}
      {activeTab === 'overview' ? (
        <div className="space-y-6">
          <StatsGrid items={stats} />

          <div className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-[#E5E2DA] bg-white p-4 sm:p-5">
            <div>
              <h2 className="hindi-headline text-lg font-bold text-[#252525]">
                नई खबर भेजें या पिछली रिपोर्ट की स्थिति देखें
              </h2>
              <p className="text-xs text-[#595959]">
                आपकी भेजी गई रिपोर्ट पहले Editor के पास समीक्षा हेतु जाती है, फिर Super Admin अंतिम प्रकाशन करते हैं।
              </p>
            </div>
            <Button
              variant="primary"
              onClick={() => {
                setEditingArticle(null);
                setActiveTab('submit');
              }}
            >
              <FilePlus2 className="h-4 w-4" />
              Submit New Report
            </Button>
          </div>

          <div className="rounded-md border border-[#E5E2DA] bg-white p-4 sm:p-5">
            <h3 className="hindi-headline mb-3 text-base font-bold text-[#252525]">
              हालिया रिपोर्ट्स (Recent Reports)
            </h3>
            {myAllArticles.length === 0 ? (
              <p className="py-6 text-center text-sm text-[#6B6B6B]">
                अभी कोई रिपोर्ट उपलब्ध नहीं है।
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
                          Edit & Resubmit
                        </Button>
                      ) : null}
                      <Button size="sm" variant="outline" onClick={() => setPreviewArticle(art)}>
                        View Article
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
      {activeTab === 'submit' ? (
        <div className="space-y-4">
          <div>
            <h2 className="hindi-headline text-xl font-bold text-[#252525]">
              {editingArticle
                ? 'समाचार रिपोर्ट संपादित कर पुनः भेजें (Edit & Resubmit)'
                : 'नई समाचार रिपोर्ट भेजें (Submit New Report)'}
            </h2>
            <p className="text-xs text-[#595959]">
              शीर्षक, विवरण, श्रेणी, स्थान, फोटो/वीडियो और स्रोत लिंक जोड़कर संपादक को भेजें।
            </p>
          </div>

          <ArticleForm
            key={editingArticle?.id ?? 'new-report'}
            initialArticle={editingArticle}
            secondaryActionLabel="Save as Draft"
            primaryActionLabel="Submit to Editor"
            onSaveSecondary={(payload) => {
              saveArticle(payload, 'Draft');
              setEditingArticle(null);
              showToast('रिपोर्ट ड्राफ्ट (Draft) में सुरक्षित हो गई है।');
              setActiveTab('drafts');
            }}
            onSavePrimary={(payload) => {
              saveArticle(payload, 'Submitted to Editor');
              setEditingArticle(null);
              showToast('आपकी रिपोर्ट सफलतापूर्वक Editor को समीक्षा के लिए भेज दी गई है।');
              setActiveTab('submissions');
            }}
            onCancel={
              editingArticle
                ? () => {
                    setEditingArticle(null);
                    setActiveTab('submissions');
                  }
                : undefined
            }
          />
        </div>
      ) : null}

      {/* MY SUBMITTED REPORTS */}
      {activeTab === 'submissions' ? (
        <div className="space-y-4">
          <h2 className="hindi-headline text-xl font-bold text-[#252525]">
            मेरी भेजी गई रिपोर्ट्स (My Submitted Reports)
          </h2>

          {submittedReports.length === 0 ? (
            <div className="rounded-md border border-[#E5E2DA] bg-white p-8 text-center text-sm text-[#6B6B6B]">
              आपने अभी तक कोई रिपोर्ट सबमिट नहीं की है।
            </div>
          ) : (
            <div className="overflow-x-auto rounded-md border border-[#E5E2DA] bg-white">
              <table className="w-full min-w-[740px] border-collapse text-left text-xs">
                <thead className="border-b border-[#E5E2DA] bg-[#FAFAF8]">
                  <tr>
                    <th className="px-4 py-3 font-bold">Article Headline</th>
                    <th className="px-4 py-3 font-bold">Submission Date</th>
                    <th className="px-4 py-3 font-bold">Current Status</th>
                    <th className="px-4 py-3 font-bold">Assigned Editor</th>
                    <th className="px-4 py-3 font-bold">Feedback / Note</th>
                    <th className="px-4 py-3 font-bold">Actions</th>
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
                      <td className="px-4 py-3">{art.assignedEditorName ?? 'निर्धारित नहीं'}</td>
                      <td className="max-w-xs px-4 py-3 text-[#4A4A4A]">
                        {art.rejectionReason || art.editorFeedback || '—'}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex flex-wrap gap-1.5">
                          <Button size="sm" variant="outline" onClick={() => setPreviewArticle(art)}>
                            <Eye className="h-3.5 w-3.5" />
                            View Article
                          </Button>
                          {art.status === 'Changes Requested' ? (
                            <Button
                              size="sm"
                              variant="primary"
                              onClick={() => handleEditReport(art)}
                            >
                              <FileEdit className="h-3.5 w-3.5" />
                              Edit & Resubmit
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
      {activeTab === 'drafts' ? (
        <div className="space-y-4">
          <h2 className="hindi-headline text-xl font-bold text-[#252525]">
            ड्राफ्ट रिपोर्ट्स (Drafts)
          </h2>
          {draftReports.length === 0 ? (
            <div className="rounded-md border border-[#E5E2DA] bg-white p-8 text-center text-sm text-[#6B6B6B]">
              कोई ड्राफ्ट सुरक्षित नहीं है।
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
                    <p className="text-xs text-[#6B6B6B]">अंतिम अपडेट: {art.updatedAt}</p>
                  </div>
                  <div className="flex gap-2">
                    <Button size="sm" variant="outline" onClick={() => setPreviewArticle(art)}>
                      View
                    </Button>
                    <Button size="sm" variant="primary" onClick={() => handleEditReport(art)}>
                      Edit & Submit
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      ) : null}

      {/* CHANGES REQUESTED */}
      {activeTab === 'changes-requested' ? (
        <div className="space-y-4">
          <h2 className="hindi-headline text-xl font-bold text-[#252525]">
            सुधार अपेक्षित रिपोर्ट्स (Changes Requested)
          </h2>
          {changesRequestedReports.length === 0 ? (
            <div className="rounded-md border border-[#E5E2DA] bg-white p-8 text-center text-sm text-[#6B6B6B]">
              आपकी किसी भी रिपोर्ट में सुधार लंबित नहीं है।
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
                      <strong>संपादक फीडबैक ({art.assignedEditorName ?? 'Editor'}):</strong>{' '}
                      {art.editorFeedback}
                    </div>
                  ) : null}
                  <div className="mt-3 flex gap-2">
                    <Button size="sm" variant="primary" onClick={() => handleEditReport(art)}>
                      <FileEdit className="h-3.5 w-3.5" />
                      Edit & Resubmit to Editor
                    </Button>
                    <Button size="sm" variant="outline" onClick={() => setPreviewArticle(art)}>
                      View Article
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      ) : null}

      {/* PUBLISHED REPORTS */}
      {activeTab === 'published' ? (
        <div className="space-y-4">
          <h2 className="hindi-headline text-xl font-bold text-[#252525]">
            प्रकाशित रिपोर्ट्स (Published Reports)
          </h2>
          {publishedReports.length === 0 ? (
            <div className="rounded-md border border-[#E5E2DA] bg-white p-8 text-center text-sm text-[#6B6B6B]">
              अभी आपकी कोई रिपोर्ट प्रकाशित नहीं हुई है।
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
                      प्रकाशित: {art.publishedAt ?? art.updatedAt}
                    </p>
                  </div>
                  <Button size="sm" variant="outline" onClick={() => setPreviewArticle(art)}>
                    View Article
                  </Button>
                </div>
              ))}
            </div>
          )}
        </div>
      ) : null}

      {/* MY PROFILE */}
      {activeTab === 'profile' && currentUser ? (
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
              <p className="text-xs font-semibold text-[#C62828]">News Reporter</p>
              <div className="mt-1">
                <AccountStatusBadge status={currentUser.status} language={language} />
              </div>
            </div>
          </div>

          <dl className="mt-4 space-y-2.5 text-sm">
            <div>
              <dt className="text-xs font-bold text-[#6B6B6B]">ईमेल (Email)</dt>
              <dd className="font-[Inter,sans-serif] text-[#252525]">{currentUser.email}</dd>
            </div>
            <div>
              <dt className="text-xs font-bold text-[#6B6B6B]">फ़ोन (Phone)</dt>
              <dd className="font-[Inter,sans-serif] text-[#252525]">{currentUser.phone}</dd>
            </div>
            <div>
              <dt className="text-xs font-bold text-[#6B6B6B]">कार्यक्षेत्र (City & State)</dt>
              <dd className="text-[#252525]">
                {currentUser.city ?? '—'}, {currentUser.state ?? '—'}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-bold text-[#6B6B6B]">परिचय (Introduction)</dt>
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
