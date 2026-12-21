import { ref } from 'vue'
import { getCategories, getMenuItems } from '../data/localData'

export const menuItems = ref(getMenuItems())
export const categories = ref(getCategories())
export const menuLoading = ref(false)
export const menuError = ref('')

export async function loadMenu() {
  menuLoading.value = true
  menuError.value = ''
  try {
    menuItems.value = getMenuItems()
    categories.value = getCategories()
  } catch {
    menuError.value = 'We couldn’t load the menu. Please try again.'
  } finally {
    menuLoading.value = false
  }
}
