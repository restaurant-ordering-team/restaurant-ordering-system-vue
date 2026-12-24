import api from './axios'

export const orderItemApi = {
  updateStatus(orderId, itemId, data) { return api.patch(`/orders/${orderId}/items/${itemId}/status`, data) },
  cancel(orderId, itemId, data) { return api.patch(`/orders/${orderId}/items/${itemId}/cancel`, data) },
}
