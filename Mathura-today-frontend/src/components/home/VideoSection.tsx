import { Clock, ExternalLink, Play, Video, X } from 'lucide-react';
import { useState } from 'react';
import { useLanguage } from '../../context/language-context';
import type { NewsArticle, VideoNewsItem } from '../../types/news';
import { getYouTubeEmbedUrl, isDirectVideoSource } from '../../utils/videoMedia';
import { SectionHeading } from '../ui/SectionHeading';

interface VideoSectionProps {
  videos: VideoNewsItem[];
  onSelectArticle?: (article: NewsArticle) => void;
}

/**
 * Video news bulletin showcase populated from published articles with attached videos.
 */
export function VideoSection({ videos, onSelectArticle }: VideoSectionProps) {
  const { language, pickText, t } = useLanguage();
  const isHi = language === 'hi';
  const [activeVideo, setActiveVideo] = useState<VideoNewsItem | null>(null);

  const activeUrl = activeVideo?.videoUrl?.trim() || '';
  const youtubeEmbed = activeUrl ? getYouTubeEmbedUrl(activeUrl) : null;
  const isPlayableVideo = activeUrl ? isDirectVideoSource(activeUrl) : false;

  return (
    <section className="py-5 sm:py-6" aria-label={t.videoSectionTitle}>
      <SectionHeading title={t.videoSectionTitle} subtitle={t.videoSectionSubtitle} />

      {videos.length === 0 ? (
        <div className="rounded-md border border-[#E5E2DA] bg-white p-6 text-center text-sm text-[#6B6B6B]">
          {isHi
            ? 'अभी कोई वीडियो बुलेटिन प्रकाशित नहीं है। रिपोर्टर या संपादक द्वारा वीडियो संलग्न कर प्रकाशित किए गए समाचार यहाँ स्वतः दिखेंगे।'
            : 'No video bulletins published yet. Published news reports with an uploaded video or video URL will appear here automatically.'}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {videos.map((video) => {
            const title = pickText(video.title);
            const categoryLabel = pickText(video.categoryLabel);
            const reporter = pickText(video.reporter);
            const publishedAt = pickText(video.publishedAt);

            return (
              <article
                key={video.id}
                onClick={() => setActiveVideo(video)}
                className="group cursor-pointer overflow-hidden rounded-md border border-[#E5E2DA] bg-white shadow-[0_1px_3px_rgba(37,37,37,0.06)] transition-colors hover:border-[#C62828]/40"
              >
                <div className="relative aspect-video w-full overflow-hidden bg-[#252525]">
                  <img
                    src={video.thumbnailUrl}
                    alt={title}
                    loading="lazy"
                    className="h-full w-full object-cover opacity-90 transition-transform duration-300 group-hover:scale-[1.03]"
                  />
                  <div className="absolute inset-0 flex items-center justify-center bg-black/25">
                    <span className="flex h-11 w-11 items-center justify-center rounded-full bg-[#C62828] text-white shadow-md transition-transform group-hover:scale-105">
                      <Play className="ml-0.5 h-5 w-5 fill-current" />
                    </span>
                  </div>
                  <span className="absolute bottom-2 right-2 rounded bg-[#252525]/90 px-1.5 py-0.5 font-[Inter,sans-serif] text-[11px] font-semibold text-white">
                    {video.duration}
                  </span>
                  <span className="absolute left-2 top-2 rounded bg-[#C62828] px-2 py-0.5 text-[10px] font-bold text-white">
                    {categoryLabel}
                  </span>
                </div>

                <div className="p-3.5">
                  <h3 className="hindi-headline line-clamp-2 text-sm font-bold text-[#252525] group-hover:text-[#C62828] sm:text-[15px]">
                    {title}
                  </h3>
                  <div className="mt-2.5 flex items-center justify-between text-[11px] text-[#6B6B6B]">
                    <span>{reporter}</span>
                    <span className="inline-flex items-center gap-1">
                      <Clock className="h-3 w-3" />
                      {publishedAt}
                    </span>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Video Preview Modal */}
      {activeVideo ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="video-modal-title"
          onClick={() => setActiveVideo(null)}
        >
          <div
            className="w-full max-w-2xl overflow-hidden rounded-lg border border-[#E5E2DA] bg-white shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[#E5E2DA] bg-[#FAFAF8] px-4 py-3">
              <div className="flex items-center gap-2">
                <Video className="h-4 w-4 text-[#C62828]" />
                <span className="text-xs font-bold text-[#C62828]">
                  {pickText(activeVideo.categoryLabel)} • {activeVideo.duration}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setActiveVideo(null)}
                aria-label={t.closeLabel}
                className="rounded p-1 text-[#4A4A4A] hover:bg-[#E5E2DA] cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="relative aspect-video bg-[#1A1A1A]">
              {youtubeEmbed ? (
                <iframe
                  src={youtubeEmbed}
                  title={pickText(activeVideo.title)}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                  className="h-full w-full"
                />
              ) : isPlayableVideo ? (
                <video
                  controls
                  autoPlay
                  playsInline
                  poster={activeVideo.thumbnailUrl}
                  src={activeUrl}
                  className="h-full w-full bg-black"
                />
              ) : activeUrl ? (
                <div className="flex h-full flex-col items-center justify-center p-6 text-center text-white">
                  <a
                    href={activeUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 rounded-md bg-[#C62828] px-4 py-2 text-sm font-semibold text-white hover:bg-[#9E1C1C]"
                  >
                    <ExternalLink className="h-4 w-4" />
                    <span>{isHi ? 'वीडियो लिंक खोलें' : 'Open Video Link'}</span>
                  </a>
                </div>
              ) : null}
            </div>

            <div className="p-4 sm:p-5">
              <h3 id="video-modal-title" className="hindi-headline text-lg font-bold text-[#252525]">
                {pickText(activeVideo.title)}
              </h3>
              <p className="mt-2 text-sm text-[#4A4A4A]">{pickText(activeVideo.summary)}</p>
              <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                <p className="text-xs text-[#6B6B6B]">
                  {t.reportPrefix} {pickText(activeVideo.reporter)} ·{' '}
                  {pickText(activeVideo.publishedAt)}
                </p>
                {activeVideo.article && onSelectArticle ? (
                  <button
                    type="button"
                    onClick={() => {
                      const targetArticle = activeVideo.article!;
                      setActiveVideo(null);
                      onSelectArticle(targetArticle);
                    }}
                    className="text-xs font-bold text-[#C62828] hover:underline cursor-pointer"
                  >
                    {isHi ? 'पूरी खबर पढ़ें →' : 'Read Full Story →'}
                  </button>
                ) : null}
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </section>
  );
}
