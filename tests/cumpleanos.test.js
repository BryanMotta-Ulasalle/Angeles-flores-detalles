import test from 'node:test'
import assert from 'node:assert/strict'
import vm from 'node:vm'
import { readFileSync } from 'node:fs'

const codigo = readFileSync(new URL('../tools/cumpleanos/Codigo.gs', import.meta.url), 'utf8')
const row = (overrides = {}) => {
  const r = { comprador: 'Ana', whatsapp: '999123456', cumpleanero: 'José', relacion: 'hermano', dia: '4', mes: '1', autorizado: 'SI', activo: 'SI', observaciones: '', ...overrides }
  return ['comprador', 'whatsapp', 'cumpleanero', 'relacion', 'dia', 'mes', 'autorizado', 'activo', 'observaciones'].map(k => r[k])
}
const plain = x => JSON.parse(JSON.stringify(x))

function entorno({ filas = [row()], hoy = '2026-01-01', activo = 'SI', email = 'negocio@example.com', cuota = 100, falloCorreo = false, id = 'privado' } = {}) {
  class Sheet {
    constructor(name, data) { this.name = name; this.data = data }
    getName() { return this.name }
    getLastRow() { return this.data.length }
    getLastColumn() { return this.data[0]?.length || 0 }
    getMaxRows() { return 1000 }
    setFrozenRows() {}
    setColumnWidths() {}
    setColumnWidth() {}
    getDataRange() { return this.getRange(1, 1, this.data.length, this.getLastColumn()) }
    getRange(r, c, nr = 1, nc = 1) {
      const range = {
        getDisplayValues: () => Array.from({ length: nr }, (_, i) => Array.from({ length: nc }, (_, j) => String(this.data[r + i - 1]?.[c + j - 1] ?? ''))),
        setValues: values => { values.forEach((f, i) => f.forEach((v, j) => { this.data[r + i - 1] ??= []; this.data[r + i - 1][c + j - 1] = v })); return range },
        setValue: value => { this.data[r - 1][c - 1] = value; return range },
        setBackground: () => range, setFontColor: () => range, setFontWeight: () => range,
        setNumberFormat: () => range, setDataValidation: () => range,
        clearContent: () => { for (let i = 0; i < nr; i++) for (let j = 0; j < nc; j++) if (this.data[r + i - 1]) this.data[r + i - 1][c + j - 1] = ''; return range },
      }
      return range
    }
  }
  const sheets = new Map([
    ['cumpleanos', new Sheet('cumpleanos', [['comprador', 'whatsapp', 'cumpleanero', 'relacion', 'dia', 'mes', 'autorizado', 'activo', 'observaciones'], ...filas])],
    ['configuracion', new Sheet('configuracion', [['clave', 'valor', 'ayuda'], ['email_avisos', email, ''], ['dias_anticipacion', '3', ''], ['hora_peru', '8', ''], ['febrero_29', '28-02', ''], ['avisos_activos', activo, '']])],
    ['avisos', new Sheet('avisos', [['clave', 'fecha_cumple', 'registrado', 'estado', 'detalle']])],
  ])
  const enviados = [], triggers = []
  let locked = false
  const libro = { getId: () => id, getSheetByName: name => sheets.get(name), getSheets: () => [...sheets.values()], toast() {}, setSpreadsheetTimeZone(z) { assert.equal(z, 'America/Lima') }, setActiveSheet() {}, insertSheet(name) { const sheet = new Sheet(name, []); sheets.set(name, sheet); return sheet } }
  const validation = { requireValueInList() { return this }, setAllowInvalid() { return this }, requireNumberBetween() { return this }, build() { return this } }
  const context = vm.createContext({
    SpreadsheetApp: { getActiveSpreadsheet: () => libro, flush() {}, newDataValidation: () => validation, getUi: () => ({ Button: { YES: 'YES' }, ButtonSet: { YES_NO: 'YES_NO' }, alert: () => 'YES' }) },
    LockService: { getScriptLock: () => ({ tryLock: () => { if (locked) return false; locked = true; return true }, releaseLock: () => { locked = false } }) },
    Utilities: { formatDate: (_date, zona, formato) => { assert.equal(zona, 'America/Lima'); return formato === 'yyyy-MM-dd' ? hoy : hoy + ' 08:00:00' } },
    MailApp: { getRemainingDailyQuota: () => cuota, sendEmail: mail => { if (falloCorreo) throw Error('Conexión incierta'); enviados.push(mail) } },
    ScriptApp: {
      getProjectTriggers: () => [...triggers],
      deleteTrigger: t => triggers.splice(triggers.indexOf(t), 1),
      newTrigger: handler => {
        const t = { getHandlerFunction: () => handler, timeBased() { return this }, everyDays(n) { assert.equal(n, 1); return this }, atHour(h) { this.hour = h; return this }, inTimezone(z) { this.zone = z; return this }, create() { triggers.push(this); return this } }
        return t
      },
    },
  })
  vm.runInContext(codigo, context)
  return { api: context, enviados, sheets, triggers }
}

