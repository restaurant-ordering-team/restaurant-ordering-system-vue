import api from './axios'

export const addressApi = {
  getAll() { return api.get('/address') },
  getById(id) { return api.get(`/address/${id}`) },
  create(data) { return api.post('/address', data) },
  update(id, data) { return api.put(`/address/${id}`, data) },
  delete(id) { return api.delete(`/address/${id}`) },
}
