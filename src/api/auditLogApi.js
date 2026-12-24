import api from './axios'

export const auditLogApi = {
  search(params = {}) { return api.get('/audit-logs', { params }) },
}
