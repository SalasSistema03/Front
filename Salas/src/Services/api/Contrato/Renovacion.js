import axios from 'axios'

const API_URL = import.meta.env.VITE_API_AUTH_URL

/**
 * Lista las renovaciones filtradas por período, empresa, folio o domicilio.
 *
 * Se espera al menos un filtro informado; el backend valida esa condición.
 * El parámetro `direccion` corresponde al domicilio seleccionado en la vista.
 *
 * @param {object} params Filtros opcionales de búsqueda (`mes`, `anio`, `empresa`, `folio`, `direccion`).
 * @returns {Promise} Respuesta de la API con el envelope habitual (`data.data`).
 */
export const getRenovacionesFiltrado = (params = {}) => {
  const token = localStorage.getItem('token')
  return axios.get(`${API_URL}/v1/getRenovacionesFiltrado`, {
    params,
    headers: {
      Authorization: `Bearer ${token}`,
    },
  })
}

/**
 * Actualiza los campos manuales de la última versión de renovación de un repactado.
 *
 * El `id` del payload es el id del repactado; el resto de los campos viaja en snake_case.
 *
 * @param {object} data Payload con `id`, fechas, `estado_carpeta` y `observaciones`.
 * @returns {Promise} Respuesta de la API.
 */
export const updateRenovacion = (data) => {
  const token = localStorage.getItem('token')
  return axios.put(`${API_URL}/v1/updateRenovacion`, data, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  })
}
