import api from './axios'

export const orderApi = {
  async getAll(params = {}) {
    if (params.sessionId) return api.get(`/orders/session/${params.sessionId}`)
    const sessionsResponse = await api.get('/dining-sessions')
    const sessions = Array.isArray(sessionsResponse.data) ? sessionsResponse.data : []
    if (!sessions.length) return { ...sessionsResponse, data: [] }
    const results = await Promise.allSettled(sessions.map(session => api.get(`/orders/session/${session.id}`)))
    const orders = results
      .filter(r => r.status === 'fulfilled')
      .flatMap(r => (Array.isArray(r.value.data) ? r.value.data : []))
    return { ...sessionsResponse, data: orders }
  },
  getMine(sessionId) { return this.getAll({ sessionId }) },
  getById(id) { return api.get(`/orders/${id}`) },
  create(order) { return api.post('/orders', order) },
  updateStatus(id, status) { return api.patch(`/orders/${id}/status`, null, { params: { status } }) },
  updateItemStatus(orderId, itemId, data) { return api.patch(`/orders/${orderId}/items/${itemId}/status`, data) },
  cancelItem(orderId, itemId, data) { return api.patch(`/orders/${orderId}/items/${itemId}/cancel`, data) },
}
