# Copias livianas (480 px) de las fotos del catálogo para la app: taller/fotos/<foto>.webp
# Correr cuando cambien fotos o piezas:  python tools/fotos-taller.py  &&  node tools/generar-catalogo-taller.js
import json, pathlib
from PIL import Image, ImageOps
raiz = pathlib.Path(__file__).resolve().parent.parent
cat = json.loads((raiz / 'taller/catalogo.json').read_text(encoding='utf-8'))
usadas = {x for p in cat['piezas'] for x in [p['imagen'], *[c['imagen'] for c in p['colores']]] if x}
destino = raiz / 'taller/fotos'; destino.mkdir(exist_ok=True)
total = 0
for r in sorted(usadas):
    base = pathlib.PurePosixPath(r).name
    sal = destino / base
    if r.startswith('/taller/fotos/'):  # el catálogo ya apunta a la copia: volver a la original
        r = '/img/' + base.rsplit('-', 1)[0] + '/' + base
    org = raiz / r.lstrip('/')
    if not org.exists():
        if not sal.exists(): print('Falta la original de', base)
        continue
    if not sal.exists() or sal.stat().st_mtime < org.stat().st_mtime:
        im = ImageOps.exif_transpose(Image.open(org)).convert('RGB'); im.thumbnail((480, 720), Image.LANCZOS)
        im.save(sal, quality=74, method=6)
    total += sal.stat().st_size
print(len(usadas), 'fotos,', round(total / 1024), 'KB en total')
