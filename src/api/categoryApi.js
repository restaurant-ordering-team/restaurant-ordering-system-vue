import api from './axios'

function toCategoryFormData(category) {
  const payload = {
    name: String(category.name || '').trim(),
  }
  if (category.sortOrder !== undefined && category.sortOrder !== null) {
    payload.sortOrder = Math.max(0, Number(category.sortOrder) || 0)
  }
  if (category.isActive !== undefined && category.isActive !== null) {
    payload.isActive = Boolean(category.isActive)
  } else if (category.active !== undefined && category.active !== null) {
    payload.isActive = Boolean(category.active)
  }

  const form = new FormData()
  // OpenAPI requires part name "request" as application/json Blob
  form.append('request', new Blob([JSON.stringify(payload)], { type: 'application/json' }))
  if (category.iconFile instanceof File || category.iconFile instanceof Blob) {
    form.append('icon', category.iconFile)
  }
  return form
}

export const categoryApi = {
  getAll() { return api.get('/categories') },
  getManage() { return api.get('/categories/manage') },
  getById(id) { return api.get(`/categories/${id}`) },
  create(category) {
    return api.post('/categories', toCategoryFormData(category), {
      headers: { 'Content-Type': 'multipart/form-data' },
    })
  },
  update(id, category) {
    return api.put(`/categories/${id}`, toCategoryFormData(category), {
      headers: { 'Content-Type': 'multipart/form-data' },
    })
  },
  delete(id) { return api.delete(`/categories/${id}`) },
}
