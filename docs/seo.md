# SEO publicado

La dirección principal actual es https://angeles-flores-detalles.pages.dev/.

Se habilita la indexación por instrucción del usuario: HTML index/follow, robots.txt permite rastreo y se retira X-Robots-Tag noindex. Se conservan las cabeceras de seguridad y caché.

Título, descripción, canonical, Open Graph y tarjeta social están en index.html. El marcado Florist coincide con el nombre, teléfono, dirección e Instagram publicados en la hoja oficial. No se incorporan horarios, valoraciones, precios ni cobertura sin confirmar. Si cambia la dirección web o el contacto, actualizar también estos datos.

El sitio publica `/categoria/<id>/` y `/producto/<id>/`, con títulos, canonical, descripción, migas de pan y contenido HTML inicial. La portada enlaza esas páginas. El sitemap se genera durante cada compilación e incluye únicamente categorías y productos visibles de la hoja oficial.

La verificación de la cuenta correcta está instalada en index.html. El usuario confirmó indexación de la portada en Search Console. El envío del sitemap y las cuotas de solicitud de indexación se administran en esa cuenta.

## Actualización del catálogo

`vite.config.js` ejecuta `tools/build-catalog.mjs` al compilar. Lee y valida las seis fuentes públicas. Si alguna falla, la compilación se detiene para no publicar un catálogo de prueba. Genera las páginas con React, una copia inicial del catálogo y un 404 real. Conserva la etiqueta de verificación de Google. Las páginas revalidan la hoja oficial en el navegador usando el mecanismo existente; los importes y la disponibilidad iniciales corresponden a la última publicación.

Las altas, bajas y cambios en el HTML inicial/sitemap necesitan una nueva publicación de Cloudflare. Los cambios de la hoja siguen llegando al navegador; por sí solos no regeneran archivos en el servidor. Volver a desplegar desde Cloudflare después de editar productos si se necesita actualizar inmediatamente su versión para buscadores. No se configuró un disparador automático desde Google Sheets.

Productos ocultos o de categorías ocultas no se generan. Productos agotados conservan su página y precio oficial, indican agotado y no ofrecen el botón de consulta individual. Un producto retirado después de publicar muestra que ya no está en catálogo al cargar los datos nuevos y marca noindex; la siguiente publicación elimina su archivo y devuelve 404. Las ofertas estructuradas solo incluyen los precios aportados por la hoja y reflejan disponible/agotado; no se inventan reseñas ni condiciones de envío.

Comprobaciones: `node --test tests/catalog-pages.test.js tests/seo.test.js tests/catalog.test.js tests/cloudinary.test.js`, y `npm run build` con acceso a las fuentes públicas. El resumen de páginas se guarda localmente en `.seo-build/summary.json`.

## Carrito y navegación móvil

La portada usa una única fila de categorías: enlaces rastreables que filtran el catálogo al pulsarlos normalmente. Las páginas de categoría también permiten agregar con +. Las fichas agregan al carrito compartido y el pedido puede revisarse desde cualquier página con OrderControls. useOrder conserva cantidades y dedicatoria en sessionStorage durante la sesión; valida cantidades, excluye agotados o retirados del mensaje y mantiene la vista previa antes de abrir WhatsApp. El botón flotante queda en la esquina inferior derecha respetando el área segura del teléfono. Pruebas de cantidades y subtotal en tests/order.test.js.

No volver a publicar el ZIP anterior de rendimiento: conserva los bloqueos de indexación previos a este cambio.
