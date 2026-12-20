// Membuat versi kecil (WebP, lebar/tinggi maks. 800 px) dari foto yang diunggah lewat Panel Admin (Supabase Storage).
// Foto asli dari HP berukuran 200–700 KB; versi kecil ±30–80 KB, sehingga halaman Beranda, Berita, Galeri, dll.
// jauh lebih cepat dibuka di HP. Foto asli tetap dipakai untuk lightbox galeri.
//
//   - Mencari alamat foto Supabase di _data/*.json dan foto sampul _posts/*, _artikel/*
//   - Foto yang belum punya versi kecil diunduh lalu disimpan ke assets/kecil/<folder>/<nama>.webp
//   - Daftar versi kecil ditulis ke _data/gambar_kecil.json (dipakai _includes/gambar.html)
//   - Versi kecil dari foto yang sudah tidak dipakai lagi dihapus
//
// Dijalankan oleh scripts/pantau.sh setelah scripts/sinkron.mjs. Butuh paket "sharp"; lokasi node_modules-nya
// diberikan lewat ALAT_GAMBAR (lihat .github/workflows/sinkron.yml). Tanpa sharp, skrip ini dilewati
// (website tetap memakai foto asli). Kegagalan di sini tidak pernah menghentikan sinkron isi website.
import { readFile, writeFile, readdir, mkdir, unlink, stat } from 'node:fs/promises';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const MAKS_PX = 800;
const MUTU = 72;
const MAKS_PER_JALAN = Number(process.env.MAKS_GAMBAR || 40); // agar satu putaran pantau.sh tetap singkat
const DATA = path.join(ROOT, '_data/gambar_kecil.json');
const GAGAL = process.env.GAGAL_GAMBAR || ''; // berkas catatan foto yang gagal (di luar repo), agar tidak dicoba tiap 45 detik

let sharp;
try {
  const req = createRequire(path.join(process.env.ALAT_GAMBAR || ROOT, 'x.js'));
  sharp = req('sharp');
} catch {
  console.log('Gambar kecil: paket sharp tidak tersedia, dilewati.');
  process.exit(0);
}

const cfg = JSON.parse(await readFile(path.join(ROOT, 'admin/konfigurasi.json'), 'utf8').catch(() => '{}'));
const DASAR = (process.env.SUPABASE_URL || cfg.url || '').replace(/\/+$/, '');
if (!DASAR) process.exit(0);
const AWALAN = `${DASAR}/storage/v1/object/public/media/`;
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const POLA = new RegExp(esc(AWALAN) + `([A-Za-z0-9._\\-/%]+?\\.(?:jpe?g|png|webp))(?=[?#"'\\s)\\\\<,]|$)`, 'gi');

async function daftarBerkas(dir, cocok) {
  try { return (await readdir(path.join(ROOT, dir))).filter(cocok).map(f => path.join(ROOT, dir, f)); } catch { return []; }
}

// 1. Kumpulkan semua foto yang dipakai website
const dipakai = new Set();
const berkas = [
  ...(await daftarBerkas('_data', f => f.endsWith('.json') && f !== 'gambar_kecil.json')),
  ...(await daftarBerkas('_posts', f => /\.(html|md|markdown)$/.test(f))),
  ...(await daftarBerkas('_artikel', f => /\.(html|md|markdown)$/.test(f))),
];
for (const f of berkas) {
  let isi = await readFile(f, 'utf8');
  // Berita/artikel: hanya foto sampul (front matter); foto di dalam isi tulisan tetap memakai foto asli.
  if (!f.endsWith('.json')) { const m = isi.match(/^---\r?\n([\s\S]*?)\r?\n---/); isi = m ? m[1] : ''; }
  for (const m of isi.matchAll(POLA)) {
    let k = m[1];
    try { k = decodeURIComponent(k); } catch {}
    if (!k.includes('..')) dipakai.add(k);
  }
}

let daftar = {};
try { daftar = JSON.parse(await readFile(DATA, 'utf8')); } catch {}
let gagal = {};
if (GAGAL) { try { gagal = JSON.parse(await readFile(GAGAL, 'utf8')); } catch {} }

const tujuanDari = (k) => 'assets/kecil/' + k.replace(/\.(jpe?g|png|webp)$/i, '') + '.webp';
let berubah = false, dibuat = 0, dihapus = 0;

// 2. Buat versi kecil yang belum ada
for (const k of [...dipakai].sort()) {
  const rel = tujuanDari(k);
  const ada = await stat(path.join(ROOT, rel)).then(() => true, () => false);
  if (ada) {
    if (daftar[k] !== '/' + rel) { daftar[k] = '/' + rel; berubah = true; }
    continue;
  }
  if (dibuat >= MAKS_PER_JALAN) continue;
  if ((gagal[k] || 0) >= 3) continue;
  try {
    const r = await fetch(AWALAN + k.split('/').map(encodeURIComponent).join('/'), { signal: AbortSignal.timeout(30000) });
    if (!r.ok) throw new Error('HTTP ' + r.status);
    const asli = Buffer.from(await r.arrayBuffer());
    const kecil = await sharp(asli, { failOn: 'none' }).rotate()
      .resize({ width: MAKS_PX, height: MAKS_PX, fit: 'inside', withoutEnlargement: true })
      .webp({ quality: MUTU, effort: 4 }).toBuffer();
    // Bila versi "kecil" justru lebih besar (foto asli sudah kecil), foto asli tetap dipakai.
    if (kecil.length >= asli.length) { gagal[k] = 3; continue; }
    await mkdir(path.dirname(path.join(ROOT, rel)), { recursive: true });
    await writeFile(path.join(ROOT, rel), kecil);
    daftar[k] = '/' + rel; berubah = true; dibuat++;
    console.log(`  gambar kecil ${rel} (${Math.round(asli.length / 1024)} KB → ${Math.round(kecil.length / 1024)} KB)`);
  } catch (e) {
    gagal[k] = (gagal[k] || 0) + 1;
    console.log(`  gambar kecil gagal: ${k}: ${e.message}`);
  }
}

// 3. Hapus versi kecil dari foto yang sudah tidak dipakai
for (const k of Object.keys(daftar)) {
  if (dipakai.has(k)) continue;
  await unlink(path.join(ROOT, tujuanDari(k))).catch(() => {});
  delete daftar[k]; berubah = true; dihapus++;
}

if (berubah) {
  const urut = Object.fromEntries(Object.keys(daftar).sort().map(k => [k, daftar[k]]));
  await writeFile(DATA, JSON.stringify(urut, null, 2) + '\n');
  console.log(`Gambar kecil: ${dibuat} dibuat, ${dihapus} dihapus, ${Object.keys(urut).length} total.`);
}
if (GAGAL) await writeFile(GAGAL, JSON.stringify(gagal)).catch(() => {});
