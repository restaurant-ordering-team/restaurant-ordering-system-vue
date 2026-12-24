import api from './axios'

export const userApi = {
  getAll() { return api.get('/users') },
  getById(id) { return api.get(`/users/${id}`) },
  getMe() { return api.get('/users/me') },
  create(user) { return api.post('/users', user) },
  update(id, user) { return api.put(`/users/${id}`, user) },
  updateProfile(id, profile) { return api.patch(`/users/${id}/profile`, profile) },
  updateProfilePicture(id, file) {
    const form = new FormData()
    form.append('file', file)
    return api.put(`/users/${id}/profile-picture`, form, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })
  },
  updateRole(id, role) { return api.patch(`/users/${id}/role`, null, { params: { role } }) },
  setEnabled(id, enabled) { return api.patch(`/users/${id}/enabled`, null, { params: { enabled } }) },
  unlock(id) { return api.patch(`/users/${id}/unlock`) },
  delete(id) { return api.delete(`/users/${id}`) },
}
