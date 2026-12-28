import { ExternalLink, Video } from 'lucide-react';
import { useLanguage } from '../../context/language-context';

interface ArticleMediaBlockProps {
  title: string;
  additionalImages?: string[];
  videoUrl?: string;
  sourceLinks?: string[];
}

function getYouTubeEmbedUrl(rawUrl: string): string | null {
  try {
    const parsed = new URL(rawUrl);
    if (parsed.hostname.includes('youtu.be')) {
      const id = parsed.pathname.replace(/^\//, '').split('/')[0];
      return id ? `https://www.youtube.com/embed/${id}` : null;
    }
    if (parsed.hostname.includes('youtube.com')) {
      const v = parsed.searchParams.get('v');
      if (v) return `https://www.youtube.com/embed/${v}`;
      const shortsMatch = parsed.pathname.match(/\/shorts\/([^/?]+)/);
      if (shortsMatch?.[1]) return `https://www.youtube.com/embed/${shortsMatch[1]}`;
    }
  } catch {
    return null;
  }
  return null;
}

function isDirectVideoSource(rawUrl: string): boolean {
  if (rawUrl.startsWith('data:video/')) return true;
  return /\.(mp4|webm|ogg|mov)(\?.*)?$/i.test(rawUrl);
}

/**
 * Shared media renderer for article additional photos, video player/embed, and source links.
 */
export function ArticleMediaBlock({
  title,
  additionalImages = [],
  videoUrl,
  sourceLinks = [],
}: ArticleMediaBlockProps) {
  const { language } = useLanguage();
  const isHi = language === 'hi';

  const trimmedVideo = videoUrl?.trim() || '';
  const youtubeEmbed = trimmedVideo ? getYouTubeEmbedUrl(trimmedVideo) : null;
  const isPlayableVideo = trimmedVideo ? isDirectVideoSource(trimmedVideo) : false;
  const isLegacyDemoVideo = trimmedVideo.startsWith('demo-upload://');

  return (
    <>
      {additionalImages.length > 0 ? (
        <div className="mt-5 border-t border-[#E5E2DA] pt-4">
          <h3 className="mb-2.5 text-xs font-bold uppercase tracking-wide text-[#595959]">
            {isHi ? 'अतिरिक्त तस्वीरें' : 'Additional Photographs'}
          </h3>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-3">
            {additionalImages.map((img, i) => (
              <img
                key={i}
                src={img}
                alt={`${title} - ${i + 1}`}
                className="aspect-[4/3] w-full rounded border border-[#E5E2DA] bg-[#F3F1EC] object-cover"
              />
            ))}
          </div>
        </div>
      ) : null}

      {trimmedVideo ? (
        <div className="mt-5 rounded-md border border-[#E5E2DA] bg-[#FAFAF8] p-3.5 text-xs">
          <p className="mb-2 inline-flex items-center gap-1.5 font-bold text-[#252525]">
            <Video className="h-4 w-4 text-[#C62828]" />
            <span>{isHi ? 'संलग्न वीडियो' : 'Attached Video'}</span>
          </p>

          {youtubeEmbed ? (
            <div className="aspect-[16/9] w-full overflow-hidden rounded border border-[#E5E2DA] bg-black">
              <iframe
                src={youtubeEmbed}
                title={title}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
                className="h-full w-full"
              />
            </div>
          ) : isPlayableVideo ? (
            <video
              controls
              playsInline
              preload="metadata"
              src={trimmedVideo}
              className="aspect-[16/9] w-full rounded border border-[#E5E2DA] bg-black"
            />
          ) : isLegacyDemoVideo ? (
            <p className="text-[#4A4A4A]">
              {isHi
                ? `वीडियो फ़ाइल "${trimmedVideo.replace('demo-upload://', '')}" केवल नाम के रूप में सहेजी गई थी। वास्तविक वीडियो चलाने के लिए लेख संपादित कर वीडियो फ़ाइल दोबारा अपलोड करें या वीडियो URL जोड़ें।`
                : `Video "${trimmedVideo.replace('demo-upload://', '')}" was saved as a filename placeholder earlier. Edit and re-upload the video file or add a video URL to play it.`}
            </p>
          ) : (
            <a
              href={trimmedVideo}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 break-all font-medium text-[#C62828] hover:underline"
            >
              <ExternalLink className="h-3.5 w-3.5 shrink-0" />
              <span>{trimmedVideo}</span>
            </a>
          )}
        </div>
      ) : null}

      {sourceLinks.length > 0 ? (
        <div className="mt-5 border-t border-[#E5E2DA] pt-3.5 text-xs">
          <p className="mb-1.5 font-bold text-[#252525]">
            {isHi ? 'स्रोत / संदर्भ लिंक:' : 'Source / Reference Links:'}
          </p>
          <ul className="space-y-1">
            {sourceLinks.map((link, idx) => (
              <li key={idx}>
                <a
                  href={link}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 break-all text-[#C62828] hover:underline"
                >
                  <ExternalLink className="h-3 w-3 shrink-0" />
                  <span>{link}</span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </>
  );
}
