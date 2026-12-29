// Start a new version at once, without waiting for the app to be closed
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (event) => event.waitUntil(self.clients.claim()));

// Receives Android shares, parks them on the phone, then opens /quick-upload
self.addEventListener('fetch', (event) => {
  const url = new URL(event.request.url);
  if (event.request.method !== 'POST' || url.pathname !== '/share-target') return;
  event.respondWith((async () => {
    const data = await event.request.formData();
    await caches.delete('shared'); // drop the previous share
    const cache = await caches.open('shared');
    const text = ['title', 'text', 'url'].map((k) => data.get(k)).filter(Boolean).join('\n');
    await cache.put('/shared/text', new Response(text));
    const files = data.getAll('files');
    for (let i = 0; i < files.length; i += 1) {
      await cache.put(`/shared/file-${i}`, new Response(files[i], { headers: { 'content-type': files[i].type } }));
    }
    return Response.redirect('/quick-upload', 303);
  })());
});