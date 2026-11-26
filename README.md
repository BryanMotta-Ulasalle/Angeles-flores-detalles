# Ángeles · Flores & Detalles

Propuesta privada para presentar en una reunión. Dirección visual aprobada: «Romance natural». React, Vite y CSS. Fotografías referenciales recreadas con IA a partir del catálogo público del negocio.

## Ejecutar y verificar

`npm ci`, `npm run dev`, `npm test`, `npm run build`.

Para Netlify: comando `npm run build`, carpeta de publicación `dist`, Node 22. El archivo `netlify.toml` incluye esos valores. Publicar como sitio independiente.

## Datos y pedidos

- Nueve arreglos transcritos del catálogo publicado; precios y disponibilidad actual pendientes de confirmación.
- `src/data.js`: contenido de respaldo, productos y encuadres de fotografías.
- `src/config.js`: seis fuentes CSV conectadas a la hoja propia de Ángeles el 20/11/2026. Revalidación cada 10 minutos con la página visible; Google puede añadir demora de publicación.
- `demoMode = false`: las consultas abren WhatsApp de Ángeles (+51 951 263 140), usando el campo whatsapp de negocio. El visitante revisa y envía el mensaje desde WhatsApp.
- Antes de activar comercialmente: confirmar teléfono, precios, catálogo, stock, horario, cobertura, costos y condiciones. El destino al cliente fue activado por instrucción de Bryan para la presentación.
- El sitio usa `noindex,nofollow` y publicación privada para esta presentación. Revisar SEO y dominio cuando se autorice el lanzamiento público.

## Pendientes para la reunión

Confirmar identidad y textos; solicitar el logo y fotografías originales; validar los nueve productos y sus precios; confirmar horarios y entregas; completar y confirmar los datos de la hoja propia de administración ya conectada. Las imágenes disponibles provienen de láminas pequeñas y requieren originales para una presentación final nítida.

Las fuentes y el alcance de la verificación se documentan en `docs/fuentes.md`.

## Imágenes externas, 22/11/2026

La columna `imagen` de productos admite claves locales y enlaces HTTPS de entrega de Cloudinary. Instrucciones en `docs/cloudinary.md`. Se conserva el diseño. Los 43 productos pendientes del PDF se prepararon fuera de la carpeta pública: aún no se insertaron en el catálogo ni se subieron a Cloudinary. QR con audio sigue pendiente.

## Cumpleaños privados, 23/11/2026

Implementación preparada en `tools/cumpleanos/Codigo.gs` y `tools/cumpleanos/appsscript.json`. Crea un archivo privado separado en Google Sheets, permite revisar cumpleaños autorizados y programa avisos al correo del negocio tres días antes, con enlaces de WhatsApp para envío manual. Incluye pausa, deduplicación, registro de envíos y regla configurable para el 29 de febrero. La instalación y autorización en la cuenta del negocio siguen pendientes. Guía: `docs/cumpleanos.md`. No se conecta esta información con las fuentes públicas de React.
