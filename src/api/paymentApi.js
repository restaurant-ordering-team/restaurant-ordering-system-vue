import api from './axios'

export const paymentApi = {
  create(payment) { return api.post('/payments', payment) },
  getBySession(sessionId) { return api.get(`/payments/session/${sessionId}`) },
}
