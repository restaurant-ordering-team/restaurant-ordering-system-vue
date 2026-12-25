import salmon from '../assets/hero-dish.jpg'
import risotto from '../assets/hero-risotto.jpg'
import ribeye from '../assets/hero-steak.jpg'

export function menuItemImage(item) {
  const primaryImage = item?.images?.find((image) => image.primaryImage || image.primary)
  const uploaded = item?.imageUrl || item?.image || item?.imagePath || primaryImage?.imageUrl || primaryImage?.url
  if (uploaded) return uploaded

  const name = String(item?.name || '').toLowerCase()
  if (name.includes('risotto') || name.includes('mushroom')) return risotto
  if (name.includes('salmon')) return salmon
  if (name.includes('ribeye') || name.includes('steak')) return ribeye
  return ''
}
