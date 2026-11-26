/** @OnlyCurrentDoc
 * Pegar en Apps Script de un archivo NUEVO y PRIVADO de Google Sheets.
 * No desplegar como aplicación web ni conectar con el catálogo público.
 */
const ANGELES_CUMPLE = Object.freeze({
  zona: 'America/Lima',
  campos: ['comprador', 'whatsapp', 'cumpleanero', 'relacion', 'dia', 'mes', 'autorizado', 'activo', 'observaciones'],
  historial: ['clave', 'fecha_cumple', 'registrado', 'estado', 'detalle'],
  publicas: ['productos', 'negocio', 'portada', 'categorias', 'informacion', 'preguntas'],
});

function onOpen() {
  SpreadsheetApp.getUi().createMenu('Cumpleaños Ángeles')
    .addItem('1. Preparar hoja privada', 'prepararCumpleanos')
    .addItem('2. Revisar próximos avisos (sin enviar)', 'vistaPreviaCumpleanos')
    .addItem('3. Activar avisos diarios', 'activarCumpleanos')
    .addItem('Pausar avisos', 'pausarCumpleanos').addToUi();
}

function libroCumpleanos_() {
  const libro = SpreadsheetApp.getActiveSpreadsheet();
  if (!libro) throw new Error('Abre este proyecto desde Extensiones → Apps Script de la hoja privada.');
  if (libro.getId() === '1yQoHm4R3Y7XUfOrfhZycdqnwG-HR2bSKwyJs1aaO5d8' ||
      libro.getSheets().some(s => ANGELES_CUMPLE.publicas.includes(s.getName()))) {
    throw new Error('Este archivo contiene el catálogo público. Usa otro archivo NUEVO y PRIVADO.');
  }
  return libro;
}

function conBloqueoCumpleanos_(operacion) {
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(10000)) throw new Error('Ya hay otra revisión en curso. Intenta de nuevo.');
  try { return operacion(); } finally { lock.releaseLock(); }
}

function hojaCumpleanos_(libro, nombre, cabeceras) {
  let hoja = libro.getSheetByName(nombre);
  if (!hoja) hoja = libro.insertSheet(nombre);
  if (hoja.getLastRow() === 0) {
    hoja.getRange(1, 1, 1, cabeceras.length).setValues([cabeceras]);
    hoja.getRange(1, 1, 1, cabeceras.length).setBackground('#783c50').setFontColor('#ffffff').setFontWeight('bold');
    hoja.setFrozenRows(1);
    hoja.setColumnWidths(1, cabeceras.length, 160);
  }
  comprobarCabeceras_(hoja, cabeceras);
  return hoja;
}

function comprobarCabeceras_(hoja, esperadas) {
  const actual = hoja.getRange(1, 1, 1, esperadas.length).getDisplayValues()[0];
  if (actual.some((v, i) => v !== esperadas[i]) || hoja.getLastColumn() > esperadas.length) {
    throw new Error('No cambies las cabeceras de la pestaña ' + hoja.getName() + '.');
  }
}

function prepararCumpleanos() {
  return conBloqueoCumpleanos_(() => {
    const libro = libroCumpleanos_();
    libro.setSpreadsheetTimeZone(ANGELES_CUMPLE.zona);
    const registros = hojaCumpleanos_(libro, 'cumpleanos', ANGELES_CUMPLE.campos);
    const rango = registros.getMaxRows() - 1;
    registros.getRange(2, 2, rango, 1).setNumberFormat('@');
    registros.getRange(2, 5, rango, 2).setNumberFormat('0');
    registros.getRange(2, 7, rango, 2).setDataValidation(SpreadsheetApp.newDataValidation()
      .requireValueInList(['SI', 'NO'], true).setAllowInvalid(false).build());
    registros.getRange(2, 5, rango, 1).setDataValidation(SpreadsheetApp.newDataValidation()
      .requireNumberBetween(1, 31).setAllowInvalid(false).build());
    registros.getRange(2, 6, rango, 1).setDataValidation(SpreadsheetApp.newDataValidation()
      .requireNumberBetween(1, 12).setAllowInvalid(false).build());
    registros.setColumnWidth(9, 320);
    const config = hojaCumpleanos_(libro, 'configuracion', ['clave', 'valor', 'ayuda']);
    if (config.getLastRow() === 1) {
      config.getRange(2, 1, 5, 3).setValues([
        ['email_avisos', '', 'Correo del negocio que recibirá datos privados y enlaces de WhatsApp.'],
        ['dias_anticipacion', 3, 'Se avisa tres días antes. Recupera avisos pendientes hasta el cumpleaños.'],
        ['hora_peru', 8, 'Hora aproximada de revisión diaria en Perú (0 a 23). Reactivar si la cambias.'],
        ['febrero_29', '28-02', 'En años no bisiestos: 28-02 o 01-03.'],
        ['avisos_activos', 'NO', 'Se cambia desde el menú Activar / Pausar avisos.'],
      ]);
      config.setColumnWidth(1, 190); config.setColumnWidth(2, 250); config.setColumnWidth(3, 580);
    }
    hojaCumpleanos_(libro, 'avisos', ANGELES_CUMPLE.historial);
    libro.toast('Preparado. Completa el correo y los registros autorizados. Aún no hay envíos automáticos.');
  });
}

