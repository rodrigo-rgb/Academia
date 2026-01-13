import axios from 'axios'

const API_URL = 'http://localhost:5182/api'

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json'
  }
})

// Interceptor para agregar token a las peticiones
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => Promise.reject(error)
)

// Interceptor para manejar respuestas de error
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token')
      localStorage.removeItem('user')
      window.location.href = '/login'
    }
    return Promise.reject(error)
  }
)

// Auth Services
export const authService = {
  login: (credentials) => api.post('/account/login', credentials),
  register: (userData) => api.post('/account/register', userData),
  addRole: (roleData) => api.post('/account/addrole', roleData),
  getProfile: () => api.get('/account/profile'),
  getUsers: () => api.get('/account/users'),
  getUsersForAlumnos: () => api.get('/account/users/alumnos'),
  getUsersForMentores: () => api.get('/account/users/mentores'),
  changePassword: (data) => api.post('/account/change-password', data)
}

// Escuelas Services
export const escuelasService = {
  getAll: () => api.get('/escuelas'),
  getById: (id) => api.get(`/escuelas/${id}`),
  create: (data) => api.post('/escuelas', data),
  update: (id, data) => api.patch(`/escuelas/${id}`, data),
  delete: (id) => api.delete(`/escuelas/${id}`)
}

// Alumnos Services
export const alumnosService = {
  getAll: () => api.get('/alumnos'),
  getById: (id) => api.get(`/alumnos/${id}`),
  create: (data) => api.post('/alumnos', data),
  update: (id, data) => api.put(`/alumnos/${id}`, data),
  delete: (id) => api.delete(`/alumnos/${id}`)
}

// Mentores Services
export const mentoresService = {
  getAll: () => api.get('/mentores'),
  getById: (id) => api.get(`/mentores/${id}`),
  create: (data) => api.post('/mentores', data),
  update: (id, data) => api.put(`/mentores/${id}`, data),
  delete: (id) => api.delete(`/mentores/${id}`)
}

// Cursos Services
export const cursosService = {
  getAll: () => api.get('/cursos'),
  getById: (id) => api.get(`/cursos/${id}`),
  create: (data) => api.post('/cursos', data),
  update: (id, data) => api.patch(`/cursos/${id}`, data),
  delete: (id) => api.delete(`/cursos/${id}`)
}

// Sesiones Services
export const sesionesService = {
  getAll: () => api.get('/sesiones'),
  getById: (id) => api.get(`/sesiones/${id}`),
  create: (data) => api.post('/sesiones', data),
  update: (id, data) => api.patch(`/sesiones/${id}`, data),
  delete: (id) => api.delete(`/sesiones/${id}`)
}

// Actividades Services
export const actividadesService = {
  getAll: () => api.get('/actividades'),
  getById: (id) => api.get(`/actividades/${id}`),
  getByCurso: (cursoId) => api.get(`/actividades/curso/${cursoId}`),
  create: (data) => api.post('/actividades', data),
  update: (id, data) => api.patch(`/actividades/${id}`, data),
  delete: (id) => api.delete(`/actividades/${id}`)
}

// Inscripciones Services
export const inscripcionesService = {
  getAll: () => api.get('/inscripciones'),
  getById: (id) => api.get(`/inscripciones/${id}`),
  create: (data) => api.post('/inscripciones', data),
  update: (id, data) => api.patch(`/inscripciones/${id}`, data),
  delete: (id) => api.delete(`/inscripciones/${id}`)
}

// Asistencias Services
export const asistenciasService = {
  getAll: () => api.get('/asistencias'),
  getById: (id) => api.get(`/asistencias/${id}`),
  create: (data) => api.post('/asistencias', data),
  update: (id, data) => api.patch(`/asistencias/${id}`, data),
  delete: (id) => api.delete(`/asistencias/${id}`)
}

// Entregas Services
export const entregasService = {
  getAll: () => api.get('/entregas'),
  getById: (id) => api.get(`/entregas/${id}`),
  create: (data) => api.post('/entregas', data),
  update: (id, data) => api.patch(`/entregas/${id}`, data),
  delete: (id) => api.delete(`/entregas/${id}`)
}

export default api
