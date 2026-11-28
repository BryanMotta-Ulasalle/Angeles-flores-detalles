import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs/promises'
const read = path => fs.readFile(new URL('../' + path, import.meta.url), 'utf8')
const origin = 'https://angeles-flores-detalles.pages.dev/'

test('la portada puede indexarse y coincide con la dirección del sitemap', async () => {
  const [html, robots, headers, sitemap] = await Promise.all(['index.html','public/robots.txt','public/_headers','public/sitemap.xml'].map(read))
  assert.doesNotMatch(html + headers, /noindex|nofollow/i)
  assert.doesNotMatch(robots, /^Disallow:\s*\/\s*$/m)
  assert.ok(robots.includes('Sitemap: ' + origin + 'sitemap.xml'))
  assert.ok(sitemap.includes('<loc>' + origin + '</loc>'))
  assert.ok(html.includes('<link rel="canonical" href="' + origin + '"'))
  assert.match(html, /<title>Florería Ángeles en Arequipa/)
})

test('los datos del negocio coinciden con el contacto publicado, sin horarios ni valoraciones inventadas', async () => {
  const html = await read('index.html')
  const data = JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1])
  assert.equal(data['@type'], 'Florist')
  assert.equal(data.url, origin)
  assert.equal(data.telephone, '+51951263140')
  assert.equal(data.address.addressLocality, 'Arequipa')
  for (const field of ['openingHours', 'openingHoursSpecification', 'aggregateRating', 'review', 'priceRange']) assert.equal(data[field], undefined)
})
