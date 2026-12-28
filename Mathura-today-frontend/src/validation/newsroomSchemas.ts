import { z } from 'zod';
import type { Language } from '../types/news';

export function createArticleFormSchema(language: Language) {
  const isHi = language === 'hi';
  return z.object({
    headline: z
      .string()
      .trim()
      .min(1, isHi ? 'समाचार का शीर्षक आवश्यक है' : 'News headline is required')
      .min(10, isHi ? 'शीर्षक कम से कम 10 अक्षरों का होना चाहिए' : 'Headline must be at least 10 characters'),
    shortDescription: z
      .string()
      .trim()
      .min(1, isHi ? 'संक्षिप्त विवरण आवश्यक है' : 'Short description is required')
      .min(20, isHi ? 'संक्षिप्त विवरण कम से कम 20 अक्षरों का होना चाहिए' : 'Short description must be at least 20 characters'),
    content: z
      .string()
      .trim()
      .min(1, isHi ? 'पूर्ण समाचार सामग्री आवश्यक है' : 'Full article content is required')
      .min(50, isHi ? 'कृपया कम से कम 50 अक्षरों का पूरा लेख लिखें' : 'Please write at least 50 characters of article content'),
    categoryId: z.string().min(1, isHi ? 'कृपया समाचार श्रेणी चुनें' : 'Please select a news category'),
    state: z.string().trim().min(2, isHi ? 'राज्य का नाम आवश्यक है' : 'State name is required'),
    city: z.string().trim().min(2, isHi ? 'शहर / जिला का नाम आवश्यक है' : 'City / district name is required'),
    featuredImage: z.string().trim().optional(),
    videoUrl: z.string().trim().optional(),
    sourceLinksText: z
      .string()
      .trim()
      .optional()
      .refine(
        (value) => {
          if (!value) return true;
          const links = value
            .split(/\n|,/)
            .map((s) => s.trim())
            .filter(Boolean);
          return links.every((link) => {
            try {
              const parsed = new URL(link);
              return parsed.protocol === 'http:' || parsed.protocol === 'https:';
            } catch {
              return false;
            }
          });
        },
        isHi
          ? 'कृपया प्रत्येक स्रोत लिंक https:// या http:// के साथ मान्य URL के रूप में लिखें'
          : 'Please enter each source link as a valid URL starting with https:// or http://',
      ),
  });
}

export const articleFormSchema = createArticleFormSchema('hi');

export type ArticleFormValues = z.infer<typeof articleFormSchema>;
