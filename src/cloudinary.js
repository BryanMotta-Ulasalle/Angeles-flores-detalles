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
