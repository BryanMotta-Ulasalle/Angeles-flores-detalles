import React from 'react'
import { images } from './data.js'
import { resolvePhoto, responsivePhoto } from './cloudinary.js'

export default function Photo({ image, alt = '', className = '', priority = false, sizes = '(max-width: 760px) calc((100vw - 38px) / 2), (max-width: 1100px) calc((100vw - 104px - 64px) / 3), 392px' }) {
  const asset = resolvePhoto(image, images)
  if (!asset) return <img className={className} src="/media/pendiente.svg" alt={alt} />
  const [width, height] = asset.size
  const [x, y, w, h] = asset.crop
  const responsive = responsivePhoto(asset)
  return <div className={'photo-crop ' + className} style={{ aspectRatio: `${w}/${h}` }}>
    <img src={responsive.src ?? asset.src} srcSet={responsive.srcSet} sizes={responsive.srcSet ? sizes : undefined} alt={alt} loading={priority ? 'eager' : 'lazy'} fetchPriority={priority ? 'high' : 'auto'} decoding="async" width={width} height={height}
      style={{ width: `${width / w * 100}%`, height: `${height / h * 100}%`, left: `${-x / w * 100}%`, top: `${-y / h * 100}%`, ...(asset.remote ? { objectFit: 'contain' } : {}) }}
      onError={event => {
        const img = event.currentTarget
        img.removeAttribute('srcset'); img.removeAttribute('sizes')
        if (img.dataset.originalTried !== 'yes') { img.dataset.originalTried = 'yes'; img.src = asset.src; return }
        img.style.cssText = 'width:100%;height:100%;left:0;top:0'; img.onerror = null; img.src = '/media/pendiente.svg'
      }} />
  </div>
}
