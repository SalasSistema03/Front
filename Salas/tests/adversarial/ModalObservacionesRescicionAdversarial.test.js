import { beforeEach, describe, expect, it, vi } from 'vitest'
import { flushPromises, mount } from '@vue/test-utils'
import ModalObservacionesRescicion from '@/components/Dpto/Resciciones/ModalObservacionesRescicion.vue'
import * as RescicionApi from '@/Services/api/Contrato/Rescicion.js'

vi.mock('@/components/base/BaseModal.vue', () => ({
  default: {
    name: 'BaseModal',
    props: ['show', 'size'],
    template: `
      <div v-if="show">
        <slot name="title" />
        <slot name="body" />
        <slot name="footer" />
      </div>
    `,
  },
}))

const toastMocks = vi.hoisted(() => ({
  showError: vi.fn(),
}))

vi.mock('@/composables/useToast', () => ({
  useToast: () => toastMocks,
}))

vi.mock('@/Services/api/Contrato/Rescicion.js', () => ({
  getObservacionesRescicion: vi.fn(),
}))

const montar = (props) => mount(ModalObservacionesRescicion, { props })

describe('ModalObservacionesRescicion (adversarial)', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('ADVERSARIAL no consulta con id 0, vacío o null y limpia las listas previas', async () => {
    RescicionApi.getObservacionesRescicion.mockResolvedValueOnce({
      data: {
        success: true,
        data: {
          rescisiones: [{ id: 1, fechaCarga: '2026-12-16 10:00:00', estado: 'RESCICION', observacion: 'x', cargadoPor: 'u' }],
          repactados: [],
        },
      },
    })

    const wrapper = montar({ show: true, id: 15 })
    await flushPromises()
    expect(wrapper.find('#rescicion tbody tr').exists()).toBe(true)

    RescicionApi.getObservacionesRescicion.mockClear()
    await wrapper.setProps({ show: false })
    await wrapper.setProps({ show: true, id: 0 })
    await flushPromises()

    expect(RescicionApi.getObservacionesRescicion).not.toHaveBeenCalled()
    expect(wrapper.find('#rescicion').text()).toContain('Sin observaciones.')
    expect(wrapper.find('#repactado').text()).toContain('Sin observaciones.')
  })

  it('ADVERSARIAL muestra el estado vacío y avisa si la API falla', async () => {
    RescicionApi.getObservacionesRescicion.mockRejectedValue(new Error('falló'))

    const wrapper = montar({ show: true, id: 15 })
    await flushPromises()

    expect(toastMocks.showError).toHaveBeenCalled()
    expect(wrapper.find('#rescicion').text()).toContain('Sin observaciones.')
    expect(wrapper.find('#repactado').text()).toContain('Sin observaciones.')
  })

  it('ADVERSARIAL escapa el texto de las observaciones y no interpreta HTML', async () => {
    RescicionApi.getObservacionesRescicion.mockResolvedValue({
      data: {
        success: true,
        data: {
          rescisiones: [
            {
              id: 1,
              fechaCarga: '2026-12-16 10:00:00',
              estado: '<b>RESCICION</b>',
              observacion: '<img src=x onerror=alert(1)>',
              cargadoPor: '<script>alert(1)</script>',
            },
          ],
          repactados: [],
        },
      },
    })

    const wrapper = montar({ show: true, id: 15 })
    await flushPromises()

    expect(wrapper.find('#rescicion img').exists()).toBe(false)
    expect(wrapper.find('#rescicion script').exists()).toBe(false)
    expect(wrapper.find('#rescicion').text()).toContain('<img src=x onerror=alert(1)>')
  })

  it('ADVERSARIAL recarga al reabrir y restablece la pestaña según el origen', async () => {
    RescicionApi.getObservacionesRescicion.mockResolvedValue({
      data: { success: true, data: { rescisiones: [], repactados: [] } },
    })

    const wrapper = montar({ show: true, id: 15 })
    await flushPromises()

    await wrapper.find('#rescicion-tab').trigger('click')
    expect(wrapper.find('#rescicion-tab').classes()).toContain('active')

    await wrapper.setProps({ show: false })
    await wrapper.setProps({ show: true, id: 20, origen: 'repactado' })
    await flushPromises()

    expect(RescicionApi.getObservacionesRescicion).toHaveBeenLastCalledWith(20, 'repactado')
    expect(wrapper.find('#repactado-tab').classes()).toContain('active')
  })
})
