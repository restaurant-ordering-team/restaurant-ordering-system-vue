import api from './axios'

export const userApi = {
  getAll() { return api.get('/users') },
  create(user) { return api.post('/users', user) },
  update(id, user) { return api.put(`/users/${id}`, user) },
  updateRole(id, role) { return api.patch(`/users/${id}/role`, null, { params: { role } }) },
  setEnabled(id, enabled) { return api.patch(`/users/${id}/enabled`, null, { params: { enabled } }) },
  unlock(id) { return api.patch(`/users/${id}/unlock`) },
  delete(id) { return api.delete(`/users/${id}`) },
}
