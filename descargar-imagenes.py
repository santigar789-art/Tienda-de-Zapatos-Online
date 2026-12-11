#!/usr/bin/env python3
"""
Descarga una foto de cada zapato desde Wikimedia Commons (licencia libre) y la guarda en
img/fotos/<id>.jpg, que es la ruta que usa el catálogo.

Uso (necesita internet y Python 3.8+, sin librerías extra):
    python descargar-imagenes.py              # descarga solo las que faltan
    python descargar-imagenes.py --borrar     # borra TODAS las fotos de img/fotos/ y vuelve a descargar

Prefiere fotos del zapato VISTO DE LADO y descarta títulos con suela, caja, pies puestos,
vitrinas, etc. El título es lo único que el script puede leer, así que NO es infalible:
al terminar abre img/fotos/revisar.html para ver todas juntas, y reemplaza a mano
las que no te gusten (copia tu foto como img/fotos/<id>.jpg; el id sale en esa misma página).
"""
import html, json, os, re, sys, time, unicodedata, urllib.parse, urllib.request

BASE = os.path.dirname(os.path.abspath(__file__))
DESTINO = os.path.join(BASE, "img", "fotos")
API = "https://commons.wikimedia.org/w/api.php"
UA = {"User-Agent": "TiendaZapatosOnline/1.0 (proyecto escolar; contacto: hola@tiendadezapatosonline.com)"}

# Palabras en el título que delatan una foto que NO sirve (suelas, cajas, personas, vitrinas…)
MALAS = {"sole", "soles", "suela", "outsole", "bottom", "underside", "insole", "sidewall", "box", "caja",
         "wearing", "worn", "feet", "foot", "pies", "legs", "person", "people", "woman", "man", "girl", "boy",
         "store", "shop", "shelf", "display", "museum", "exhibit", "logo", "pair", "pairs", "lot", "dirty",
         "sketch", "drawing", "illustration", "advert", "advertisement", "ad", "poster", "top", "above"}
# Palabras que indican vista lateral
BUENAS = {"side", "profile", "lateral", "left", "right", "view"}

def get(url):
    req = urllib.request.Request(url, headers=UA)
    with urllib.request.urlopen(req, timeout=30) as r:
        return r.read()

def norm(t):
    t = unicodedata.normalize("NFD", t.lower())
    t = "".join(c for c in t if unicodedata.category(c) != "Mn")
    return re.sub(r"[^a-z0-9]+", " ", t).strip()

def puntaje(nombre, titulo, ancho, alto):
    """0 = descartada. Mayor = mejor. Exige marca + modelo en el título y foto horizontal."""
    t = norm(re.sub(r"^(file|archivo):", "", titulo, flags=re.I).rsplit(".", 1)[0])
    palabras = set(t.split())
    fichas = norm(nombre).split()
    if not fichas or fichas[0] not in palabras:
        return 0
    if palabras & MALAS:
        return 0
    if alto and ancho < alto * 1.1:        # los zapatos de lado son más anchos que altos
        return 0
    aciertos = sum(1 for f in fichas if f in palabras)
    base = aciertos / len(fichas)
    if base < 0.75:
        return 0
    return base + 0.3 * len(palabras & BUENAS)

def buscar(nombre):
    """Devuelve (url_imagen, pagina) de la mejor foto de lado, o None."""
    mejor = None
    for consulta in (f"{nombre} side view", f"{nombre} profile", nombre):
        params = {"action": "query", "format": "json", "generator": "search", "gsrnamespace": 6,
                  "gsrsearch": consulta, "gsrlimit": 15, "prop": "imageinfo",
                  "iiprop": "url|mime|size", "iiurlwidth": 700}
        datos = json.loads(get(API + "?" + urllib.parse.urlencode(params)))
        for p in datos.get("query", {}).get("pages", {}).values():
            info = (p.get("imageinfo") or [{}])[0]
            if info.get("mime") not in ("image/jpeg", "image/png") or info.get("width", 0) < 400:
                continue
            s = puntaje(nombre, p.get("title", ""), info.get("width", 0), info.get("height", 0))
            if s and (not mejor or s > mejor[0]):
                mejor = (s, info.get("thumburl") or info["url"], info.get("descriptionurl", ""))
        if mejor and mejor[0] >= 1.0:
            break
        time.sleep(0.5)
    return (mejor[1], mejor[2]) if mejor else None

