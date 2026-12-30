/**
 * Parses a YouTube watch/short/youtu.be URL into an embeddable iframe URL.
 */
export function getYouTubeEmbedUrl(rawUrl: string): string | null {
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

/**
 * Returns true if the URL/data-URI can be played directly inside an HTML5 <video> tag.
 */
export function isDirectVideoSource(rawUrl: string): boolean {
  if (rawUrl.startsWith('data:video/')) return true;
  if (/\/api\/articles\/[^/]+\/video(\?.*)?$/i.test(rawUrl)) return true;
  return /\.(mp4|webm|ogg|mov|3gp)(\?.*)?$/i.test(rawUrl);
}
