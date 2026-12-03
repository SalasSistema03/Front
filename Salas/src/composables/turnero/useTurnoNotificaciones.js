import { getCurrentInstance, onUnmounted, ref } from 'vue'
import {
  getMisPermisosNotificacion,
  getTurnosNotificacionPendientes,
} from '@/Services/api/Turnero/notificacionesApi'

const POLLING_INTERVAL_MS = 8000
const CONFIG_CHECK_EVERY = 8

/**
 * Consulta periodicamente los turnos pendientes de los sectores habilitados
 * para el usuario y muestra una ventana con los datos del turno.
 */
export function useTurnoNotificaciones() {
  const notificacionActual = ref(null)
  const pendientesEnCola = ref(0)
  const activo = ref(false)

  const turnosVistos = new Set()
  const cola = []
  let intervalId = null
  let consultando = false
  let iniciando = false
  let cantidadConsultas = 0

  const mostrarSiguiente = () => {
    notificacionActual.value = cola.shift() ?? null
    pendientesEnCola.value = cola.length
  }

  const encolarTurno = (turno) => {
    if (!turno?.id || turnosVistos.has(turno.id)) return false

    turnosVistos.add(turno.id)
    cola.push(turno)
    pendientesEnCola.value = cola.length

    if (!notificacionActual.value) {
      mostrarSiguiente()
    }

    return true
  }

  const cerrarNotificacion = () => {
    mostrarSiguiente()
  }

  const notificarNavegador = (turno) => {
    if (!('Notification' in window)) return
    if (Notification.permission !== 'granted') return

    const titulo = `Nuevo turno en ${turno.sector?.nombre || 'Sector'}`
    const body = `${turno.tipo_identificador || ''} ${turno.numero_identificador || ''}`.trim()
    const notification = new Notification(titulo, { body })

    notification.onclick = () => {
      window.focus()
    }
  }

  const consultarNotificaciones = async () => {
    if (!activo.value || consultando) return

    consultando = true

    try {
      const response = await getTurnosNotificacionPendientes()
      const turnos = response.data?.data ?? response.data ?? []

      if (!Array.isArray(turnos)) return

      for (const turno of turnos) {
        if (encolarTurno(turno)) {
          notificarNavegador(turno)
        }
      }
    } catch (error) {
      if (error?.response?.status === 401) {
        detenerPolling()
      }
      console.error('Error consultando notificaciones de turnos:', error)
    } finally {
      consultando = false
    }
  }

  const pedirPermisoNavegador = async () => {
    if (!('Notification' in window)) return
    if (Notification.permission !== 'default') return

    try {
      await Notification.requestPermission()
    } catch (error) {
      console.error('No se pudo solicitar permiso de notificaciones:', error)
    }
  }

  const verificarPermisoGeneral = async () => {
    try {
      const response = await getMisPermisosNotificacion()
      const configuracion = response.data?.data ?? response.data ?? {}

      activo.value = Boolean(configuracion.activo)
      return activo.value
    } catch (error) {
      console.error('Error consultando permisos de notificaciones de turnos:', error)
      activo.value = false
      return false
    }
  }

  const iniciarPolling = async () => {
    if (intervalId !== null || iniciando) return

    if (!localStorage.getItem('token')) return

    iniciando = true

    try {
      const habilitado = await verificarPermisoGeneral()

      if (!localStorage.getItem('token')) return

      if (habilitado) {
        await pedirPermisoNavegador()
        consultarNotificaciones()
      }

      intervalId = setInterval(() => {
        cantidadConsultas += 1

        if (cantidadConsultas % CONFIG_CHECK_EVERY === 0) {
          verificarPermisoGeneral().then(() => {
            if (activo.value) {
              consultarNotificaciones()
            }
          })
        } else if (activo.value) {
          consultarNotificaciones()
        }
      }, POLLING_INTERVAL_MS)
    } finally {
      iniciando = false
    }
  }

  const detenerPolling = () => {
    if (intervalId !== null) {
      clearInterval(intervalId)
      intervalId = null
    }

    cantidadConsultas = 0
    cola.length = 0
    notificacionActual.value = null
    pendientesEnCola.value = 0
    turnosVistos.clear()
  }

  const reintentarInicio = () => {
    if (intervalId === null) {
      iniciarPolling()
    }
  }

  if (typeof window !== 'undefined') {
    window.addEventListener('focus', reintentarInicio)
  }

  if (getCurrentInstance()) {
    onUnmounted(() => {
      if (typeof window !== 'undefined') {
        window.removeEventListener('focus', reintentarInicio)
      }
      detenerPolling()
    })
  }

  return {
    notificacionActual,
    pendientesEnCola,
    activo,
    iniciarPolling,
    detenerPolling,
    cerrarNotificacion,
  }
}
