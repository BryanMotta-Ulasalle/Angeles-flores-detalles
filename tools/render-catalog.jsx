import React from 'react'
import { renderToString } from 'react-dom/server'
import CatalogRouter from '../src/CatalogRouter.jsx'

export function renderCatalog(pathname,snapshot) {
  return renderToString(<CatalogRouter pathname={pathname} snapshot={snapshot}/> )
}
