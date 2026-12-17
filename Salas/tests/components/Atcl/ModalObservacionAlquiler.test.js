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

  it('muestra tres solapas y conserva la selección inicial de contratos nuevos', async () => {
    const wrapper = mount(ModalObservacionAlquiler, {
      props: {
        show: true,
        sector: 'contrato',
      },
    })
    await flushPromises()

    expect(getHistorialReservaAlquiler).not.toHaveBeenCalled()
    expect(wrapper.findAll('[role="tab"]')).toHaveLength(3)
    expect(wrapper.find('#contratos-nuevos-tab').classes()).toContain('active')
    expect(wrapper.find('#resciciones-tab').exists()).toBe(false)
    expect(wrapper.find('#resciciones').exists()).toBe(false)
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
    expect(wrapper.findAll('[role="tab"]')).toHaveLength(3)
    expect(wrapper.find('#servicios-tecnico-tab').classes()).toContain('active')
  })
})
