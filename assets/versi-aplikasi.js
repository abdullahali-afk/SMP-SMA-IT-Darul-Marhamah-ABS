/* Nomor versi dan tombol "Periksa pembaruan" di dalam aplikasi Android (kode aslinya: PembaruanPlugin.java).
   pasang(versi => elemen, wadah) tidak melakukan apa pun di browser dan di APK sebelum 1.0.18. */
window.DMVersi = {
  pasang(buat, wadah) {
    const p = window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.Pembaruan;
    if (!p || typeof p.versi !== 'function' || typeof p.periksa !== 'function') return;
    p.versi().then((r) => { if (r && r.versi) wadah.append(buat(r.versi, () => { p.periksa(); })); }).catch(() => {});
  }
};
