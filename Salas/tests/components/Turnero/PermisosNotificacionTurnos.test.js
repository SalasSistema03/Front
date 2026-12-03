import { beforeEach, describe, expect, it, vi } from 'vitest'
import { flushPromises, mount } from '@vue/test-utils'
import { nextTick } from 'vue'
import PermisosNotificacionTurnos from '@/components/Turnero/PermisosNotificacionTurnos.vue'
import * as TurneroApi from '@/Services/api/Turnero/turneroApi'
import * as NotificacionesApi from '@/Services/api/Turnero/notificacionesApi'

vi.mock('@/Services/api/Turnero/turneroApi', () => ({
  getSector: vi.fn(),
}))

vi.mock('@/Services/api/Turnero/notificacionesApi', () => ({
  getPermisosNotificacionUsuario: vi.fn(),
  guardarPermisosNotificacionUsuario: vi.fn(),
}))

describe('PermisosNotificacionTurnos', () => {
  beforeEach(() => {
    vi.clearAllMocks()

    TurneroApi.getSector.mockResolvedValue({
      data: [
        { id: 1, nombre: 'Caja' },
        { id: 2, nombre: 'Atención' },
      ],
    })

    NotificacionesApi.getPermisosNotificacionUsuario.mockResolvedValue({
      data: { activo: true, sectores: [1] },
    })

    NotificacionesApi.guardarPermisosNotificacionUsuario.mockResolvedValue({
      data: { activo: true, sectores: [1, 2] },
    })
  })

  it('carga el permiso general y los sectores habilitados del usuario', async () => {
    const wrapper = mount(PermisosNotificacionTurnos, {
      props: { usuarioId: 5 },
    })

    await flushPromises()

    expect(TurneroApi.getSector).toHaveBeenCalledTimes(1)
    expect(NotificacionesApi.getPermisosNotificacionUsuario).toHaveBeenCalledWith(5)
    expect(wrapper.find('#notificaciones-turnos-activo').element.checked).toBe(true)
    expect(wrapper.find('#notificacion-sector-1').element.checked).toBe(true)
    expect(wrapper.find('#notificacion-sector-2').element.checked).toBe(false)
  })

  it('guarda el permiso general y los sectores seleccionados', async () => {
    const wrapper = mount(PermisosNotificacionTurnos, {
      props: { usuarioId: 5 },
    })

    await flushPromises()

    await wrapper.find('#notificacion-sector-2').setValue(true)
    await wrapper.find('.btn-primary').trigger('click')
    await flushPromises()

    expect(NotificacionesApi.guardarPermisosNotificacionUsuario).toHaveBeenCalledWith(5, {
      activo: true,
      sectores: [1, 2],
    })
    expect(wrapper.text()).toContain('Notificaciones guardadas correctamente.')
  })

  it('deshabilita los sectores cuando el permiso general está apagado', async () => {
    const wrapper = mount(PermisosNotificacionTurnos, {
      props: { usuarioId: 5 },
    })

    await flushPromises()

    await wrapper.find('#notificaciones-turnos-activo').setValue(false)
    await nextTick()

    expect(wrapper.find('#notificacion-sector-1').element.disabled).toBe(true)
    expect(wrapper.find('#notificacion-sector-2').element.disabled).toBe(true)
  })

  it('no consulta la API si todavía no hay un usuario seleccionado', async () => {
    const wrapper = mount(PermisosNotificacionTurnos, {
      props: { usuarioId: '' },
    })

    await flushPromises()

    expect(TurneroApi.getSector).not.toHaveBeenCalled()
    expect(NotificacionesApi.getPermisosNotificacionUsuario).not.toHaveBeenCalled()
    expect(wrapper.text()).toContain('Seleccioná un usuario')
  })
})
