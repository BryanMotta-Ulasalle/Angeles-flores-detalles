import test from 'node:test'
import assert from 'node:assert/strict'
import { audioDriveUrl, generateAudioQr, qrFileName, qrOptions } from '../tools/qr-audio/qr.js'

const fileId = '1AbCdEfGhIjKlMnOpQrStUvWxYz123456'
const canonical = `https://drive.google.com/file/d/${fileId}/view`

test('acepta enlaces de archivos de Drive y lleva siempre a su vista', () => {
  for (const path of [`/file/d/${fileId}/view?usp=sharing`, `/file/d/${fileId}/preview`, `/file/u/0/d/${fileId}/view`, `/open?id=${fileId}`, `/uc?export=download&id=${fileId}`]) {
    assert.equal(audioDriveUrl('  https://drive.google.com' + path + '  '), canonical)
  }
})

test('conserva la resourcekey que puede necesitar Drive y elimina parámetros ajenos', () => {
  const source = `${canonical}?usp=sharing&resourcekey=0-acceso_123&otra=cosa`
  assert.equal(audioDriveUrl(source), `${canonical}?resourcekey=0-acceso_123`)
  assert.equal(audioDriveUrl(`https://drive.google.com/open?id=${fileId}&resourcekey=0-acceso_123`), `${canonical}?resourcekey=0-acceso_123`)
})

test('rechaza carpetas, dominios engañosos, enlaces de edición y protocolos no permitidos', () => {
  const invalid = ['', 'javascript:alert(1)', canonical.replace('https:', 'http:'), canonical.replace('drive.google.com', 'drive.google.com.ejemplo.com'), canonical.replace('drive.google.com', 'drive.google.com@evil.example'), canonical.replace('drive.google.com', 'usuario:clave@drive.google.com'), canonical.replace('/view', '/edit'), 'https://drive.google.com/drive/folders/' + fileId, 'https://docs.google.com/document/d/' + fileId + '/edit', canonical + '#fragmento', canonical.replace('drive.google.com', 'drive.google.com:8080'), 'https://drive.google.com/open?id=abc&id=' + fileId, canonical + '?resourcekey=0-uno&resourcekey=0-dos', canonical + '?resourcekey=<script>', 'https://drive.google.com/file/d/corto/view']
  for (const link of invalid) assert.throws(() => audioDriveUrl(link), Error, link)
})

test('genera PNG real de 1200 píxeles y SVG con margen de lectura, para el mismo enlace', async () => {
  const result = await generateAudioQr(canonical + '?resourcekey=0-necesaria')
  assert.equal(result.url, canonical + '?resourcekey=0-necesaria')
  assert.match(result.png, /^data:image\/png;base64,/)
  const bytes = Buffer.from(result.png.split(',')[1], 'base64')
  assert.equal(bytes.subarray(1, 4).toString(), 'PNG')
  assert.equal(bytes.readUInt32BE(16), 1200)
  assert.equal(bytes.readUInt32BE(20), 1200)
  assert.match(result.svg, /<svg[^>]*viewBox=/)
  assert.match(result.svg, /#ffffff/)
  assert.equal(qrOptions.margin, 4)
})

test('un enlace no válido falla antes de producir un QR', async () => {
  await assert.rejects(generateAudioQr('https://evil.example/archivo.mp3'))
})

test('las referencias solo forman nombres de archivo seguros', () => {
  assert.equal(qrFileName('Pedido Nº 24 / Mamá'), 'angeles-qr-audio-pedido-n-24-mama')
  assert.equal(qrFileName('../../<script>'), 'angeles-qr-audio-script')
  assert.equal(qrFileName(''), 'angeles-qr-audio')
  assert.ok(qrFileName('x'.repeat(200)).length <= 'angeles-qr-audio-'.length + 60)
})
