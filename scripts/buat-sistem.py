"""Gabungkan folder sistem/ menjadi satu berkas HTML yang bisa dibuka langsung, tanpa server.
Pakai: python3 scripts/buat-sistem.py <berkas-tujuan.html>"""
import base64, pathlib, re, sys
akar = pathlib.Path(__file__).resolve().parent.parent
s = akar / 'sistem'
html = (s / 'index.html').read_text('utf8')
logo = 'data:image/png;base64,' + base64.b64encode((akar / 'assets/favicon.png').read_bytes()).decode()
html = html.replace('<link rel="stylesheet" href="gaya.css">', '<style>\n' + (s / 'gaya.css').read_text('utf8') + '</style>')
html = html.replace('../assets/favicon.png', logo)
html = re.sub(r'<script src="((?:\.\./admin|js)/[\w-]+\.js)"></script>', lambda m: '<script>\n' + (s / m[1]).read_text('utf8').replace('</script', '<\\/script') + '</script>', html)
html = html.replace("window.DM = {};", "window.DM = { LOGO: '%s' };" % logo, 1)
tujuan = pathlib.Path(sys.argv[1]); tujuan.parent.mkdir(parents=True, exist_ok=True); tujuan.write_text(html, 'utf8')
print(tujuan, round(len(html) / 1024), 'KB')
