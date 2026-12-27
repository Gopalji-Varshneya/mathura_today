import {
  CheckCircle2,
  ClipboardCheck,
  Eye,
  FileCheck2,
  FileText,
  FolderKanban,
  LayoutDashboard,
  LogOut,
  Plus,
  ShieldCheck,
  UserCheck,
  Users,
  X,
  XCircle,
} from 'lucide-react';
import { useState, type FormEvent } from 'react';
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
import type { NewsroomArticle, NewsroomUser } from '../../types/news';

type AdminTab =
  | 'overview'
  | 'registrations'
  | 'approvals'
  | 'published'
  | 'editors'
  | 'reporters'
  | 'categories';

/**
 * Super Admin Workspace (/dashboard/super-admin).
 * Manages registration approvals, final article approvals & publishing, staff directory, and categories.
 */
export function SuperAdminDashboard() {
  const { language, pickText } = useLanguage();
  const {
    users,
    articles,
    categories,
    approveRegistration,
    rejectRegistration,
    setUserAccountStatus,
    superAdminApproveAndPublish,
    superAdminRejectArticle,
    superAdminUnpublishArticle,
    addCategory,
  } = useNewsroom();

  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [regRoleTab, setRegRoleTab] = useState<'editor' | 'reporter'>('editor');
  const [previewArticle, setPreviewArticle] = useState<NewsroomArticle | null>(null);
  const [viewUser, setViewUser] = useState<NewsroomUser | null>(null);
  const [rejectModalArticle, setRejectModalArticle] = useState<NewsroomArticle | null>(null);
  const [rejectReason, setRejectReason] = useState('');
  const [rejectError, setRejectError] = useState('');
  const [actionToast, setActionToast] = useState<string>('');
  const [newCatHi, setNewCatHi] = useState('');
  const [newCatEn, setNewCatEn] = useState('');

  const showToast = (msg: string) => {
    setActionToast(msg);
    window.setTimeout(() => setActionToast(''), 3500);
  };

  const pendingRegistrations = users.filter(
    (u) => u.status === 'pending' && (u.role === 'editor' || u.role === 'reporter'),
  );
  const editorRequests = users.filter((u) => u.role === 'editor');
  const reporterRequests = users.filter((u) => u.role === 'reporter');
  const approvalQueue = articles.filter(
    (a) => a.status === 'Pending Super Admin Approval' || a.status === 'Editor Approved',
  );
  const publishedArticles = articles.filter((a) => a.status === 'Published');

  const navItems: WorkspaceNavItem[] = [
    { id: 'overview', label: 'Overview', icon: <LayoutDashboard className="h-4 w-4" /> },
    {
      id: 'registrations',
      label: 'Registration Requests',
      icon: <UserCheck className="h-4 w-4" />,
      badgeCount: pendingRegistrations.length,
    },
    {
      id: 'approvals',
      label: 'Article Approval Requests',
      icon: <ClipboardCheck className="h-4 w-4" />,
      badgeCount: approvalQueue.length,
    },
    { id: 'published', label: 'Published Articles', icon: <FileCheck2 className="h-4 w-4" /> },
    { id: 'editors', label: 'Manage Editors', icon: <Users className="h-4 w-4" /> },
    { id: 'reporters', label: 'Manage Reporters', icon: <Users className="h-4 w-4" /> },
    { id: 'categories', label: 'News Categories', icon: <FolderKanban className="h-4 w-4" /> },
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
      label: 'Published Articles',
      value: publishedArticles.length,
      icon: <FileCheck2 className="h-5 w-5" />,
      accent: 'emerald',
    },
    {
      label: 'Pending Final Approvals',
      value: approvalQueue.length,
      icon: <ClipboardCheck className="h-5 w-5" />,
      accent: 'red',
    },
    {
      label: 'Pending Registration Requests',
      value: pendingRegistrations.length,
      icon: <UserCheck className="h-5 w-5" />,
      accent: 'amber',
    },
  ];

  const getCategoryLabel = (categoryId: string) => {
    const found = categories.find((c) => c.id === categoryId);
    return found ? pickText(found.label) : categoryId;
  };

  const handleConfirmRejectArticle = (e: FormEvent) => {
    e.preventDefault();
    if (!rejectModalArticle) return;
    if (rejectReason.trim().length < 5) {
      setRejectError('अस्वीकार करने का कारण लिखना अनिवार्य है (कम से कम 5 अक्षर)।');
      return;
    }
    superAdminRejectArticle(rejectModalArticle.id, rejectReason);
    showToast(`लेख "${rejectModalArticle.headline}" कारण सहित अस्वीकार किया गया।`);
    setRejectModalArticle(null);
    setRejectReason('');
    setRejectError('');
  };

  const handleAddCategory = (e: FormEvent) => {
    e.preventDefault();
    if (!newCatHi.trim() || !newCatEn.trim()) return;
    addCategory(newCatHi, newCatEn);
    showToast(`नई श्रेणी "${newCatHi.trim()}" जोड़ी गई।`);
    setNewCatHi('');
    setNewCatEn('');
  };

  const activeRegList = regRoleTab === 'editor' ? editorRequests : reporterRequests;

  return (
    <WorkspaceLayout
      role="super_admin"
      workspaceTitle="Super Admin Workspace"
      workspaceSubtitle="प्रकाशन अनुमोदन, यूज़र स्वीकृति एवं संपादकीय नियंत्रण"
      navItems={navItems}
      activeTab={activeTab}
      onSelectTab={(tab) => setActiveTab(tab as AdminTab)}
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
            बंद करें
          </button>
        </div>
      ) : null}

      {/* OVERVIEW */}
      {activeTab === 'overview' ? (
        <div className="space-y-6">
          <StatsGrid items={stats} />

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            {/* Pending Article Approvals Summary */}
            <div className="rounded-md border border-[#E5E2DA] bg-white p-4 sm:p-5">
              <div className="mb-3 flex items-center justify-between border-b border-[#E5E2DA] pb-2.5">
                <h2 className="hindi-headline text-lg font-bold text-[#252525]">
                  अंतिम प्रकाशन हेतु लंबित लेख ({approvalQueue.length})
                </h2>
                <button
                  type="button"
                  onClick={() => setActiveTab('approvals')}
                  className="text-xs font-bold text-[#C62828] hover:underline cursor-pointer"
                >
                  सभी देखें
                </button>
              </div>
              {approvalQueue.length === 0 ? (
                <p className="py-6 text-center text-sm text-[#6B6B6B]">
                  अभी कोई लेख अंतिम अनुमोदन के लिए लंबित नहीं है।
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
                        रिपोर्टर: {art.authorName} · संपादक: {art.assignedEditorName ?? '—'}
                      </p>
                      <div className="mt-2.5 flex flex-wrap gap-2">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => setPreviewArticle(art)}
                        >
                          <Eye className="h-3.5 w-3.5" />
                          Preview
                        </Button>
                        <Button
                          size="sm"
                          variant="primary"
                          onClick={() => {
                            superAdminApproveAndPublish(art.id);
                            showToast(`"${art.headline}" अब पब्लिक वेबसाइट पर प्रकाशित हो गया है।`);
                          }}
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          Approve & Publish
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
                  लंबित पंजीकरण आवेदन ({pendingRegistrations.length})
                </h2>
                <button
                  type="button"
                  onClick={() => setActiveTab('registrations')}
                  className="text-xs font-bold text-[#C62828] hover:underline cursor-pointer"
                >
                  सभी देखें
                </button>
              </div>
              {pendingRegistrations.length === 0 ? (
                <p className="py-6 text-center text-sm text-[#6B6B6B]">
                  कोई लंबित पंजीकरण आवेदन नहीं है।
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
                          {u.role === 'editor' ? 'Editor' : 'Reporter'} · {u.email}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <Button
                          size="sm"
                          variant="primary"
                          onClick={() => {
                            approveRegistration(u.id);
                            showToast(`${u.fullName} का खाता स्वीकृत किया गया।`);
                          }}
                        >
                          Approve
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => {
                            rejectRegistration(u.id);
                            showToast(`${u.fullName} का आवेदन अस्वीकृत किया गया।`);
                          }}
                        >
                          Reject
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

      {/* REGISTRATION REQUESTS */}
      {activeTab === 'registrations' ? (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="hindi-headline text-xl font-bold text-[#252525]">
                पंजीकरण अनुरोध (Registration Requests)
              </h2>
              <p className="text-xs text-[#595959]">
                नए संपादक (Editor) और रिपोर्टर (Reporter) आवेदनों की जांच कर स्वीकृति दें।
              </p>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setRegRoleTab('editor')}
                className={`rounded-md border px-3.5 py-1.5 text-xs font-bold cursor-pointer ${
                  regRoleTab === 'editor'
                    ? 'border-[#C62828] bg-[#C62828] text-white'
                    : 'border-[#D0CCC2] bg-white text-[#252525]'
                }`}
              >
                Editor Requests ({editorRequests.length})
              </button>
              <button
                type="button"
                onClick={() => setRegRoleTab('reporter')}
                className={`rounded-md border px-3.5 py-1.5 text-xs font-bold cursor-pointer ${
                  regRoleTab === 'reporter'
                    ? 'border-[#C62828] bg-[#C62828] text-white'
                    : 'border-[#D0CCC2] bg-white text-[#252525]'
                }`}
              >
                Reporter Requests ({reporterRequests.length})
              </button>
            </div>
          </div>

          <div className="overflow-x-auto rounded-md border border-[#E5E2DA] bg-white">
            <table className="w-full min-w-[720px] border-collapse text-left text-xs">
              <thead className="border-b border-[#E5E2DA] bg-[#FAFAF8] text-[#4A4A4A]">
                <tr>
                  <th className="px-4 py-3 font-bold">Name</th>
                  <th className="px-4 py-3 font-bold">Email</th>
                  <th className="px-4 py-3 font-bold">Phone</th>
                  <th className="px-4 py-3 font-bold">Role</th>
                  <th className="px-4 py-3 font-bold">Registration Date</th>
                  <th className="px-4 py-3 font-bold">Status</th>
                  <th className="px-4 py-3 font-bold">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5E2DA]">
                {activeRegList.map((u) => (
                  <tr key={u.id} className="hover:bg-[#FAFAF8]">
                    <td className="px-4 py-3 font-semibold text-[#252525]">{u.fullName}</td>
                    <td className="px-4 py-3 font-[Inter,sans-serif] text-[#4A4A4A]">{u.email}</td>
                    <td className="px-4 py-3 font-[Inter,sans-serif] text-[#4A4A4A]">{u.phone}</td>
                    <td className="px-4 py-3 capitalize text-[#252525]">
                      {u.role === 'editor' ? 'Editor' : 'Reporter'}
                    </td>
                    <td className="px-4 py-3 font-[Inter,sans-serif] text-[#595959]">
                      {u.registeredAt}
                    </td>
                    <td className="px-4 py-3">
                      <AccountStatusBadge status={u.status} language={language} />
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <Button size="sm" variant="outline" onClick={() => setViewUser(u)}>
                          View Details
                        </Button>
                        {u.status !== 'approved' ? (
                          <Button
                            size="sm"
                            variant="primary"
                            onClick={() => {
                              approveRegistration(u.id);
                              showToast(`${u.fullName} को स्वीकृत किया गया।`);
                            }}
                          >
                            Approve
                          </Button>
                        ) : null}
                        {u.status !== 'rejected' ? (
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => {
                              rejectRegistration(u.id);
                              showToast(`${u.fullName} का आवेदन अस्वीकृत किया गया।`);
                            }}
                          >
                            Reject
                          </Button>
                        ) : null}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : null}

      {/* ARTICLE APPROVAL REQUESTS */}
      {activeTab === 'approvals' ? (
        <div className="space-y-4">
          <div>
            <h2 className="hindi-headline text-xl font-bold text-[#252525]">
              लेख प्रकाशन अनुमोदन अनुरोध (Article Approval Requests)
            </h2>
            <p className="text-xs text-[#595959]">
              संपादकों द्वारा आगे भेजे गए सभी लेख। केवल Super Admin अंतिम प्रकाशन कर सकता है।
            </p>
          </div>

          {approvalQueue.length === 0 ? (
            <div className="rounded-md border border-[#E5E2DA] bg-white p-10 text-center text-sm text-[#6B6B6B]">
              अंतिम स्वीकृति के लिए कोई लेख लंबित नहीं है।
            </div>
          ) : (
            <div className="space-y-4">
              {approvalQueue.map((art) => (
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
                            <strong>Reporter:</strong> {art.authorName}
                          </span>
                          <span>
                            <strong>Editor:</strong> {art.assignedEditorName ?? '—'}
                          </span>
                          <span>
                            <strong>Submitted:</strong> {art.submittedAt ?? art.updatedAt}
                          </span>
                          {art.videoUrl ? (
                            <span className="font-semibold text-[#C62828]">वीडियो संलग्न</span>
                          ) : null}
                          {art.sourceLinks.length > 0 ? (
                            <span>स्रोत लिंक: {art.sourceLinks.length}</span>
                          ) : null}
                        </div>
                      </div>
                    </div>

                    <div className="flex shrink-0 flex-wrap gap-2">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => setPreviewArticle(art)}
                      >
                        <Eye className="h-3.5 w-3.5" />
                        Preview Article
                      </Button>
                      <Button
                        size="sm"
                        variant="primary"
                        onClick={() => {
                          superAdminApproveAndPublish(art.id);
                          showToast(
                            `"${art.headline}" स्वीकृत होकर Mathura Today मुख्य वेबसाइट पर प्रकाशित हो गया!`,
                          );
                        }}
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Final Approve & Publish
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
                        Reject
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
      {activeTab === 'published' ? (
        <div className="space-y-4">
          <h2 className="hindi-headline text-xl font-bold text-[#252525]">
            प्रकाशित समाचार (Published Articles — {publishedArticles.length})
          </h2>
          <div className="overflow-x-auto rounded-md border border-[#E5E2DA] bg-white">
            <table className="w-full min-w-[680px] border-collapse text-left text-xs">
              <thead className="border-b border-[#E5E2DA] bg-[#FAFAF8]">
                <tr>
                  <th className="px-4 py-3 font-bold">Headline</th>
                  <th className="px-4 py-3 font-bold">Category</th>
                  <th className="px-4 py-3 font-bold">Reporter</th>
                  <th className="px-4 py-3 font-bold">Published At</th>
                  <th className="px-4 py-3 font-bold">Status</th>
                  <th className="px-4 py-3 font-bold">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5E2DA]">
                {publishedArticles.map((art) => (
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
                          Preview
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => {
                            superAdminUnpublishArticle(art.id);
                            showToast(`"${art.headline}" को पब्लिक वेबसाइट से हटाया गया।`);
                          }}
                        >
                          Unpublish
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : null}

      {/* MANAGE EDITORS / REPORTERS */}
      {activeTab === 'editors' || activeTab === 'reporters' ? (
        <div className="space-y-4">
          <h2 className="hindi-headline text-xl font-bold text-[#252525]">
            {activeTab === 'editors' ? 'संपादक प्रबंधन (Manage Editors)' : 'रिपोर्टर प्रबंधन (Manage Reporters)'}
          </h2>
          <div className="overflow-x-auto rounded-md border border-[#E5E2DA] bg-white">
            <table className="w-full min-w-[680px] border-collapse text-left text-xs">
              <thead className="border-b border-[#E5E2DA] bg-[#FAFAF8]">
                <tr>
                  <th className="px-4 py-3 font-bold">Name</th>
                  <th className="px-4 py-3 font-bold">Email</th>
                  <th className="px-4 py-3 font-bold">Phone</th>
                  <th className="px-4 py-3 font-bold">Location</th>
                  <th className="px-4 py-3 font-bold">Status</th>
                  <th className="px-4 py-3 font-bold">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5E2DA]">
                {(activeTab === 'editors' ? editorRequests : reporterRequests).map((u) => (
                  <tr key={u.id}>
                    <td className="px-4 py-3 font-semibold text-[#252525]">{u.fullName}</td>
                    <td className="px-4 py-3 font-[Inter,sans-serif]">{u.email}</td>
                    <td className="px-4 py-3 font-[Inter,sans-serif]">{u.phone}</td>
                    <td className="px-4 py-3">
                      {u.city || u.state ? `${u.city ?? ''}${u.city && u.state ? ', ' : ''}${u.state ?? ''}` : '—'}
                    </td>
                    <td className="px-4 py-3">
                      <AccountStatusBadge status={u.status} language={language} />
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex gap-2">
                        <Button size="sm" variant="outline" onClick={() => setViewUser(u)}>
                          Details
                        </Button>
                        {u.status === 'approved' ? (
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => {
                              setUserAccountStatus(u.id, 'rejected');
                              showToast(`${u.fullName} को निष्क्रिय किया गया।`);
                            }}
                          >
                            Suspend
                          </Button>
                        ) : (
                          <Button
                            size="sm"
                            variant="primary"
                            onClick={() => {
                              setUserAccountStatus(u.id, 'approved');
                              showToast(`${u.fullName} को सक्रिय किया गया।`);
                            }}
                          >
                            Activate
                          </Button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : null}

      {/* NEWS CATEGORIES */}
      {activeTab === 'categories' ? (
        <div className="space-y-5">
          <h2 className="hindi-headline text-xl font-bold text-[#252525]">
            समाचार श्रेणियां (News Categories)
          </h2>

          <form
            onSubmit={handleAddCategory}
            className="flex flex-wrap items-end gap-3 rounded-md border border-[#E5E2DA] bg-white p-4"
          >
            <div>
              <label htmlFor="cat-hi" className="mb-1 block text-xs font-semibold text-[#252525]">
                श्रेणी नाम (हिंदी)
              </label>
              <input
                id="cat-hi"
                type="text"
                value={newCatHi}
                onChange={(e) => setNewCatHi(e.target.value)}
                placeholder="उदा. स्वास्थ्य"
                className="rounded border border-[#D0CCC2] px-3 py-1.5 text-sm focus:border-[#C62828] focus:outline-none"
              />
            </div>
            <div>
              <label htmlFor="cat-en" className="mb-1 block text-xs font-semibold text-[#252525]">
                Category Name (English)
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
              श्रेणी जोड़ें
            </Button>
          </form>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-3">
            {categories.map((cat) => (
              <div
                key={cat.id}
                className="flex items-center justify-between rounded-md border border-[#E5E2DA] bg-white p-3.5"
              >
                <div>
                  <p className="text-sm font-bold text-[#252525]">{cat.label.hi}</p>
                  <p className="font-[Inter,sans-serif] text-xs text-[#6B6B6B]">{cat.label.en}</p>
                </div>
                <span className="rounded bg-[#F3F1EC] px-2 py-0.5 font-[Inter,sans-serif] text-[11px] text-[#595959]">
                  {cat.slug}
                </span>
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
                आवेदक विवरण (Applicant Details)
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
                <strong>नाम:</strong> {viewUser.fullName}
              </p>
              <p>
                <strong>भूमिका:</strong> {viewUser.role === 'editor' ? 'Editor' : 'Reporter'}
              </p>
              <p>
                <strong>ईमेल:</strong> {viewUser.email}
              </p>
              <p>
                <strong>फ़ोन:</strong> {viewUser.phone}
              </p>
              {viewUser.city || viewUser.state ? (
                <p>
                  <strong>स्थान:</strong> {viewUser.city}, {viewUser.state}
                </p>
              ) : null}
              <p>
                <strong>पंजीकरण तिथि:</strong> {viewUser.registeredAt}
              </p>
              <p>
                <strong>परिचय:</strong> {viewUser.bio ?? '—'}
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
                <h3 className="text-base font-bold">लेख अस्वीकार करें (Mandatory Reason)</h3>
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
              अस्वीकृति कारण (अनिवार्य) *
            </label>
            <textarea
              id="sa-reject-reason"
              rows={3}
              value={rejectReason}
              onChange={(e) => {
                setRejectReason(e.target.value);
                setRejectError('');
              }}
              placeholder="संपादक और रिपोर्टर के लिए स्पष्ट कारण लिखें..."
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
                रद्द करें
              </Button>
              <Button type="submit" variant="primary" size="sm">
                अस्वीकार करें (Reject)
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
