# QR de audio para Ángeles

Herramienta local en React, independiente del catálogo comercial. Recibe un enlace de un archivo de Google Drive y genera un QR PNG de 1200 × 1200, un SVG vectorial y una tarjeta imprimible de 10 × 15 cm. No utiliza APIs de Drive ni servicios externos para generar el QR. No guarda enlaces, audios, referencias ni dedicatorias en almacenamiento de la herramienta.

## Abrir en el equipo

En la carpeta del proyecto, con Node.js y las dependencias instaladas:

```text
npm run qr:dev
```

Abre `http://127.0.0.1:5174`. En Windows también puedes abrir `tools/qr-audio/ABRIR-QR.cmd` con doble clic: inicia la herramienta y abre el navegador. Conserva su ventana abierta durante el uso. Si ya existe un servidor en ese puerto, el inicio se detiene en lugar de cambiar silenciosamente de dirección.

El servidor escucha solo en el equipo local. No es una ruta del catálogo ni se publica con `npm run build`. Se debe instalar la herramienta en el equipo desde el que Ángeles preparará las tarjetas. El catálogo puede funcionar aunque esta herramienta esté cerrada. Para compilar la herramienta por separado, usa `npm run qr:build`; el resultado queda en `tools/qr-audio/dist`. No es necesario compilar para usarla en desarrollo.

## Preparar el audio

1. El comprador envía a Ángeles su audio de dedicatoria por WhatsApp.
2. Ángeles descarga el audio y lo sube a una carpeta **privada** de su Google Drive. No se usa Cloudinary para estos audios.
3. En **el archivo de audio**, abre Compartir y selecciona **Cualquier persona con el enlace → Lector**. La carpeta permanece restringida. Si el archivo está dentro de una carpeta compartida, revisa sus permisos heredados: lo más sencillo es usar una carpeta privada desde el principio.
4. Copia el enlace del archivo. No copies la dirección de una carpeta. No se necesitan permisos de edición ni publicar todo Drive.
5. Abre el enlace en una ventana de incógnito, sin iniciar sesión. Comprueba que puedas abrir y escuchar el audio. Prueba también en un celular; el formato recibido desde WhatsApp debe poder reproducirse en los dispositivos de los destinatarios. La herramienta no convierte audios ni comprueba su formato.

La persona que tenga el enlace o el QR podrá abrir el archivo compartido. Mantener la carpeta privada no hace secreto ese archivo. Confirma con el comprador que el audio se compartirá de esta manera.

## Generar y entregar

1. Pega el enlace en **Enlace del audio**.
2. Si quieres, completa una referencia del pedido, destinatario y frase de la tarjeta. La referencia solo se usa para nombrar los archivos descargados; no se imprime en la tarjeta.
3. Pulsa **Generar QR**. Se mostrará la tarjeta con el código.
4. Marca la casilla de comprobación solamente después de haber escuchado el audio en incógnito sin iniciar sesión. Se habilitarán las descargas y la impresión. La herramienta verifica la estructura del enlace; no puede comprobar los permisos del archivo ni si contiene un audio real.
5. Usa **Descargar QR PNG** para colocarlo en un diseño, **Descargar QR SVG** para un diseño vectorial, o **Imprimir tarjeta** para la composición de 10 × 15 cm. La frase y el destinatario solo aparecen en la tarjeta; los archivos PNG y SVG contienen únicamente el QR.
6. En el cuadro de impresión puedes imprimir o guardar como PDF. Usa papel A4, escala **100 % / tamaño real**, sin encabezados ni pies del navegador. La tarjeta se coloca en una hoja con margen. Recórtala por su borde. El tamaño físico depende también de la configuración de la impresora; compruébalo con una primera impresión.
7. Escanea el QR final desde otro celular antes de entregar el regalo y comprueba que corresponde a ese pedido. Conserva el borde blanco alrededor del QR y no superpongas logos o texto. En la tarjeta mide 42 mm de lado, incluido ese borde.
8. Pulsa **Limpiar pedido** antes de preparar el siguiente. Cambiar el enlace elimina el QR anterior y exige volver a comprobar el acceso.

## Qué abre el destinatario

El QR abre la vista del archivo en Google Drive. El destinatario puede necesitar pulsar reproducir. No se promete reproducción automática ni se crea un reproductor en la web de Ángeles. Es necesario tener conexión y que Drive mantenga disponible el archivo.

El QR contiene el enlace del archivo, no el audio. No tiene una caducidad propia; dejará de permitir escucharlo si se borra el archivo o se restringen sus permisos. Acuerden con el negocio cuánto tiempo conservará los audios. No elimines un archivo después de imprimir su QR sin considerar las tarjetas ya entregadas. Si subes un archivo diferente con otro enlace, genera un QR nuevo.

La herramienta conserva `resourcekey` cuando el enlace de Drive la incluye. El resto de parámetros de seguimiento se elimina. No agrega enlaces al Google Sheets público, al catálogo ni a los pedidos de WhatsApp.

## Validación técnica

`npm test` prueba los formatos de enlace, rechazo de carpetas y dominios engañosos, conservación de claves de acceso, PNG/SVG y nombres de archivo. `npm run qr:build` comprueba la compilación independiente; `npm run build` comprueba que el catálogo siga compilando. La lectura de un QR de prueba se comprueba adicionalmente con un decodificador independiente; el acceso a un audio real y su reproducción se verifica con la cuenta del negocio y un celular.

Referencias: [permisos de archivos de Drive](https://support.google.com/drive/answer/7166529), [librería QR](https://github.com/soldair/node-qrcode).
