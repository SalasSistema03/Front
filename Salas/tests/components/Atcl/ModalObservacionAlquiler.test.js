import { beforeEach, describe, expect, it, vi } from 'vitest'
import { flushPromises, mount } from '@vue/test-utils'
import ModalObservacionAlquiler from '@/components/Atcl/Alquiler/ModalObservacionAlquiler.vue'
import { getHistorialReservaAlquiler } from '@/Services/api/Atcl/Alquiler/Alquiler'

const toastMocks = vi.hoisted(() => ({
  showError: vi.fn(),
}))

vi.mock('@/components/base/BaseModal.vue', () => ({
  default: {
    name: 'BaseModal',
    props: ['show', 'size'],
    template: '<div class="base-modal" v-if="show"><slot name="title" /><slot name="body" /><slot name="footer" /></div>',
  },
}))

vi.mock('@/composables/useToast', () => ({
  useToast: () => toastMocks,
}))

vi.mock('@/Services/api/Atcl/Alquiler/Alquiler', () => ({
  getHistorialReservaAlquiler: vi.fn(),
}))

const respuestaHistorial = {
  data: {
    resultado: [
      {
        id: 1,
        fecha_carga: '2026-12-10 10:00:00',
        estado: { estado: 'Reservada' },
        observaciones: 'Observación de reserva',
        quien_cargo: 'alopez',
      },
    ],
    historialContratoNuevos: [],
    historialDptoNuevos: [],
    historialRepactados: [
      {
        id: 5,
        fechaCarga: '2026-12-15 09:00:00',
        estado: 'Renegociado',
        observacion: 'Observación de repactado',
        cargadoPor: 'mlopez',
      },
      { id: 6, fechaCarga: null, estado: null, observacion: '   ', cargadoPor: null },
    ],
    historialResciciones: [
      {
        id: 7,
        fechaCarga: '2026-12-16 10:30:00',
        estado: 'RESCICION',
        observacion: 'Observación de rescisión',
        cargadoPor: 'jperez',
      },
    ],
  },
}

describe('ModalObservacionAlquiler', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    getHistorialReservaAlquiler.mockResolvedValue(respuestaHistorial)
  })

  it('muestra las cinco solapas del ciclo y conserva la selección inicial de contratos nuevos', async () => {
    const wrapper = mount(ModalObservacionAlquiler, {
      props: {
        show: true,
        sector: 'contrato',
      },
    })
    await flushPromises()

    expect(getHistorialReservaAlquiler).not.toHaveBeenCalled()
    expect(wrapper.findAll('[role="tab"]').map((tab) => tab.text().trim())).toEqual([
      'Reserva',
      'Contratos Nuevos',
      'Inventario',
      'Repactado',
      'Rescisión',
    ])
    expect(wrapper.find('#contratos-nuevos-tab').classes()).toContain('active')
    expect(wrapper.find('#repactado-proceso-tab').exists()).toBe(true)
    expect(wrapper.find('#rescicion-proceso-tab').exists()).toBe(true)
  })

  it('conserva la selección inicial de servicios técnicos', async () => {
    const wrapper = mount(ModalObservacionAlquiler, {
      props: {
        show: true,
        sector: 'inventario',
      },
    })
    await flushPromises()

    expect(getHistorialReservaAlquiler).not.toHaveBeenCalled()
    expect(wrapper.findAll('[role="tab"]')).toHaveLength(5)
    expect(wrapper.find('#servicios-tecnico-tab').classes()).toContain('active')
  })

  it('activa Repactado o Rescisión al abrir según el sector recibido', async () => {
    const wrapperRepactado = mount(ModalObservacionAlquiler, {
      props: { show: true, sector: 'repactado', observacion: '15' },
    })
    await flushPromises()
    expect(wrapperRepactado.find('#repactado-proceso-tab').classes()).toContain('active')

    const wrapperRescicion = mount(ModalObservacionAlquiler, {
      props: { show: true, sector: 'rescicion', observacion: '15' },
    })
    await flushPromises()
    expect(wrapperRescicion.find('#rescicion-proceso-tab').classes()).toContain('active')
  })

  it('renderiza Repactado y Rescisión con fechas dd/mm/yyyy y filtra observaciones vacías', async () => {
    const wrapper = mount(ModalObservacionAlquiler, {
      props: { show: true, sector: 'repactado', observacion: '15' },
    })
    await flushPromises()

    expect(getHistorialReservaAlquiler).toHaveBeenCalledWith('15')
    const filasRepactado = wrapper.findAll('#repactado-proceso tbody tr')
    expect(filasRepactado).toHaveLength(1)
    expect(filasRepactado[0].text()).toContain('15/12/2026')
    expect(filasRepactado[0].text()).toContain('Renegociado')
    expect(filasRepactado[0].text()).toContain('Observación de repactado')
    expect(filasRepactado[0].text()).toContain('mlopez')

    await wrapper.find('#rescicion-proceso-tab').trigger('click')
    const filasRescicion = wrapper.findAll('#rescicion-proceso tbody tr')
    expect(filasRescicion).toHaveLength(1)
    expect(filasRescicion[0].text()).toContain('16/12/2026')
    expect(filasRescicion[0].text()).toContain('RESCICION')
    expect(filasRescicion[0].text()).toContain('Observación de rescisión')
    expect(filasRescicion[0].text()).toContain('jperez')
  })

  it('muestra estado vacío y limpia las listas al cerrar o si falla la API', async () => {
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {})
    getHistorialReservaAlquiler.mockResolvedValueOnce({
      data: {
        resultado: [],
        historialContratoNuevos: [],
        historialDptoNuevos: [],
        historialRepactados: [{ id: 1, observacion: '' }],
        historialResciciones: [{ id: 2, observacion: null }],
      },
    })

    const wrapper = mount(ModalObservacionAlquiler, {
      props: { show: true, sector: 'repactado', observacion: '15' },
    })
    await flushPromises()

    expect(wrapper.find('#repactado-proceso table').exists()).toBe(false)
    expect(wrapper.find('#repactado-proceso').text()).toContain('Sin observaciones.')
    await wrapper.find('#rescicion-proceso-tab').trigger('click')
    expect(wrapper.find('#rescicion-proceso table').exists()).toBe(false)

    getHistorialReservaAlquiler.mockRejectedValueOnce(new Error('fallo de red'))
    await wrapper.setProps({ show: false })
    await wrapper.setProps({ show: true, sector: 'rescicion', observacion: '16' })
    await flushPromises()

    expect(toastMocks.showError).toHaveBeenCalledWith('Error al obtener el historial')
    expect(wrapper.find('#rescicion-proceso').text()).toContain('Sin observaciones.')
    errorSpy.mockRestore()
  })
})
