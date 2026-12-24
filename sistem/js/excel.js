/* Membuat dan membaca berkas Excel (.xlsx) tanpa pustaka luar, supaya tetap jalan tanpa internet. */
(function (DM) {
  'use strict';
  const esc = s => String(s == null ? '' : s).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const huruf = n => { let s = ''; for (n++; n; n = Math.floor((n - 1) / 26)) s = String.fromCharCode(65 + (n - 1) % 26) + s; return s; };
  const TCRC = Array.from({ length: 256 }, (_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? 0xedb88320 ^ (n >>> 1) : n >>> 1; return n >>> 0; });
  const crc = b => { let c = 0xffffffff; for (const x of b) c = TCRC[(c ^ x) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
  const keSerial = s => { const [y, m, d] = s.split('-').map(Number); return Math.round(Date.UTC(y, m - 1, d) / 864e5) + 25569; };
  const dariSerial = n => new Date(Math.round((Math.floor(n) - 25569) * 864e5)).toISOString().slice(0, 10);
  DM.dariSerial = dariSerial;

  function zip(berkas) {
    const E = new TextEncoder(), bag = [], pusat = []; let pos = 0;
    for (const [nama, teks] of berkas) {
      const n = E.encode(nama), d = E.encode(teks), k = crc(d), kepala = (tanda, tambahan) => { const v = new DataView(new ArrayBuffer(tanda === 0x04034b50 ? 30 : 46)); let o = 0; const w2 = x => { v.setUint16(o, x, true); o += 2; }, w4 = x => { v.setUint32(o, x, true); o += 4; }; w4(tanda); if (tambahan) w2(20); w2(20); w2(0x800); w2(0); w2(0); w2(0x5a21); w4(k); w4(d.length); w4(d.length); w2(n.length); w2(0); if (tambahan) { w2(0); w2(0); w2(0); w4(0); w4(pos); } return new Uint8Array(v.buffer); };
      pusat.push(kepala(0x02014b50, true), n); const a = kepala(0x04034b50); bag.push(a, n, d); pos += a.length + n.length + d.length;
    }
    const uk = pusat.reduce((a, x) => a + x.length, 0), v = new DataView(new ArrayBuffer(22)); v.setUint32(0, 0x06054b50, true); v.setUint16(8, berkas.length, true); v.setUint16(10, berkas.length, true); v.setUint32(12, uk, true); v.setUint32(16, pos, true);
    return new Blob([...bag, ...pusat, new Uint8Array(v.buffer)], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
  }
  /* lembar: [{ nama, kolom: [{ l, lebar, j: 'teks'|'tgl'|'angka', wajib }], baris: [[...]], pilihan: [{ k, rumus, tegas }] }] */
  DM.buatXlsx = function (lembar) {
    const X = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n', N = 'http://schemas.openxmlformats.org/', G = { teks: 2, tgl: 3 };
    const isi = L => X + `<worksheet xmlns="${N}spreadsheetml/2006/main"><sheetViews><sheetView workbookViewId="0"${L === lembar[0] ? ' tabSelected="1"' : ''}><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews><cols>${L.kolom.map((k, i) => `<col min="${i + 1}" max="${i + 1}" width="${k.lebar || 18}" customWidth="1" style="${G[k.j] || 0}"/>`).join('')}</cols><sheetData><row r="1" ht="24" customHeight="1">${L.kolom.map((k, i) => `<c r="${huruf(i)}1" s="${k.wajib ? 4 : 1}" t="inlineStr"><is><t>${esc(k.l)}</t></is></c>`).join('')}</row>${L.baris.map((b, r) => `<row r="${r + 2}">${b.map((c, i) => { const k = L.kolom[i] || {}, at = `r="${huruf(i)}${r + 2}" s="${G[k.j] || 0}"`; return c == null || c === '' ? '' : k.j === 'tgl' && /^\d{4}-\d\d-\d\d$/.test(c) ? `<c ${at}><v>${keSerial(c)}</v></c>` : k.j === 'angka' && isFinite(c) ? `<c ${at}><v>${Number(c)}</v></c>` : `<c ${at} t="inlineStr"><is><t xml:space="preserve">${esc(c)}</t></is></c>`; }).join('')}</row>`).join('')}</sheetData>${L.pilihan && L.pilihan.length ? `<dataValidations count="${L.pilihan.length}">${L.pilihan.map(p => `<dataValidation type="list" allowBlank="1" showErrorMessage="1" errorStyle="${p.tegas ? 'stop' : 'warning'}" errorTitle="Pilihan tidak ada di daftar" error="${p.tegas ? 'Pilih dari daftar.' : 'Nama ini belum ada di sistem. Lanjutkan bila memang baru.'}" sqref="${huruf(p.k)}2:${huruf(p.k)}2000"><formula1>${esc(p.rumus)}</formula1></dataValidation>`).join('')}</dataValidations>` : ''}</worksheet>`;
    const isiFont = '<sz val="11"/><name val="Calibri"/>', gaya = X + `<styleSheet xmlns="${N}spreadsheetml/2006/main"><numFmts count="1"><numFmt numFmtId="164" formatCode="dd/mm/yyyy"/></numFmts><fonts count="2"><font>${isiFont}</font><font><b/><sz val="11"/><color rgb="FFFFFFFF"/><name val="Calibri"/></font></fonts><fills count="4"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FF076D45"/></patternFill></fill><fill><patternFill patternType="solid"><fgColor rgb="FFC2540F"/></patternFill></fill></fills><borders count="1"><border/></borders><cellStyleXfs count="1"><xf/></cellStyleXfs><cellXfs count="5"><xf/><xf fontId="1" fillId="2" applyFont="1" applyFill="1"/><xf numFmtId="49" applyNumberFormat="1"/><xf numFmtId="164" applyNumberFormat="1"/><xf fontId="1" fillId="3" applyFont="1" applyFill="1"/></cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>`;
    return zip([['[Content_Types].xml', X + `<Types xmlns="${N}package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>${lembar.map((_, i) => `<Override PartName="/xl/worksheets/sheet${i + 1}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`).join('')}</Types>`],
      ['_rels/.rels', X + `<Relationships xmlns="${N}package/2006/relationships"><Relationship Id="rId1" Type="${N}officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>`],
      ['xl/workbook.xml', X + `<workbook xmlns="${N}spreadsheetml/2006/main" xmlns:r="${N}officeDocument/2006/relationships"><sheets>${lembar.map((L, i) => `<sheet name="${esc(L.nama)}" sheetId="${i + 1}" r:id="rId${i + 1}"/>`).join('')}</sheets></workbook>`],
      ['xl/_rels/workbook.xml.rels', X + `<Relationships xmlns="${N}package/2006/relationships">${lembar.map((_, i) => `<Relationship Id="rId${i + 1}" Type="${N}officeDocument/2006/relationships/worksheet" Target="worksheets/sheet${i + 1}.xml"/>`).join('')}<Relationship Id="rId${lembar.length + 1}" Type="${N}officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>`],
      ['xl/styles.xml', gaya]].concat(lembar.map((L, i) => [`xl/worksheets/sheet${i + 1}.xml`, isi(L)])));
  };

  /* ---------- Membaca ---------- */
  async function bukaZip(buf) {
    const v = new DataView(buf), T = new TextDecoder(); let e = buf.byteLength - 22; while (e >= 0 && v.getUint32(e, true) !== 0x06054b50) e--; if (e < 0) throw Error('bukan zip');
    const peta = {}; let p = v.getUint32(e + 16, true);
    for (let i = v.getUint16(e + 10, true); i > 0; i--) { const n = v.getUint16(p + 28, true); peta[T.decode(new Uint8Array(buf, p + 46, n))] = { cara: v.getUint16(p + 10, true), uk: v.getUint32(p + 20, true), asli: v.getUint32(p + 24, true), pos: v.getUint32(p + 42, true) }; p += 46 + n + v.getUint16(p + 30, true) + v.getUint16(p + 32, true); }
    return async nama => {
      const f = peta[nama]; if (!f) return null; if (f.asli > 6e7) throw Error('terlalu besar'); const m = f.pos + 30 + v.getUint16(f.pos + 26, true) + v.getUint16(f.pos + 28, true), d = new Uint8Array(buf, m, f.uk);
      const t = f.cara === 0 ? T.decode(d) : await new Response(new Blob([d]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).text(); return new DOMParser().parseFromString(t, 'application/xml');
    };
  }
  const el = (d, n) => d ? [...d.getElementsByTagNameNS('*', n)] : [];
  async function bacaXlsx(buf, cari) {
    const ambil = await bukaZip(buf), wb = await ambil('xl/workbook.xml'), sh = el(wb, 'sheet'); if (!sh.length) throw Error('kosong');
    const s = sh.find(x => x.getAttribute('name').toLowerCase() === cari) || sh[0], rid = [...s.attributes].find(a => a.localName === 'id').value, rel = el(await ambil('xl/_rels/workbook.xml.rels'), 'Relationship').find(r => r.getAttribute('Id') === rid).getAttribute('Target');
    const teks = x => el(x, 't').filter(t => t.parentNode.localName !== 'rPh').map(t => t.textContent).join(''), ss = el(await ambil('xl/sharedStrings.xml'), 'si').map(teks), o = [];
    for (const r of el(await ambil(rel[0] === '/' ? rel.slice(1) : 'xl/' + rel), 'row')) {
      const b = []; let urut = 0; for (const c of el(r, 'c')) { const a = (c.getAttribute('r') || '').match(/^[A-Z]+/), i = a ? [...a[0]].reduce((n, x) => n * 26 + x.charCodeAt(0) - 64, 0) - 1 : urut, t = c.getAttribute('t'), v = (el(c, 'v')[0] || {}).textContent; urut = i + 1; b[i] = t === 's' ? ss[+v] : t === 'inlineStr' ? teks(c) : t === 'e' ? '' : v != null && /e/i.test(v) && isFinite(v) ? Number(v).toLocaleString('en-US', { useGrouping: false, maximumFractionDigits: 10 }) : v; }
      o[(+r.getAttribute('r') || o.length + 1) - 1] = Array.from(b, x => String(x == null ? '' : x).trim());
    }
    return Array.from(o, x => x || []);
  }
  DM.uraiTeks = function (t) {
    t = t.replace(/^\ufeff/, ''); const awal = t.split('\n').slice(0, 5).join('\n'), p = ['\t', ';', ','].sort((a, b) => awal.split(b).length - awal.split(a).length)[0], o = [[]]; let s = '', kutip = false;
    for (let i = 0; i < t.length; i++) { const c = t[i]; if (kutip) { if (c === '"') { if (t[i + 1] === '"') { s += '"'; i++; } else kutip = false; } else s += c; } else if (c === '"' && !s) kutip = true; else if (c === p) { o[o.length - 1].push(s.trim()); s = ''; } else if (c === '\n') { o[o.length - 1].push(s.trim()); s = ''; o.push([]); } else if (c !== '\r') s += c; }
    o[o.length - 1].push(s.trim()); return o;
  };
  // Hasil: baris-baris berisi teks. Galat dilempar dengan pesan yang bisa langsung ditampilkan.
  DM.bacaBerkas = async function (f, cari) {
    if (f.size > 1e7) throw Error('Berkas terlalu besar. Paling besar 10 MB.');
    if (/\.xls$/i.test(f.name)) throw Error('Format .xls lama belum bisa dibaca. Di Excel, pilih Simpan Sebagai lalu .xlsx.');
    if (/\.(csv|txt|tsv)$/i.test(f.name)) return DM.uraiTeks(await f.text());
    if (!/\.xlsx$/i.test(f.name)) throw Error('Pilih berkas Excel (.xlsx) atau CSV.');
    try { return await bacaXlsx(await f.arrayBuffer(), cari); } catch (e) { console.error(e); throw Error('Berkas ini tidak bisa dibaca. Coba simpan ulang dari Excel sebagai .xlsx.'); }
  };
})(window.DM);
