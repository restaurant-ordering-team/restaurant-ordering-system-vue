import api, { unwrapApiCollection } from './axios'

function sessionId(session) {
  return session?.id ?? session?._id ?? session?.sessionId ?? session?.diningSessionId
}

function orderKey(order) {
  const id = order?.id ?? order?._id ?? order?.orderNumber
  return id == null ? null : String(id)
}

export const orderApi = {
  async getAll(params = {}) {
    if (params.sessionId != null && params.sessionId !== '') {
      return api.get(`/orders/session/${encodeURIComponent(params.sessionId)}`)
    }

    const sessionsResponse = await api.get('/dining-sessions')
    const sessions = unwrapApiCollection(sessionsResponse.data, ['content', 'sessions', 'items', 'results', 'data'])
    const ids = [...new Set(sessions.map(sessionId).filter(id => id != null && id !== '').map(String))]
    if (!ids.length) return { ...sessionsResponse, data: [] }
    const sessionsById = new Map(sessions.map(session => [String(sessionId(session)), session]))

    // Return an error if a session request fails so staff screens never show a misleading partial order list.
    const responses = await Promise.all(ids.map(id => api.get(`/orders/session/${encodeURIComponent(id)}`)))
    const allOrders = responses.flatMap(response =>
      unwrapApiCollection(response.data, ['content', 'orders', 'items', 'results', 'data'])
    ).map(order => ({
      ...order,
      session: order.session || order.diningSession || sessionsById.get(String(order.sessionId ?? order.diningSessionId)),
    }))
    const seen = new Set()
    const orders = allOrders.filter(order => {
      const key = orderKey(order)
      if (key == null) return true
      if (seen.has(key)) return false
      seen.add(key)
      return true
    })
    return { ...sessionsResponse, data: orders }
  },
  getMine() { return api.get('/orders/mine') },
  getById(id) { return api.get(`/orders/${id}`) },
  create(order) { return api.post('/orders', order) },
  updateStatus(id, status) { return api.patch(`/orders/${id}/status`, null, { params: { status } }) },
  updateItemStatus(orderId, itemId, data) { return api.patch(`/orders/${orderId}/items/${itemId}/status`, data) },
  cancelItem(orderId, itemId, data) { return api.patch(`/orders/${orderId}/items/${itemId}/cancel`, data) },
}
