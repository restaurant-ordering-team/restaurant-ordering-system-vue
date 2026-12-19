import { computed, ref, watch } from 'vue'

const STORAGE_KEY = 'restaurant-cart'
const MAX_QUANTITY = 99

function normalizeRow(row) {
  if (!row || typeof row !== 'object') return null
  const id = row.id ?? row._id
  const name = String(row.name || '').trim()
  const price = Number(row.price)
  const quantity = Math.floor(Number(row.quantity))
  if (id == null || String(id).trim() === '' || !name || !Number.isFinite(price) || price < 0 || !Number.isFinite(quantity) || quantity < 1) return null
  return {
    id,
    name,
    description: String(row.description || ''),
    price,
    image: String(row.image || row.imageUrl || row.imagePath || ''),
    quantity: Math.min(quantity, MAX_QUANTITY),
  }
}

function readCart() {
  try {
    const stored = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]')
    return Array.isArray(stored) ? stored.map(normalizeRow).filter(Boolean) : []
  } catch {
    return []
  }
}

const items = ref(readCart())
watch(items, value => {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(value)) } catch { /* Storage may be unavailable or full. */ }
}, { deep: true })

export function useCartStore() {
  const count = computed(() => items.value.reduce((sum, row) => sum + row.quantity, 0))
  const subtotal = computed(() => items.value.reduce((sum, row) => sum + row.price * row.quantity, 0))

  function add(item, quantity = 1) {
    if (!item || item.available === false || item.isAvailable === false) return false
    const row = normalizeRow({ ...item, quantity })
    if (!row) return false
    const found = items.value.find(existing => String(existing.id) === String(row.id))
    if (found) {
      found.name = row.name
      found.description = row.description
      found.price = row.price
      found.image = row.image || found.image
      found.quantity = Math.min(MAX_QUANTITY, found.quantity + row.quantity)
    } else {
      items.value.push(row)
    }
    return true
  }

  function setQuantity(id, quantity) {
    const row = items.value.find(item => String(item.id) === String(id))
    if (!row) return
    const value = Number(quantity)
    if (!Number.isFinite(value) || value < 1) return remove(id)
    row.quantity = Math.min(MAX_QUANTITY, Math.floor(value))
  }

  function remove(id) { items.value = items.value.filter(row => String(row.id) !== String(id)) }
  function clear() { items.value = [] }

  return { items, count, subtotal, add, setQuantity, remove, clear }
}
