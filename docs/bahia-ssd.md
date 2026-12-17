# Bahía SSD SATA

Página `/bahia/` (shortcode `[gamesog_bahia]`). Consola de 4 bahías: se elige una tarjeta de juego (cartucho), se inserta en una bahía libre (botón o arrastrando) y el disco arranca con una secuencia tipo consola; con START aparece «Añadir al pedido».

- Datos: `wp-content/plugins/gamesog-core/data/ssd-models.json` (6 modelos).
- Lógica y productos: `wp-content/plugins/gamesog-core/includes/bahia-ssd.php`. Los productos WooCommerce se crean con `gamesog_ssd_seed()` (la ejecuta `scripts/setup-site.sh` y `admin_init`), son virtuales, sin visibilidad en catálogo y llevan el meta `_gamesog_ssd`. Se saltan el flujo de personalización CD/DVD/USB.
- Tema: `assets/css/bahia.css`, `assets/js/bahia.js`, imágenes en `assets/images/ssd/` (se regeneran con `scripts/generar-imagenes-ssd.mjs`).
- Alcance académico: el disco se entrega vacío, sin juegos, licencias ni descargas; pedido sin cobro ni envío.

Pruebas: la lógica de `bahia.js` se verificó en Chrome headless (insertar, arrancar, total y enlace de compra). El PHP no se ha ejecutado ni pasado por `php -l` (no hay PHP ni Docker en el equipo de desarrollo); falta ejecutar `bash scripts/setup-site.sh` y revisar `/bahia/` y el flujo de pedido en el entorno Ubuntu.