function configuracionCumpleanos_(libro) {
  const hoja = libro.getSheetByName('configuracion');
  if (!hoja) throw new Error('Primero ejecuta Preparar hoja privada.');
  comprobarCabeceras_(hoja, ['clave', 'valor', 'ayuda']);
  const config = {};
  hoja.getDataRange().getDisplayValues().slice(1).forEach(f => {
    if (!f[0]) return;
    if (Object.prototype.hasOwnProperty.call(config, f[0])) throw new Error('Clave de configuración duplicada.');
    config[f[0]] = f[1].trim();
  });
  if (!/^[0-9]+$/.test(config.dias_anticipacion || '') || Number(config.dias_anticipacion) > 30 ||
      !/^[0-9]+$/.test(config.hora_peru || '') || Number(config.hora_peru) > 23 ||
      !['28-02', '01-03'].includes(config.febrero_29) || !['SI', 'NO'].includes(config.avisos_activos)) {
    throw new Error('Revisa días, hora, regla de febrero y estado en configuracion.');
  }
  return config;
}

function validarCorreoCumpleanos_(correo) {
  if (!/^[^\s@,;<>]+@[^\s@,;<>]+\.[^\s@,;<>]+$/.test(correo || '')) {
    throw new Error('Completa email_avisos con un único correo del negocio.');
  }
}

// Funciones de calendario y selección sin dependencias de Google: se prueban con Node.
function normalizarPersona_(valor) {
  return String(valor).normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim().replace(/\s+/g, ' ').toLowerCase();
}

function normalizarTelefonoCumpleanos_(valor) {
  const texto = String(valor).trim();
  if (!/^\+?[\d ()-]+$/.test(texto)) throw new Error('WhatsApp inválido.');
  let digitos = texto.replace(/\D/g, '');
  if (/^9\d{8}$/.test(digitos)) digitos = '51' + digitos;
  if (!/^[1-9]\d{7,14}$/.test(digitos)) throw new Error('WhatsApp inválido. Usa el código de país.');
  return digitos;
}

function fechaCalendario_(ano, mes, dia) {
  return new Date(Date.UTC(ano, mes - 1, dia));
}

function proximoCumpleanos_(dia, mes, hoyIso, regla) {
  const hoy = new Date(hoyIso + 'T00:00:00Z');
  if (!/^\d{4}-\d{2}-\d{2}$/.test(hoyIso) || isNaN(hoy.getTime()) || hoy.toISOString().slice(0, 10) !== hoyIso) {
    throw new Error('Fecha de revisión inválida.');
  }
  const comprobacion = fechaCalendario_(2000, mes, dia);
  if (!Number.isInteger(dia) || !Number.isInteger(mes) || mes < 1 || mes > 12 ||
      comprobacion.getUTCMonth() + 1 !== mes || comprobacion.getUTCDate() !== dia) throw new Error('Día o mes inválido.');
  const anual = ano => {
    let fecha = fechaCalendario_(ano, mes, dia);
    if (mes === 2 && dia === 29 && fecha.getUTCMonth() !== 1) {
      fecha = regla === '01-03' ? fechaCalendario_(ano, 3, 1) : fechaCalendario_(ano, 2, 28);
    }
    return fecha;
  };
  let fecha = anual(hoy.getUTCFullYear());
  if (fecha < hoy) fecha = anual(hoy.getUTCFullYear() + 1);
  return { fecha: fecha.toISOString().slice(0, 10), dias: Math.round((fecha - hoy) / 86400000) };
}

