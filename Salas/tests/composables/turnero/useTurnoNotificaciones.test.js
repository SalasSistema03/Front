import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { useTurnoNotificaciones } from '@/composables/turnero/useTurnoNotificaciones'
import * as NotificacionesApi from '@/Services/api/Turnero/notificacionesApi'

vi.mock('@/Services/api/Turnero/notificacionesApi', () => ({
  getMisPermisosNotificacion: vi.fn(),
  getTurnosNotificacionPendientes: vi.fn(),
}))

describe('useTurnoNotificaciones', () => {
  let notificationSpy

  const turnoCaja = {
    id: 101,
    sector: { id: 1, nombre: 'Caja' },
    tipo_identificador: 'DNI',
    numero_identificador: '12345678',
    fecha_carga: '2026-12-03T10:30:00.000000Z',
  }

  beforeEach(() => {
    vi.useFakeTimers()
    vi.clearAllMocks()
    localStorage.setItem('token', 'test-token')

    NotificacionesApi.getMisPermisosNotificacion.mockResolvedValue({
      data: { activo: true, sectores: [1] },
    })
    NotificacionesApi.getTurnosNotificacionPendientes.mockResolvedValue({ data: [] })

    notificationSpy = vi.fn().mockImplementation(function () {
      return { onclick: null }
    })
    notificationSpy.permission = 'granted'
    notificationSpy.requestPermission = vi.fn().mockResolvedValue('granted')

    vi.stubGlobal('Notification', notificationSpy)
  })

  afterEach(() => {
    vi.useRealTimers()
    vi.unstubAllGlobals()
    vi.clearAllMocks()
    localStorage.clear()
  })

  it('notifica un turno nuevo con los datos del sector y del identificador', async () => {
    NotificacionesApi.getTurnosNotificacionPendientes.mockResolvedValueOnce({
      data: [turnoCaja],
    })

    const { iniciarPolling, detenerPolling, notificacionActual } = useTurnoNotificaciones()

    await iniciarPolling()
    await vi.advanceTimersByTimeAsync(0)

    expect(notificationSpy).toHaveBeenCalledTimes(1)
    expect(notificationSpy).toHaveBeenCalledWith('Nuevo turno en Caja', {
      body: 'DNI 12345678',
    })
    expect(notificacionActual.value).toEqual(turnoCaja)

    detenerPolling()
  })

  it('no vuelve a notificar un turno cuyo id ya fue visto', async () => {
    NotificacionesApi.getTurnosNotificacionPendientes.mockResolvedValue({
      data: [turnoCaja],
    })

    const { iniciarPolling, detenerPolling } = useTurnoNotificaciones()

    await iniciarPolling()
    await vi.advanceTimersByTimeAsync(0)

    expect(notificationSpy).toHaveBeenCalledTimes(1)

    await vi.advanceTimersByTimeAsync(8000)

    expect(NotificacionesApi.getTurnosNotificacionPendientes).toHaveBeenCalledTimes(2)
    expect(notificationSpy).toHaveBeenCalledTimes(1)

    detenerPolling()
  })

  it('no consulta turnos si el permiso general está desactivado', async () => {
    NotificacionesApi.getMisPermisosNotificacion.mockResolvedValueOnce({
      data: { activo: false, sectores: [] },
    })

    const { iniciarPolling, detenerPolling } = useTurnoNotificaciones()

    await iniciarPolling()
    await vi.advanceTimersByTimeAsync(8000)

    expect(NotificacionesApi.getTurnosNotificacionPendientes).not.toHaveBeenCalled()
    expect(notificationSpy).not.toHaveBeenCalled()

    detenerPolling()
  })

  it('encola los turnos y muestra el siguiente al cerrar la ventana', async () => {
    const segundoTurno = {
      id: 102,
      sector: { id: 2, nombre: 'Atención' },
      tipo_identificador: 'DNI',
      numero_identificador: '87654321',
      fecha_carga: '2026-12-03T10:35:00.000000Z',
    }

    NotificacionesApi.getTurnosNotificacionPendientes.mockResolvedValueOnce({
      data: [turnoCaja, segundoTurno],
    })

    const {
      iniciarPolling,
      detenerPolling,
      notificacionActual,
      pendientesEnCola,
      cerrarNotificacion,
    } = useTurnoNotificaciones()

    await iniciarPolling()
    await vi.advanceTimersByTimeAsync(0)

    expect(notificacionActual.value).toEqual(turnoCaja)
    expect(pendientesEnCola.value).toBe(1)

    cerrarNotificacion()

    expect(notificacionActual.value).toEqual(segundoTurno)
    expect(pendientesEnCola.value).toBe(0)

    detenerPolling()
  })
})
