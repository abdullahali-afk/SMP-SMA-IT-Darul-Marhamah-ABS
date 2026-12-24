// Service worker aplikasi Darul Marhamah.
// - Portal Guru (/guru/): tampilan disimpan di perangkat agar tetap terbuka saat offline
//   (data guru disimpan sendiri oleh aplikasinya lalu disinkron ke Supabase saat online).
// - Halaman masuk aplikasi (/aplikasi/, halaman pertama aplikasi Android): juga disimpan, agar saat offline
//   aplikasi tetap terbuka dan langsung diarahkan ke Portal Guru.
// - Halaman lain: selalu dari internet; jika tidak ada koneksi tampil halaman "Tidak ada koneksi"
//   (dengan tombol ke Portal Guru bila pernah dipakai di perangkat ini).
// Data Supabase tidak pernah disimpan di cache.
const CACHE = 'dm-aplikasi-v35';
const DASAR = self.registration.scope;
const OFFLINE = new URL('aplikasi/offline.html', DASAR).href;
const GURU = new URL('guru/', DASAR).href;
const HUB = new URL('aplikasi/', DASAR).href;
const ADMIN_CSS = new URL('admin/admin.css', DASAR).href; // tampilan halaman masuk aplikasi
const SUPABASE_JS = 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.119.0/dist/umd/supabase.js';
const KONFIG = new URL('admin/konfigurasi.json', DASAR).href;
const LEMBAR = new URL('assets/lembar.js', DASAR).href; // baca/buat Excel untuk daftar santri
const VERSI = new URL('assets/versi-aplikasi.js', DASAR).href;
const SIMPAN_GURU = [GURU, GURU + 'guru.css?v=16', GURU + 'app.js?v=32', LEMBAR + '?v=3', VERSI + '?v=2', GURU + 'manifest.webmanifest', new URL('assets/logo.png', DASAR).href, KONFIG];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then(async (c) => {
    await c.add(new Request(OFFLINE, { cache: 'reload' }));
    await Promise.all([HUB, ADMIN_CSS + '?v=3'].map((u) => c.add(new Request(u, { cache: 'reload' })).catch(() => {})));
    // Cadangan Portal Guru: gagal satu tidak menggagalkan pemasangan.
    await Promise.all(SIMPAN_GURU.map((u) => c.add(new Request(u, { cache: 'reload' })).catch(() => {})));
    await c.add(new Request(SUPABASE_JS, { mode: 'cors' })).catch(() => {});
  }).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});

// Coba internet dulu (maks. 4 detik), simpan salinannya; jika gagal pakai salinan.
async function internetDulu(req, kunci) {
  const c = await caches.open(CACHE);
  try {
    // Halaman selalu dicek ulang ke server (abaikan cache browser 10 menit dari GitHub Pages) agar versi baru langsung terpakai.
    const ambil = req.mode === 'navigate' ? fetch(req.url, { cache: 'no-cache', credentials: 'same-origin' }) : fetch(req);
    const res = await Promise.race([ambil, new Promise((_, tolak) => setTimeout(() => tolak(new Error('lambat')), 4000))]);
    if (res && res.ok) c.put(kunci || req, res.clone());
    return res;
  } catch (err) {
    const simpanan = await c.match(kunci || req, { ignoreSearch: !kunci });
    if (simpanan) return simpanan;
    throw err;
  }
}

// Huruf Google (Poppins/Nunito): stylesheet-nya menahan tampilan halaman. Saat kuota habis permintaan bisa
// menggantung lama, jadi batasi 3 detik lalu pakai salinan (atau tanpa huruf khusus).
async function huruf(req) {
  const c = await caches.open(CACHE);
  try {
    const res = await Promise.race([fetch(req), new Promise((_, tolak) => setTimeout(() => tolak(new Error('lambat')), 3000))]);
    if (res && (res.ok || res.type === 'opaque')) c.put(req, res.clone());
    return res;
  } catch (err) {
    const simpanan = await c.match(req);
    if (simpanan) return simpanan;
    if (req.destination === 'style' || /fonts\.googleapis\.com/.test(req.url)) return new Response('', { headers: { 'Content-Type': 'text/css' } });
    throw err;
  }
}

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = req.url;
  if (/^https:\/\/fonts\.(googleapis|gstatic)\.com\//.test(url)) { e.respondWith(huruf(req)); return; }
  if (url.startsWith(GURU)) {
    // Halaman Portal Guru (termasuk ?coba) memakai satu salinan halaman utama.
    const kunci = req.mode === 'navigate' ? GURU : undefined;
    e.respondWith(internetDulu(req, kunci).catch(() => caches.match(OFFLINE)));
    return;
  }
  if (url.split('?')[0] === LEMBAR || url.split('?')[0] === VERSI || url.split('?')[0] === ADMIN_CSS) { e.respondWith(internetDulu(req)); return; }
  if (req.mode === 'navigate' && url.split('#')[0].split('?')[0] === HUB) {
    e.respondWith(internetDulu(req, HUB).catch(() => caches.match(OFFLINE)));
    return;
  }
  if (url === SUPABASE_JS || url.split('?')[0] === KONFIG) {
    e.respondWith(internetDulu(req, url.split('?')[0] === KONFIG ? KONFIG : undefined));
    return;
  }
  if (req.mode !== 'navigate') return; // selain halaman: biarkan browser seperti biasa
  // Batas 15 detik: saat kuota habis, sinyal ada tetapi halaman tidak pernah selesai dimuat.
  e.respondWith(Promise.race([fetch(req), new Promise((_, tolak) => setTimeout(() => tolak(new Error('lambat')), 15000))])
    .catch(() => caches.match(OFFLINE)));
});
