import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useNewsroom } from '../context/newsroom-context';
import { apiRequest } from '../services/api';

const box = 'w-full rounded-md border border-[#D0CCC2] bg-white p-2.5 text-sm';

export function QuickUploadPage() {
  const { currentUser, categories } = useNewsroom();
  const [files, setFiles] = useState<File[]>([]);
  const [headline, setHeadline] = useState('');
  const [story, setStory] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [city, setCity] = useState('Mathura');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);

  // Load what was shared from another app: first line = headline
  useEffect(() => {
    void (async () => {
      const cache = await caches.open('shared');
      const text = (await (await cache.match('/shared/text'))?.text())?.trim() ?? '';
      const [first = '', ...rest] = text.split('\n');
      setHeadline(first.slice(0, 300));
      setStory(rest.join('\n').trim() || text);
      const found: File[] = [];
      for (let i = 0; i < 6; i += 1) {
        const item = await cache.match(`/shared/file-${i}`);
        if (!item) break;
        const blob = await item.blob();
        found.push(new File([blob], `shared-${i}`, { type: blob.type }));
      }
      setFiles(found);
    })();
  }, []);

  if (!currentUser || currentUser.role !== 'reporter') {
    return <p className="p-6 text-center">Please <Link className="underline" to="/login">log in as a reporter</Link>, then share again or reopen /quick-upload.</p>;
  }

  const save = async (status: 'Draft' | 'Submitted to Editor') => {
    if (headline.trim().length < 10 || story.trim().length < 50 || !categoryId || city.trim().length < 2) {
      setMessage('Need: headline (10+ letters), story (50+ letters), category and city.');
      return;
    }
    setBusy(true);
    setMessage('Uploading…');
    try {
      let uploaded: { url: string; type: string }[] = [];
      if (files.length) {
        const form = new FormData();
        files.forEach((f) => form.append('files', f));
        uploaded = (await apiRequest<{ files: typeof uploaded }>('/uploads', { method: 'POST', body: form })).files;
      }
      const images = uploaded.filter((f) => f.type.startsWith('image/')).map((f) => f.url);
      await apiRequest('/articles', {
        method: 'POST',
        body: JSON.stringify({
          headline: headline.trim(),
          shortDescription: story.trim().slice(0, 200),
          content: story.trim(),
          categoryId, city: city.trim(), state: 'Uttar Pradesh',
          featuredImage: images[0],
          additionalImages: images.slice(1, 5),
          videoUrl: uploaded.find((f) => f.type.startsWith('video/'))?.url,
          status,
        }),
      });
      await caches.delete('shared');
      setFiles([]); setHeadline(''); setStory('');
      setMessage(status === 'Draft' ? 'Saved as draft.' : 'Sent to editor.');
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Upload failed.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto max-w-lg space-y-3 p-4">
      <h1 className="text-xl font-bold">Quick Upload / तुरंत खबर भेजें</h1>
      <input type="file" multiple accept="image/*,video/*" className={box}
        onChange={(e) => setFiles(Array.from(e.target.files ?? []).slice(0, 6))} />
      <p className="text-xs">{files.length} file(s), max 50 MB each. One video, up to 5 photos.</p>
      <input className={box} placeholder="Headline / शीर्षक" value={headline} onChange={(e) => setHeadline(e.target.value)} />
      <textarea className={box} rows={7} placeholder="Story / खबर" value={story} onChange={(e) => setStory(e.target.value)} />
      <select className={box} value={categoryId} onChange={(e) => setCategoryId(e.target.value)}>
        <option value="">Category / श्रेणी</option>
        {categories.map((c) => <option key={c.id} value={c.id}>{c.label.hi} / {c.label.en}</option>)}
      </select>
      <input className={box} placeholder="City / शहर" value={city} onChange={(e) => setCity(e.target.value)} />
      {message ? <p role="status" className="text-sm font-semibold">{message}</p> : null}
      <button type="button" disabled={busy} onClick={() => void save('Submitted to Editor')} className="w-full rounded-md bg-[#C62828] p-3 font-bold text-white disabled:opacity-50">Send to Editor</button>
      <button type="button" disabled={busy} onClick={() => void save('Draft')} className="w-full rounded-md border p-3 font-bold disabled:opacity-50">Save Draft</button>
    </div>
  );
}
