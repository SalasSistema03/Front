import { beforeEach, describe, expect, it, vi } from 'vitest'
import { flushPromises, mount } from '@vue/test-utils'
import TasacionRepactadoView from '@/views/Contratos/Repactado/TasacionRepactadoView.vue'
import { getEstadosRepactado, getRepactadoFiltrado } from '@/Services/api/Contrato/Repactado'

const toastMocks = vi.hoisted(() => ({
  showError: vi.fn(),
  handleApiError: vi.fn(),
}))

vi.mock('@/components/NavComponent.vue', () => ({
  default: { template: '<nav />' },
}))

vi.mock('@/components/Atcl/Repactado/ModalTasacionRepactado.vue', () => ({
  default: { template: '<div />' },
}))

vi.mock('@/Services/api/Contrato/Repactado', () => ({
  getEstadosRepactado: vi.fn(),
  getRepactadoFiltrado: vi.fn(),
}))

vi.mock('@/composables/useToast', () => ({
  useToast: () => toastMocks,
}))

describe('TasacionRepactadoView (adversarial)', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    getEstadosRepactado.mockResolvedValue({
      data: {
        data: [{ id: 1, estado: 'Pendiente' }],
      },
    })
  })

  it('muestra "—" en Usuario si usuarioTasacionUsername falta aunque usuarioTasacion tenga valor, y centra Dirección', async () => {
    getRepactadoFiltrado.mockResolvedValue({
      data: {
        data: [{
          id: 2,
          folio: 999,
          estado: 'Pendiente',
          vencimientoContrato: '2026-06-15',
          apellidoNombre: 'Inquilino',
          direccion: 'Av. Colón 456',
          propietario: 'Propietario',
          usuarioTasacion: 'Nombre Completo',
          usuarioTasacionUsername: null,
        }],
      },
    })

    const wrapper = mount(TasacionRepactadoView)
    await flushPromises()

    await wrapper.find('#folio').setValue('999')
    await wrapper.find('form').trigger('submit')
    await flushPromises()

    const celdas = wrapper.findAll('tbody tr')[0].findAll('td')
    expect(celdas[4].classes()).not.toContain('text-start')
    expect(celdas[8].text()).toBe('—')
    expect(wrapper.text()).not.toContain('Nombre Completo')
  })
})
