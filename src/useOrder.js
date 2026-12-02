import { useEffect, useRef, useState } from 'react'
import { demoMode } from './data.js'
import { testWhatsApp } from './config.js'
import { orderMessage, priceCents, resolveItems, whatsappLink } from './content.js'

export function cleanQuantities(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return {}
  return Object.fromEntries(Object.entries(value).filter(([id,amount]) => /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(id) && Number.isInteger(amount) && amount > 0 && amount <= 99))
}
export function changeQuantity(current, products, id, delta) {
  const product=products.find(p=>p.id===id)
  if (delta>0 && (!product || product.disponible!=='SI' || product.visible!=='SI')) return current
  const next={...current,[id]:Math.max(0,Math.min(99,(current[id]??0)+delta))}
  if(!next[id]) delete next[id]
  return next
}
const emptyDetails={modalidad:'Delivery',fecha:'',dedicatoria:'',notas:''}
export function useOrder(products,business) {
  const [quantities,setQuantities]=useState({})
  const [ready,setReady]=useState(false)
  const [details,setDetails]=useState(emptyDetails)
  const [preview,setPreview]=useState(false)
  const [announcement,setAnnouncement]=useState('')
  const [orderWarning,setOrderWarning]=useState('')
  const dialog=useRef(null),closeButton=useRef(null),previous=useRef(new Map(products.map(p=>[p.id,p])))
  useEffect(()=>{
    try {
      setQuantities(cleanQuantities(JSON.parse(sessionStorage.getItem('angeles:pedido')||'{}')))
      const stored=JSON.parse(sessionStorage.getItem('angeles:pedido-detalles')||'{}')
      setDetails({...emptyDetails,...Object.fromEntries(Object.entries(emptyDetails).map(([key,value])=>[key,typeof stored?.[key]==='string'?stored[key].slice(0,key==='notas'?300:key==='dedicatoria'?240:30):value]))})
    } catch { /* El almacenamiento es opcional. */ }
    setReady(true)
  },[])
  useEffect(()=>{
    if(!ready)return
    try { sessionStorage.setItem('angeles:pedido',JSON.stringify(quantities));sessionStorage.setItem('angeles:pedido-detalles',JSON.stringify(details)) }catch { /* El pedido sigue funcionando sin almacenamiento. */ }
  },[quantities,details,ready])
  const items=resolveItems(quantities,products,previous.current)
  const included=items.filter(item=>!item.excluded)
  const count=items.reduce((sum,item)=>sum+item.quantity,0)
  const subtotal=included.reduce((sum,item)=>sum+(item.consultar_precio==='NO'?priceCents(item.precio)*item.quantity:0),0)
  const hasCustom=included.some(item=>item.consultar_precio==='SI')
  const message=(demoMode?'[PRUEBA · PROPUESTA ÁNGELES]\n\n':'')+orderMessage(business,items,details)
  const whatsappUrl=whatsappLink(demoMode?testWhatsApp:business.whatsapp,message)
  useEffect(()=>{
    if(items.some(item=>{const old=previous.current.get(item.id);return old&&(item.excluded||old.precio!==item.precio||old.consultar_precio!==item.consultar_precio)}))setOrderWarning('El catálogo cambió. Revisa los importes y los productos que ya no están disponibles.')
    for(const product of products)previous.current.set(product.id,product)
  },[products,quantities])
  function change(id,delta){
    const product=products.find(p=>p.id===id)
    setQuantities(current=>changeQuantity(current,products,id,delta))
    setPreview(false)
    if(delta>0&&product?.disponible==='SI')setAnnouncement(product.nombre+' agregado a tu pedido.')
  }
  function openOrder(){setPreview(false);dialog.current?.showModal()}
  function updateDetail(key,value){setDetails(current=>({...current,[key]:value}));setPreview(false)}
  return {quantities,count,details,preview,setPreview,announcement,orderWarning,dialog,closeButton,items,included,subtotal,hasCustom,message,whatsappUrl,change,openOrder,updateDetail}
}
