import QRCode from 'qrcode'

export const qrOptions = Object.freeze({ errorCorrectionLevel: 'M', margin: 4, width: 1200,
  color: { dark: '#000000ff', light: '#ffffffff' } })

export function audioDriveUrl(value) {
  if (typeof value !== 'string' || !value.trim() || value.length > 2048) throw Error('Pega el enlace del archivo de audio de Google Drive.')
  let url
  try { url = new URL(value.trim()) } catch { throw Error('El enlace no es válido. Cópialo desde Compartir en Google Drive.') }
  if (url.protocol !== 'https:' || url.hostname !== 'drive.google.com' || url.username || url.password || url.port || url.hash) {
    throw Error('Usa un enlace HTTPS de drive.google.com, copiado desde el archivo de audio.')
  }
  const match = /^\/file\/(?:u\/\d+\/)?d\/([A-Za-z0-9_-]{10,200})(?:\/(?:view|preview))?\/?$/.exec(url.pathname)
  let id = match?.[1]
  if (!id && ['/open', '/uc'].includes(url.pathname)) {
    if (url.searchParams.getAll('id').length !== 1) throw Error('El enlace debe identificar un único archivo de audio.')
    id = url.searchParams.get('id')
  }
  if (!id || !/^[A-Za-z0-9_-]{10,200}$/.test(id)) throw Error('Selecciona el archivo de audio, no una carpeta ni la página principal de Drive.')
  const normalized = new URL('https://drive.google.com/file/d/' + id + '/view')
  const keys = url.searchParams.getAll('resourcekey')
  if (keys.length > 1 || (keys.length && !/^[A-Za-z0-9_-]{1,200}$/.test(keys[0]))) throw Error('La clave de acceso del enlace no es válida. Vuelve a copiarlo desde Drive.')
  if (keys.length) normalized.searchParams.set('resourcekey', keys[0])
  return normalized.href
}

export function qrFileName(reference = '') {
  const safe = reference.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
    .replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60).replace(/-$/, '')
  return 'angeles-qr-audio' + (safe ? '-' + safe : '')
}

export async function generateAudioQr(value) {
  const url = audioDriveUrl(value)
  const [png, svg] = await Promise.all([
    QRCode.toDataURL(url, { ...qrOptions, type: 'image/png' }),
    QRCode.toString(url, { ...qrOptions, type: 'svg' }),
  ])
  return { url, png, svg }
}
