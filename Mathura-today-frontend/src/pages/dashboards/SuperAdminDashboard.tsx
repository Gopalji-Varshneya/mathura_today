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
  Trash2,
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
  const isHi = language === 'hi';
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
    deleteCategory,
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
  const approvalQueue = articles.filter(
    (a) => a.status === 'Pending Super Admin Approval' || a.status === 'Editor Approved',
  );
  const publishedArticles = articles.filter((a) => a.status === 'Published');

  const navItems: WorkspaceNavItem[] = [
    { id: 'overview', label: isHi ? 'सारांश' : 'Overview', icon: <LayoutDashboard className="h-4 w-4" /> },
    {
      id: 'registrations',
      label: isHi ? 'पंजीकरण अनुरोध' : 'Registration Requests',
      icon: <UserCheck className="h-4 w-4" />,
      badgeCount: pendingRegistrations.length,
    },
    {
      id: 'approvals',
      label: isHi ? 'लेख स्वीकृति अनुरोध' : 'Article Approval Requests',
      icon: <ClipboardCheck className="h-4 w-4" />,
      badgeCount: approvalQueue.length,
    },
    { id: 'published', label: isHi ? 'प्रकाशित लेख' : 'Published Articles', icon: <FileCheck2 className="h-4 w-4" /> },
    { id: 'editors', label: isHi ? 'संपादक प्रबंधन' : 'Manage Editors', icon: <Users className="h-4 w-4" /> },
    { id: 'reporters', label: isHi ? 'रिपोर्टर प्रबंधन' : 'Manage Reporters', icon: <Users className="h-4 w-4" /> },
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

  const handleConfirmRejectArticle = (e: FormEvent) => {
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
    superAdminRejectArticle(rejectModalArticle.id, rejectReason);
    showToast(
      isHi
        ? `लेख "${rejectModalArticle.headline}" कारण सहित अस्वीकार किया गया।`
        : `Article "${rejectModalArticle.headline}" was rejected with a reason.`,
    );
    setRejectModalArticle(null);
    setRejectReason('');
    setRejectError('');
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

  const activeRegList = regRoleTab === 'editor' ? editorRequests : reporterRequests;

  return (
    <WorkspaceLayout
      role="super_admin"
      workspaceTitle={isHi ? 'सुपर एडमिन कार्यक्षेत्र' : 'Super Admin Workspace'}
      workspaceSubtitle={
        isHi
          ? 'प्रकाशन अनुमोदन, यूज़र स्वीकृति एवं संपादकीय नियंत्रण'
          : 'Publishing approvals, user onboarding & editorial control'
      }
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
            {isHi ? 'बंद करें' : 'Close'}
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
                        {isHi ? 'संपादक:' : 'Editor:'} {art.assignedEditorName ?? '—'}
                      </p>
                      <div className="mt-2.5 flex flex-wrap gap-2">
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
                  onClick={() => setActiveTab('registrations')}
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

      {/* REGISTRATION REQUESTS */}
      {activeTab === 'registrations' ? (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="hindi-headline text-xl font-bold text-[#252525]">
                {isHi ? 'पंजीकरण अनुरोध' : 'Registration Requests'}
              </h2>
              <p className="text-xs text-[#595959]">
                {isHi
                  ? 'नए संपादक और रिपोर्टर आवेदनों की जांच कर स्वीकृति दें।'
                  : 'Review and approve or reject new Editor and Reporter applications.'}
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
                {isHi ? 'संपादक आवेदन' : 'Editor Requests'} ({editorRequests.length})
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
                {isHi ? 'रिपोर्टर आवेदन' : 'Reporter Requests'} ({reporterRequests.length})
              </button>
            </div>
          </div>

          <div className="overflow-x-auto rounded-md border border-[#E5E2DA] bg-white">
            <table className="w-full min-w-[720px] border-collapse text-left text-xs">
              <thead className="border-b border-[#E5E2DA] bg-[#FAFAF8] text-[#4A4A4A]">
                <tr>
                  <th className="px-4 py-3 font-bold">{isHi ? 'नाम' : 'Name'}</th>
                  <th className="px-4 py-3 font-bold">{isHi ? 'ईमेल' : 'Email'}</th>
                  <th className="px-4 py-3 font-bold">{isHi ? 'फ़ोन' : 'Phone'}</th>
                  <th className="px-4 py-3 font-bold">{isHi ? 'भूमिका' : 'Role'}</th>
                  <th className="px-4 py-3 font-bold">{isHi ? 'पंजीकरण तिथि' : 'Registration Date'}</th>
                  <th className="px-4 py-3 font-bold">{isHi ? 'स्थिति' : 'Status'}</th>
                  <th className="px-4 py-3 font-bold">{isHi ? 'कार्रवाई' : 'Actions'}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5E2DA]">
                {activeRegList.map((u) => (
                  <tr key={u.id} className="hover:bg-[#FAFAF8]">
                    <td className="px-4 py-3 font-semibold text-[#252525]">{u.fullName}</td>
                    <td className="px-4 py-3 font-[Inter,sans-serif] text-[#4A4A4A]">{u.email}</td>
                    <td className="px-4 py-3 font-[Inter,sans-serif] text-[#4A4A4A]">{u.phone}</td>
                    <td className="px-4 py-3 text-[#252525]">
                      {u.role === 'editor'
                        ? isHi
                          ? 'संपादक'
                          : 'Editor'
                        : isHi
                          ? 'रिपोर्टर'
                          : 'Reporter'}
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
                          {isHi ? 'विवरण देखें' : 'View Details'}
                        </Button>
                        {u.status !== 'approved' ? (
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
                        ) : null}
                        {u.status !== 'rejected' ? (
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
              {isHi ? 'लेख प्रकाशन अनुमोदन अनुरोध' : 'Article Approval Requests'}
            </h2>
            <p className="text-xs text-[#595959]">
              {isHi
                ? 'संपादकों द्वारा आगे भेजे गए सभी लेख। केवल सुपर एडमिन अंतिम प्रकाशन कर सकता है।'
                : 'Stories forwarded by Editors. Only the Super Admin can give final publishing approval.'}
            </p>
          </div>

          {approvalQueue.length === 0 ? (
            <div className="rounded-md border border-[#E5E2DA] bg-white p-10 text-center text-sm text-[#6B6B6B]">
              {isHi
                ? 'अंतिम स्वीकृति के लिए कोई लेख लंबित नहीं है।'
                : 'No articles pending final approval.'}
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
                            <strong>{isHi ? 'लेखक:' : 'Author:'}</strong> {art.authorName}
                          </span>
                          <span>
                            <strong>{isHi ? 'संपादक:' : 'Editor:'}</strong> {art.assignedEditorName ?? '—'}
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
      {activeTab === 'published' ? (
        <div className="space-y-4">
          <h2 className="hindi-headline text-xl font-bold text-[#252525]">
            {isHi ? `प्रकाशित समाचार (${publishedArticles.length})` : `Published Articles (${publishedArticles.length})`}
          </h2>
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
            {activeTab === 'editors'
              ? isHi
                ? 'संपादक प्रबंधन'
                : 'Manage Editors'
              : isHi
                ? 'रिपोर्टर प्रबंधन'
                : 'Manage Reporters'}
          </h2>
          <div className="overflow-x-auto rounded-md border border-[#E5E2DA] bg-white">
            <table className="w-full min-w-[680px] border-collapse text-left text-xs">
              <thead className="border-b border-[#E5E2DA] bg-[#FAFAF8]">
                <tr>
                  <th className="px-4 py-3 font-bold">{isHi ? 'नाम' : 'Name'}</th>
                  <th className="px-4 py-3 font-bold">{isHi ? 'ईमेल' : 'Email'}</th>
                  <th className="px-4 py-3 font-bold">{isHi ? 'फ़ोन' : 'Phone'}</th>
                  <th className="px-4 py-3 font-bold">{isHi ? 'स्थान' : 'Location'}</th>
                  <th className="px-4 py-3 font-bold">{isHi ? 'स्थिति' : 'Status'}</th>
                  <th className="px-4 py-3 font-bold">{isHi ? 'कार्रवाई' : 'Actions'}</th>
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
                          {isHi ? 'विवरण' : 'Details'}
                        </Button>
                        {u.status === 'approved' ? (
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
