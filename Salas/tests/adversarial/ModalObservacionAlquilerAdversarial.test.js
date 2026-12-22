import { beforeEach, describe, expect, it, vi } from 'vitest'
import { flushPromises, mount } from '@vue/test-utils'
import ModalObservacionAlquiler from '@/components/Atcl/Alquiler/ModalObservacionAlquiler.vue'
import { getHistorialReservaAlquiler } from '@/Services/api/Atcl/Alquiler/Alquiler'

vi.mock('@/components/base/BaseModal.vue', () => ({
  default: {
    name: 'BaseModal',
    props: ['show', 'size'],
    template: '<div v-if="show"><slot name="body" /></div>',
  },
}))

vi.mock('@/composables/useToast', () => ({
  useToast: () => ({ showError: vi.fn() }),
}))

vi.mock('@/Services/api/Atcl/Alquiler/Alquiler', () => ({
  getHistorialReservaAlquiler: vi.fn(),
}))

const respuesta = (repactado, rescicion) => ({
  data: {
    resultado: [],
    historialContratoNuevos: [],
    historialDptoNuevos: [],
    historialRepactados: repactado ? [{ id: 1, fechaCarga: '2026-12-15 10:00:00', estado: 'Reingresa', observacion: repactado, cargadoPor: 'u' }] : [],
    historialResciciones: rescicion ? [{ id: 2, fechaCarga: '2026-12-16 10:00:00', estado: 'RESCICION', observacion: rescicion, cargadoPor: 'u' }] : [],
  },
})

describe('ModalObservacionAlquiler (adversarial)', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('ADVERSARIAL ignora respuestas viejas si se reabre con otro id antes de que terminen', async () => {
    let resolverPrimera
    let resolverSegunda
    getHistorialReservaAlquiler
      .mockImplementationOnce(() => new Promise((resolve) => { resolverPrimera = resolve }))
      .mockImplementationOnce(() => new Promise((resolve) => { resolverSegunda = resolve }))

    const wrapper = mount(ModalObservacionAlquiler, {
      props: { show: true, sector: 'repactado', observacion: '1' },
    })
    await flushPromises()

    await wrapper.setProps({ show: false })
    await wrapper.setProps({ show: true, sector: 'repactado', observacion: '2' })
    await flushPromises()

    resolverSegunda(respuesta('Observación del segundo', 'Rescisión del segundo'))
    await flushPromises()
    resolverPrimera(respuesta('Observación del primero', 'Rescisión del primero'))
    await flushPromises()

    expect(wrapper.find('#repactado-proceso').text()).toContain('Observación del segundo')
    expect(wrapper.find('#repactado-proceso').text()).not.toContain('Observación del primero')
  })

  it('ADVERSARIAL tolera respuestas con listas ausentes o nulas sin romper las pestañas nuevas', async () => {
    getHistorialReservaAlquiler.mockResolvedValue({
      data: {
        resultado: null,
        historialContratoNuevos: null,
        historialDptoNuevos: null,
        historialRepactados: null,
        historialResciciones: undefined,
      },
    })

    const wrapper = mount(ModalObservacionAlquiler, {
      props: { show: true, sector: 'rescicion', observacion: '9' },
    })
    await flushPromises()

    expect(wrapper.find('#rescicion-proceso').text()).toContain('Sin observaciones.')
    expect(wrapper.find('#repactado-proceso').text()).toContain('Sin observaciones.')
  })
})
