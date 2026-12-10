import { ref } from 'vue'
import { menuItemApi } from '../api/menuItemApi'
import { categoryApi } from '../api/categoryApi'

export const menuItems = ref([])
export const categories = ref([])
export const menuLoading = ref(false)
export const menuError = ref('')

function unwrap(value) { return Array.isArray(value) ? value : value?.content || value?.items || value?.data || [] }
export async function loadMenu() {
  menuLoading.value = true
  menuError.value = ''
  try {
    const [menuResult, categoryResult] = await Promise.all([menuItemApi.getAll(), categoryApi.getAll()])
    menuItems.value = unwrap(menuResult.data)
    categories.value = unwrap(categoryResult.data)
  } catch (error) {
    menuError.value = error.response?.data?.message || 'We couldn’t load the menu. Please try again.'
  } finally { menuLoading.value = false }
}