test('calendario: anticipación, año nuevo y día del cumpleaños', () => {
  const { api } = entorno()
  assert.deepEqual(plain(api.proximoCumpleanos_(2, 1, '2026-12-30', '28-02')), { fecha: '2027-01-02', dias: 3 })
  assert.deepEqual(plain(api.proximoCumpleanos_(1, 1, '2026-01-01', '28-02')), { fecha: '2026-01-01', dias: 0 })
  assert.deepEqual(plain(api.proximoCumpleanos_(31, 12, '2027-01-01', '28-02')), { fecha: '2027-12-31', dias: 364 })
})

test('29 de febrero: fecha real bisiesta y ambas reglas para años ordinarios', () => {
  const { api } = entorno()
  assert.equal(api.proximoCumpleanos_(29, 2, '2028-02-26', '28-02').fecha, '2028-02-29')
  assert.equal(api.proximoCumpleanos_(29, 2, '2027-02-25', '28-02').fecha, '2027-02-28')
  assert.equal(api.proximoCumpleanos_(29, 2, '2027-02-26', '01-03').fecha, '2027-03-01')
  for (const [dia, mes] of [[31, 4], [30, 2], [0, 1], [1, 13], [1.5, 3]]) assert.throws(() => api.proximoCumpleanos_(dia, mes, '2027-01-01', '28-02'))
})

test('recupera avisos atrasados hasta el cumpleaños, sin avisar después ni demasiado pronto', () => {
  const { api } = entorno()
  const seleccionar = fecha => api.seleccionarCumpleanos_([row()], fecha, 3, '28-02', new Map()).pendientes.length
  assert.equal(seleccionar('2025-12-31'), 0)
  assert.equal(seleccionar('2026-01-01'), 1)
  assert.equal(seleccionar('2026-01-03'), 1)
  assert.equal(seleccionar('2026-01-04'), 1)
  assert.equal(seleccionar('2026-01-05'), 0)
})

test('unifica duplicados con formatos de teléfono, espacios y tildes, sin perder otras personas', () => {
  const { api } = entorno()
  const revision = api.seleccionarCumpleanos_([row(), row({ whatsapp: '+51 999 123 456', cumpleanero: ' JOSE ' }), row({ cumpleanero: 'María' })], '2026-01-01', 3, '28-02', new Map())
  assert.equal(revision.pendientes.length, 2)
  assert.equal(revision.pendientes[0].duplicados, 1)
  const url = new URL(revision.pendientes[0].whatsappUrl)
  assert.equal(url.pathname, '/51999123456')
  assert.match(url.searchParams.get('text'), /José/)
})

test('consentimiento retirado o registro desactivado bloquea también su copia autorizada', () => {
  const { api } = entorno()
  for (const cambio of [{ autorizado: 'NO' }, { activo: 'NO' }]) {
    const r = api.seleccionarCumpleanos_([row(), row(cambio)], '2026-01-01', 3, '28-02', new Map())
    assert.equal(r.pendientes.length, 0)
  }
})

test('señala filas inválidas sin convertir fechas o teléfonos incorrectos en datos válidos', () => {
  const { api } = entorno()
  const r = api.seleccionarCumpleanos_([row({ dia: '31', mes: '4' }), row({ whatsapp: 'abc999123456' }), row({ autorizado: '' }), row({ dia: '2026-01-04' })], '2026-01-01', 3, '28-02', new Map())
  assert.equal(r.pendientes.length, 0)
  assert.deepEqual(plain(r.errores.map(x => x.fila)), [2, 3, 4, 5])
  assert.equal(api.textoSeguroCelda_('=IMPORTXML("x")'), "'=IMPORTXML(\"x\")")
})

test('integración: dos revisiones envían un solo correo al negocio y registran el resultado', () => {
  const { api, enviados, sheets } = entorno()
  api.revisarCumpleanos(); api.revisarCumpleanos()
  assert.equal(enviados.length, 1)
  assert.equal(enviados[0].to, 'negocio@example.com')
  assert.match(enviados[0].body, /https:\/\/wa.me\/51999123456/)
  assert.equal(sheets.get('avisos').data[1][3], 'ENVIADO')
})

test('integración: un error incierto no reenvía sin revisión; permite un reintento explícito', () => {
  const { api, enviados, sheets } = entorno({ falloCorreo: true })
  assert.throws(() => api.revisarCumpleanos(), /No se pudo confirmar/)
  assert.equal(sheets.get('avisos').data[1][3], 'REVISAR')
  assert.throws(() => api.revisarCumpleanos(), /necesitan revisión/)
  assert.equal(sheets.get('avisos').data.length, 2)
  sheets.get('avisos').data[1][3] = 'REINTENTAR'
  api.MailApp.sendEmail = correo => enviados.push(correo)
  api.revisarCumpleanos()
  assert.equal(enviados.length, 1)
  assert.equal(sheets.get('avisos').data[2][3], 'ENVIADO')
})

