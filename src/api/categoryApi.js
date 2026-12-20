import api from './axios'

export const categoryApi = {
  getAll() { return api.get('/categories') },
  getManage() { return api.get('/categories/manage') },
  create(category) { return api.post('/categories', toFormData(category), { headers: { 'Content-Type': 'multipart/form-data' } }) },
  update(id, category) { return api.put(`/categories/${id}`, toFormData(category), { headers: { 'Content-Type': 'multipart/form-data' } }) },
  delete(id) { return api.delete(`/categories/${id}`) },
}

function toFormData(category) {
  const form = new FormData()
  Object.entries(category).forEach(([key, value]) => {
    if (value !== undefined && value !== null && key !== 'iconFile') form.append(key, value)
  })
  if (category.iconFile) form.append('icon', category.iconFile)
  return form
}
