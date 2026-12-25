import api from './axios'

export const contactApi = {
  submit(message) { return api.post('/contact', message) },
  getAll() { return api.get('/contact') },
  updateStatus(id, status) {
    return api.patch(`/contact/${id}/status`, null, { params: { status } })
  },
}
