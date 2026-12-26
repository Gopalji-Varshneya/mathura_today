import { zodResolver } from '@hookform/resolvers/zod';
import { ImagePlus, Save, Send, Upload, Video, X } from 'lucide-react';
import { useState, type ChangeEvent } from 'react';
import { useForm } from 'react-hook-form';
import { useLanguage } from '../../context/language-context';
import { useNewsroom } from '../../context/newsroom-context';
import type { ArticleUpsertPayload } from '../../context/newsroom-context';
import type { NewsCategoryId, NewsroomArticle } from '../../types/news';
import { FormField } from '../auth/FormField';
import { Button } from '../ui/Button';
import { articleFormSchema, type ArticleFormValues } from '../../validation/newsroomSchemas';

const SAMPLE_PHOTOS = [
  { label: 'संसद / राष्ट्रीय', url: '/images/news-national.jpg' },
  { label: 'उत्तर प्रदेश / विकास', url: '/images/news-up.jpg' },
  { label: 'शिक्षा / परिसर', url: '/images/news-education.jpg' },
  { label: 'खेल / स्टेडियम', url: '/images/news-sports.jpg' },
  { label: 'व्यापार / बाज़ार', url: '/images/news-business.jpg' },
  { label: 'तकनीक / लैब', url: '/images/news-tech.jpg' },
];

