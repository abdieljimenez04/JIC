import axios from 'axios';

const API_URL = 'http://localhost:5000/api';

// Crear instancia de axios
const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Interceptor para agregar token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Funciones del API
export const authAPI = {
  login: (email, password) => api.post('/auth/login', { email, password }),
  register: (data) => api.post('/auth/register', data),
  getMe: () => api.get('/auth/me')
};

export const dashboardAPI = {
  getMetricas: () => api.get('/dashboard/metricas'),
  getActividadReciente: () => api.get('/dashboard/actividad-reciente'),
  getEstadisticasPlagas: () => api.get('/dashboard/estadisticas-plagas'),
  getEstadisticasVuelos: () => api.get('/dashboard/estadisticas-vuelos')
};

export const camposAPI = {
  getAll: (params) => api.get('/campos', { params }),
  getOne: (id) => api.get(`/campos/${id}`),
  create: (data) => api.post('/campos', data),
  update: (id, data) => api.put(`/campos/${id}`, data),
  delete: (id) => api.delete(`/campos/${id}`)
};

export const dronesAPI = {
  getAll: (params) => api.get('/drones', { params }),
  getOne: (id) => api.get(`/drones/${id}`),
  updateEstado: (id, estado) => api.put(`/drones/${id}/estado`, { estado })
};

export const vuelosAPI = {
  getAll: (params) => api.get('/vuelos', { params }),
  crear: (data) => api.post('/vuelos', data),
  completar: (id, data) => api.put(`/vuelos/${id}/completar`, data)
};

export const deteccionesAPI = {
  getAll: (params) => api.get('/detecciones', { params }),
  analizarImagen: (formData) => api.post('/detecciones/analizar-imagen', formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  })
};

export const iaAPI = {
  analizarImagen: (formData) => api.post('/ia/analizar-imagen', formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  }),
  consultar: (pregunta, plaga_id) => api.post('/ia/consultar', { pregunta, plaga_id }),
  generarRecomendacion: (data) => api.post('/ia/generar-recomendacion', data)
};

export default api;