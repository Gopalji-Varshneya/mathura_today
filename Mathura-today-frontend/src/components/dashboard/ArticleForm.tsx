import { zodResolver } from '@hookform/resolvers/zod';
import { ImagePlus, Save, Send, Upload, Video, X } from 'lucide-react';
import { useMemo, useState, type ChangeEvent } from 'react';
import { useForm } from 'react-hook-form';
import { useLanguage } from '../../context/language-context';
import { useNewsroom } from '../../context/newsroom-context';
import type { ArticleUpsertPayload } from '../../context/newsroom-context';
import type { NewsCategoryId, NewsroomArticle } from '../../types/news';
import { FormField } from '../auth/FormField';
import { Button } from '../ui/Button';
import { createArticleFormSchema, type ArticleFormValues } from '../../validation/newsroomSchemas';

const SAMPLE_PHOTOS = [
  { labelHi: 'संसद / राष्ट्रीय', labelEn: 'Parliament / National', url: '/images/news-national.jpg' },
  { labelHi: 'उत्तर प्रदेश / विकास', labelEn: 'Uttar Pradesh / Infra', url: '/images/news-up.jpg' },
  { labelHi: 'शिक्षा / परिसर', labelEn: 'Education / Campus', url: '/images/news-education.jpg' },
  { labelHi: 'खेल / स्टेडियम', labelEn: 'Sports / Stadium', url: '/images/news-sports.jpg' },
  { labelHi: 'व्यापार / बाज़ार', labelEn: 'Business / Markets', url: '/images/news-business.jpg' },
  { labelHi: 'तकनीक / लैब', labelEn: 'Technology / Lab', url: '/images/news-tech.jpg' },
];

interface ArticleFormProps {
  initialArticle?: NewsroomArticle | null;
  primaryActionLabel: string;
  secondaryActionLabel: string;
  onSavePrimary: (payload: ArticleUpsertPayload) => Promise<void> | void;
  onSaveSecondary: (payload: ArticleUpsertPayload) => Promise<void> | void;
  onCancel?: () => void;
  submitError?: string;
}

/**
 * Reusable article submission and editing form for Reporters and Editors.
 */
