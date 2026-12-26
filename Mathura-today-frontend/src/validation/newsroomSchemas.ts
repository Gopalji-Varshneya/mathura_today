import { z } from 'zod';

export const articleFormSchema = z.object({
  headline: z
    .string()
    .trim()
    .min(1, 'समाचार का शीर्षक (Headline) आवश्यक है')
    .min(10, 'शीर्षक कम से कम 10 अक्षरों का होना चाहिए'),
  shortDescription: z
    .string()
    .trim()
    .min(1, 'संक्षिप्त विवरण (Short Description) आवश्यक है')
    .min(20, 'संक्षिप्त विवरण कम से कम 20 अक्षरों का होना चाहिए'),
  content: z
    .string()
    .trim()
    .min(1, 'पूर्ण समाचार सामग्री आवश्यक है')
    .min(50, 'कृपया कम से कम 50 अक्षरों का पूरा लेख लिखें'),
  categoryId: z.string().min(1, 'कृपया समाचार श्रेणी चुनें'),
  state: z.string().trim().min(2, 'राज्य का नाम आवश्यक है'),
  city: z.string().trim().min(2, 'शहर / जिला का नाम आवश्यक है'),
  featuredImage: z.string().trim().optional(),
  videoUrl: z.string().trim().optional(),
  sourceLinksText: z.string().trim().optional(),
});

export type ArticleFormValues = z.infer<typeof articleFormSchema>;
