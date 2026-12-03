import { useEffect, useState } from 'react'

const VIEWS = ['front', 'detail', 'folded']
const cache = new Map()

export function productPhotoBase(slug, color, variant = 0) {
  if (!slug || !color) return null
  const view = VIEWS[variant] || 'front'
  return `/photos/products/${slug}/${color.toLowerCase()}-${view}`
}

export function useExistingPhoto(basePath) {
  const [src, setSrc] = useState(() => (basePath && cache.has(basePath) ? cache.get(basePath) : null))

  useEffect(() => {
    if (!basePath) {
      setSrc(null)
      return undefined
    }
    if (cache.has(basePath)) {
      setSrc(cache.get(basePath))
      return undefined
    }

    let cancelled = false
    const candidates = /\.(jpe?g|webp|png)$/i.test(basePath)
      ? [basePath]
      : [`${basePath}.jpg`, `${basePath}.webp`]

    function probe(index) {
      if (cancelled) return
      if (index >= candidates.length) {
        cache.set(basePath, null)
        setSrc(null)
        return
      }
      const img = new Image()
      img.onload = () => {
        if (cancelled) return
        cache.set(basePath, candidates[index])
        setSrc(candidates[index])
      }
      img.onerror = () => probe(index + 1)
      img.src = candidates[index]
    }

    probe(0)
    return () => {
      cancelled = true
    }
  }, [basePath])

  return src
}
