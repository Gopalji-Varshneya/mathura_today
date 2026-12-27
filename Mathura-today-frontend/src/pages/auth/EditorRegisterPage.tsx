import { zodResolver } from '@hookform/resolvers/zod';
import { AlertCircle, CheckCircle2, FilePenLine, Upload, X } from 'lucide-react';
import { useMemo, useState, type ChangeEvent } from 'react';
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
  createEditorRegisterSchema,
  type EditorRegisterValues,
} from '../../validation/authSchemas';

/**
 * Dedicated Editor registration page (/register/editor).
 * Creates a Pending Approval Editor request viewable in Super Admin's Registration Requests.
 */
export function EditorRegisterPage() {
  const { language } = useLanguage();
  const isHi = language === 'hi';
  const { registerUser } = useNewsroom();

  const [photoDataUrl, setPhotoDataUrl] = useState<string>('');
  const [photoName, setPhotoName] = useState<string>('');
  const [photoError, setPhotoError] = useState<string>('');
  const [serverError, setServerError] = useState<string>('');
  const [submittedEmail, setSubmittedEmail] = useState<string | null>(null);

  const schema = useMemo(() => createEditorRegisterSchema(language), [language]);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<EditorRegisterValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      fullName: '',
      email: '',
      phone: '',
      password: '',
      confirmPassword: '',
      bio: '',
    },
  });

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

  const onSubmit = async (values: EditorRegisterValues) => {
    setServerError('');
    const result = await registerUser({
      fullName: values.fullName,
      email: values.email,
      phone: values.phone,
      password: values.password,
      role: 'editor',
      profileImage: photoDataUrl || undefined,
      bio: values.bio,
    });

    if (!result.ok) {
      setServerError(result.message);
      return;
    }

    setSubmittedEmail(result.user.email);
  };

  const inputClass = (hasError: boolean) =>
    `w-full rounded-md border bg-white px-3.5 py-2.5 text-sm text-[#252525] placeholder:text-[#7A7A7A] focus:outline-none ${
      hasError ? 'border-[#C62828] focus:border-[#C62828]' : 'border-[#D0CCC2] focus:border-[#C62828]'
    }`;

  return (
    <AuthCardShell
      title={isHi ? 'संपादक पंजीकरण (Editor Registration)' : 'Editor Registration'}
      subtitle={
        isHi
          ? 'समाचार समीक्षा, संपादन और संपादकीय अनुमोदन डेस्क के लिए आवेदन करें।'
          : 'Apply to join the Mathura Today editorial review and newsroom desk.'
      }
    >
      {submittedEmail ? (
        <div className="space-y-5">
          <div className="rounded-lg border border-emerald-300 bg-emerald-50 p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="inline-flex items-center gap-2 text-sm font-bold text-emerald-900">
                <CheckCircle2 className="h-5 w-5 text-emerald-700" />
                <span>{isHi ? 'Editor आवेदन सबमिट' : 'Editor Application Submitted'}</span>
              </span>
              <Badge variant="outline">Status: Pending Approval</Badge>
            </div>

            <p className="mt-3 text-base font-bold leading-relaxed text-[#252525]">
              आपका Editor registration request सफलतापूर्वक submit हो गया है। Super Admin की approval के बाद आप login कर सकेंगे।
            </p>

            <p className="mt-2 text-xs text-[#4A4A4A]">
              {isHi
                ? `आवेदन ईमेल: ${submittedEmail} — Super Admin Workspace के "Registration Requests → Editor Requests" टैब में अब यह आवेदन स्वीकृति के लिए दिखाई देगा।`
                : `Registered email: ${submittedEmail}. This request is now visible in the Super Admin Workspace under Registration Requests → Editor Requests.`}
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
              id="ed-fullname"
              label={isHi ? 'पूरा नाम (Full Name)' : 'Full Name'}
              required
              error={errors.fullName?.message}
            >
              <input
                id="ed-fullname"
                type="text"
                placeholder={isHi ? 'उदा. मीनाक्षी शर्मा' : 'e.g. Meenakshi Sharma'}
                aria-invalid={Boolean(errors.fullName)}
                {...register('fullName')}
                className={inputClass(Boolean(errors.fullName))}
              />
            </FormField>

            <FormField
              id="ed-phone"
              label={isHi ? 'मोबाइल नंबर (Phone Number)' : 'Phone Number'}
              required
              error={errors.phone?.message}
            >
              <input
                id="ed-phone"
                type="tel"
                placeholder="9822033445"
                aria-invalid={Boolean(errors.phone)}
                {...register('phone')}
                className={inputClass(Boolean(errors.phone))}
              />
            </FormField>
          </div>

          <FormField
            id="ed-email"
            label={isHi ? 'ईमेल पता (Email)' : 'Email Address'}
            required
            error={errors.email?.message}
          >
            <input
              id="ed-email"
              type="email"
              placeholder="editor@mathuratoday.in"
              aria-invalid={Boolean(errors.email)}
              {...register('email')}
              className={inputClass(Boolean(errors.email))}
            />
          </FormField>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <FormField
              id="ed-password"
              label={isHi ? 'पासवर्ड (Password)' : 'Password'}
              required
              hint={isHi ? 'कम से कम 8 अक्षर' : 'Minimum 8 characters'}
              error={errors.password?.message}
            >
              <PasswordInput
                id="ed-password"
                placeholder={isHi ? 'पासवर्ड बनाएं' : 'Create password'}
                hasError={Boolean(errors.password)}
                showLabel={isHi ? 'पासवर्ड दिखाएं' : 'Show password'}
                hideLabel={isHi ? 'पासवर्ड छिपाएं' : 'Hide password'}
                {...register('password')}
              />
            </FormField>

            <FormField
              id="ed-confirm-password"
              label={isHi ? 'पासवर्ड की पुष्टि करें' : 'Confirm Password'}
              required
              error={errors.confirmPassword?.message}
            >
              <PasswordInput
                id="ed-confirm-password"
                placeholder={isHi ? 'पासवर्ड दोबारा लिखें' : 'Confirm password'}
                hasError={Boolean(errors.confirmPassword)}
                showLabel={isHi ? 'पासवर्ड दिखाएं' : 'Show password'}
                hideLabel={isHi ? 'पासवर्ड छिपाएं' : 'Hide password'}
                {...register('confirmPassword')}
              />
            </FormField>
          </div>

          <FormField
            id="ed-photo"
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
                htmlFor="ed-photo"
                className="inline-flex items-center gap-2 rounded border border-[#D0CCC2] bg-white px-3 py-1.5 text-xs font-semibold text-[#252525] hover:border-[#C62828] hover:text-[#C62828] cursor-pointer"
              >
                <Upload className="h-3.5 w-3.5 text-[#C62828]" />
                <span>{photoName || (isHi ? 'फ़ोटो चुनें' : 'Choose Image')}</span>
              </label>
              <input
                id="ed-photo"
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
            id="ed-bio"
            label={
              isHi
                ? 'व्यावसायिक परिचय (Professional Introduction)'
                : 'Professional Introduction'
            }
            required
            error={errors.bio?.message}
          >
            <textarea
              id="ed-bio"
              rows={3}
              placeholder={
                isHi
                  ? 'अपने संपादन अनुभव, भाषा दक्षता और समाचार डेस्क की पृष्ठभूमि का विवरण लिखें...'
                  : 'Briefly describe your editorial experience and desk background...'
              }
              aria-invalid={Boolean(errors.bio)}
              {...register('bio')}
              className={inputClass(Boolean(errors.bio))}
            />
          </FormField>

          <Button type="submit" size="lg" disabled={isSubmitting} className="w-full">
            <FilePenLine className="h-4 w-4" />
            <span>{isHi ? 'Editor पंजीकरण अनुरोध भेजें' : 'Submit Editor Registration'}</span>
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
          <Link to="/register/reporter" className="font-semibold hover:text-[#C62828]">
            {isHi ? 'Reporter पंजीकरण' : 'Reporter Sign-Up'}
          </Link>
        </div>
      </div>
    </AuthCardShell>
  );
}
