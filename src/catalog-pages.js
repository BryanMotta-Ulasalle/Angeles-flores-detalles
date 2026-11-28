import { imageFor, valuesOf } from './data.js'
import { priceCents } from './content.js'

export const siteOrigin = 'https://angeles-flores-detalles.pages.dev'
export const categoryPath = id => `/categoria/${encodeURIComponent(id)}/`
export const productPath = id => `/producto/${encodeURIComponent(id)}/`
export const orderCatalog = (a, b) => Number(a.orden) - Number(b.orden)
export function visibleCatalog(content) {
  const categories = content.categorias.filter(c => c.visible === 'SI').sort(orderCatalog)
  const products = content.productos.filter(p => p.visible === 'SI' && categories.some(c => c.id === p.categoria)).sort(orderCatalog)
  return { categories, products }
}
export function catalogRoute(pathname, content) {
  const path = pathname.replace(/\/+$/, '') || '/'
  if (path === '/') return { type: 'home', path: '/' }
  const match = path.match(/^\/(categoria|producto)\/([a-z0-9-]+)$/)
  const { categories, products } = visibleCatalog(content)
  if (match?.[1] === 'categoria') {
    const category = categories.find(c => c.id === match[2])
    if (category) return { type: 'category', path: categoryPath(category.id), category, products: products.filter(p => p.categoria === category.id) }
  }
  if (match?.[1] === 'producto') {
    const product = products.find(p => p.id === match[2])
    if (product) return { type: 'product', path: productPath(product.id), product, category: categories.find(c => c.id === product.categoria) }
  }
  return { type: 'missing', path: pathname }
}
export const categoryDescriptions = {
  rosas: 'Descubre ramos, boxes y arreglos de rosas de Ángeles en Arequipa. Compara colores y presentaciones y consulta la disponibilidad del detalle que elijas.',
  tulipanes: 'Explora los ramos y arreglos de tulipanes de Ángeles en Arequipa. Encuentra diferentes colores y presentaciones para regalar y consulta su disponibilidad.',
  girasoles: 'Conoce los ramos y arreglos de girasoles de Ángeles en Arequipa, solos o combinados con otras flores. Elige tu presentación y consulta por WhatsApp.',
  detalles: 'Explora detalles y regalos de Ángeles en Arequipa: peluches, chocolates y arreglos para distintas ocasiones. Consulta el contenido y la disponibilidad antes de pedir.',
  'dia-de-la-madre': 'Encuentra arreglos y regalos del catálogo del Día de la Madre de Ángeles en Arequipa. Consulta fechas, disponibilidad y opciones de dedicatoria por WhatsApp.',
  'san-valentin': 'Descubre ramos, boxes y regalos del catálogo de San Valentín de Ángeles en Arequipa. Consulta disponibilidad y coordina los detalles de tu regalo.',
  'sin-categoria': 'Explora más arreglos y regalos del catálogo de Ángeles en Arequipa. Consulta precios y disponibilidad directamente con la florería.'
}
export function pageMetadata(route, content) {
  const business = valuesOf(content.negocio)
  const url = siteOrigin + route.path
  if (route.type === 'missing') return { title: 'Arreglo no disponible | Ángeles', description: 'Explora el catálogo actual de Ángeles Flores & Detalles en Arequipa.', url, noindex: true }
  if (route.type === 'home') return { title: 'Florería Ángeles en Arequipa | Flores y Detalles', description: 'Descubre rosas, tulipanes, girasoles y regalos en Florería Ángeles, Arequipa. Explora el catálogo y consulta precios y disponibilidad por WhatsApp.', url }
  const breadcrumbs = [{ name: 'Inicio', item: siteOrigin + '/' }, { name: route.category.nombre, item: siteOrigin + categoryPath(route.category.id) }]
  if (route.type === 'product') breadcrumbs.push({ name: route.product.nombre, item: url })
  const breadcrumbData = { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: breadcrumbs.map((b,i) => ({ '@type': 'ListItem', position: i+1, ...b })) }
  if (route.type === 'category') return {
    title: `${route.category.nombre} en Arequipa | Florería Ángeles`, description: categoryDescriptions[route.category.id] ?? `Explora ${route.category.nombre} del catálogo de Ángeles en Arequipa y consulta por WhatsApp.`, url,
    structured: [breadcrumbData, { '@context': 'https://schema.org', '@type': 'ItemList', name: route.category.nombre, itemListElement: route.products.map((p,i) => ({ '@type': 'ListItem', position:i+1, name:p.nombre, url:siteOrigin+productPath(p.id) })) }]
  }
  const product = route.product
  const image = new URL(imageFor(product.imagen), siteOrigin).href
  const structured = { '@context': 'https://schema.org', '@type': 'Product', '@id': url+'#producto', name: product.nombre, description: product.descripcion || `${product.nombre}, del catálogo de Ángeles Flores & Detalles en Arequipa.`, image, url, sku: product.id }
  if (product.consultar_precio === 'NO' && product.precio) structured.offers = { '@type': 'Offer', url, priceCurrency:'PEN', price:(priceCents(product.precio)/100).toFixed(2), availability: 'https://schema.org/'+(product.disponible === 'SI' ? 'InStock' : 'OutOfStock'), seller:{'@type':'Florist',name:business.nombre+' '+business.descriptor} }
  return { title: `${product.nombre} en Arequipa | Ángeles`, description: (structured.description+' Consulta precios, disponibilidad y entrega con Ángeles en Arequipa.').slice(0,300), url, image, structured:[breadcrumbData,structured] }
}
