# Recordatorios de cumpleaños de Ángeles

Implementado en `tools/cumpleanos/Codigo.gs`. Es una herramienta interna de Google Sheets + Apps Script. React sigue consultando únicamente las seis hojas públicas del catálogo. Este código no añade datos de compradores al sitio ni necesita un servidor adicional.

## Qué hace

- Ángeles registra manualmente los cumpleaños autorizados después de conversar por WhatsApp.
- Un comprador puede registrar varias personas, cada una en una fila. Se guarda día y mes, sin año de nacimiento.
- El script revisa a diario y envía al **correo del negocio** un resumen de los cumpleaños a tres días. Incluye un enlace con un mensaje preparado de WhatsApp por persona. El negocio revisa y envía ese mensaje manualmente.
- La vista previa permite revisar registros, errores y enlaces sin enviar correo ni marcar avisos como enviados.
- Si una ejecución falla antes de enviar, se pueden recuperar avisos hasta el día del cumpleaños. No se recuperan cumpleaños que ya pasaron. La ventana predeterminada es de tres días, configurable entre 0 y 30.
- Unifica duplicados por teléfono normalizado, nombre del cumpleañero y día/mes. Ignora espacios y tildes para compararlos. Si alguna copia está desautorizada o inactiva, no envía el aviso de ese grupo.
- Registra cada cumpleaños por año. Los avisos enviados no se vuelven a enviar al ejecutar otra vez.

## Instalación, una vez

1. Con la cuenta que administrará Ángeles, crea un **archivo nuevo** de Google Sheets llamado `Ángeles — Cumpleaños privados`. Mantén **Compartir → Acceso general → Restringido**. No lo publiques en la web. No agregues estas pestañas al archivo del catálogo; son archivos distintos.
2. En el archivo nuevo, abre **Extensiones → Apps Script**.
3. Reemplaza el contenido de `Código.gs` con el archivo completo `tools/cumpleanos/Codigo.gs` de este proyecto y guarda.
4. En **Configuración del proyecto**, habilita mostrar `appsscript.json`. Copia en ese archivo el contenido de `tools/cumpleanos/appsscript.json`. El manifiesto configura `America/Lima` y permisos de la hoja actual, correo, menú y activadores. No hace falta desplegar una aplicación web ni crear una API key.
5. En el selector de funciones elige `prepararCumpleanos` y pulsa **Ejecutar**. Google pedirá autorizar los permisos con la cuenta de Ángeles. Revisa el proyecto y la cuenta antes de aceptar; si aparece un bloqueo de seguridad, detente y revísalo con Bryan.
6. Vuelve a Sheets y recarga. Aparecerá el menú **Cumpleaños Ángeles**. La preparación crea `cumpleanos`, `configuracion` y `avisos`, sin registrar personas ni enviar correos. Volver a prepararla conserva los datos.
7. En `configuracion`, escribe el correo de Ángeles en la celda **B2** (`email_avisos`). Debe ser un único destinatario. Ese correo recibirá nombres y enlaces de contacto; confirma que sea el del negocio.
8. Completa los registros de `cumpleanos`. Abre **Cumpleaños Ángeles → 2. Revisar próximos avisos (sin enviar)**. Corrige las filas señaladas. Una vista previa vacía es normal si no hay cumpleaños dentro de la ventana de aviso.
9. Para comprobar el circuito con datos de prueba, usa tu propio nombre y WhatsApp, con cumpleaños dentro de los próximos tres días. En configuración puedes poner temporalmente tu correo. La vista previa comprueba la selección y el enlace, pero no la entrega del correo.
10. Para activar, elige **Cumpleaños Ángeles → 3. Activar avisos diarios** y confirma el destinatario. La primera revisión ocurrirá en la siguiente ventana programada. Para probarla inmediatamente, después de activar, ejecuta `revisarCumpleanos` desde Apps Script: **esta función sí envía correo** a la dirección configurada si hay avisos pendientes. Comprueba que llegó y que el enlace abre el WhatsApp correcto. No necesitas enviar el mensaje al cliente para probarlo.
11. Desactiva o elimina tu registro de prueba; restaura el correo real de Ángeles y vuelve a activar desde el menú para confirmar la configuración definitiva.

La instalación no puede considerarse activa hasta completar la autorización de Google y crear el activador en la cuenta del negocio. Aquí se ha probado el código localmente; la entrega real de correo y los permisos se verifican al instalarlo.

## Registro de datos

Las cabeceras están en la fila 1. No cambies los nombres ni agregues notas dentro de la tabla.

