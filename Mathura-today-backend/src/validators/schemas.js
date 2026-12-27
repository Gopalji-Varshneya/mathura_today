const { z } = require('zod');

const roles = ['super_admin', 'editor', 'reporter'];
const workflowStatuses = [
  'Draft',
  'Submitted to Editor',
  'Under Editorial Review',
  'Changes Requested',
  'Editor Rejected',
  'Editor Approved',
  'Pending Super Admin Approval',
  'Published',
  'Super Admin Rejected',
];
const categoryIds = [
  'uttar-pradesh',
  'national',
  'international',
  'politics',
  'sports',
  'education',
  'business',
  'technology',
  'entertainment',
];

const registrationSchema = z.object({
  fullName: z.string().trim().min(2).max(160),
  email: z.string().trim().email().max(254),
  phone: z.string().trim().regex(/^(\+91[\s-]?)?[6-9]\d{9}$/),
  password: z.string().min(8).max(128),
  city: z.string().trim().min(2).max(120).optional(),
  state: z.string().trim().min(2).max(120).optional(),
  profileImage: z.string().max(1_500_000).optional(),
  bio: z.string().trim().min(20).max(400),
  otp: z.string().regex(/^\d{6}$/),
});

const emailOtpSchema = z.object({ email: z.string().trim().email().max(254) });

const loginSchema = z.object({
  email: z.string().trim().min(1).max(254).optional(),
  phone: z.string().trim().min(1).max(32).optional(),
  identifier: z.string().trim().min(1).max(254).optional(),
  password: z.string().min(1).max(128),
  rememberMe: z.boolean().optional().default(false),
}).refine(
  (data) => data.email || data.phone || data.identifier,
  { message: 'Email or phone is required.', path: ['identifier'] },
);

const articleSchema = z.object({
  headline: z.string().trim().min(10).max(300),
  shortDescription: z.string().trim().min(20).max(1000),
  content: z.string().trim().min(50).max(100_000),
  categoryId: z.string().min(1).max(80),
  state: z.string().trim().min(2).max(120),
  city: z.string().trim().min(2).max(120),
  featuredImage: z.string().max(1_500_000).optional(),
  additionalImages: z.array(z.string().max(1_500_000)).max(4).default([]),
  videoUrl: z.string().trim().max(2048).optional(),
  sourceLinks: z.array(z.string().url().max(2048)).max(20).default([]),
  status: z.enum(workflowStatuses).optional(),
});

const articlePatchSchema = articleSchema.partial();

const userStatusSchema = z.object({
  status: z.enum(['approved', 'pending', 'rejected']),
  rejectionReason: z.string().trim().max(1000).optional(),
});

const categorySchema = z.object({
  id: z.string().trim().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/).max(80).optional(),
  label: z.object({
    hi: z.string().trim().min(1).max(120),
    en: z.string().trim().min(1).max(120),
  }),
});

const articleActionSchema = z.object({
  action: z.enum([
    'take_review',
    'request_corrections',
    'reject',
    'approve_review',
    'forward',
    'publish',
    'unpublish',
  ]),
  feedback: z.string().trim().max(1000).optional(),
  reason: z.string().trim().max(1000).optional(),
});

function validate(schema) {
  return (req, _res, next) => {
    const result = schema.safeParse(req.body);
    if (!result.success) {
      const error = new Error('Request validation failed.');
      error.statusCode = 400;
      error.code = 'VALIDATION_ERROR';
      error.details = result.error.issues.map((issue) => ({
        path: issue.path.join('.'),
        message: issue.message,
      }));
      return next(error);
    }
    req.validatedBody = result.data;
    return next();
  };
}

module.exports = {
  roles,
  workflowStatuses,
  categoryIds,
  registrationSchema,
  emailOtpSchema,
  loginSchema,
  articleSchema,
  articlePatchSchema,
  userStatusSchema,
  categorySchema,
  articleActionSchema,
  validate,
};
