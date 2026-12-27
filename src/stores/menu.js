import { ref } from 'vue'
import { menuItemApi } from '../api/menuItemApi'
import { categoryApi } from '../api/categoryApi'

const STORAGE_KEY = 'restaurant-menu-catalog'
function readCache() {
  try {
    const cached = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null')
    if (Array.isArray(cached?.items) && Array.isArray(cached?.categories)) return cached
  } catch { /* Ignore invalid browser storage and wait for the API menu. */ }
  return null
}
function unwrap(value) {
  let current = value
  for (let depth = 0; depth < 5; depth += 1) {
    if (Array.isArray(current)) return current
    if (!current || typeof current !== 'object') return []
    current = current.content ?? current.items ?? current.menuItems ?? current.categories ?? current.data ?? current.results
  }
  return Array.isArray(current) ? current : []
}

const initialCache = readCache()
export const menuItems = ref(initialCache?.items ?? [])
export const categories = ref(initialCache?.categories ?? [])
export const menuLoading = ref(!initialCache)
export const menuError = ref('')
export const menuSource = ref(initialCache ? 'local' : 'loading')

function saveCache() {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify({ items: menuItems.value, categories: categories.value })) }
  catch { /* Keep the in-memory menu usable when browser storage is unavailable. */ }
}

export async function loadMenu({ includeUnavailable = false } = {}) {
  menuLoading.value = true
  menuError.value = ''
  try {
    const [menuResult, categoryResult] = await Promise.allSettled([
      menuItemApi.getAll(includeUnavailable ? { includeUnavailable: true } : {}),
      categoryApi.getAll(),
    ])
    if (menuResult.status === 'rejected') throw menuResult.reason
    const remoteItems = unwrap(menuResult.value.data)
    const remoteCategories = categoryResult.status === 'fulfilled' ? unwrap(categoryResult.value.data) : []
    const categoryById = new Map(remoteCategories.map(category => [String(category.id ?? category._id), category]))
    menuItems.value = remoteItems.map(item => ({
      ...item,
      category: item.category || categoryById.get(String(item.categoryId)) || { name: item.categoryName },
      available: item.isAvailable,
    }))
    categories.value = remoteCategories.length
      ? remoteCategories
      : [...new Map(menuItems.value
          .map(item => item.category)
          .filter(category => category && category.name)
          .map(category => [String(category.id ?? category._id ?? category.name).toLowerCase(), category])).values()]
    menuSource.value = 'remote'
    menuError.value = ''
    saveCache()
  } catch (error) {
    menuError.value = error.response?.data?.message || 'We couldn’t load the menu. Please try again.'
  } finally { menuLoading.value = false }
}

export function saveMenuItemLocally(item) {
  const index = menuItems.value.findIndex((entry) => String(entry.id ?? entry._id) === String(item.id ?? item._id))
  if (index < 0) menuItems.value.unshift(item)
  else menuItems.value.splice(index, 1, item)
  menuSource.value = 'local'
  menuError.value = ''
  saveCache()
}

export function deleteMenuItemLocally(id) {
  menuItems.value = menuItems.value.filter((entry) => String(entry.id ?? entry._id) !== String(id))
  menuSource.value = 'local'
  saveCache()
}
