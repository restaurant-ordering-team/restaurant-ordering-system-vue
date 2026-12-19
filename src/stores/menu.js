import { ref } from 'vue'
import { menuItemApi } from '../api/menuItemApi'
import { categoryApi } from '../api/categoryApi'

const STORAGE_KEY = 'restaurant-menu-catalog'
const demoCategories = [
  { id: 'local-main', name: 'Main Course' },
  { id: 'local-appetizers', name: 'Appetizers' },
  { id: 'local-drinks', name: 'Drinks' },
  { id: 'local-desserts', name: 'Desserts' },
]
const demoItems = [
  { id: 'local-1', name: 'Truffle Mushroom Risotto', category: demoCategories[0], price: 24, preparationTime: 18, description: 'Creamy arborio rice, wild mushrooms, parmesan and shaved truffle.', isAvailable: true },
  { id: 'local-2', name: 'Grilled Atlantic Salmon', category: demoCategories[0], price: 29, preparationTime: 22, description: 'Citrus glazed salmon with seasonal greens and herbed potatoes.', isAvailable: true },
  { id: 'local-3', name: 'Wagyu Beef Burger', category: demoCategories[0], price: 26, preparationTime: 20, description: 'Wagyu patty, aged cheddar, house sauce and crisp lettuce.', isAvailable: true },
  { id: 'local-4', name: 'Burrata & Heirloom Tomato', category: demoCategories[1], price: 16, preparationTime: 10, description: 'Fresh burrata, ripe heirloom tomatoes, basil and toasted sourdough.', isAvailable: true },
  { id: 'local-5', name: 'Crispy Calamari', category: demoCategories[1], price: 14, preparationTime: 12, description: 'Lightly fried calamari with lemon and smoked paprika aioli.', isAvailable: false },
  { id: 'local-6', name: 'House Lemonade', category: demoCategories[2], price: 6, preparationTime: 3, description: 'Freshly squeezed lemons, mint and a touch of cane sugar.', isAvailable: true },
  { id: 'local-7', name: 'Chocolate Tart', category: demoCategories[3], price: 11, preparationTime: 5, description: 'Dark chocolate ganache, flaky pastry and vanilla cream.', isAvailable: true },
]

function readCache() {
  try {
    const cached = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null')
    if (Array.isArray(cached?.items) && Array.isArray(cached?.categories)) return cached
  } catch { /* Ignore invalid browser storage and use the starter menu. */ }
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
export const menuItems = ref(initialCache?.items ?? demoItems)
export const categories = ref(initialCache?.categories ?? demoCategories)
export const menuLoading = ref(false)
export const menuError = ref('')
export const menuSource = ref(initialCache ? 'local' : 'demo')

function saveCache() {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify({ items: menuItems.value, categories: categories.value })) }
  catch { /* Keep the in-memory menu usable when browser storage is unavailable. */ }
}

export async function loadMenu() {
  menuLoading.value = true
  menuError.value = ''
  try {
    const [menuResult, categoryResult] = await Promise.all([menuItemApi.getAll(), categoryApi.getAll()])
    const remoteItems = unwrap(menuResult.data)
    const remoteCategories = unwrap(categoryResult.data)
    if (remoteCategories.length) {
      const remoteNames = new Set(remoteCategories.map((category) => String(category.name || '').toLowerCase()))
      const retained = menuSource.value === 'remote' ? [] : categories.value.filter((category) => !remoteNames.has(String(category.name || '').toLowerCase()))
      categories.value = [...remoteCategories, ...retained]
    }
    if (remoteItems.length) {
      menuItems.value = remoteItems
      menuSource.value = 'remote'
    } else if (menuSource.value === 'remote') {
      menuItems.value = []
    } else if (!menuItems.value.length && menuSource.value === 'demo') {
      menuItems.value = demoItems
      categories.value = remoteCategories.length ? [...remoteCategories, ...demoCategories] : demoCategories
    }
    if (menuSource.value !== 'remote' && remoteCategories.length) {
      const categoryByName = new Map(categories.value.map((category) => [String(category.name).toLowerCase(), category]))
      menuItems.value = menuItems.value.map((item) => {
        const label = typeof item.category === 'string' ? item.category : item.category?.name
        const category = categoryByName.get(String(label || '').toLowerCase())
        return category ? { ...item, category, categoryId: category.id ?? category._id } : item
      })
    }
    saveCache()
  } catch (error) {
    if (!menuItems.value.length) menuError.value = error.response?.data?.message || 'We couldn’t load the menu. Please try again.'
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
