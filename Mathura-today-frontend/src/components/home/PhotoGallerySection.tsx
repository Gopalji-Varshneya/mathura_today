import { Camera, ChevronLeft, ChevronRight, MapPin, X } from 'lucide-react';
import { useState } from 'react';
import { useLanguage } from '../../context/language-context';
import type { PhotoGalleryItem } from '../../types/news';
import { SectionHeading } from '../ui/SectionHeading';

interface PhotoGallerySectionProps {
  items: PhotoGalleryItem[];
}

/**
 * Editorial photo gallery with interactive lightbox navigation.
 */
export function PhotoGallerySection({ items }: PhotoGallerySectionProps) {
  const { language, pickText, t } = useLanguage();
  const isHi = language === 'hi';
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  const activePhoto = activeIndex !== null ? items[activeIndex] : null;

  const handlePrev = () => {
    if (activeIndex === null) return;
    setActiveIndex((activeIndex - 1 + items.length) % items.length);
  };

  const handleNext = () => {
    if (activeIndex === null) return;
    setActiveIndex((activeIndex + 1) % items.length);
  };

  return (
    <section className="py-5 sm:py-6" aria-label={t.gallerySectionTitle}>
      <SectionHeading title={t.gallerySectionTitle} subtitle={t.gallerySectionSubtitle} />

      {items.length === 0 ? (
        <div className="rounded-md border border-[#E5E2DA] bg-white p-6 text-center text-sm text-[#6B6B6B]">
          {isHi
            ? 'अभी कोई फोटो गैलरी प्रकाशित नहीं है। प्रकाशित समाचारों की तस्वीरें यहाँ स्वतः दिखेंगी।'
            : 'No published photo stories yet. Photos from published articles will appear here automatically.'}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {items.map((item, idx) => {
            const title = pickText(item.title);
            const location = pickText(item.location);
            const categoryLabel = pickText(item.categoryLabel);

            return (
              <article
                key={item.id}
                onClick={() => setActiveIndex(idx)}
                className="group cursor-pointer overflow-hidden rounded-md border border-[#E5E2DA] bg-white shadow-[0_1px_3px_rgba(37,37,37,0.06)] transition-colors hover:border-[#C62828]/40"
              >
                <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#F3F1EC]">
                  <img
                    src={item.imageUrl}
                    alt={title}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                  />
                  <span className="absolute bottom-2 right-2 inline-flex items-center gap-1 rounded bg-[#252525]/85 px-2 py-0.5 text-[11px] font-semibold text-white">
                    <Camera className="h-3 w-3" />
                    {item.photoCount} {t.photosUnit}
                  </span>
                  <span className="absolute left-2 top-2 rounded bg-[#C62828] px-2 py-0.5 text-[10px] font-bold text-white">
                    {categoryLabel}
                  </span>
                </div>
                <div className="p-3.5">
                  <h3 className="hindi-headline line-clamp-2 text-sm font-bold text-[#252525] group-hover:text-[#C62828] sm:text-[15px]">
                    {title}
                  </h3>
                  <p className="mt-2 inline-flex items-center gap-1 text-[11px] text-[#6B6B6B]">
                    <MapPin className="h-3 w-3 text-[#C62828]" />
                    {location}
                  </p>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Lightbox Modal */}
      {activePhoto ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="gallery-modal-title"
          onClick={() => setActiveIndex(null)}
        >
          <div
            className="w-full max-w-3xl overflow-hidden rounded-lg border border-[#E5E2DA] bg-white shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[#E5E2DA] bg-[#FAFAF8] px-4 py-3">
              <span className="text-xs font-bold text-[#C62828]">
                {pickText(activePhoto.categoryLabel)} • {pickText(activePhoto.location)}
              </span>
              <button
                type="button"
                onClick={() => setActiveIndex(null)}
                aria-label={t.closeLabel}
                className="rounded p-1 text-[#4A4A4A] hover:bg-[#E5E2DA] cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="relative aspect-[16/10] bg-[#1A1A1A]">
              <img
                src={activePhoto.imageUrl}
                alt={pickText(activePhoto.title)}
                className="h-full w-full object-cover"
              />
              <button
                type="button"
                onClick={handlePrev}
                aria-label={t.prevPhoto}
                className="absolute left-3 top-1/2 -translate-y-1/2 rounded-full bg-white/90 p-2 text-[#252525] shadow hover:bg-white cursor-pointer"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
              <button
                type="button"
                onClick={handleNext}
                aria-label={t.nextPhoto}
                className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full bg-white/90 p-2 text-[#252525] shadow hover:bg-white cursor-pointer"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            </div>

            <div className="p-4 sm:p-5">
              <h3 id="gallery-modal-title" className="hindi-headline text-lg font-bold text-[#252525]">
                {pickText(activePhoto.title)}
              </h3>
              <p className="mt-1.5 text-sm text-[#4A4A4A]">{pickText(activePhoto.caption)}</p>
              <p className="mt-2.5 text-xs text-[#6B6B6B]">
                {t.photoPrefix} {pickText(activePhoto.photographer)}
              </p>
            </div>
          </div>
        </div>
      ) : null}
    </section>
  );
}
