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
  email: z.string().trim().max(254).optional(),
  phone: z.string().trim().max(32).optional(),
  identifier: z.string().trim().max(254).optional(),
  password: z.string().min(1).max(128),
  rememberMe: z.boolean().optional().default(false),
}).refine(
  (data) => Boolean(data.email || data.phone || data.identifier),
  { message: 'Email or phone is required.', path: ['identifier'] },
);

const articleFieldShapes = {
  headline: z.string().trim().min(3).max(300),
  shortDescription: z.string().trim().max(1000),
  content: z.string().trim().max(100_000),
  categoryId: z.string().min(1).max(80),
  state: z.string().trim().max(120),
  city: z.string().trim().max(120),
  featuredImage: z.string().max(1_500_000).optional(),
  additionalImages: z.array(z.string().max(1_500_000)).max(4),
  videoUrl: z.string().trim().max(8_000_000).optional(),
  sourceLinks: z.array(z.string().url().max(2048)).max(20),
  status: z.enum(workflowStatuses).optional(),
};

const articleSchema = z.object({
  ...articleFieldShapes,
  shortDescription: articleFieldShapes.shortDescription.default(''),
  content: articleFieldShapes.content.default(''),
  state: articleFieldShapes.state.default(''),
  city: articleFieldShapes.city.default(''),
  additionalImages: articleFieldShapes.additionalImages.default([]),
  sourceLinks: articleFieldShapes.sourceLinks.default([]),
}).superRefine((data, ctx) => {
  if ((data.status || 'Draft') === 'Draft') return;
  if (data.headline.length < 10) {
    ctx.addIssue({ code: 'custom', path: ['headline'], message: 'Headline must be at least 10 characters.' });
  }
  if (data.shortDescription.length < 20) {
    ctx.addIssue({ code: 'custom', path: ['shortDescription'], message: 'Short description must be at least 20 characters.' });
  }
  if (data.content.length < 50) {
    ctx.addIssue({ code: 'custom', path: ['content'], message: 'Content must be at least 50 characters.' });
  }
  if (data.state.length < 2) {
    ctx.addIssue({ code: 'custom', path: ['state'], message: 'State must be at least 2 characters.' });
  }
  if (data.city.length < 2) {
    ctx.addIssue({ code: 'custom', path: ['city'], message: 'City must be at least 2 characters.' });
  }
});

const articlePatchSchema = z.object(articleFieldShapes).partial();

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

const showcaseUpdateSchema = z.object({
  type: z.enum(['video', 'photo']),
  visible: z.boolean().optional(),
  position: z.number().int().min(1).max(500).optional(),
}).refine(
  (data) => data.visible !== undefined || data.position !== undefined,
  { message: 'Either visible or position must be provided.' },
);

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
  showcaseUpdateSchema,
  validate,
};
