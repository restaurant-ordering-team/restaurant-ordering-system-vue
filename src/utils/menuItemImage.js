import salmon from '../assets/hero-dish.webp'
import risotto from '../assets/hero-risotto.webp'
import ribeye from '../assets/hero-steak.webp'

function resolveImageUrl(value) {
  const url = String(value || '').trim()
  if (!url || /^(https?:|data:|blob:)/i.test(url)) return url

  const apiBase = String(import.meta.env.VITE_API_BASE_URL || '/api').trim()
  if (/^https?:\/\//i.test(apiBase)) {
    try {
      return new URL(url, new URL(apiBase).origin).toString()
    } catch {
      return url
    }
  }
  return url
}

export function menuItemImage(item) {
  const primaryImage = item?.images?.find((image) => image.primaryImage || image.primary)
  const uploaded = item?.imageUrl || item?.image || item?.imagePath || primaryImage?.imageUrl || primaryImage?.url
  if (uploaded) return resolveImageUrl(uploaded)

  const name = String(item?.name || '').toLowerCase()
  if (name.includes('risotto') || name.includes('mushroom')) return risotto
  if (name.includes('salmon')) return salmon
  if (name.includes('ribeye') || name.includes('steak')) return ribeye
  return ''
}
