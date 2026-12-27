import { z } from 'zod';
import type { Language } from '../types/news';

const INDIAN_PHONE_REGEX = /^(\+91[\s-]?)?[6-9]\d{9}$/;

function baseIdentityFields(isHi: boolean) {
  return {
    otp: z.string().regex(/^\d{0,6}$/),
    fullName: z
      .string()
      .trim()
      .min(1, isHi ? 'पूरा नाम आवश्यक है' : 'Full name is required')
      .min(
        2,
        isHi ? 'पूरा नाम कम से कम 2 अक्षरों का होना चाहिए' : 'Full name must be at least 2 characters',
      ),
    email: z
      .string()
      .trim()
      .min(1, isHi ? 'ईमेल पता आवश्यक है' : 'Email address is required')
      .email(isHi ? 'कृपया सही ईमेल पता दर्ज करें' : 'Please enter a valid email address'),
    phone: z
      .string()
      .trim()
      .min(1, isHi ? 'मोबाइल नंबर आवश्यक है' : 'Phone number is required')
      .regex(
        INDIAN_PHONE_REGEX,
        isHi
          ? 'कृपया मान्य 10 अंकों का मोबाइल नंबर दर्ज करें (उदा. 9876543210)'
          : 'Please enter a valid 10-digit Indian mobile number (e.g. 9876543210)',
      ),
    password: z
      .string()
      .min(1, isHi ? 'पासवर्ड आवश्यक है' : 'Password is required')
      .min(
        8,
        isHi
          ? 'पासवर्ड कम से कम 8 अक्षरों का होना चाहिए'
          : 'Password must be at least 8 characters long',
      ),
    confirmPassword: z
      .string()
      .min(1, isHi ? 'पासवर्ड की पुष्टि आवश्यक है' : 'Please confirm your password'),
  };
}

export function createUnifiedLoginSchema(lang: Language) {
  const isHi = lang === 'hi';

  return z.object({
    email: z
      .string()
      .trim()
      .min(1, isHi ? 'ईमेल या मोबाइल नंबर आवश्यक है' : 'Email or phone number is required')
      .refine(
        (value) =>
          z.string().email().safeParse(value).success ||
          /^(\+91[\s-]?)?[6-9]\d{9}$/.test(value),
        isHi
          ? 'कृपया सही ईमेल या मोबाइल नंबर दर्ज करें'
          : 'Please enter a valid email or phone number',
      ),
    password: z
      .string()
      .min(1, isHi ? 'पासवर्ड आवश्यक है' : 'Password is required')
      .min(
        8,
        isHi
          ? 'पासवर्ड कम से कम 8 अक्षरों का होना चाहिए'
          : 'Password must be at least 8 characters long',
      ),
    rememberMe: z.boolean(),
  });
}

export type UnifiedLoginValues = z.infer<ReturnType<typeof createUnifiedLoginSchema>>;

export function createEditorRegisterSchema(lang: Language) {
  const isHi = lang === 'hi';
  return z
    .object({
      ...baseIdentityFields(isHi),
      bio: z
        .string()
        .trim()
        .min(1, isHi ? 'व्यावसायिक परिचय आवश्यक है' : 'Professional introduction is required')
        .min(
          20,
          isHi
            ? 'कृपया कम से कम 20 अक्षरों का संक्षिप्त परिचय लिखें'
            : 'Please write at least 20 characters',
        )
        .max(
          400,
          isHi ? 'परिचय 400 अक्षरों से अधिक नहीं होना चाहिए' : 'Maximum 400 characters allowed',
        ),
    })
    .refine((data) => data.password === data.confirmPassword, {
      path: ['confirmPassword'],
      message: isHi
        ? 'दोनों पासवर्ड एक जैसे होने चाहिए'
        : 'Password and confirm password must match',
    });
}

export type EditorRegisterValues = z.infer<ReturnType<typeof createEditorRegisterSchema>>;

export function createReporterRegisterSchema(lang: Language) {
  const isHi = lang === 'hi';
  return z
    .object({
      ...baseIdentityFields(isHi),
      city: z
        .string()
        .trim()
        .min(1, isHi ? 'शहर का नाम आवश्यक है' : 'City is required')
        .min(2, isHi ? 'कृपया सही शहर का नाम लिखें' : 'Enter a valid city name'),
      state: z
        .string()
        .trim()
        .min(1, isHi ? 'राज्य का नाम आवश्यक है' : 'State is required')
        .min(2, isHi ? 'कृपया सही राज्य का नाम लिखें' : 'Enter a valid state name'),
      bio: z
        .string()
        .trim()
        .min(1, isHi ? 'संक्षिप्त परिचय आवश्यक है' : 'Short introduction is required')
        .min(
          20,
          isHi
            ? 'कृपया कम से कम 20 अक्षरों का संक्षिप्त परिचय लिखें'
            : 'Please write at least 20 characters',
        )
        .max(
          400,
          isHi ? 'परिचय 400 अक्षरों से अधिक नहीं होना चाहिए' : 'Maximum 400 characters allowed',
        ),
    })
    .refine((data) => data.password === data.confirmPassword, {
      path: ['confirmPassword'],
      message: isHi
        ? 'दोनों पासवर्ड एक जैसे होने चाहिए'
        : 'Password and confirm password must match',
    });
}

export type ReporterRegisterValues = z.infer<ReturnType<typeof createReporterRegisterSchema>>;

export function createForgotPasswordSchema(lang: Language) {
  const isHi = lang === 'hi';

  return z.object({
    email: z
      .string()
      .trim()
      .min(1, isHi ? 'ईमेल पता आवश्यक है' : 'Email address is required')
      .email(isHi ? 'कृपया सही ईमेल पता दर्ज करें' : 'Please enter a valid email address'),
  });
}

export type ForgotPasswordFormValues = z.infer<ReturnType<typeof createForgotPasswordSchema>>;
