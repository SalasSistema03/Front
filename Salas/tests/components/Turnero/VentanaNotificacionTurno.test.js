import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import VentanaNotificacionTurno from '@/components/Turnero/VentanaNotificacionTurno.vue'

describe('VentanaNotificacionTurno', () => {
  const turno = {
    id: 101,
    sector: { id: 1, nombre: 'Caja' },
    tipo_identificador: 'DNI',
    numero_identificador: '12345678',
    fecha_carga: '2026-12-03T10:30:00.000000Z',
  }

  const mountComponent = (props = {}) =>
    mount(VentanaNotificacionTurno, {
      props: { turno, ...props },
      global: {
        stubs: {
          Teleport: true,
        },
      },
    })

  it('muestra el sector, el identificador y la cantidad de turnos en espera', () => {
    const wrapper = mountComponent({ pendientes: 2 })

    expect(wrapper.text()).toContain('Nuevo turno en Caja')
    expect(wrapper.text()).toContain('DNI 12345678')
    expect(wrapper.text()).toContain('2 más en espera')
    expect(wrapper.text()).toContain('Hay una persona esperando ser atendida.')
  })

  it('emite cerrar y ver-turnero desde sus acciones', async () => {
    const wrapper = mountComponent()

    await wrapper.find('.turno-notificacion-cerrar').trigger('click')
    await wrapper.find('.turno-notificacion-acciones .btn-primary').trigger('click')

    expect(wrapper.emitted('cerrar')).toHaveLength(1)
    expect(wrapper.emitted('ver-turnero')).toHaveLength(1)
  })

  it('no renderiza la ventana si no hay turno', () => {
    const wrapper = mountComponent({ turno: null })

    expect(wrapper.find('.turno-notificacion-overlay').exists()).toBe(false)
  })
})
