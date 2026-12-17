import { beforeEach, describe, expect, it, vi } from 'vitest'
import { flushPromises, mount } from '@vue/test-utils'
import ModalObservacionAlquiler from '@/components/Atcl/Alquiler/ModalObservacionAlquiler.vue'
import { getHistorialReservaAlquiler } from '@/Services/api/Atcl/Alquiler/Alquiler'

vi.mock('@/components/base/BaseModal.vue', () => ({
  default: {
    name: 'BaseModal',
    props: ['show', 'size'],
    template: '<div class="base-modal" v-if="show"><slot name="title" /><slot name="body" /><slot name="footer" /></div>',
  },
}))

vi.mock('@/composables/useToast', () => ({
  useToast: () => ({
    showError: vi.fn(),
  }),
}))

vi.mock('@/Services/api/Atcl/Alquiler/Alquiler', () => ({
  getHistorialReservaAlquiler: vi.fn(),
}))

describe('ModalObservacionAlquiler', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('muestra las cuatro solapas y la observación de rescisión en la solapa Resciciones sin llamar a la API si no hay idProceso', async () => {
    const wrapper = mount(ModalObservacionAlquiler, {
      props: {
        show: true,
        sector: 'rescicion',
        textoObservacion: 'Observación de prueba en rescisión',
      },
    })
    await flushPromises()

    expect(getHistorialReservaAlquiler).not.toHaveBeenCalled()
    expect(wrapper.find('#procesoReservaTabs').exists()).toBe(true)
    expect(wrapper.find('#reserva-tab').exists()).toBe(true)
    expect(wrapper.find('#contratos-nuevos-tab').exists()).toBe(true)
    expect(wrapper.find('#servicios-tecnico-tab').exists()).toBe(true)
    expect(wrapper.find('#resciciones-tab').classes()).toContain('active')
    expect(wrapper.find('#resciciones').text()).toContain('Observación de prueba en rescisión')
  })

  it('muestra texto por defecto en la solapa Resciciones cuando textoObservacion está vacío', async () => {
    const wrapper = mount(ModalObservacionAlquiler, {
      props: {
        show: true,
        sector: 'rescicion',
        textoObservacion: '',
      },
    })
    await flushPromises()

    expect(getHistorialReservaAlquiler).not.toHaveBeenCalled()
    expect(wrapper.find('#resciciones').text()).toContain('Sin observaciones.')
  })
})
