import test from 'node:test'
import assert from 'node:assert/strict'
import { isCloudinaryImage, resolvePhoto, responsivePhoto } from '../src/cloudinary.js'
import { backup, imageFor, images } from '../src/data.js'
import { validateSection, parseSection } from '../src/content.js'

const url = 'https://res.cloudinary.com/angeles/image/upload/f_auto,q_auto/v123/catalogo/rosas.jpg'

test('las fotos originales de Cloudinary reciben tamaños adaptables sin alterar versión ni carpeta', () => {
  const original = 'https://res.cloudinary.com/q6p2ijl4/image/upload/v1795751722/catalogo/rosas.jpg'
  const photo = responsivePhoto(resolvePhoto(original, images))
  assert.equal(photo.src, original.replace('/upload/', '/upload/c_limit,w_640/f_auto/q_auto/'))
  assert.match(photo.srcSet, /w_320\/f_auto\/q_auto\/v1795751722\/catalogo\/rosas.jpg 320w/)
  assert.match(photo.srcSet, /1120w$/)
  assert.deepEqual(responsivePhoto(resolvePhoto(url, images)), {})
  assert.deepEqual(responsivePhoto(resolvePhoto(original.replace('/upload/', '/upload/s--signature--/'), images)), {})
})

test('fotos locales completas usan variantes y los recortes conservan sus coordenadas', () => {
  assert.match(responsivePhoto(images.rosas4).srcSet, /rosas4-hd-320.webp 320w/)
  assert.deepEqual(responsivePhoto(images.rosas2), {})
})

test('un enlace Cloudinary atraviesa validación, CSV y resolución de imagen', () => {
  const row = { ...backup.productos[0], imagen: url }
  assert.equal(validateSection('productos', [row])[0].imagen, url)
  const fields = Object.keys(row)
  const quote = v => '"' + String(v).replaceAll('"', '""') + '"'
  const csv = fields.join(',') + '\n' + fields.map(k => quote(row[k])).join(',')
  assert.equal(parseSection('productos', csv)[0].imagen, url)
  assert.equal(imageFor(url), url)
  assert.equal(resolvePhoto(url, images).src, url)
  assert.equal(resolvePhoto(url, images).remote, true)
})

test('se mantienen fotos locales y el respaldo para claves desconocidas', () => {
  assert.equal(resolvePhoto('rosas1', images), images.rosas1)
  assert.equal(imageFor('rosas1'), images.rosas1.src)
  assert.equal(resolvePhoto('desconocida', images), null)
  assert.equal(imageFor('desconocida'), '/media/pendiente.svg')
})

test('se rechazan protocolos, hosts, credenciales y recursos ajenos', () => {
  for (const bad of ['javascript:alert(1)', url.replace('https:', 'http:'), url.replace('res.cloudinary.com', 'res.cloudinary.com.ejemplo.com'), url.replace('res.cloudinary.com', 'usuario@res.cloudinary.com'), url.replace('/image/upload/', '/video/upload/'), 'https://cloudinary.com/console', url + '#fragmento']) {
    assert.equal(isCloudinaryImage(bad), false, bad)
    assert.throws(() => validateSection('productos', [{ ...backup.productos[0], imagen: bad }]))
  }
})
