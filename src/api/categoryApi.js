import api from './axios'

export const categoryApi = {
  getAll() { return api.get('/categories') },
  getManage() { return api.get('/categories/manage') },
  create(category) { return api.post('/categories', category) },
  update(id, category) { return api.put(`/categories/${id}`, category) },
  delete(id) { return api.delete(`/categories/${id}`) },
}
