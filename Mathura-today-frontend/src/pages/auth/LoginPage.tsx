import { zodResolver } from '@hookform/resolvers/zod';
import {
  AlertCircle,
  Clock,
  LockKeyhole,
  LogIn,
  Mail,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { AuthCardShell } from '../../components/auth/AuthCardShell';
import { FormField } from '../../components/auth/FormField';
import { PasswordInput } from '../../components/auth/PasswordInput';
import { Button } from '../../components/ui/Button';
import { useLanguage } from '../../context/language-context';
import { useNewsroom } from '../../context/newsroom-context';
import type { UserRole } from '../../types/news';
import {
  createUnifiedLoginSchema,
  type UnifiedLoginValues,
} from '../../validation/authSchemas';

const ROLE_WORKSPACE_PATH: Record<UserRole, string> = {
  super_admin: '/dashboard/super-admin',
  editor: '/dashboard/editor',
  reporter: '/dashboard/reporter',
};

/**
 * Unified newsroom login page (/login).
 * Identifies the user's actual role & approval status from registered accounts
 * and routes approved users to their corresponding workspace.
 */
export function LoginPage() {
  const { language } = useLanguage();
  const isHi = language === 'hi';
  const navigate = useNavigate();
  const { currentUser, loginWithCredentials } = useNewsroom();
  const [authBanner, setAuthBanner] = useState<{
    type: 'error' | 'pending' | 'rejected';
    title: string;
    detail: string;
  } | null>(null);

  const schema = useMemo(() => createUnifiedLoginSchema(language), [language]);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<UnifiedLoginValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      email: '',
      password: '',
      rememberMe: false,
    },
  });

  if (currentUser && currentUser.status === 'approved') {
    return <Navigate to={ROLE_WORKSPACE_PATH[currentUser.role]} replace />;
  }

  const onSubmit = async (values: UnifiedLoginValues) => {
    setAuthBanner(null);
    const result = await loginWithCredentials(values.email, values.password);

    if (result.ok) {
      navigate(ROLE_WORKSPACE_PATH[result.user.role]);
      return;
    }

    if (result.reason === 'pending_approval') {
      setAuthBanner({
        type: 'pending',
        title: isHi ? 'पंजीकरण स्वीकृति लंबित है (Pending Approval)' : 'Registration Pending Approval',
        detail: isHi
          ? `${result.user.fullName} का ${result.user.role === 'editor' ? 'Editor' : 'Reporter'} आवेदन अभी Super Admin के पास समीक्षाधीन है। स्वीकृति मिलने के बाद ही आप अपने कार्यक्षेत्र में प्रवेश कर सकेंगे।`
          : `Your ${result.user.role} registration is still awaiting Super Admin approval.`,
      });
      return;
    }

    if (result.reason === 'rejected') {
      setAuthBanner({
        type: 'rejected',
        title: isHi ? 'पंजीकरण आवेदन अस्वीकृत (Rejected)' : 'Registration Rejected',
        detail:
          result.user.rejectionReason ||
          (isHi
            ? 'आपका पंजीकरण आवेदन Super Admin द्वारा अस्वीकृत किया गया है।'
            : 'Your registration request was rejected by the Super Admin.'),
      });
      return;
    }

    setAuthBanner({
      type: 'error',
      title: isHi ? 'लॉगिन असफल' : 'Invalid Credentials',
      detail: isHi
        ? 'ईमेल या पासवर्ड गलत है। कृपया पुनः जांचें या नीचे दिए गए डेमो खातों का उपयोग करें।'
        : 'Email or password is incorrect. Please check your credentials or use a demo account below.',
    });
  };

  return (
    <AuthCardShell
      maxWidth="md"
      title={isHi ? 'मथुरा टुडे न्यूज़रूम लॉगिन' : 'Mathura Today Newsroom Login'}
      subtitle={
        isHi
          ? 'अपने पंजीकृत ईमेल और पासवर्ड से लॉगिन करें। आपकी भूमिका और स्वीकृति स्थिति के अनुसार आपको सही कार्यक्षेत्र में भेजा जाएगा।'
          : 'Sign in with your registered email and password. You will be routed automatically to your verified role workspace.'
      }
    >
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
        {authBanner ? (
          <div
            role="alert"
            className={`rounded-md border p-3.5 text-xs ${
              authBanner.type === 'pending'
                ? 'border-amber-300 bg-amber-50 text-amber-950'
                : 'border-[#C62828]/40 bg-[#FDF1F1] text-[#252525]'
            }`}
          >
            <div className="flex items-start gap-2.5">
              {authBanner.type === 'pending' ? (
                <Clock className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
              ) : (
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#C62828]" />
              )}
              <div>
                <p className="font-bold">{authBanner.title}</p>
                <p className="mt-1 leading-relaxed">{authBanner.detail}</p>
              </div>
            </div>
          </div>
        ) : null}

        <FormField
          id="login-email"
          label={isHi ? 'ईमेल या मोबाइल नंबर' : 'Email or Phone Number'}
          required
          error={errors.email?.message}
        >
          <div className="relative">
            <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6B6B6B]" />
            <input
              id="login-email"
              type="text"
              autoComplete="username"
              placeholder="name@mathuratoday.in / +919876543210"
              aria-invalid={Boolean(errors.email)}
              {...register('email')}
              className={`w-full rounded-md border bg-white py-2.5 pl-10 pr-3.5 text-sm text-[#252525] placeholder:text-[#7A7A7A] focus:outline-none ${
                errors.email
                  ? 'border-[#C62828] focus:border-[#C62828]'
                  : 'border-[#D0CCC2] focus:border-[#C62828]'
              }`}
            />
          </div>
        </FormField>

        <FormField
          id="login-password"
          label={isHi ? 'पासवर्ड (Password)' : 'Password'}
          required
          error={errors.password?.message}
        >
          <div className="relative">
            <LockKeyhole className="pointer-events-none absolute left-3 top-1/2 z-10 h-4 w-4 -translate-y-1/2 text-[#6B6B6B]" />
            <PasswordInput
              id="login-password"
              autoComplete="current-password"
              placeholder={isHi ? 'अपना पासवर्ड दर्ज करें' : 'Enter your password'}
              hasError={Boolean(errors.password)}
              showLabel={isHi ? 'पासवर्ड दिखाएं' : 'Show password'}
              hideLabel={isHi ? 'पासवर्ड छिपाएं' : 'Hide password'}
              className="pl-10"
              {...register('password')}
            />
          </div>
        </FormField>

        <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
          <label className="inline-flex items-center gap-2 text-xs font-medium text-[#4A4A4A] cursor-pointer sm:text-sm">
            <input
              type="checkbox"
              {...register('rememberMe')}
              className="h-4 w-4 rounded border-[#D0CCC2] accent-[#C62828] cursor-pointer"
            />
            <span>{isHi ? 'मुझे याद रखें (Remember me)' : 'Remember me'}</span>
          </label>

          <Link
            to="/forgot-password"
            className="text-xs font-semibold text-[#C62828] hover:underline sm:text-sm"
          >
            {isHi ? 'पासवर्ड भूल गए?' : 'Forgot password?'}
          </Link>
        </div>

        <Button type="submit" size="lg" disabled={isSubmitting} className="w-full">
          <LogIn className="h-4 w-4" />
          <span>{isHi ? 'लॉगिन करें' : 'Sign In'}</span>
        </Button>
      </form>

      {/* Registration Links */}
      <div className="mt-5 border-t border-[#E5E2DA] pt-4 text-center text-xs text-[#4A4A4A]">
        <p className="mb-2 font-semibold">
          {isHi ? 'नए सदस्य के रूप में पंजीकरण करें:' : 'Register as a new newsroom member:'}
        </p>
        <div className="flex flex-wrap items-center justify-center gap-3">
          <Link to="/register/reporter" className="font-bold text-[#C62828] hover:underline">
            {isHi ? 'रिपोर्टर पंजीकरण' : 'News Reporter'}
          </Link>
          <span>•</span>
          <Link to="/register/editor" className="font-bold text-[#C62828] hover:underline">
            {isHi ? 'संपादक पंजीकरण' : 'Editor'}
          </Link>
        </div>
        <p className="mt-2 text-[11px] text-[#6B6B6B]">
          {isHi
            ? 'नोट: पूरे प्लेटफॉर्म पर केवल 1 Super Admin खाता होता है, इसलिए Super Admin के लिए केवल लॉगिन उपलब्ध है।'
            : 'Note: There is only one Super Admin account for the platform, so Super Admin access is Login-only.'}
        </p>
      </div>
    </AuthCardShell>
  );
}
