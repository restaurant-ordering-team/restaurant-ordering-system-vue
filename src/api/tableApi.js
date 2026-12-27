import api from './axios'

export const tableApi = {
  getAll(params = {}) { return api.get('/tables', { params }) },
  getPublicAll() { return api.get('/tables/public') },
  create(data) { return api.post('/tables', data) },
  openSession(data) { return api.post('/dining-sessions', data) },
  getSessions(params = {}) { return api.get('/dining-sessions', { params }) },
  getSession(id) { return api.get(`/dining-sessions/${id}`) },
  billSession(id, data) { return api.post(`/dining-sessions/${id}/bill`, data) },
  closeSession(id, closedBy) { return api.post(`/dining-sessions/${id}/close`, null, { params: { closedBy } }) },
}