| Columna | Campo | Cómo completarlo |
| --- | --- | --- |
| A | `comprador` | Persona que hará el pedido y recibirá el WhatsApp. |
| B | `whatsapp` | Móvil peruano de nueve dígitos o teléfono con código de país. `+51`, espacios y guiones se normalizan. La columna se prepara como texto. |
| C | `cumpleanero` | Nombre de la persona que cumple años. |
| D | `relacion` | Por ejemplo: madre, pareja o amigo. Opcional. |
| E | `dia` | Número entero de 1 a 31. Se comprueba que exista en el mes indicado. |
| F | `mes` | Número entero de 1 a 12. No introducir una fecha completa. |
| G | `autorizado` | `SI` solo cuando el comprador autorizó el recordatorio. `NO` retira esa autorización. |
| H | `activo` | `SI` para usar el registro; `NO` para pausarlo. |
| I | `observaciones` | Opcional, hasta 300 caracteres. Puede indicar cuándo y por qué canal se obtuvo autorización. No se incluye en el correo. |

Texto sugerido para solicitar autorización por WhatsApp:

> ¿Te gustaría que Ángeles te escriba antes de este cumpleaños para ayudarte a preparar un detalle? Con tu autorización guardaremos tu nombre, WhatsApp, el nombre de la persona y el día y mes de su cumpleaños. Puedes pedirnos dejar de recibir recordatorios cuando quieras.

Si el comprador solicita la baja, pon `autorizado = NO` y `activo = NO` en sus registros correspondientes. Un aviso ya recibido por correo no se retira: revisa la autorización vigente antes de contactar al cliente.

## Configuración y horario

| Clave | Valor inicial | Efecto |
| --- | --- | --- |
| `email_avisos` | Vacío | Correo del negocio. No se activa sin completarlo. |
| `dias_anticipacion` | `3` | Primer día en que puede avisar. |
| `hora_peru` | `8` | Revisión diaria aproximadamente entre las 8 y las 9 de Perú, según la programación de Google. Si se modifica, vuelve a activar desde el menú. |
| `febrero_29` | `28-02` | Fecha de celebración usada en años no bisiestos. También acepta `01-03`. En años bisiestos conserva el 29/02. |
| `avisos_activos` | `NO` | Administrado por las opciones Activar / Pausar del menú. |

La cuenta que activa los avisos es la que ejecuta el trabajo y envía el correo. Usa una sola cuenta administradora. Al reactivar desde esa cuenta se reemplaza su activador anterior. Pausar pone el estado global en `NO` y elimina sus activadores, conservando los datos. No se garantiza una hora exacta; Apps Script elige una ventana horaria y aplica cuotas de correo.

## Historial, errores y reintentos

`avisos` registra la identidad del cumpleaños, fecha, momento y resultado. Es parte del archivo privado. No lo publiques ni borres su historial para evitar reenvíos.

- `ENVIADO`: Google aceptó el aviso para el correo del negocio. No prueba que el mensaje haya llegado a la bandeja principal ni que se haya enviado un WhatsApp.
- `ENVIANDO`: hay una operación reservada; una interrupción puede dejarla en este estado.
- `REVISAR`: el resultado del envío es incierto. El script evita reenviarlo automáticamente.
- `REINTENTAR`: acción manual para un aviso que no llegó. Después de comprobar el correo y que no está en spam, cambia **solo el estado** de la última fila de ese aviso a `REINTENTAR`. La siguiente revisión puede recuperarlo si todavía no pasó el cumpleaños. Esto puede duplicar un correo si el primero sí se entregó, por eso se revisa antes.

Las ejecuciones usan un bloqueo y reservan los avisos antes de llamar al correo. No existe una transacción única entre Sheets y MailApp; los estados inciertos requieren revisión manual. Si la cuota está agotada antes de intentar, no se reserva el aviso y se recupera en la próxima ejecución dentro de la ventana.

Abre la vista previa para ver filas inválidas y operaciones pendientes de revisión. El trabajo programado informa estos problemas como fallo de ejecución, después de procesar las filas válidas. Consulta **Apps Script → Ejecuciones** y las notificaciones de fallos de Google. No corregir las cabeceras cambiándolas: restaura los nombres indicados en esta guía.

## Alcance y comprobaciones

Se comprueban calendario, año nuevo, 29/02, ventana de recuperación, teléfonos, varias personas por comprador, duplicados, bajas, destinatario, cuotas, resultados inciertos, activación y pausa. Las pruebas usan servicios simulados: no se conectan a Google ni envían correos.

`npm test` ejecuta la suite completa. La aplicación React se construye igual que antes; `tools/cumpleanos` no se importa desde el frontend ni se copia a `public`.

Referencias oficiales: [MailApp](https://developers.google.com/apps-script/reference/mail/mail-app), [activadores instalables](https://developers.google.com/apps-script/guides/triggers/installable), [horarios](https://developers.google.com/apps-script/reference/script/clock-trigger-builder), [bloqueos](https://developers.google.com/apps-script/reference/lock/lock-service).