function seleccionarCumpleanos_(filas, hoyIso, anticipacion, regla, estados) {
  const grupos = new Map();
  const errores = [];
  filas.forEach((fila, indice) => {
    if (!fila.some(v => String(v).trim())) return;
    const numero = indice + 2;
    try {
      const r = Object.fromEntries(ANGELES_CUMPLE.campos.map((k, i) => [k, String(fila[i] || '').trim()]));
      if (!r.comprador || !r.cumpleanero || r.comprador.length > 100 || r.cumpleanero.length > 100 ||
          r.relacion.length > 100 || r.observaciones.length > 300) throw new Error('Revisa nombres y longitud de los textos.');
      r.whatsapp = normalizarTelefonoCumpleanos_(r.whatsapp);
      if (!/^[0-9]{1,2}$/.test(r.dia) || !/^[0-9]{1,2}$/.test(r.mes)) throw new Error('Escribe día y mes como números enteros, sin año.');
      if (!['SI', 'NO'].includes(r.autorizado) || !['SI', 'NO'].includes(r.activo)) throw new Error('Autorizado y activo deben ser SI o NO.');
      const proximo = proximoCumpleanos_(Number(r.dia), Number(r.mes), hoyIso, regla);
      const clave = JSON.stringify([r.whatsapp, normalizarPersona_(r.cumpleanero), Number(r.dia), Number(r.mes), proximo.fecha.slice(0, 4)]);
      const item = { ...r, ...proximo, clave, fila: numero };
      if (!grupos.has(clave)) grupos.set(clave, []);
      grupos.get(clave).push(item);
    } catch (e) { errores.push({ fila: numero, error: e.message }); }
  });
  const pendientes = [];
  const bloqueados = [];
  grupos.forEach(grupo => {
    const r = grupo[0];
    // Una baja de consentimiento bloquea también las copias duplicadas.
    if (grupo.some(x => x.autorizado !== 'SI' || x.activo !== 'SI')) return;
    if (r.dias > anticipacion) return;
    const estado = estados.get(r.clave);
    if (['ENVIADO', 'ENVIANDO', 'REVISAR'].includes(estado)) {
      if (estado !== 'ENVIADO') bloqueados.push({ fila: r.fila, estado });
      return;
    }
    if (estado && estado !== 'REINTENTAR') {
      errores.push({ fila: r.fila, error: 'Estado desconocido en avisos. Revisa el historial.' });
      return;
    }
    pendientes.push({ ...r, duplicados: grupo.length - 1, whatsappUrl: enlaceCumpleanos_(r) });
  });
  pendientes.sort((a, b) => a.fecha.localeCompare(b.fecha) || a.fila - b.fila);
  return { pendientes, errores, bloqueados };
}

function enlaceCumpleanos_(r) {
  const mensaje = 'Hola ' + r.comprador + ', te saludamos de Florería Ángeles. ' +
    '¿Te gustaría preparar un detalle para el cumpleaños de ' + r.cumpleanero + '? ' +
    'Podemos ayudarte a elegir un arreglo. Si prefieres dejar de recibir estos recordatorios, nos avisas.';
  return 'https://wa.me/' + r.whatsapp + '?text=' + encodeURIComponent(mensaje);
}

function revisionCumpleanos_(libro, config, ahora) {
  const registros = libro.getSheetByName('cumpleanos');
  const historial = libro.getSheetByName('avisos');
  if (!registros || !historial) throw new Error('Primero ejecuta Preparar hoja privada.');
  comprobarCabeceras_(registros, ANGELES_CUMPLE.campos);
  comprobarCabeceras_(historial, ANGELES_CUMPLE.historial);
  const estados = new Map();
  historial.getDataRange().getDisplayValues().slice(1).forEach(f => { if (f[0]) estados.set(f[0], f[3]); });
  const hoy = Utilities.formatDate(ahora, ANGELES_CUMPLE.zona, 'yyyy-MM-dd');
  return seleccionarCumpleanos_(registros.getDataRange().getDisplayValues().slice(1), hoy,
    Number(config.dias_anticipacion), config.febrero_29, estados);
}

