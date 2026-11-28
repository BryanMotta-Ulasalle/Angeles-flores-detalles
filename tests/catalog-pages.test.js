import test from 'node:test'
import assert from 'node:assert/strict'
import { backup } from '../src/data.js'
import { catalogRoute,visibleCatalog,pageMetadata,categoryPath,productPath } from '../src/catalog-pages.js'

test('solo productos y categorías visibles tienen páginas enlazadas',()=>{
  const source={...backup,categorias:[...backup.categorias,{id:'oculta',nombre:'Oculta',visible:'NO',orden:'9'}],productos:[...backup.productos,{...backup.productos[0],id:'oculto',visible:'NO'},{...backup.productos[0],id:'categoria-oculta',categoria:'oculta'}]}
  assert.equal(visibleCatalog(source).products.length,backup.productos.length)
  assert.equal(catalogRoute('/producto/oculto/',source).type,'missing')
  assert.equal(catalogRoute('/categoria/oculta/',source).type,'missing')
  assert.equal(catalogRoute('/producto/no-existe/',source).type,'missing')
})
test('las páginas tienen canonical propio y precio solo cuando lo aporta el catálogo',()=>{
  const source={...backup,productos:[{...backup.productos[0],precio:'S/ 80,50',consultar_precio:'NO',disponible:'NO'}]}
  const product=source.productos[0]
  const route=catalogRoute(productPath(product.id),source)
  const meta=pageMetadata(route,source)
  assert.ok(meta.url.endsWith(productPath(product.id)))
  assert.equal(meta.structured[1].offers.price,'80.50')
  assert.equal(meta.structured[1].offers.availability,'https://schema.org/OutOfStock')
  assert.equal(pageMetadata(catalogRoute(productPath(product.id),backup),backup).structured[1].offers,undefined)
  assert.equal(catalogRoute(categoryPath('rosas'),source).products.length,1)
})
