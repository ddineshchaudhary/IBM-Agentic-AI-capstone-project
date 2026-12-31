import axios from 'axios'

const api = axios.create({
  baseURL: '/api',
  headers: { 'Content-Type': 'application/json' }
})

// Always attach the saved JWT (unless the caller already set one)
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('bookworm_token')
  if (token && !config.headers.Authorization) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

// If the token is really expired/invalid, clear the session and go to login.
// A 403 can also be a plain server error, so confirm with /user/profile first.
const forceLogout = () => {
  localStorage.removeItem('bookworm_token')
  localStorage.removeItem('bookworm_user')
  window.location.href = '/login'
}

api.interceptors.response.use(
  (res) => res,
  async (error) => {
    const status = error.response?.status
    const token = localStorage.getItem('bookworm_token')
    const isAuthCall = error.config?.url?.startsWith('/auth')
    if ((status === 401 || status === 403) && token && !isAuthCall) {
      try {
        await axios.get('/api/user/profile', { headers: { Authorization: `Bearer ${token}` } })
      } catch (e) {
        const s = e.response?.status
        if (s === 401 || s === 403) forceLogout()
      }
    }
    return Promise.reject(error)
  }
)

export default api
