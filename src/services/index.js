// src/services/auth.service.js
import api from './api'

export const authService = {
  login:          (data)           => api.post('/auth/login', data),
  logout:         ()               => api.post('/auth/logout'),
  me:             ()               => api.get('/auth/me'),
  changePassword: (data)           => api.put('/auth/change-password', data),
}

// ─────────────────────────────────────────────────────────────

// src/services/pacientes.service.js
export const pacientesService = {
  getAll:              (params)  => api.get('/pacientes', { params }),
  getById:             (id)      => api.get(`/pacientes/${id}`),
  create:              (data)    => api.post('/pacientes', data),
  update:              (id,data) => api.put(`/pacientes/${id}`, data),
  remove:              (id)      => api.delete(`/pacientes/${id}`),
  getResponsables:     ()        => api.get('/pacientes/responsables'),
  createResponsable:   (data)    => api.post('/pacientes/responsables', data),
}

// ─────────────────────────────────────────────────────────────

// src/services/personal.service.js
export const personalService = {
  getAll:    (params)  => api.get('/personal', { params }),
  getById:   (id)      => api.get(`/personal/${id}`),
  create:    (data)    => api.post('/personal', data),
  update:    (id,data) => api.put(`/personal/${id}`, data),
  remove:    (id)      => api.delete(`/personal/${id}`),
  getCargos: ()        => api.get('/personal/cargos'),
}

// ─────────────────────────────────────────────────────────────

// src/services/turnos.service.js
export const turnosService = {
  getAll:   (params)  => api.get('/turnos', { params }),
  getHoy:   ()        => api.get('/turnos/hoy'),
  getById:  (id)      => api.get(`/turnos/${id}`),
  create:   (data)    => api.post('/turnos', data),
  update:   (id,data) => api.put(`/turnos/${id}`, data),
  remove:   (id)      => api.delete(`/turnos/${id}`),
  getTipos: ()        => api.get('/turnos/tipos'),
}

// ─────────────────────────────────────────────────────────────

// src/services/facturacion.service.js
export const facturacionService = {
  getAll:         (params)  => api.get('/facturacion', { params }),
  getById:        (id)      => api.get(`/facturacion/${id}`),
  create:         (data)    => api.post('/facturacion', data),
  registrarPago:  (id,data) => api.put(`/facturacion/${id}/pago`, data),
  getPendientes:  ()        => api.get('/facturacion/pendientes'),
  getConceptos:   ()        => api.get('/facturacion/conceptos'),
  getMesActual:   ()        => api.get('/facturacion/mes-actual'),
}

// ─────────────────────────────────────────────────────────────

// src/services/finanzas.service.js
export const finanzasService = {
  getAll:            (params)  => api.get('/finanzas', { params }),
  getById:           (id)      => api.get(`/finanzas/${id}`),
  create:            (data)    => api.post('/finanzas', data),
  update:            (id,data) => api.put(`/finanzas/${id}`, data),
  remove:            (id)      => api.delete(`/finanzas/${id}`),
  getResumenMensual: ()        => api.get('/finanzas/resumen-mensual'),
  getCategorias:     (params)  => api.get('/finanzas/categorias', { params }),
}

// ─────────────────────────────────────────────────────────────

// src/services/dashboard.service.js
export const dashboardService = {
  get: () => api.get('/dashboard'),
}

// ─────────────────────────────────────────────────────────────

// src/services/marketing.service.js
export const marketingService = {
  getContactos:         (params)  => api.get('/marketing/contactos', { params }),
  createContacto:       (data)    => api.post('/marketing/contactos', data),
  updateContacto:       (id,data) => api.put(`/marketing/contactos/${id}`, data),
  deleteContacto:       (id)      => api.delete(`/marketing/contactos/${id}`),
  getInstitucional:     ()        => api.get('/marketing/institucional'),
  updateInstitucional:  (clave,data) => api.put(`/marketing/institucional/${clave}`, data),
}

// ─────────────────────────────────────────────────────────────

// src/services/usuarios.service.js
export const usuariosService = {
  getAll:    (params)  => api.get('/usuarios', { params }),
  getById:   (id)      => api.get(`/usuarios/${id}`),
  create:    (data)    => api.post('/usuarios', data),
  update:    (id,data) => api.put(`/usuarios/${id}`, data),
  remove:    (id)      => api.delete(`/usuarios/${id}`),
  getRoles:  ()        => api.get('/usuarios/roles'),
}
