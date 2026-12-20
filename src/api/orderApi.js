import api from './axios'

export const orderApi = {
  async getAll(params = {}) {
    if (params.sessionId) return api.get(`/orders/session/${params.sessionId}`)
    const sessionsResponse = await api.get('/dining-sessions')
    const sessions = Array.isArray(sessionsResponse.data) ? sessionsResponse.data : []
    const responses = await Promise.all(sessions.map(session => api.get(`/orders/session/${session.id}`)))
    return { ...sessionsResponse, data: responses.flatMap(response => Array.isArray(response.data) ? response.data : []) }
  },
  getMine(sessionId) { return this.getAll({ sessionId }) },
  getById(id) { return api.get(`/orders/${id}`) },
  create(order) { return api.post('/orders', order) },
  updateStatus(id, status) { return api.patch(`/orders/${id}/status`, null, { params: { status } }) },
}
