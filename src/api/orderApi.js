import api from './axios'

export const orderApi = {
  getAll(params = {}) { return api.get('/orders', { params }) },
  getMine() { return api.get('/orders/mine') },
  getById(id) { return api.get(`/orders/${id}`) },
  create(order) { return api.post('/orders', order) },
  updateStatus(id, status) { return api.patch(`/orders/${id}/status`, null, { params: { status } }) },
}