test('sin cuota no reserva ni pierde avisos; con cuota la revisión siguiente los recupera', () => {
  const { api, enviados, sheets } = entorno({ cuota: 0 })
  assert.throws(() => api.revisarCumpleanos(), /cuota/)
  assert.equal(sheets.get('avisos').data.length, 1)
  api.MailApp.getRemainingDailyQuota = () => 1
  api.revisarCumpleanos()
  assert.equal(enviados.length, 1)
})

test('pausado y sin autorización no contacta al correo; destinatarios múltiples no son válidos', () => {
  for (const params of [{ activo: 'NO' }, { filas: [row({ autorizado: 'NO' })] }, { filas: [row({ activo: 'NO' })] }]) {
    const e = entorno(params); e.api.revisarCumpleanos(); assert.equal(e.enviados.length, 0)
  }
  const { api } = entorno({ email: 'uno@example.com,dos@example.com' })
  assert.throws(() => api.revisarCumpleanos(), /único correo/)
})

test('rechaza el archivo público de Ángeles y archivos con pestañas de catálogo', () => {
  const e = entorno({ id: '1yQoHm4R3Y7XUfOrfhZycdqnwG-HR2bSKwyJs1aaO5d8' })
  assert.throws(() => e.api.revisarCumpleanos(), /catálogo público/)
  const otro = entorno()
  otro.sheets.set('productos', { getName: () => 'productos' })
  assert.throws(() => otro.api.revisarCumpleanos(), /catálogo público/)
})

test('activar dos veces deja un solo activador; pausar detiene todas las revisiones', () => {
  const { api, triggers, enviados } = entorno({ activo: 'NO' })
  api.activarCumpleanos(); api.activarCumpleanos()
  assert.equal(triggers.length, 1)
  assert.equal(triggers[0].zone, 'America/Lima')
  assert.equal(triggers[0].hour, 8)
  assert.equal(enviados.length, 0)
  api.pausarCumpleanos(); api.revisarCumpleanos()
  assert.equal(triggers.length, 0)
  assert.equal(enviados.length, 0)
})

test('reserva ENVIANDO pendiente de confirmación bloquea reenvíos después de una interrupción', () => {
  const { api, enviados, sheets } = entorno()
  const r = api.seleccionarCumpleanos_([row()], '2026-01-01', 3, '28-02', new Map()).pendientes[0]
  sheets.get('avisos').data.push([r.clave, r.fecha, '2026-01-01 08:00:00', 'ENVIANDO', ''])
  assert.throws(() => api.revisarCumpleanos(), /necesitan revisión/)
  assert.equal(enviados.length, 0)
})

test('la fecha local de Perú determina la ventana aunque UTC ya esté en el día siguiente', () => {
  const { api, enviados } = entorno({ filas: [row({ dia: '2' })] })
  api.Utilities.formatDate = (date, zone, format) => {
    assert.equal(zone, 'America/Lima')
    // Un trabajo que corre 02:00 UTC del 30/12 corresponde aún al 29/12 en Perú.
    return format === 'yyyy-MM-dd' ? '2026-12-29' : '2026-12-29 21:00:00'
  }
  api.revisarCumpleanos()
  assert.equal(enviados.length, 0) // faltan 4 días, no 3
})

test('preparar un archivo nuevo crea la estructura pausada y conserva datos al repetir', () => {
  const { api, sheets, enviados, triggers } = entorno()
  sheets.clear()
  api.prepararCumpleanos()
  assert.deepEqual([...sheets.keys()], ['cumpleanos', 'configuracion', 'avisos'])
  assert.equal(sheets.get('configuracion').data[1][1], '')
  assert.equal(sheets.get('configuracion').data[5][1], 'NO')
  sheets.get('cumpleanos').data.push(row())
  api.prepararCumpleanos()
  assert.deepEqual(sheets.get('cumpleanos').data[1], row())
  assert.equal(enviados.length, 0)
  assert.equal(triggers.length, 0)
})

test('la vista previa muestra pendientes y errores, sin enviar ni consumir el historial', () => {
  const { api, sheets, enviados } = entorno({ filas: [row(), row({ dia: '31', mes: '2' })] })
  api.vistaPreviaCumpleanos()
  assert.equal(sheets.get('vista_previa').data.length, 3)
  assert.equal(sheets.get('vista_previa').data[1][2], 'José')
  assert.match(sheets.get('vista_previa').data[2][6], /inválido/)
  assert.equal(enviados.length, 0)
  assert.equal(sheets.get('avisos').data.length, 1)
})