function textoSeguroCelda_(valor) {
  return typeof valor === 'string' && /^[=+\-@]/.test(valor) ? "'" + valor : valor;
}

function vistaPreviaCumpleanos() {
  return conBloqueoCumpleanos_(() => {
    const libro = libroCumpleanos_();
    const config = configuracionCumpleanos_(libro);
    const revision = revisionCumpleanos_(libro, config, new Date());
    const cabeceras = ['fila', 'comprador', 'cumpleanero', 'fecha_cumple', 'dias_restantes', 'enlace_whatsapp', 'revision'];
    const hoja = hojaCumpleanos_(libro, 'vista_previa', cabeceras);
    if (hoja.getLastRow() > 1) hoja.getRange(2, 1, hoja.getLastRow() - 1, 7).clearContent();
    const filas = revision.pendientes.map(r => [r.fila, r.comprador, r.cumpleanero, r.fecha, r.dias, r.whatsappUrl,
      r.duplicados ? 'Copias unificadas: ' + r.duplicados : 'Pendiente. El mensaje se envía manualmente.']);
    revision.errores.forEach(r => filas.push([r.fila, '', '', '', '', '', r.error]));
    revision.bloqueados.forEach(r => filas.push([r.fila, '', '', '', '', '', 'Revisa avisos: ' + r.estado]));
    if (filas.length) hoja.getRange(2, 1, filas.length, 7).setValues(filas.map(f => f.map(textoSeguroCelda_)));
    hoja.setColumnWidth(6, 440); hoja.setColumnWidth(7, 400);
    libro.setActiveSheet(hoja);
    libro.toast(revision.pendientes.length + ' avisos pendientes; ' + revision.errores.length + ' filas por corregir. No se envió correo.');
  });
}

function cuerpoCorreoCumpleanos_(items) {
  return 'Cumpleaños próximos — Florería Ángeles\n\n' +
    'Revisa cada caso y abre el enlace para enviar el mensaje desde WhatsApp. El sistema no escribe al cliente.\n\n' +
    items.map(r => 'Comprador: ' + r.comprador + '\nCumpleañero: ' + r.cumpleanero +
      (r.relacion ? '\nRelación: ' + r.relacion : '') + '\nDía/mes registrado: ' + r.dia + '/' + r.mes +
      '\nFecha de celebración usada: ' + r.fecha + ' (faltan ' + r.dias + ' días)' +
      '\nRevisar mensaje: ' + r.whatsappUrl).join('\n\n--------------------\n\n');
}

function enviarLoteCumpleanos_(historial, items, correo, ahora) {
  if (MailApp.getRemainingDailyQuota() < 1) throw new Error('No queda cuota de correo. Se reintentará en la próxima revisión.');
  const inicio = historial.getLastRow() + 1;
  const filas = items.map(r => [r.clave, r.fecha, Utilities.formatDate(ahora, ANGELES_CUMPLE.zona, 'yyyy-MM-dd HH:mm:ss'), 'ENVIANDO', '']);
  historial.getRange(inicio, 1, filas.length, 5).setValues(filas);
  SpreadsheetApp.flush(); // Registrar la reserva antes de contactar al servicio de correo.
  try {
    MailApp.sendEmail({ to: correo, subject: 'Ángeles: ' + items.length + ' cumpleaños por revisar',
      body: cuerpoCorreoCumpleanos_(items), name: 'Recordatorios Ángeles' });
    historial.getRange(inicio, 4, filas.length, 2).setValues(items.map(() => ['ENVIADO', 'Aviso enviado al negocio; WhatsApp pendiente de envío manual.']));
    SpreadsheetApp.flush();
  } catch (e) {
    // Un error de red puede ocurrir después de que Google haya aceptado el correo.
    // No reenvíar automáticamente una operación con resultado incierto.
    historial.getRange(inicio, 4, filas.length, 2).setValues(items.map(() => ['REVISAR', 'Resultado incierto. Comprueba el correo antes de reintentar.']));
    SpreadsheetApp.flush();
    throw new Error('No se pudo confirmar el envío. Revisa las filas REVISAR de avisos y el correo del negocio.');
  }
}

