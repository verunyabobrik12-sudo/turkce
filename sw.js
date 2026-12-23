const V = 'turkcedemo-v19';   // поднимать после каждой правки
const SHELL = ['./', 'index.html', 'styles.css', 'fonts/fonts.css', 'fonts/nunito-latin.woff2', 'fonts/nunito-latin-ext.woff2', 'fonts/nunito-cyrillic.woff2', 'fonts/nunito-cyrillic-ext.woff2', 'app.js', 'kurs.js', 'kurs-hi2.js', 'kurs-tr2.js', 'kurs-tr3.js', 'kurs-tr4.js', 'kurs-tr5.js', 'kurs-tr6.js', 'kurs-story.js', 'kurs-tr7.js', 'config.js', 'manifest.webmanifest', 'icons/icon-192.png', 'icons/apple-touch-icon.png', 'assets/bob/idle.webp', 'assets/bob/blink.webp', 'assets/bob/joy.webp', 'assets/bob/slap.webp', 'assets/bob/think.webp', 'assets/bob/love.webp', 'assets/bob/sleep.webp'];
self.addEventListener('install', e => { e.waitUntil(caches.open(V).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('turkcedemo-') && k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET') return;
  if (/\/data\/(g|ges)\//.test(u.pathname)) return;   // курсы грамматики (g — турецкий, ges — испанский) кэширует само приложение (lb-gram)
  if (u.origin === location.origin) {
    // свои файлы: сначала сеть (чтобы обновления приходили); если сеть молчит дольше 4 секунд или её нет, берём из кэша
    const net = fetch(e.request).then(r => { if (r.ok) { const c = r.clone(); caches.open(V).then(x => x.put(e.request, c)); } return r; });
    const cached = () => caches.open(V).then(c => c.match(e.request, { ignoreSearch: true }).then(r => r || c.match('index.html')));
    const slow = new Promise(res => setTimeout(() => cached().then(r => { if (r) res(r); }), 4000));
    e.respondWith(Promise.race([net, slow]).catch(() => net.catch(cached)));
  }
});
