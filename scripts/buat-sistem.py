"""Gabungkan folder sistem/ menjadi satu berkas HTML yang bisa dibuka langsung, tanpa server.
Pakai: python3 scripts/buat-sistem.py <berkas-tujuan.html> [--data <salinan-portal.json>]
Dengan --data, data asli langsung terisi saat dibuka. Berkas data dan hasilnya jangan masuk repositori ini (publik)."""
import base64, json, pathlib, re, sys
akar = pathlib.Path(__file__).resolve().parent.parent
s = akar / 'sistem'
html = (s / 'index.html').read_text('utf8')
logo = 'data:image/png;base64,' + base64.b64encode((akar / 'assets/favicon.png').read_bytes()).decode()
html = re.sub(r'<link rel="stylesheet" href="(\w+\.css)">', lambda m: '<style>\n' + (s / m[1]).read_text('utf8') + '</style>', html)
html = html.replace('../assets/favicon.png', logo)
html = re.sub(r'<script src="((?:\.\./admin|\.\./assets|js)/[\w-]+\.js)"></script>', lambda m: '<script>\n' + (s / m[1]).read_text('utf8').replace('</script', '<\\/script') + '</script>', html)
html = html.replace("window.DM = {};", "window.DM = { LOGO: '%s' };" % logo, 1)
server = json.loads((akar / 'admin/konfigurasi.json').read_text('utf8'))
html = html.replace('window.DM_SERVER = null;', 'window.DM_SERVER = ' + json.dumps({'url': server['url'], 'kunci': server['anonKey']}) + ';', 1)
if '--data' in sys.argv:
    data = json.dumps(json.loads(pathlib.Path(sys.argv[sys.argv.index('--data') + 1]).read_text('utf8')), ensure_ascii=False, separators=(',', ':')).replace('<', '\\u003c')
    html = html.replace("window.DM = { LOGO", 'window.DM_BAWAAN = ' + data + ';\nwindow.DM = { LOGO', 1)
tujuan = pathlib.Path(sys.argv[1]); tujuan.parent.mkdir(parents=True, exist_ok=True); tujuan.write_text(html, 'utf8')
print(tujuan, round(len(html) / 1024), 'KB')
