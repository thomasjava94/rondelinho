// Garde l'appli dans l'iPhone pour qu'elle s'ouvre même sans réseau à la salle.
const CACHE = 'rondelinho-3963d7ef';
self.addEventListener('install', e => {
  e.waitUntil(
    caches
      .open(CACHE)
      .then(c => c.addAll(['./', 'icone-180.png']))
      .then(() => self.skipWaiting()),
  );
});
self.addEventListener('activate', e => {
  e.waitUntil(
    caches
      .keys()
      .then(l => Promise.all(l.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.hostname === 'api.github.com' || u.hostname === 'gist.githubusercontent.com') return;
  const range = r => {
    if (r.ok || r.type === 'opaque') {
      const copie = r.clone();
      caches.open(CACHE).then(c => c.put(e.request.mode === 'navigate' ? './' : e.request, copie));
    }
    return r;
  };
  if (e.request.mode === 'navigate') {
    // La dernière version si le réseau répond vite, sinon celle qui est déjà là
    const reseau = fetch(e.request).then(range);
    const secours = new Promise((ok, ko) => setTimeout(ko, 2500));
    e.respondWith(Promise.race([reseau, secours]).catch(() => caches.match('./').then(r => r || reseau)));
  } else e.respondWith(caches.match(e.request).then(r => r || fetch(e.request).then(range)));
});