def hoja_de_revision(lista):
    """Crea img/fotos/revisar.html: todas las fotos juntas, por categoría, para revisarlas de un vistazo."""
    filas = []
    for cat in dict.fromkeys(z["categoria"] for z in lista):
        filas.append(f"<h2>{html.escape(cat)}</h2><div class='g'>")
        for z in lista:
            if z["categoria"] != cat:
                continue
            ok = os.path.exists(os.path.join(DESTINO, z["id"] + ".jpg"))
            img = f"<img src='{z['id']}.jpg'>" if ok else "<div class='x'>SIN FOTO</div>"
            filas.append(f"<figure>{img}<figcaption><b>{html.escape(z['nombre'])}</b><br>{z['id']}.jpg</figcaption></figure>")
        filas.append("</div>")
    css = ("body{font-family:sans-serif;margin:20px}.g{display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:12px}"
           "figure{margin:0;border:1px solid #ccc;border-radius:8px;padding:8px}img{width:100%;height:150px;object-fit:contain;background:#fff}"
           ".x{height:150px;display:flex;align-items:center;justify-content:center;background:#fdd;font-weight:700}figcaption{font-size:.8rem}")
    with open(os.path.join(DESTINO, "revisar.html"), "w", encoding="utf-8") as f:
        f.write(f"<meta charset='utf-8'><title>Revisar fotos</title><style>{css}</style>"
                "<h1>Revisión de fotos (deben verse de lado, sin suelas)</h1>" + "".join(filas))

def main():
    os.makedirs(DESTINO, exist_ok=True)
    if "--borrar" in sys.argv:
        for n in os.listdir(DESTINO):
            if n.lower().endswith((".jpg", ".jpeg", ".png", ".webp", ".svg")) or n in ("CREDITOS.txt", "revisar.html"):
                os.remove(os.path.join(DESTINO, n))
        print("Fotos anteriores borradas.")
    with open(os.path.join(BASE, "descargar-imagenes.lista.json"), encoding="utf-8") as f:
        lista = json.load(f)
    faltan, creditos = [], []
    for i, z in enumerate(lista, 1):
        archivo = os.path.join(DESTINO, z["id"] + ".jpg")
        if os.path.exists(archivo):
            print(f"[{i}/{len(lista)}] ya existe: {z['nombre']}")
            continue
        try:
            r = buscar(z["nombre"])
            if not r:
                raise LookupError("sin foto de lado confiable")
            with open(archivo, "wb") as f:
                f.write(get(r[0]))
            creditos.append(f"{z['id']}.jpg\t{z['nombre']}\t{r[1]}")
            print(f"[{i}/{len(lista)}] OK: {z['nombre']}")
        except Exception as e:
            faltan.append(z)
            print(f"[{i}/{len(lista)}] SIN FOTO: {z['nombre']} ({e})")
        time.sleep(0.7)  # ser amable con el servidor
    if creditos:
        with open(os.path.join(DESTINO, "CREDITOS.txt"), "a", encoding="utf-8") as f:
            f.write("\n".join(creditos) + "\n")
    hoja_de_revision(lista)
    print(f"\nListo. {len(lista) - len(faltan)} con foto, {len(faltan)} sin foto.")
    for z in faltan:
        print(f"  - {z['nombre']}  ->  img/fotos/{z['id']}.jpg")
    print("\nAbre img/fotos/revisar.html para comprobar que todas se ven de lado.")

if __name__ == "__main__":
    sys.exit(main())
