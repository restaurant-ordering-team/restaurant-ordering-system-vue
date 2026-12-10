import api from './axios'

export const menuItemApi = {
  getAll(params = {}) { return api.get('/menu-items', { params }) },
  getById(id) { return api.get(`/menu-items/${id}`) },
}
