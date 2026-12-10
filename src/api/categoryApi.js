import api from './axios'

export const categoryApi = {
  getAll() { return api.get('/categories') },
}
