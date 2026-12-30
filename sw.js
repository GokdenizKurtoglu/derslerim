// Şifreli siteyi tarayıcının içinde açan aracı. Sunucuda yalnızca k/ altındaki şifreli dosyalar durur;
// anahtar bu cihazın IndexedDB'sinde, dışarı aktarılamaz biçimde tutulur.
const KOK = new URL(self.registration.scope).pathname, yazi = new TextEncoder();
const TUR = { html: 'text/html; charset=utf-8', js: 'text/javascript; charset=utf-8', css: 'text/css; charset=utf-8', svg: 'image/svg+xml', woff2: 'font/woff2', pdf: 'application/pdf', png: 'image/png', webp: 'image/webp', jpg: 'image/jpeg', txt: 'text/plain; charset=utf-8', json: 'application/json' };
const db = () => new Promise((t, h) => { const r = indexedDB.open('derslerim-kilit', 1); r.onupgradeneeded = () => r.result.createObjectStore('a'); r.onsuccess = () => t(r.result); r.onerror = () => h(r.error); });
const depo = async (kip, is) => { const d = await db(); try { return await new Promise((t, h) => { const r = is(d.transaction('a', kip).objectStore('a')); r.onsuccess = () => t(r.result); r.onerror = () => h(r.error); }); } finally { d.close(); } };
let anahtar;
const al = async () => anahtar ||= await depo('readonly', s => s.get('anahtar'));
const unut = async () => { anahtar = null; await depo('readwrite', s => s.delete('anahtar')); };
const hex = b => [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('');

async function coz(a, yol) { // şifreli dosyayı bul, çöz; yoksa null
  const ad = hex(await crypto.subtle.sign('HMAC', a.mac, yazi.encode('ad:' + yol))).slice(0, 40), y = await fetch(`${KOK}k/${ad.slice(0, 2)}/${ad.slice(2)}`);
  if (!y.ok) return null;
  const b = new Uint8Array(await y.arrayBuffer()), d = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: b.subarray(1, 13), additionalData: yazi.encode(yol) }, a.aes, b.subarray(13));
  return b[0] ? new Response(d).body.pipeThrough(new DecompressionStream('gzip')) : d;
}
const giris = () => fetch(`${KOK}giris.html`, { cache: 'no-cache' });
async function yanit(yol, sayfaMi) {
  if (yol === 'kilitle') { await unut(); return giris(); }
  const a = await al(); if (!a) return sayfaMi ? giris() : new Response('', { status: 403 });
  if (!yol || yol.endsWith('/')) yol += 'index.html';
  let g; try { g = await coz(a, yol); } catch { g = null; }
  if (g !== null) return new Response(g, { headers: { 'Content-Type': TUR[yol.split('.').pop()] || 'application/octet-stream', 'Cache-Control': 'no-cache' } });
  let gecerli = false; try { gecerli = (await coz(a, 'deneme')) !== null; } catch { }
  if (!gecerli) { await unut(); return sayfaMi ? giris() : new Response('', { status: 403 }); } // parola değişmiş
  const yok = await coz(a, '404.html'); return new Response(yok || 'Sayfa yok', { status: 404, headers: { 'Content-Type': TUR.html } });
}
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('message', e => { if (e.data === 'yenile') anahtar = null; });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin || !u.pathname.startsWith(KOK)) return;
  const yol = decodeURIComponent(u.pathname.slice(KOK.length)); if (yol.startsWith('k/') || yol.startsWith('muzik/') || yol === 'sw.js' || yol === 'kapi.js' || yol === 'giris.html' || yol === 'robots.txt') return;
  e.respondWith(yanit(yol, e.request.mode === 'navigate').catch(() => new Response('<!doctype html><meta charset="utf-8"><title>Bağlantı yok</title><p style="font:1rem system-ui;margin:3rem">Sayfa indirilemedi. İnternet bağlantını denetleyip yeniden dene.</p>', { status: 503, headers: { 'Content-Type': TUR.html } })));
});
