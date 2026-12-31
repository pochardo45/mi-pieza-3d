"""Genera dist/mi_pieza_offline.html: un solo archivo que se abre con doble clic."""
import base64, pathlib, re
R = pathlib.Path(__file__).resolve().parent.parent
def datos(m):
    p = m[2]
    tipo = {".jpg": "image/jpeg", ".glb": "model/gltf-binary"}.get(pathlib.Path(p).suffix, "application/octet-stream")
    return m[1] + "data:" + tipo + ";base64," + base64.b64encode((R / p).read_bytes()).decode() + m[1]
def leer(p):
    return re.sub(r"""(["'])(assets/[^"'\n]+)\1""", datos, (R / p).read_text(encoding="utf-8"))
h = (R / "index.html").read_text(encoding="utf-8")
h = re.sub(r'<link rel="stylesheet" href="([^"]+)">', lambda m: "<style>" + leer(m[1]) + "</style>", h)
h = re.sub(r'<script src="([^"]+)"></script>', lambda m: "<script>" + leer(m[1]) + "</script>", h)
(R / "dist").mkdir(exist_ok=True)
(R / "dist" / "mi_pieza_offline.html").write_text(h, encoding="utf-8")
print("Listo: dist/mi_pieza_offline.html")
