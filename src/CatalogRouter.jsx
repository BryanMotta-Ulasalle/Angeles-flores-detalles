import React, { useEffect } from 'react'
import App from './App.jsx'
import Photo from './Photo.jsx'
import { CatalogSnapshot } from './catalog-context.jsx'
import { useContent } from './useContent.js'
import { valuesOf } from './data.js'
import { money, priceCents, whatsappLink } from './content.js'
import { categoryPath, productPath, catalogRoute, visibleCatalog, pageMetadata } from './catalog-pages.js'

function CatalogPage({ pathname }) {
  const loaded = useContent()
  const content = Object.fromEntries(Object.entries(loaded).map(([key,value]) => [key,value.rows]))
  const business = valuesOf(content.negocio)
  const route = catalogRoute(pathname, content)
  const { categories } = visibleCatalog(content)
  const metadata = pageMetadata(route, content)
  useEffect(() => {
    document.title = metadata.title
    document.querySelector('meta[name="description"]')?.setAttribute('content',metadata.description)
    document.querySelector('link[rel="canonical"]')?.setAttribute('href',metadata.url)
    document.querySelector('meta[name="robots"]')?.setAttribute('content',metadata.noindex?'noindex,follow':'index,follow,max-image-preview:large')
    const structured = document.getElementById('catalog-structured-data')
    if (structured) structured.textContent = JSON.stringify(metadata.structured ?? [])
  }, [metadata.title,metadata.description,metadata.url,metadata.noindex,JSON.stringify(metadata.structured)])
  const price = product => product.consultar_precio === 'SI' ? 'Consultar precio' : money(priceCents(product.precio))
  return <>
    <a className="skip-link" href="#contenido">Saltar al contenido</a>
    <header className="header"><div className="container header-inner">
      <a className="brand" href="/" aria-label="Ángeles, inicio"><img className="brand-logo" src="/media/logo-web.webp" width="500" height="250" alt="Ángeles Flores & Detalles" /></a>
      <a className="text-link" href="/#coleccion">Ver catálogo completo</a>
    </div></header>
    <main className="container section catalog-page" id="contenido">
      <nav className="breadcrumbs" aria-label="Ruta de navegación"><a href="/">Inicio</a><span aria-hidden="true">/</span>{route.type === 'product' ? <><a href={categoryPath(route.category.id)}>{route.category.nombre}</a><span aria-hidden="true">/</span><span aria-current="page">{route.product.nombre}</span></> : <span aria-current="page">{route.category?.nombre ?? 'No disponible'}</span>}</nav>
      {route.type === 'missing' ? <section className="empty-state"><h1>Este arreglo ya no está en el catálogo.</h1><p>Explora las opciones actuales de Ángeles.</p><a className="button button-primary" href="/#coleccion">Ver los arreglos</a></section> : route.type === 'category' ? <>
        <div className="section-heading"><div><p className="eyebrow">ÁNGELES · AREQUIPA</p><h1>{route.category.nombre} en Arequipa</h1><p className="catalog-intro">{metadata.description}</p></div></div>
        <nav className="category-pages" aria-label="Categorías del catálogo">{categories.map(c=><a key={c.id} href={categoryPath(c.id)} aria-current={c.id===route.category.id?'page':undefined}>{c.nombre}</a>)}</nav>
        <p className="catalog-count">{route.products.length} arreglos. Confirma disponibilidad y entrega antes de pedir.</p>
        <div className="product-grid">{route.products.map(p=><article className="product" key={p.id}>
          <a className="product-image catalog-image-link" href={productPath(p.id)}><Photo image={p.imagen} alt={p.nombre}/></a>
          <div className="product-heading"><h2><a href={productPath(p.id)}>{p.nombre}</a></h2><span className="product-price">{price(p)}</span></div><p>{p.descripcion}</p>
          <p className="availability">{p.disponible==='SI'?'Consulta disponibilidad y entrega.':'Por ahora, agotado.'}</p>
          <a className="text-link" href={productPath(p.id)}>Ver detalle</a>
        </article>)}</div>
        {!route.products.length && <p>No hay arreglos visibles en esta categoría por ahora.</p>}
      </> : <article className="product-detail">
        <Photo image={route.product.imagen} alt={route.product.nombre} priority sizes="(max-width:760px) calc(100vw - 40px), 530px" />
        <div className="product-detail-copy"><p className="eyebrow">{route.category.nombre} · Arequipa</p><h1>{route.product.nombre}</h1><p className="detail-price">{price(route.product)}</p><p>{route.product.descripcion || 'Consulta los detalles de este arreglo con Ángeles.'}</p>
          <p className="availability">{route.product.disponible==='SI'?'Disponible según el catálogo. Confirma disponibilidad y fecha de entrega con la florería.':'Por ahora, este arreglo está agotado.'}</p>
          {route.product.disponible==='SI' ? <a className="button button-primary" href={whatsappLink(business.whatsapp,`Hola ${business.nombre}, quisiera consultar por ${route.product.nombre}. ${metadata.url}\n¿Me confirman precio, disponibilidad y opciones de entrega?`)} target="_blank" rel="noreferrer">Consultar este arreglo por WhatsApp</a> : <a className="button button-secondary" href={categoryPath(route.category.id)}>Ver otras opciones</a>}
          <p className="detail-note">Puedes consultar una dedicatoria o personalización. Los cambios de flores, colores y complementos se coordinan con Ángeles.</p><a className="text-link" href={categoryPath(route.category.id)}>Explorar {route.category.nombre}</a>
        </div>
      </article>}
      <section className="catalog-contact"><h2>Flores y detalles en Arequipa</h2><p>{business.nombre} · {business.descriptor}</p><p>{business.direccion}, {business.ciudad}</p><p>Consulta la fecha, zona y costo de entrega antes de confirmar tu pedido.</p><a className="text-link" href="/#coleccion">Volver al catálogo completo</a></section>
    </main>
    <footer className="footer"><div className="container footer-bottom"><p>Ángeles · Flores &amp; Detalles · Arequipa</p><a href="/">Inicio</a></div></footer>
  </>
}

export default function CatalogRouter({ pathname='/', snapshot=null }) {
  return <CatalogSnapshot.Provider value={snapshot}>{pathname==='/'?<App/>:<CatalogPage pathname={pathname}/>}</CatalogSnapshot.Provider>
}
