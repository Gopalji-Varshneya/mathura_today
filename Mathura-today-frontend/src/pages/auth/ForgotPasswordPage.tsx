import { zodResolver } from '@hookform/resolvers/zod';
import { AlertCircle, ArrowLeft, CheckCircle2, Mail, Send } from 'lucide-react';
import { useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link } from 'react-router-dom';
import { AuthCardShell } from '../../components/auth/AuthCardShell';
import { FormField } from '../../components/auth/FormField';
import { Button } from '../../components/ui/Button';
import { useLanguage } from '../../context/language-context';
import {
  createForgotPasswordSchema,
  type ForgotPasswordFormValues,
} from '../../validation/authSchemas';

type SubmitState =
  | { status: 'idle' }
  | { status: 'success'; email: string }
  | { status: 'error'; message: string };

/**
 * Password recovery request page ready for backend email integration.
 */
export function ForgotPasswordPage() {
  const { language } = useLanguage();
  const isHi = language === 'hi';
  const [submitState, setSubmitState] = useState<SubmitState>({ status: 'idle' });

  const schema = useMemo(() => createForgotPasswordSchema(language), [language]);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ForgotPasswordFormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      email: '',
    },
  });

  const onSubmit = (values: ForgotPasswordFormValues) => {
    try {
      setSubmitState({
        status: 'success',
        email: values.email,
      });
    } catch {
      setSubmitState({
        status: 'error',
        message: isHi
          ? 'पासवर्ड रीसेट अनुरोध प्रोसेस करने में समस्या आई। कृपया पुनः प्रयास करें।'
          : 'Unable to process the password reset request. Please try again.',
      });
    }
  };

  return (
    <AuthCardShell
      maxWidth="md"
      title={isHi ? 'पासवर्ड रीसेट अनुरोध' : 'Reset Your Password'}
      subtitle={
        isHi
          ? 'अपना पंजीकृत ईमेल पता दर्ज करें। पासवर्ड रीसेट लिंक भेजने के लिए यह पृष्ठ बैकएंड ईमेल सेवा के लिए तैयार है।'
          : 'Enter your registered email address to receive password recovery instructions once email delivery is connected.'
      }
    >
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
        <FormField
          id="forgot-email"
          label={isHi ? 'पंजीकृत ईमेल पता (Email)' : 'Registered Email Address'}
          required
          error={errors.email?.message}
        >
          <div className="relative">
            <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6B6B6B]" />
            <input
              id="forgot-email"
              type="email"
              autoComplete="email"
              placeholder="name@mathuratoday.in"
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

        <Button type="submit" size="lg" disabled={isSubmitting} className="w-full">
          <Send className="h-4 w-4" />
          <span>{isHi ? 'रीसेट अनुरोध भेजें' : 'Send Reset Instructions'}</span>
        </Button>

        {submitState.status === 'success' ? (
          <div
            role="status"
            className="rounded-md border border-emerald-300 bg-emerald-50 p-4 text-sm text-emerald-950"
          >
            <div className="flex items-start gap-2.5">
              <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-700" />
              <div>
                <p className="font-bold">
                  {isHi ? 'रीसेट अनुरोध सत्यापित हो गया' : 'Reset Request Validated'}
                </p>
                <p className="mt-1 text-xs leading-relaxed text-emerald-900">
                  {isHi
                    ? `ईमेल "${submitState.email}" के लिए अनुरोध तैयार है। अगले चरण में बैकएंड ईमेल सेवा जुड़ने पर इस पते पर सुरक्षित रीसेट लिंक भेजा जाएगा।`
                    : `Request for "${submitState.email}" is validated and ready. Once backend email delivery is integrated, a secure reset link will be sent to this address.`}
                </p>
              </div>
            </div>
          </div>
        ) : null}

        {submitState.status === 'error' ? (
          <div
            role="alert"
            className="rounded-md border border-[#C62828]/40 bg-[#FDF1F1] p-4 text-sm text-[#252525]"
          >
            <div className="flex items-start gap-2.5">
              <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-[#C62828]" />
              <p className="text-xs font-medium text-[#C62828]">{submitState.message}</p>
            </div>
          </div>
        ) : null}

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#E5E2DA] pt-4 text-sm">
          <Link
            to="/login"
            className="inline-flex items-center gap-1.5 font-semibold text-[#C62828] hover:underline"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>{isHi ? 'लॉगिन पर वापस जाएं' : 'Back to Login'}</span>
          </Link>
          <Link to="/register" className="text-xs font-semibold text-[#4A4A4A] hover:text-[#C62828]">
            {isHi ? 'नया पंजीकरण करें' : 'Create an account'}
          </Link>
        </div>
      </form>
    </AuthCardShell>
  );
}
