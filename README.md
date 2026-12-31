# Mi pieza en 3D (V20)

## Cómo jugar
1. Instalá Python 3.
2. En Windows, doble clic en `iniciar.bat`. En Mac o Linux, `python3 servidor.py`.
3. Se abre http://127.0.0.1:8000

Abrir `index.html` con doble clic **no funciona**: el navegador bloquea la carga de texturas y modelos desde archivos.

## Versión de un solo archivo
`python3 tools/build_offline.py` crea `dist/mi_pieza_offline.html`, que se abre sin servidor.

## Estructura
- `index.html`: página y orden de carga de los scripts (no lo cambies sin probar).
- `css/`: estilos.
- `js/`: código del juego, numerado según el orden de ejecución; `js/vendor/` tiene las librerías.
- `js/recursos.js`: rutas de texturas y modelos.
- `assets/textures/<material>/`: `diff` (color), `nor_gl` (relieve), `rough` (rugosidad), `ao` (sombras), `disp` (altura).
- `assets/models/`: modelos `.glb`.
- `assets/environment/`: cielo HDR.

Para cambiar una textura, reemplazá el `.jpg` manteniendo el nombre.