export function ArticleForm({
  initialArticle,
  primaryActionLabel,
  secondaryActionLabel,
  onSavePrimary,
  onSaveSecondary,
  onCancel,
  submitError,
}: ArticleFormProps) {
  const { language, pickText } = useLanguage();
  const isHi = language === 'hi';
  const { categories, currentUser } = useNewsroom();

  const [featuredImage, setFeaturedImage] = useState<string>(
    initialArticle?.featuredImage || '/images/news-up.jpg',
  );
  const [additionalImages, setAdditionalImages] = useState<string[]>(
    initialArticle?.additionalImages ?? [],
  );
  const [videoFileName, setVideoFileName] = useState<string>('');
  const [mediaNotice, setMediaNotice] = useState<string>('');
  const [isSavingDraft, setIsSavingDraft] = useState(false);

  const schema = useMemo(() => createArticleFormSchema(language), [language]);

  const {
    register,
    handleSubmit,
    getValues,
    setError,
    clearErrors,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<ArticleFormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      headline: initialArticle?.headline ?? '',
      shortDescription: initialArticle?.shortDescription ?? '',
      content: initialArticle?.content ?? '',
      categoryId: initialArticle?.categoryId ?? 'uttar-pradesh',
      state: initialArticle?.state ?? currentUser?.state ?? (isHi ? 'उत्तर प्रदेश' : 'Uttar Pradesh'),
      city: initialArticle?.city ?? currentUser?.city ?? (isHi ? 'मथुरा' : 'Mathura'),
      featuredImage: initialArticle?.featuredImage ?? '/images/news-up.jpg',
      videoUrl: initialArticle?.videoUrl ?? '',
      sourceLinksText: initialArticle?.sourceLinks.join('\n') ?? '',
    },
  });

  const watchedVideoUrl = watch('videoUrl') ?? '';
  const hasUploadedVideoData =
    watchedVideoUrl.startsWith('data:video/') ||
    watchedVideoUrl === '__HAS_UPLOADED_VIDEO__' ||
    /\/api\/articles\/[^/]+\/video/i.test(watchedVideoUrl);

  const inputClass = (hasError: boolean) =>
    `w-full rounded-md border bg-white px-3.5 py-2 text-sm text-[#252525] placeholder:text-[#7A7A7A] focus:outline-none ${
      hasError ? 'border-[#C62828] focus:border-[#C62828]' : 'border-[#D0CCC2] focus:border-[#C62828]'
    }`;

  const handleFeaturedUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    setMediaNotice('');
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setMediaNotice(isHi ? 'कृपया मुख्य तस्वीर के लिए केवल छवि फ़ाइल चुनें।' : 'Please choose a valid image file for the featured photo.');
      return;
    }
    if (file.size > 1024 * 1024) {
      setMediaNotice(
        isHi
          ? 'डेमो स्टोरेज के लिए 1 MB से छोटी फ़ाइल चुनें या नीचे दी गई डेमो तस्वीर उपयोग करें।'
          : 'Please choose an image under 1 MB or select one of the sample photos below.',
      );
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setFeaturedImage(reader.result);
        setValue('featuredImage', reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleAdditionalUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    setMediaNotice('');
    if (!files || files.length === 0) return;

    Array.from(files)
      .slice(0, 3)
      .forEach((file) => {
        if (!file.type.startsWith('image/') || file.size > 800 * 1024) {
          setMediaNotice(isHi ? 'अतिरिक्त तस्वीर 800 KB से कम होनी चाहिए।' : 'Each additional image must be under 800 KB.');
          return;
        }
        const reader = new FileReader();
        reader.onload = () => {
          if (typeof reader.result === 'string') {
            setAdditionalImages((prev) => [...prev, reader.result as string].slice(0, 4));
          }
        };
        reader.readAsDataURL(file);
      });
  };

  const handleVideoFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    setMediaNotice('');
    if (!file) return;
    if (!file.type.startsWith('video/')) {
      setMediaNotice(isHi ? 'कृपया केवल मान्य वीडियो फ़ाइल चुनें।' : 'Please choose a valid video file.');
      return;
    }
    if (file.size > 4 * 1024 * 1024) {
      setMediaNotice(
        isHi
          ? '4 MB से बड़ा वीडियो सीधे अपलोड नहीं हो सकता — कृपया छोटा वीडियो चुनें या YouTube/वीडियो URL दर्ज करें।'
          : 'Videos over 4 MB cannot be uploaded directly — please choose a smaller clip or paste a YouTube/video URL.',
      );
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setVideoFileName(file.name);
        setValue('videoUrl', reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const buildPayload = (values: ArticleFormValues): ArticleUpsertPayload => {
    const sourceLinks = (values.sourceLinksText ?? '')
      .split(/\n|,/)
      .map((s) => s.trim())
      .filter(Boolean);

    return {
      id: initialArticle?.id,
      headline: values.headline,
      shortDescription: values.shortDescription,
      content: values.content,
      categoryId: values.categoryId as NewsCategoryId,
      state: values.state,
      city: values.city,
      featuredImage: featuredImage || '/images/news-up.jpg',
      additionalImages,
      videoUrl: values.videoUrl,
      sourceLinks,
    };
  };

  const handleSaveDraftClick = async () => {
    const vals = getValues();
    clearErrors();
    if (vals.headline.trim().length < 3) {
      setError('headline', {
        type: 'manual',
        message: isHi ? 'ड्राफ्ट सहेजने के लिए कम से कम 3 अक्षरों का शीर्षक लिखें' : 'Enter a headline (at least 3 characters) to save as draft',
      });
      return;
    }
    const rawSources = (vals.sourceLinksText ?? '')
      .split(/\n|,/)
      .map((s) => s.trim())
      .filter(Boolean);
    const allUrlsValid = rawSources.every((link) => {
      try {
        const parsed = new URL(link);
        return parsed.protocol === 'http:' || parsed.protocol === 'https:';
      } catch {
        return false;
      }
    });
    if (!allUrlsValid) {
      setError('sourceLinksText', {
        type: 'manual',
        message: isHi
          ? 'कृपया प्रत्येक स्रोत लिंक https:// या http:// के साथ मान्य URL के रूप में लिखें'
          : 'Please enter each source link as a valid URL starting with https:// or http://',
      });
      return;
    }

    setIsSavingDraft(true);
    try {
      await onSaveSecondary(buildPayload(vals));
    } finally {
      setIsSavingDraft(false);
    }
  };

  return (
    <form noValidate className="space-y-5 rounded-md border border-[#E5E2DA] bg-white p-5 sm:p-6">
      {initialArticle?.editorFeedback ? (
        <div className="rounded-md border border-amber-300 bg-amber-50 p-3.5 text-xs text-amber-950">
          <strong>{isHi ? 'संपादक द्वारा मांगे गए सुधार:' : 'Editor Feedback:'}</strong>{' '}
          {initialArticle.editorFeedback}
        </div>
      ) : null}

      <FormField
        id="art-headline"
        label={isHi ? 'समाचार शीर्षक' : 'News Headline'}
        required
        error={errors.headline?.message}
      >
        <input
          id="art-headline"
          type="text"
          placeholder={isHi ? 'स्पष्ट और सटीक समाचार शीर्षक लिखें...' : 'Write a clear and accurate news headline...'}
          {...register('headline')}
          className={inputClass(Boolean(errors.headline))}
        />
      </FormField>

      <FormField
        id="art-short-desc"
        label={isHi ? 'संक्षिप्त विवरण' : 'Short Description'}
        required
        error={errors.shortDescription?.message}
      >
        <textarea
          id="art-short-desc"
          rows={2}
          placeholder={isHi ? 'खबर का मुख्य सार 1–2 वाक्यों में लिखें...' : 'Summarize the story in 1–2 sentences...'}
          {...register('shortDescription')}
          className={inputClass(Boolean(errors.shortDescription))}
        />
      </FormField>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <FormField
          id="art-category"
          label={isHi ? 'श्रेणी' : 'Category'}
          required
          error={errors.categoryId?.message}
        >
          <select
            id="art-category"
            {...register('categoryId')}
            className={inputClass(Boolean(errors.categoryId))}
          >
            {categories.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {pickText(cat.label)}
              </option>
            ))}
          </select>
        </FormField>

        <FormField
          id="art-state"
          label={isHi ? 'राज्य' : 'State'}
          required
          error={errors.state?.message}
        >
          <input
            id="art-state"
            type="text"
            placeholder={isHi ? 'उदा. उत्तर प्रदेश' : 'e.g. Uttar Pradesh'}
            {...register('state')}
            className={inputClass(Boolean(errors.state))}
          />
        </FormField>

        <FormField
          id="art-city"
          label={isHi ? 'शहर / जिला' : 'City / District'}
          required
          error={errors.city?.message}
        >
          <input
            id="art-city"
            type="text"
            placeholder={isHi ? 'उदा. मथुरा' : 'e.g. Mathura'}
            {...register('city')}
            className={inputClass(Boolean(errors.city))}
          />
        </FormField>
      </div>

      <FormField
        id="art-content"
        label={isHi ? 'पूर्ण समाचार सामग्री' : 'Full Article Content'}
        required
        hint={isHi ? 'पैराग्राफ अलग करने के लिए एक खाली पंक्ति छोड़ें।' : 'Leave a blank line between paragraphs.'}
        error={errors.content?.message}
      >
        <textarea
          id="art-content"
          rows={7}
          placeholder={
            isHi
              ? 'पूरी रिपोर्ट, तथ्य, स्थान और संबंधित अधिकारियों/नागरिकों के बयान लिखें...'
              : 'Write the full report, verified facts, location, and statements...'
          }
          {...register('content')}
          className={inputClass(Boolean(errors.content))}
        />
      </FormField>

      {/* Featured Photograph */}
      <div className="rounded-md border border-[#E5E2DA] bg-[#FAFAF8] p-4">
        <p className="mb-2 text-sm font-semibold text-[#252525]">
          {isHi ? 'मुख्य तस्वीर' : 'Featured Photograph'}
        </p>
        <div className="flex flex-wrap items-center gap-4">
          {featuredImage ? (
            <img
              src={featuredImage}
              alt={isHi ? 'मुख्य तस्वीर पूर्वावलोकन' : 'Featured preview'}
              className="h-20 w-32 rounded border border-[#E5E2DA] object-cover"
            />
          ) : null}

          <div className="space-y-2">
            <label
              htmlFor="art-featured-upload"
              className="inline-flex items-center gap-2 rounded border border-[#D0CCC2] bg-white px-3 py-1.5 text-xs font-semibold text-[#252525] hover:border-[#C62828] hover:text-[#C62828] cursor-pointer"
            >
              <Upload className="h-3.5 w-3.5 text-[#C62828]" />
              <span>{isHi ? 'नई तस्वीर अपलोड करें' : 'Upload New Image'}</span>
            </label>
            <input
              id="art-featured-upload"
              type="file"
              accept="image/*"
              onChange={handleFeaturedUpload}
              className="sr-only"
            />

            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-[11px] text-[#6B6B6B]">
                {isHi ? 'या डेमो फोटो चुनें:' : 'Or choose a sample photo:'}
              </span>
              {SAMPLE_PHOTOS.map((sample) => (
                <button
                  key={sample.url}
                  type="button"
                  onClick={() => {
                    setFeaturedImage(sample.url);
                    setValue('featuredImage', sample.url);
                  }}
                  className={`rounded border px-2 py-0.5 text-[11px] font-medium cursor-pointer ${
                    featuredImage === sample.url
                      ? 'border-[#C62828] bg-[#FDF1F1] text-[#C62828]'
                      : 'border-[#D0CCC2] bg-white text-[#4A4A4A] hover:border-[#C62828]'
                  }`}
                >
                  {isHi ? sample.labelHi : sample.labelEn}
                </button>
              ))}
            </div>
          </div>
        </div>
        {mediaNotice ? <p className="mt-2 text-xs text-[#C62828]">{mediaNotice}</p> : null}
      </div>

      {/* Additional Photographs & Video Upload */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="rounded-md border border-[#E5E2DA] bg-[#FAFAF8] p-4">
          <p className="mb-2 text-sm font-semibold text-[#252525]">
            {isHi ? 'अतिरिक्त तस्वीरें' : 'Additional Photographs'}
          </p>
          <label
            htmlFor="art-additional-upload"
            className="inline-flex items-center gap-2 rounded border border-[#D0CCC2] bg-white px-3 py-1.5 text-xs font-semibold text-[#252525] hover:border-[#C62828] cursor-pointer"
          >
            <ImagePlus className="h-3.5 w-3.5 text-[#C62828]" />
            <span>{isHi ? 'अतिरिक्त फोटो जोड़ें (अधिकतम 4)' : 'Add Extra Photos (max 4)'}</span>
          </label>
          <input
            id="art-additional-upload"
            type="file"
            accept="image/*"
            multiple
            onChange={handleAdditionalUpload}
            className="sr-only"
          />

          {additionalImages.length > 0 ? (
            <div className="mt-3 flex flex-wrap gap-2">
              {additionalImages.map((img, i) => (
                <div key={i} className="relative">
                  <img
                    src={img}
                    alt={`Additional ${i + 1}`}
                    className="h-14 w-20 rounded border border-[#E5E2DA] object-cover"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setAdditionalImages((prev) => prev.filter((_, idx) => idx !== i))
                    }
                    aria-label={isHi ? 'फ़ोटो हटाएं' : 'Remove photo'}
                    className="absolute -right-1.5 -top-1.5 rounded-full bg-[#C62828] p-0.5 text-white cursor-pointer"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </div>
              ))}
            </div>
          ) : null}
        </div>

        <div className="rounded-md border border-[#E5E2DA] bg-[#FAFAF8] p-4">
          <p className="mb-2 text-sm font-semibold text-[#252525]">
            {isHi ? 'वीडियो अपलोड / लिंक' : 'Video Upload / Link'}
          </p>
          <div className="space-y-2">
            <label
              htmlFor="art-video-upload"
              className="inline-flex items-center gap-2 rounded border border-[#D0CCC2] bg-white px-3 py-1.5 text-xs font-semibold text-[#252525] hover:border-[#C62828] cursor-pointer"
            >
              <Video className="h-3.5 w-3.5 text-[#C62828]" />
              <span>
                {videoFileName || (isHi ? 'वीडियो फ़ाइल चुनें (MP4/WebM)' : 'Choose Video File (MP4/WebM)')}
              </span>
            </label>
            <input
              id="art-video-upload"
              type="file"
              accept="video/*"
              onChange={handleVideoFileChange}
              className="sr-only"
            />
            {hasUploadedVideoData ? (
              <div className="flex items-center justify-between rounded border border-[#E5E2DA] bg-white px-3 py-1.5 text-xs text-[#252525]">
                <span className="truncate font-medium">
                  {videoFileName || (isHi ? 'वीडियो फ़ाइल संलग्न है' : 'Video file attached')}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setVideoFileName('');
                    setValue('videoUrl', '');
                  }}
                  className="ml-2 inline-flex shrink-0 items-center gap-1 font-semibold text-[#C62828] hover:underline cursor-pointer"
                >
                  <X className="h-3.5 w-3.5" />
                  <span>{isHi ? 'हटाएं' : 'Remove'}</span>
                </button>
              </div>
            ) : (
              <input
                type="text"
                placeholder={isHi ? 'या वीडियो URL दर्ज करें (वैकल्पिक)' : 'Or enter a video URL (optional)'}
                {...register('videoUrl')}
                className={inputClass(false)}
              />
            )}
          </div>
        </div>
      </div>

      <FormField
        id="art-sources"
        label={isHi ? 'स्रोत / संदर्भ लिंक' : 'Source / Reference Links'}
        hint={
          isHi
            ? 'एक से अधिक लिंक के लिए नई पंक्ति या कॉमा (,) का उपयोग करें।'
            : 'Separate multiple URLs with a new line or comma (,).'
        }
        error={errors.sourceLinksText?.message}
      >
        <textarea
          id="art-sources"
          rows={2}
          placeholder="https://pib.gov.in/..."
          {...register('sourceLinksText')}
          className={inputClass(Boolean(errors.sourceLinksText))}
        />
      </FormField>

      {submitError ? (
        <div
          role="alert"
          className="rounded-md border border-[#C62828]/40 bg-[#FDF1F1] p-3 text-xs font-medium text-[#C62828]"
        >
          {submitError}
        </div>
      ) : null}

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#E5E2DA] pt-4">
        <div className="flex flex-wrap items-center gap-3">
          <Button
            type="button"
            variant="outline"
            disabled={isSubmitting || isSavingDraft}
            onClick={handleSaveDraftClick}
          >
            <Save className="h-4 w-4" />
            <span>
              {isSavingDraft
                ? isHi
                  ? 'सहेजा जा रहा है...'
                  : 'Saving...'
                : secondaryActionLabel}
            </span>
          </Button>
          <Button
            type="button"
            variant="primary"
            disabled={isSubmitting || isSavingDraft}
            onClick={handleSubmit((vals) => onSavePrimary(buildPayload(vals)))}
          >
            <Send className="h-4 w-4" />
            <span>
              {isSubmitting
                ? isHi
                  ? 'भेजा जा रहा है...'
                  : 'Submitting...'
                : primaryActionLabel}
            </span>
          </Button>
        </div>

        {onCancel ? (
          <Button type="button" variant="ghost" onClick={onCancel}>
            {isHi ? 'रद्द करें' : 'Cancel'}
          </Button>
        ) : null}
      </div>
    </form>
  );
}
