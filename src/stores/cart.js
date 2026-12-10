import { computed, ref, watch } from 'vue'

const STORAGE_KEY = 'restaurant-cart'
function readCart() {
  try { return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]') } catch { return [] }
}
const items = ref(readCart())
watch(items, value => localStorage.setItem(STORAGE_KEY, JSON.stringify(value)), { deep: true })

export function useCartStore() {
  const count = computed(() => items.value.reduce((sum, row) => sum + row.quantity, 0))
  const subtotal = computed(() => items.value.reduce((sum, row) => sum + Number(row.price || 0) * row.quantity, 0))
  function add(item, quantity = 1) {
    const id = item.id ?? item._id
    const found = items.value.find(row => String(row.id) === String(id))
    if (found) found.quantity += quantity
    else items.value.push({ id, name: item.name, description: item.description, price: Number(item.price || 0), image: item.imageUrl || item.image || item.imagePath || '', quantity })
  }
  function setQuantity(id, quantity) {
    const row = items.value.find(item => String(item.id) === String(id))
    if (!row) return
    if (quantity < 1) remove(id)
    else row.quantity = quantity
  }
  function remove(id) { items.value = items.value.filter(row => String(row.id) !== String(id)) }
  function clear() { items.value = [] }
  return { items, count, subtotal, add, setQuantity, remove, clear }
}
