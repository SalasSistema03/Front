import axios from 'axios'

const API_URL = import.meta.env.VITE_API_AUTH_URL

const getAuthHeaders = () => ({
  Authorization: `Bearer ${localStorage.getItem('token')}`,
})

export const getMisPermisosNotificacion = () => {
  return axios.get(`${API_URL}/v1/turnos/notificaciones-permisos`, {
    headers: getAuthHeaders(),
  })
}

export const getPermisosNotificacionUsuario = (usuarioId) => {
  return axios.get(`${API_URL}/v1/turnos/notificaciones-permisos/${usuarioId}`, {
    headers: getAuthHeaders(),
  })
}

export const guardarPermisosNotificacionUsuario = (usuarioId, data) => {
  return axios.post(`${API_URL}/v1/turnos/notificaciones-permisos/${usuarioId}`, data, {
    headers: getAuthHeaders(),
  })
}

export const getTurnosNotificacionPendientes = () => {
  return axios.get(`${API_URL}/v1/turnos/notificaciones-pendientes`, {
    headers: getAuthHeaders(),
  })
}
