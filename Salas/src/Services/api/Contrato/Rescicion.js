import axios from 'axios'

const API_URL = import.meta.env.VITE_API_AUTH_URL

/**
 * Dispara la carga de las rescisiones del período.
 *
 * @param {number|string} mes Mes (1-12).
 * @param {number|string} anio Año de 4 dígitos.
 * @param {number|string} empresa Empresa (1-3).
 * @returns {Promise} Respuesta de la API.
 */
export const getRescicionesMes = (mes, anio, empresa) => {
  const token = localStorage.getItem('token')
  return axios.get(`${API_URL}/v1/getRescicionesDelMes`, {
    params: { mes, anio, empresa },
    headers: {
      Authorization: `Bearer ${token}`,
    },
  })
}

/**
 * Lista las rescisiones cargadas según los filtros indicados.
 *
 * @param {number|string} folio Folio opcional.
 * @param {number|string} mes Mes (1-12).
 * @param {number|string} anio Año de 4 dígitos.
 * @param {number|string} empresa Empresa (1-3).
 * @param {object} filtros Filtros adicionales opcionales (por ejemplo `domicilio`, texto máximo de 255 caracteres).
 * @returns {Promise} Respuesta de la API.
 */
export const getRescicionesFiltrado = (folio, mes, anio, empresa, filtros = {}) => {
  const token = localStorage.getItem('token')
  return axios.get(`${API_URL}/v1/getRescicionesFiltrado`, {
    params: { folio, mes, anio, empresa, ...filtros },
    headers: {
      Authorization: `Bearer ${token}`,
    },
  })
}

/**
 * Obtiene las observaciones del ciclo asociado a una fila de rescisión, repactado o renovación.
 *
 * @param {number|string} id ID de la fila seleccionada (para `renovacion`, id del repactado).
 * @param {'rescicion'|'repactado'|'renovacion'} origen Tipo de fila base.
 * @returns {Promise} Respuesta de la API con las listas `rescisiones`, `repactados` y `renovaciones`.
 */
export const getObservacionesRescicion = (id, origen = 'rescicion') => {
  const token = localStorage.getItem('token')
  return axios.get(`${API_URL}/v1/getObservacionesRescicion`, {
    params: { id, origen },
    headers: {
      Authorization: `Bearer ${token}`,
    },
  })
}

/**
 * Actualiza los campos manuales de una rescisión.
 *
 * @param {object} payload ID de la rescisión y campos editables.
 * @returns {Promise} Respuesta de la API.
 */
export const updateRescicion = (payload) => {
  const token = localStorage.getItem('token')
  return axios.put(`${API_URL}/v1/updateRescicion`, payload, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  })
}