interface ArticleFormProps {
  initialArticle?: NewsroomArticle | null;
  primaryActionLabel: string;
  secondaryActionLabel: string;
  onSavePrimary: (payload: ArticleUpsertPayload) => void;
  onSaveSecondary: (payload: ArticleUpsertPayload) => void;
  onCancel?: () => void;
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
}: ArticleFormProps) {
  const { pickText } = useLanguage();
  const { categories, currentUser } = useNewsroom();

  const [featuredImage, setFeaturedImage] = useState<string>(
    initialArticle?.featuredImage || '/images/news-up.jpg',
  );
  const [additionalImages, setAdditionalImages] = useState<string[]>(
    initialArticle?.additionalImages ?? [],
  );
  const [videoFileName, setVideoFileName] = useState<string>('');
  const [mediaNotice, setMediaNotice] = useState<string>('');

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<ArticleFormValues>({
    resolver: zodResolver(articleFormSchema),
    defaultValues: {
      headline: initialArticle?.headline ?? '',
      shortDescription: initialArticle?.shortDescription ?? '',
      content: initialArticle?.content ?? '',
      categoryId: initialArticle?.categoryId ?? 'uttar-pradesh',
      state: initialArticle?.state ?? currentUser?.state ?? 'उत्तर प्रदेश',
      city: initialArticle?.city ?? currentUser?.city ?? 'लखनऊ',
      featuredImage: initialArticle?.featuredImage ?? '/images/news-up.jpg',
      videoUrl: initialArticle?.videoUrl ?? '',
      sourceLinksText: initialArticle?.sourceLinks.join('\n') ?? '',
    },
  });

  const inputClass = (hasError: boolean) =>
    `w-full rounded-md border bg-white px-3.5 py-2 text-sm text-[#252525] placeholder:text-[#7A7A7A] focus:outline-none ${
      hasError ? 'border-[#C62828] focus:border-[#C62828]' : 'border-[#D0CCC2] focus:border-[#C62828]'
    }`;

  const handleFeaturedUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    setMediaNotice('');
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setMediaNotice('कृपया मुख्य तस्वीर के लिए केवल छवि फ़ाइल चुनें।');
      return;
    }
    if (file.size > 1024 * 1024) {
      setMediaNotice('डेमो स्टोरेज के लिए 1 MB से छोटी फ़ाइल चुनें या नीचे दी गई डेमो तस्वीर उपयोग करें।');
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
          setMediaNotice('अतिरिक्त तस्वीर 800 KB से कम होनी चाहिए।');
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
    if (!file) return;
    setVideoFileName(file.name);
    setValue('videoUrl', `demo-upload://${file.name}`);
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

  return (
    <form noValidate className="space-y-5 rounded-md border border-[#E5E2DA] bg-white p-5 sm:p-6">
      {initialArticle?.editorFeedback ? (
        <div className="rounded-md border border-amber-300 bg-amber-50 p-3.5 text-xs text-amber-950">
          <strong>संपादक द्वारा मांगे गए सुधार (Editor Feedback):</strong>{' '}
          {initialArticle.editorFeedback}
        </div>
      ) : null}

      <FormField
        id="art-headline"
        label="समाचार शीर्षक (News Headline)"
        required
        error={errors.headline?.message}
      >
        <input
          id="art-headline"
          type="text"
          placeholder="स्पष्ट और सटीक समाचार शीर्षक लिखें..."
          {...register('headline')}
          className={inputClass(Boolean(errors.headline))}
        />
      </FormField>

      <FormField
        id="art-short-desc"
        label="संक्षिप्त विवरण (Short Description)"
        required
        error={errors.shortDescription?.message}
      >
        <textarea
          id="art-short-desc"
          rows={2}
          placeholder="खबर का मुख्य सार 1–2 वाक्यों में लिखें..."
          {...register('shortDescription')}
          className={inputClass(Boolean(errors.shortDescription))}
        />
      </FormField>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <FormField
          id="art-category"
          label="श्रेणी (Category)"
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
          label="राज्य (State)"
          required
          error={errors.state?.message}
        >
          <input
            id="art-state"
            type="text"
            placeholder="उदा. उत्तर प्रदेश"
            {...register('state')}
            className={inputClass(Boolean(errors.state))}
          />
        </FormField>

        <FormField
          id="art-city"
          label="शहर / जिला (City)"
          required
          error={errors.city?.message}
        >
          <input
            id="art-city"
            type="text"
            placeholder="उदा. लखनऊ"
            {...register('city')}
            className={inputClass(Boolean(errors.city))}
          />
        </FormField>
      </div>

      <FormField
        id="art-content"
        label="पूर्ण समाचार सामग्री (Full Article Content)"
        required
        hint="पैराग्राफ अलग करने के लिए एक खाली पंक्ति छोड़ें।"
        error={errors.content?.message}
      >
        <textarea
          id="art-content"
          rows={7}
          placeholder="पूरी रिपोर्ट, तथ्य, स्थान और संबंधित अधिकारियों/नागरिकों के बयान लिखें..."
          {...register('content')}
          className={inputClass(Boolean(errors.content))}
        />
      </FormField>

      {/* Featured Photograph */}
      <div className="rounded-md border border-[#E5E2DA] bg-[#FAFAF8] p-4">
        <p className="mb-2 text-sm font-semibold text-[#252525]">
          मुख्य तस्वीर (Featured Photograph)
        </p>
        <div className="flex flex-wrap items-center gap-4">
          {featuredImage ? (
            <img
              src={featuredImage}
              alt="Featured preview"
              className="h-20 w-32 rounded border border-[#E5E2DA] object-cover"
            />
          ) : null}

          <div className="space-y-2">
            <label
              htmlFor="art-featured-upload"
              className="inline-flex items-center gap-2 rounded border border-[#D0CCC2] bg-white px-3 py-1.5 text-xs font-semibold text-[#252525] hover:border-[#C62828] hover:text-[#C62828] cursor-pointer"
            >
              <Upload className="h-3.5 w-3.5 text-[#C62828]" />
              <span>नई तस्वीर अपलोड करें</span>
            </label>
            <input
              id="art-featured-upload"
              type="file"
              accept="image/*"
              onChange={handleFeaturedUpload}
              className="sr-only"
            />

            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-[11px] text-[#6B6B6B]">या डेमो फोटो चुनें:</span>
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
                  {sample.label}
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
            अतिरिक्त तस्वीरें (Additional Photographs)
          </p>
          <label
            htmlFor="art-additional-upload"
            className="inline-flex items-center gap-2 rounded border border-[#D0CCC2] bg-white px-3 py-1.5 text-xs font-semibold text-[#252525] hover:border-[#C62828] cursor-pointer"
          >
            <ImagePlus className="h-3.5 w-3.5 text-[#C62828]" />
            <span>अतिरिक्त फोटो जोड़ें (अधिकतम 4)</span>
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
                    aria-label="Remove photo"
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
            वीडियो अपलोड / लिंक (Video Upload)
          </p>
          <div className="space-y-2">
            <label
              htmlFor="art-video-upload"
              className="inline-flex items-center gap-2 rounded border border-[#D0CCC2] bg-white px-3 py-1.5 text-xs font-semibold text-[#252525] hover:border-[#C62828] cursor-pointer"
            >
              <Video className="h-3.5 w-3.5 text-[#C62828]" />
              <span>{videoFileName ? videoFileName : 'वीडियो फ़ाइल चुनें (MP4/WebM)'}</span>
            </label>
            <input
              id="art-video-upload"
              type="file"
              accept="video/*"
              onChange={handleVideoFileChange}
              className="sr-only"
            />
            <input
              type="text"
              placeholder="या वीडियो URL दर्ज करें (वैकल्पिक)"
              {...register('videoUrl')}
              className={inputClass(false)}
            />
          </div>
        </div>
      </div>

      <FormField
        id="art-sources"
        label="स्रोत / संदर्भ लिंक (Source / Reference Links)"
        hint="एक से अधिक लिंक के लिए नई पंक्ति या कॉमा (,) का उपयोग करें।"
      >
        <textarea
          id="art-sources"
          rows={2}
          placeholder="https://pib.gov.in/..."
          {...register('sourceLinksText')}
          className={inputClass(false)}
        />
      </FormField>

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#E5E2DA] pt-4">
        <div className="flex flex-wrap items-center gap-3">
          <Button
            type="button"
            variant="outline"
            onClick={handleSubmit((vals) => onSaveSecondary(buildPayload(vals)))}
          >
            <Save className="h-4 w-4" />
            <span>{secondaryActionLabel}</span>
          </Button>
          <Button
            type="button"
            variant="primary"
            onClick={handleSubmit((vals) => onSavePrimary(buildPayload(vals)))}
          >
            <Send className="h-4 w-4" />
            <span>{primaryActionLabel}</span>
          </Button>
        </div>

        {onCancel ? (
          <Button type="button" variant="ghost" onClick={onCancel}>
            रद्द करें
          </Button>
        ) : null}
      </div>
    </form>
  );
}
