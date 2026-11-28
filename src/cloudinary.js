// Solo enlaces de entrega de imágenes públicas; nunca claves ni enlaces del panel.
export function isCloudinaryImage(value) {
  if (typeof value !== 'string' || value.length > 2048 || /\s/.test(value)) return false
  try {
    const url = new URL(value)
    return url.protocol === 'https:' && url.hostname === 'res.cloudinary.com' &&
      !url.username && !url.password && !url.port && !url.hash &&
      /^\/[a-zA-Z0-9_-]+\/image\/upload\/.+/.test(url.pathname)
  } catch { return false }
}

export function resolvePhoto(image, images) {
  if (isCloudinaryImage(image)) return { src: image, size: [1122, 1402], crop: [0, 0, 1122, 1402], remote: true }
  return images[image] ?? null
}

// Keep the catalog URL intact; optimize only delivery in the browser.
export function responsivePhoto(asset) {
  const widths = [320, 640, 960, 1120]
  if (asset.remote) {
    // Signed and already transformed URLs retain their supplied delivery rules.
    const url = new URL(asset.src)
    const rest = url.pathname.split('/image/upload/')[1]
    const first = rest.split('/')[0]
    if (/^s--/.test(first) || first.includes(',' ) || /^(?:f|q|w|h|c|t)_/.test(first)) return {}
    const atWidth = width => asset.src.replace('/image/upload/', `/image/upload/c_limit,w_${width}/f_auto/q_auto/`)
    return { src: atWidth(640), srcSet: widths.map(w => `${atWidth(w)} ${w}w`).join(', ') }
  }
  if (/-hd\.webp$/.test(asset.src)) {
    const atWidth = width => asset.src.replace('.webp', `-${width}.webp`)
    return { src: atWidth(640), srcSet: [320, 640, 960].map(w => `${atWidth(w)} ${w}w`).concat(`${asset.src} ${asset.size[0]}w`).join(', ') }
  }
  return {}
}
