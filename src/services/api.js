import axios from 'axios'
import router from '@/router'

const api = axios.create({
  baseURL: '/api',
  timeout: 10_000,
  headers: { 'Content-Type': 'application/json' },
})

// ── Request: adjuntar token JWT ──────────────────────────────
api.interceptors.request.use(config => {
  const token = localStorage.getItem('sigat_token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

// ── Response: manejar 401 ────────────────────────────────────
api.interceptors.response.use(
  res => res,
  err => {
    if (err.response?.status === 401) {
      localStorage.removeItem('sigat_token')
      localStorage.removeItem('sigat_user')
      router.push('/login')
    }
    return Promise.reject(err)
  }
)

export default api
