# Imágenes del catálogo desde Cloudinary

Se conserva el diseño y las claves de imágenes locales existentes. El campo `imagen` de la pestaña `productos` admite también un enlace HTTPS de entrega de Cloudinary con esta estructura:

`https://res.cloudinary.com/NOMBRE_DE_LA_CUENTA/image/upload/v123/carpeta/archivo.jpg`

1. Subir la foto del producto a la cuenta de Cloudinary de Ángeles.
2. Copiar la URL segura de la imagen (no la dirección del panel de administración).
3. Pegar esa URL en la columna `imagen` de la fila correspondiente del Excel.
4. Esperar la publicación de Google y la actualización de la web, que reconsulta cada diez minutos con la página visible.

El enlace se usa en las tarjetas y en la miniatura del pedido. Las imágenes externas se muestran completas, centradas y sin deformarlas. Si no cargan se muestra la imagen de pendiente. Se recomiendan fotos verticales 4:5 y enlaces versionados de Cloudinary para evitar cachés antiguas al reemplazar fotos.

No requiere instalar una librería, ni poner API keys o secretos en el Excel o en React. Esta implementación permite mostrar las fotos; la subida se hace manualmente en Cloudinary. No se ha conectado ninguna cuenta ni subido los nuevos productos.

Referencia: https://cloudinary.com/documentation/image_transformations
