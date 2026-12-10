import api from './axios'

export const orderApi = {
  getAll(params = {}) { return api.get('/orders', { params }) },
  getById(id) { return api.get(`/orders/${id}`) },
  create(order) { return api.post('/orders', order) },
}
