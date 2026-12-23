import api from './axios'

export const settingsApi = {
  getAll() { return api.get('/settings') },
  getByKey(key) { return api.get(`/settings/${encodeURIComponent(key)}`) },
  save(setting) { return api.put('/settings', setting) },
  delete(key) { return api.delete(`/settings/${encodeURIComponent(key)}`) },
}
