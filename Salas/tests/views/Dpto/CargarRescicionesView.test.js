import { describe, expect, it, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import CargarRescicionesView from '@/views/Dpto/Resciciones/CargarRescicionesView.vue'

// El navbar real depende del store de autenticación; para la prueba visual se reemplaza.
vi.mock('@/components/NavComponent.vue', () => ({
  default: { template: '<nav />' },
}))

describe('CargarRescicionesView', () => {
  it('muestra los filtros, los totales y la tabla vacía de resciciones', () => {
    const wrapper = mount(CargarRescicionesView)

    expect(wrapper.text()).toContain('Filtros de búsqueda')
    expect(wrapper.text()).toContain('Realizados por usuario')
    expect(wrapper.text()).toContain('Total Resciciones')
    expect(wrapper.text()).toContain('No hay usuarios disponibles.')

    const encabezados = wrapper.findAll('thead th').map((th) => th.text())
    expect(encabezados).toEqual([
      'Folio',
      'Asesor',
      'Domicilio',
      'Estado',
      'Fecha Reserva',
      'Dias Transcurridos',
      'Verificado por',
      'Fecha Inventario',
      'Acciones',
    ])

    expect(wrapper.findAll('tbody tr')).toHaveLength(0)
    expect(wrapper.findAll('.dpto_recuadro_estados_total .fw-bold').at(0).text()).toBe('0')
  })

  it('no muestra etiquetas propias de inventario', () => {
    const wrapper = mount(CargarRescicionesView)

    expect(wrapper.text()).not.toContain('Total Inventarios')
    expect(wrapper.text()).not.toContain('Inventarios')
  })
})
