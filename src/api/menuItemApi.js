import api from './axios'

export const menuItemApi = {
  getAll(params = {}) { return api.get('/menu-items', { params }) },
  getById(id) { return api.get(`/menu-items/${id}`) },
  create(data, images = []) {
    const form = new FormData()
    form.append('data', new Blob([JSON.stringify(data)], { type: 'application/json' }))
    images.forEach(image => form.append('images', image))
    // Let the browser add the multipart boundary required by the server.
    return api.post('/menu-items', form, { headers: { 'Content-Type': 'multipart/form-data' } })
  },
  update(id, data) { return api.put(`/menu-items/${id}`, data) },
  delete(id) { return api.delete(`/menu-items/${id}`) },
}