function revisarCumpleanos() {
  return conBloqueoCumpleanos_(() => {
    const libro = libroCumpleanos_();
    const config = configuracionCumpleanos_(libro);
    if (config.avisos_activos !== 'SI') return;
    validarCorreoCumpleanos_(config.email_avisos);
    const ahora = new Date();
    const revision = revisionCumpleanos_(libro, config, ahora);
    const historial = libro.getSheetByName('avisos');
    for (let i = 0; i < revision.pendientes.length; i += 50) {
      enviarLoteCumpleanos_(historial, revision.pendientes.slice(i, i + 50), config.email_avisos, ahora);
    }
    if (revision.errores.length || revision.bloqueados.length) {
      throw new Error('Hay registros que necesitan revisión. Abre el menú Revisar próximos avisos de la hoja privada.');
    }
  });
}

function estadoActivoCumpleanos_(libro, valor) {
  const hoja = libro.getSheetByName('configuracion');
  const claves = hoja.getDataRange().getDisplayValues();
  const indice = claves.findIndex(f => f[0] === 'avisos_activos');
  if (indice < 0) throw new Error('Falta avisos_activos en configuracion.');
  hoja.getRange(indice + 1, 2).setValue(valor);
}

function borrarActivadoresCumpleanos_() {
  ScriptApp.getProjectTriggers().filter(t => t.getHandlerFunction() === 'revisarCumpleanos')
    .forEach(t => ScriptApp.deleteTrigger(t));
}

function activarCumpleanos() {
  conBloqueoCumpleanos_(() => {
    const libro = libroCumpleanos_();
    const config = configuracionCumpleanos_(libro);
    validarCorreoCumpleanos_(config.email_avisos);
    const revision = revisionCumpleanos_(libro, config, new Date());
    if (revision.errores.length || revision.bloqueados.length) throw new Error('Corrige primero los avisos de la vista previa.');
  });
  // No mantener el bloqueo durante alert(): los diálogos suspenden la ejecución.
  return confirmarActivacionCumpleanos_();
}

function confirmarActivacionCumpleanos_() {
  const libro = libroCumpleanos_();
  const config = configuracionCumpleanos_(libro);
  const ui = SpreadsheetApp.getUi();
  const respuesta = ui.alert('Activar recordatorios', 'Se enviarán al correo ' + config.email_avisos +
    ' los datos de los cumpleaños autorizados y sus enlaces de WhatsApp. La revisión será diaria, aproximadamente a las ' +
    config.hora_peru + ':00 de Perú. ¿Activar?', ui.ButtonSet.YES_NO);
  if (respuesta !== ui.Button.YES) return;
  return conBloqueoCumpleanos_(() => {
    const actual = configuracionCumpleanos_(libro);
    if (actual.email_avisos !== config.email_avisos || actual.hora_peru !== config.hora_peru) throw new Error('La configuración cambió. Vuelve a activar.');
    const revision = revisionCumpleanos_(libro, actual, new Date());
    if (revision.errores.length || revision.bloqueados.length) throw new Error('Los registros cambiaron. Revisa la vista previa antes de activar.');
    estadoActivoCumpleanos_(libro, 'NO');
    borrarActivadoresCumpleanos_();
    ScriptApp.newTrigger('revisarCumpleanos').timeBased().everyDays(1)
      .atHour(Number(actual.hora_peru)).inTimezone(ANGELES_CUMPLE.zona).create();
    estadoActivoCumpleanos_(libro, 'SI');
    libro.toast('Avisos activados. La activación no envía correos de inmediato.');
  });
}

function pausarCumpleanos() {
  return conBloqueoCumpleanos_(() => {
    const libro = libroCumpleanos_();
    configuracionCumpleanos_(libro);
    estadoActivoCumpleanos_(libro, 'NO');
    borrarActivadoresCumpleanos_();
    libro.toast('Avisos pausados. Los registros se conservan.');
  });
}
