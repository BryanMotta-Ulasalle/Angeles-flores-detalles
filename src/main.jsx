import React from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import '@fontsource-variable/dm-sans'
import './styles.css'
import './angeles.css'
import CatalogRouter from './CatalogRouter.jsx'

const root = document.getElementById('root')
const snapshotElement = document.getElementById('catalog-snapshot')
const snapshot = snapshotElement ? JSON.parse(snapshotElement.textContent) : null
const pathname = window.location.pathname.replace(/\/+$/, '') + '/'
const app = <CatalogRouter pathname={pathname} snapshot={snapshot}/>
if (snapshotElement) hydrateRoot(root, app)
else createRoot(root).render(app)
