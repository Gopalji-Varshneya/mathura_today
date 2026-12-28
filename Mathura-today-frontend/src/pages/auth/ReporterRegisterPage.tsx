import { zodResolver } from '@hookform/resolvers/zod';
import { AlertCircle, CheckCircle2, Newspaper, Upload, X } from 'lucide-react';
import { useEffect, useMemo, useState, type ChangeEvent } from 'react';
import { useForm } from 'react-hook-form';
import { Link } from 'react-router-dom';
import { AuthCardShell } from '../../components/auth/AuthCardShell';
import { FormField } from '../../components/auth/FormField';
import { PasswordInput } from '../../components/auth/PasswordInput';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { useLanguage } from '../../context/language-context';
import { useNewsroom } from '../../context/newsroom-context';
import {
  createReporterRegisterSchema,
  type ReporterRegisterValues,
} from '../../validation/authSchemas';

/**
 * Dedicated News Reporter registration page (/register/reporter).
 * Captures City & State beat details and creates a Pending Approval Reporter request.
 */
export function ReporterRegisterPage() {
  const { language } = useLanguage();
  const isHi = language === 'hi';
  const { registerUser, sendRegistrationOtp } = useNewsroom();

  const [photoDataUrl, setPhotoDataUrl] = useState<string>('');
  const [photoName, setPhotoName] = useState<string>('');
  const [photoError, setPhotoError] = useState<string>('');
  const [serverError, setServerError] = useState<string>('');
  const [submittedEmail, setSubmittedEmail] = useState<string | null>(null);
  const [otpRequestedFor, setOtpRequestedFor] = useState<string>('');
  const [otpStatusMsg, setOtpStatusMsg] = useState<string>('');
  const [isResendingOtp, setIsResendingOtp] = useState(false);
  const [resendCooldown, setResendCooldown] = useState(0);
  const [showSuccessToast, setShowSuccessToast] = useState(false);

  useEffect(() => {
    if (!showSuccessToast) return;
    const timer = window.setTimeout(() => setShowSuccessToast(false), 5000);
    return () => window.clearTimeout(timer);
  }, [showSuccessToast]);

  useEffect(() => {
    if (resendCooldown <= 0) return;
    const timer = window.setTimeout(() => {
      setResendCooldown((prev) => Math.max(0, prev - 1));
    }, 1000);
    return () => window.clearTimeout(timer);
  }, [resendCooldown]);

  const schema = useMemo(() => createReporterRegisterSchema(language), [language]);

  const {
    register,
    handleSubmit,
    reset,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<ReporterRegisterValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      fullName: '',
      email: '',
      phone: '',
      city: '',
      state: '',
      password: '',
      confirmPassword: '',
      bio: '',
      otp: '',
    },
  });

  const watchedEmail = watch('email').trim();
  const isOtpActiveForCurrentEmail =
    Boolean(otpRequestedFor) && otpRequestedFor.toLowerCase() === watchedEmail.toLowerCase();

  const handlePhotoChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    setPhotoError('');
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setPhotoError(isHi ? 'कृपया केवल छवि फ़ाइल चुनें।' : 'Please choose a valid image file.');
      return;
    }

    if (file.size > 1024 * 1024) {
      setPhotoError(isHi ? 'फ़ोटो 1 MB से कम होनी चाहिए।' : 'Photo must be under 1 MB.');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setPhotoDataUrl(reader.result);
        setPhotoName(file.name);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleClearPhoto = () => {
    setPhotoDataUrl('');
    setPhotoName('');
    setPhotoError('');
  };

  const onSubmit = async (values: ReporterRegisterValues) => {
    setServerError('');
    setOtpStatusMsg('');
    if (otpRequestedFor.toLowerCase() !== values.email.trim().toLowerCase()) {
      const otpResult = await sendRegistrationOtp(values.email);
      if (!otpResult.ok) {
        setServerError(otpResult.message);
        return;
      }
      setOtpRequestedFor(values.email.trim());
      setResendCooldown(60);
      setOtpStatusMsg(
        isHi
          ? `${values.email.trim()} पर सत्यापन कोड भेज दिया गया है। कृपया Inbox के साथ Spam/Updates फ़ोल्डर भी जांचें।`
          : `Verification code sent to ${values.email.trim()}. Please check your Inbox as well as Spam/Updates.`,
      );
      return;
    }
    const result = await registerUser({
      fullName: values.fullName,
      email: values.email,
      phone: values.phone,
      password: values.password,
      role: 'reporter',
      city: values.city,
      state: values.state,
      profileImage: photoDataUrl || undefined,
      bio: values.bio,
      otp: values.otp,
    });

    if (!result.ok) {
      setServerError(result.message);
      return;
    }

    setSubmittedEmail(result.user.email);
    setShowSuccessToast(true);
  };

  const inputClass = (hasError: boolean) =>
    `w-full rounded-md border bg-white px-3.5 py-2.5 text-sm text-[#252525] placeholder:text-[#7A7A7A] focus:outline-none ${
      hasError ? 'border-[#C62828] focus:border-[#C62828]' : 'border-[#D0CCC2] focus:border-[#C62828]'
    }`;

  return (
    <AuthCardShell
      title={
        isHi
          ? 'न्यूज़ रिपोर्टर पंजीकरण (News Reporter Registration)'
          : 'News Reporter Registration'
      }
      subtitle={
        isHi
          ? 'अपने शहर और राज्य से ग्राउंड रिपोर्टिंग व समाचार भेजने के लिए आवेदन करें।'
          : 'Apply to join Mathura Today as a regional or beat News Reporter.'
      }
    >
      {showSuccessToast ? (
        <div role="status" aria-live="polite" className="fixed left-1/2 top-5 z-[100] max-w-md -translate-x-1/2 rounded-lg border border-emerald-300 bg-emerald-600 px-6 py-3 text-center text-sm font-semibold text-white shadow-xl">
          {isHi
            ? 'अनुरोध भेज दिया गया! आवेदन स्वीकृत होने पर आपको ईमेल प्राप्त होगा।'
            : 'Request sent! You will receive an email when your application is accepted.'}
        </div>
      ) : null}
      {submittedEmail ? (
        <div className="space-y-5">
          <div className="rounded-lg border border-emerald-300 bg-emerald-50 p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="inline-flex items-center gap-2 text-sm font-bold text-emerald-900">
                <CheckCircle2 className="h-5 w-5 text-emerald-700" />
                <span>{isHi ? 'Reporter आवेदन सबमिट' : 'Reporter Application Submitted'}</span>
              </span>
              <Badge variant="outline">Status: Pending Approval</Badge>
            </div>

            <p className="mt-3 text-base font-bold leading-relaxed text-[#252525]">
              आपका Reporter registration request सफलतापूर्वक submit हो गया है। Super Admin की approval के बाद आप login कर सकेंगे।
            </p>

            <p className="mt-2 text-xs text-[#4A4A4A]">
              {isHi
                ? `आवेदन ईमेल: ${submittedEmail} — आवेदन स्वीकृत होने पर आपको ईमेल प्राप्त होगा। Super Admin Workspace के "Registration Requests → Reporter Requests" टैब में अब यह आवेदन स्वीकृति के लिए दिखाई देगा।`
                : `Registered email: ${submittedEmail}. You will receive an email when your application is accepted. This request is now visible in the Super Admin Workspace under Registration Requests → Reporter Requests.`}
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <Link
              to="/login"
              className="inline-flex items-center justify-center rounded bg-[#C62828] px-4 py-2 text-sm font-semibold text-white hover:bg-[#9E1C1C]"
            >
              {isHi ? 'लॉगिन पृष्ठ पर जाएं' : 'Go to Login'}
            </Link>
            <Button
              variant="outline"
              onClick={() => {
                setSubmittedEmail(null);
                setOtpRequestedFor('');
                setResendCooldown(0);
                handleClearPhoto();
                reset();
              }}
            >
              {isHi ? 'नया आवेदन भरें' : 'Submit Another Request'}
            </Button>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
          {serverError ? (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-md border border-[#C62828]/40 bg-[#FDF1F1] p-3 text-xs font-medium text-[#C62828]"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{serverError}</span>
            </div>
          ) : null}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <FormField
              id="rep-fullname"
              label={isHi ? 'पूरा नाम (Full Name)' : 'Full Name'}
              required
              error={errors.fullName?.message}
            >
              <input
                id="rep-fullname"
                type="text"
                placeholder={isHi ? 'उदा. अमित तिवारी' : 'e.g. Amit Tiwari'}
                aria-invalid={Boolean(errors.fullName)}
                {...register('fullName')}
                className={inputClass(Boolean(errors.fullName))}
              />
            </FormField>

            <FormField
              id="rep-phone"
              label={isHi ? 'मोबाइल नंबर (Phone Number)' : 'Phone Number'}
              required
              error={errors.phone?.message}
            >
              <input
                id="rep-phone"
                type="tel"
                placeholder="9839044556"
                aria-invalid={Boolean(errors.phone)}
                {...register('phone')}
                className={inputClass(Boolean(errors.phone))}
              />
            </FormField>
          </div>

          <FormField
            id="rep-email"
            label={isHi ? 'ईमेल पता (Email)' : 'Email Address'}
            required
            error={errors.email?.message}
          >
            <input
              id="rep-email"
              type="email"
              placeholder="reporter@mathuratoday.in"
              aria-invalid={Boolean(errors.email)}
              {...register('email')}
              className={inputClass(Boolean(errors.email))}
            />
          </FormField>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <FormField
              id="rep-city"
              label={isHi ? 'शहर / जिला (City)' : 'City'}
              required
              error={errors.city?.message}
            >
              <input
                id="rep-city"
                type="text"
                placeholder={isHi ? 'उदा. लखनऊ' : 'e.g. Lucknow'}
                aria-invalid={Boolean(errors.city)}
                {...register('city')}
                className={inputClass(Boolean(errors.city))}
              />
            </FormField>

            <FormField
              id="rep-state"
              label={isHi ? 'राज्य (State)' : 'State'}
              required
              error={errors.state?.message}
            >
              <input
                id="rep-state"
                type="text"
                placeholder={isHi ? 'उदा. उत्तर प्रदेश' : 'e.g. Uttar Pradesh'}
                aria-invalid={Boolean(errors.state)}
                {...register('state')}
                className={inputClass(Boolean(errors.state))}
              />
            </FormField>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <FormField
              id="rep-password"
              label={isHi ? 'पासवर्ड (Password)' : 'Password'}
              required
              hint={isHi ? 'कम से कम 8 अक्षर' : 'Minimum 8 characters'}
              error={errors.password?.message}
            >
              <PasswordInput
                id="rep-password"
                placeholder={isHi ? 'पासवर्ड बनाएं' : 'Create password'}
                hasError={Boolean(errors.password)}
                showLabel={isHi ? 'पासवर्ड दिखाएं' : 'Show password'}
                hideLabel={isHi ? 'पासवर्ड छिपाएं' : 'Hide password'}
                {...register('password')}
              />
            </FormField>

            <FormField
              id="rep-confirm-password"
              label={isHi ? 'पासवर्ड की पुष्टि करें' : 'Confirm Password'}
              required
              error={errors.confirmPassword?.message}
            >
              <PasswordInput
                id="rep-confirm-password"
                placeholder={isHi ? 'पासवर्ड दोबारा लिखें' : 'Confirm password'}
                hasError={Boolean(errors.confirmPassword)}
                showLabel={isHi ? 'पासवर्ड दिखाएं' : 'Show password'}
                hideLabel={isHi ? 'पासवर्ड छिपाएं' : 'Hide password'}
                {...register('confirmPassword')}
              />
            </FormField>
          </div>

          <FormField
            id="rep-photo"
            label={isHi ? 'प्रोफ़ाइल फ़ोटो (वैकल्पिक)' : 'Profile Image (Optional)'}
            hint={isHi ? 'JPG, PNG या WEBP (अधिकतम 1 MB)' : 'JPG, PNG, or WEBP (max 1 MB)'}
            error={photoError || undefined}
          >
            <div className="flex flex-wrap items-center gap-3 rounded-md border border-dashed border-[#D0CCC2] bg-[#FAFAF8] p-3">
              {photoDataUrl ? (
                <img
                  src={photoDataUrl}
                  alt="Preview"
                  className="h-12 w-12 rounded-md border border-[#E5E2DA] object-cover"
                />
              ) : null}

              <label
                htmlFor="rep-photo"
                className="inline-flex items-center gap-2 rounded border border-[#D0CCC2] bg-white px-3 py-1.5 text-xs font-semibold text-[#252525] hover:border-[#C62828] hover:text-[#C62828] cursor-pointer"
              >
                <Upload className="h-3.5 w-3.5 text-[#C62828]" />
                <span>{photoName || (isHi ? 'फ़ोटो चुनें' : 'Choose Image')}</span>
              </label>
              <input
                id="rep-photo"
                type="file"
                accept="image/*"
                onChange={handlePhotoChange}
                className="sr-only"
              />
              {photoName ? (
                <button
                  type="button"
                  onClick={handleClearPhoto}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#C62828] hover:underline cursor-pointer"
                >
                  <X className="h-3.5 w-3.5" />
                  <span>{isHi ? 'हटाएं' : 'Remove'}</span>
                </button>
              ) : null}
            </div>
          </FormField>

          <FormField
            id="rep-bio"
            label={isHi ? 'संक्षिप्त परिचय (Short Introduction)' : 'Short Introduction'}
            required
            error={errors.bio?.message}
          >
            <textarea
              id="rep-bio"
              rows={3}
              placeholder={
                isHi
                  ? 'अपनी रिपोर्टिंग बीट, स्थानीय अनुभव और पत्रकारिता रुचि के बारे में लिखें...'
                  : 'Briefly describe your reporting beat and local journalism experience...'
              }
              aria-invalid={Boolean(errors.bio)}
              {...register('bio')}
              className={inputClass(Boolean(errors.bio))}
            />
          </FormField>

          {isOtpActiveForCurrentEmail ? (
            <FormField id="rep-otp" label={isHi ? 'ईमेल सत्यापन कोड' : 'Email verification code'} required>
              <input id="rep-otp" type="text" inputMode="numeric" autoComplete="one-time-code" maxLength={6} placeholder="6-digit code" {...register('otp')} className={inputClass(false)} />
              <p className="mt-1 text-xs text-[#4A4A4A]">
                {otpStatusMsg ||
                  (isHi
                    ? `${otpRequestedFor} पर भेजा गया कोड दर्ज करें (यदि Inbox में न मिले तो Spam फ़ोल्डर जांचें)`
                    : `Enter the code sent to ${otpRequestedFor} (check Spam/Updates if not in Inbox)`)}
              </p>
              <button
                type="button"
                disabled={isResendingOtp || resendCooldown > 0}
                onClick={async () => {
                  setIsResendingOtp(true);
                  setServerError('');
                  setOtpStatusMsg('');
                  try {
                    const result = await sendRegistrationOtp(watchedEmail);
                    if (!result.ok) {
                      setServerError(result.message);
                    } else {
                      setOtpRequestedFor(watchedEmail);
                      setResendCooldown(60);
                      setOtpStatusMsg(
                        isHi
                          ? `${watchedEmail} पर नया कोड दोबारा भेज दिया गया है।`
                          : `A new verification code has been resent to ${watchedEmail}.`,
                      );
                    }
                  } finally {
                    setIsResendingOtp(false);
                  }
                }}
                className="mt-1 text-xs font-semibold text-[#C62828] hover:underline disabled:cursor-not-allowed disabled:text-[#6B6B6B] disabled:no-underline cursor-pointer"
              >
                {isResendingOtp
                  ? isHi
                    ? 'कोड भेजा जा रहा है...'
                    : 'Resending...'
                  : resendCooldown > 0
                    ? isHi
                      ? `${resendCooldown} सेकंड में कोड दोबारा भेजें`
                      : `Resend code in ${resendCooldown}s`
                    : isHi
                      ? 'कोड दोबारा भेजें'
                      : 'Resend code'}
              </button>
            </FormField>
          ) : null}
          <Button type="submit" size="lg" disabled={isSubmitting} className="w-full">
            <Newspaper className="h-4 w-4" />
            <span>{isOtpActiveForCurrentEmail ? (isHi ? 'कोड सत्यापित करें और आवेदन भेजें' : 'Verify Code and Submit Registration') : (isHi ? 'ईमेल कोड भेजें' : 'Send Email Verification Code')}</span>
          </Button>
        </form>
      )}

      <div className="mt-6 flex flex-wrap items-center justify-between gap-2 border-t border-[#E5E2DA] pt-4 text-xs text-[#4A4A4A]">
        <span>
          {isHi ? 'पहले से स्वीकृत खाता है?' : 'Already approved?'}{' '}
          <Link to="/login" className="font-bold text-[#C62828] hover:underline">
            {isHi ? 'लॉगिन करें' : 'Sign In'}
          </Link>
        </span>
        <div className="flex gap-3">
          <Link to="/register/editor" className="font-semibold hover:text-[#C62828]">
            {isHi ? 'Editor पंजीकरण' : 'Editor Sign-Up'}
          </Link>
        </div>
      </div>
    </AuthCardShell>
  );
}
