import api from './axios'

export const menuImageApi = {
  add(itemId, images) {
    const form = new FormData()
    images.forEach(image => form.append('images', image))
    // Let the browser add the multipart boundary required by the server.
    return api.post(`/menu-items/${itemId}/images`, form, { headers: { 'Content-Type': 'multipart/form-data' } })
  },
  setPrimary(itemId, imageId) { return api.patch(`/menu-items/${itemId}/images/${imageId}/primary`) },
  delete(itemId, imageId) { return api.delete(`/menu-items/${itemId}/images/${imageId}`) },
}
