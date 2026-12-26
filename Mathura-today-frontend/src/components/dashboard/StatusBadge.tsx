import type { AccountStatus, WorkflowStatus } from '../../types/news';

const WORKFLOW_STATUS_MAP: Record<
  WorkflowStatus,
  { labelHi: string; labelEn: string; classes: string }
> = {
  Draft: {
    labelHi: 'ड्राफ्ट (Draft)',
    labelEn: 'Draft',
    classes: 'bg-[#F3F1EC] text-[#4A4A4A] border-[#D0CCC2]',
  },
  'Submitted to Editor': {
    labelHi: 'संपादक को भेजा गया',
    labelEn: 'Submitted to Editor',
    classes: 'bg-sky-50 text-sky-800 border-sky-200',
  },
  'Under Editorial Review': {
    labelHi: 'संपादकीय समीक्षा में',
    labelEn: 'Under Editorial Review',
    classes: 'bg-indigo-50 text-indigo-800 border-indigo-200',
  },
  'Changes Requested': {
    labelHi: 'सुधार अपेक्षित',
    labelEn: 'Changes Requested',
    classes: 'bg-amber-50 text-amber-900 border-amber-300',
  },
  'Editor Rejected': {
    labelHi: 'संपादक द्वारा अस्वीकृत',
    labelEn: 'Editor Rejected',
    classes: 'bg-rose-50 text-rose-800 border-rose-200',
  },
  'Editor Approved': {
    labelHi: 'संपादक द्वारा स्वीकृत',
    labelEn: 'Editor Approved',
    classes: 'bg-teal-50 text-teal-800 border-teal-200',
  },
  'Pending Super Admin Approval': {
    labelHi: 'सुपर एडमिन स्वीकृति लंबित',
    labelEn: 'Pending Super Admin Approval',
    classes: 'bg-purple-50 text-purple-800 border-purple-200',
  },
  Published: {
    labelHi: 'प्रकाशित (Published)',
    labelEn: 'Published',
    classes: 'bg-emerald-50 text-emerald-800 border-emerald-300',
  },
  'Super Admin Rejected': {
    labelHi: 'सुपर एडमिन द्वारा अस्वीकृत',
    labelEn: 'Super Admin Rejected',
    classes: 'bg-red-50 text-[#C62828] border-[#C62828]/40',
  },
};

const ACCOUNT_STATUS_MAP: Record<
  AccountStatus,
  { labelHi: string; labelEn: string; classes: string }
> = {
  approved: {
    labelHi: 'स्वीकृत (Approved)',
    labelEn: 'Approved',
    classes: 'bg-emerald-50 text-emerald-800 border-emerald-300',
  },
  pending: {
    labelHi: 'स्वीकृति लंबित (Pending)',
    labelEn: 'Pending Approval',
    classes: 'bg-amber-50 text-amber-900 border-amber-300',
  },
  rejected: {
    labelHi: 'अस्वीकृत (Rejected)',
    labelEn: 'Rejected',
    classes: 'bg-red-50 text-[#C62828] border-[#C62828]/40',
  },
};

export function WorkflowStatusBadge({
  status,
  language = 'hi',
}: {
  status: WorkflowStatus;
  language?: 'hi' | 'en';
}) {
  const cfg = WORKFLOW_STATUS_MAP[status];
  return (
    <span
      className={`inline-flex items-center rounded border px-2 py-0.5 text-[11px] font-semibold leading-snug ${cfg.classes}`}
    >
      {language === 'hi' ? cfg.labelHi : cfg.labelEn}
    </span>
  );
}

export function AccountStatusBadge({
  status,
  language = 'hi',
}: {
  status: AccountStatus;
  language?: 'hi' | 'en';
}) {
  const cfg = ACCOUNT_STATUS_MAP[status];
  return (
    <span
      className={`inline-flex items-center rounded border px-2 py-0.5 text-[11px] font-semibold leading-snug ${cfg.classes}`}
    >
      {language === 'hi' ? cfg.labelHi : cfg.labelEn}
    </span>
  );
}
