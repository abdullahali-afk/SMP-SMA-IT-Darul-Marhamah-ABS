/* Nomor versi dan tombol "Periksa pembaruan" di dalam aplikasi Android (kode aslinya: PembaruanPlugin.java).
   pasang(versi => elemen, wadah) tidak melakukan apa pun di browser dan di APK sebelum 1.0.18.
   shalat(buka => elemen, wadah): tombol layar waktu shalat dan arah kiblat (ShalatPlugin.java), untuk APK yang memilikinya. */
window.DMVersi = {
  pasang(buat, wadah) {
    const p = window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.Pembaruan;
    if (!p || typeof p.versi !== 'function' || typeof p.periksa !== 'function') return;
    p.versi().then((r) => { if (r && r.versi) wadah.append(buat(r.versi, () => { p.periksa(); })); }).catch(() => {});
  },
  shalat(buat, wadah) {
    const p = window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.Shalat;
    if (p && typeof p.layar === 'function') wadah.append(buat(() => { p.layar(); }));
  }
};
