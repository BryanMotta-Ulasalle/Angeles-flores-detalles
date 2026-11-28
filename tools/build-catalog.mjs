import fs from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { build } from 'esbuild'
import { sources } from '../src/config.js'
import { parseSection } from '../src/content.js'
import { visibleCatalog, categoryPath, productPath, catalogRoute, pageMetadata, siteOrigin } from '../src/catalog-pages.js'

const root = fileURLToPath(new URL('../',import.meta.url))
const escape = value => String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
const json = value => JSON.stringify(value).replace(/</g,'\\u003c').replace(/\u2028/g,'\\u2028').replace(/\u2029/g,'\\u2029')

export async function generateCatalogPages() {
  // Fail the publication if the official feed is invalid; never invent or publish a demo catalog.
  const snapshot = Object.fromEntries(await Promise.all(Object.entries(sources).map(async ([section,url])=>{
    const response = await fetch(url,{signal:AbortSignal.timeout(30000)})
    if (!response.ok) throw Error(`No se pudo leer ${section}: ${response.status}`)
    return [section,parseSection(section,await response.text())]
  })))
  const { categories,products } = visibleCatalog(snapshot)
  const template = await fs.readFile(path.join(root,'dist/index.html'),'utf8')
  const temporary = path.join(root,'.seo-build')
  await fs.mkdir(temporary,{recursive:true})
  const renderFile = path.join(temporary,'render.mjs')
  await build({entryPoints:[path.join(root,'tools/render-catalog.jsx')],outfile:renderFile,bundle:true,platform:'node',format:'esm',packages:'external',jsx:'automatic'})
  const { renderCatalog } = await import(pathToFileURL(renderFile).href+'?build='+Date.now())
  const routes = ['/',...categories.map(c=>categoryPath(c.id)),...products.map(p=>productPath(p.id))]
  const renderDocument = routePath => {
    const route = catalogRoute(routePath,snapshot)
    const metadata = pageMetadata(route,snapshot)
    let html = template
      .replace(/<title>[\s\S]*?<\/title>/,`<title>${escape(metadata.title)}</title>`)
      .replace(/<meta name="description"[^>]*>/,`<meta name="description" content="${escape(metadata.description)}" />`)
      .replace(/<link rel="canonical"[^>]*>/,`<link rel="canonical" href="${escape(metadata.url)}" />`)
    for (const property of ['og:title','twitter:title','og:description','twitter:description','og:url','og:image','twitter:image']) {
      const attr = property.startsWith('twitter:')?'name':'property'
      const value = property.endsWith('title')?metadata.title:property.endsWith('description')?metadata.description:property.endsWith('url')?metadata.url:metadata.image ?? siteOrigin+'/media/rosas4-hd.webp'
      html = html.replace(new RegExp(`<meta ${attr}="${property}"[^>]*>`),`<meta ${attr}="${property}" content="${escape(value)}" />`)
    }
    if (route.type !== 'home') html = html.replace(/<link rel="preload" as="image"[^>]*>\s*/,'')
    if (metadata.noindex) html=html.replace('content="index,follow,max-image-preview:large"','content="noindex,follow"')
    const structured = `<script type="application/ld+json" id="catalog-structured-data">${json(metadata.structured ?? [])}</script>`
    html=html.replace('</head>',structured+'</head>')
    return html.replace('<div id="root"></div>',()=>`<div id="root">${renderCatalog(routePath,snapshot)}</div><script type="application/json" id="catalog-snapshot">${json(snapshot)}</script>`)
  }
  for (const route of routes) {
    const destination=path.join(root,'dist',route.slice(1),'index.html')
    await fs.mkdir(path.dirname(destination),{recursive:true})
    await fs.writeFile(destination,renderDocument(route))
  }
  // A real 404 prevents nonexistent paths from being indexed as duplicate homepages.
  await fs.writeFile(path.join(root,'dist/404.html'),renderDocument('/no-disponible/'))
  await fs.writeFile(path.join(root,'dist/sitemap.xml'),`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${routes.map(route=>`  <url><loc>${siteOrigin}${route}</loc></url>`).join('\n')}\n</urlset>\n`)
  await fs.writeFile(path.join(temporary,'summary.json'),JSON.stringify({pages:routes.length,categories:categories.length,products:products.length,paths:routes},null,2))
  console.log(`Catálogo HTML: ${routes.length} páginas, ${categories.length} categorías, ${products.length} productos.`)
}
