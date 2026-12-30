import { beforeEach, describe, expect, it, vi } from 'vitest'
import { flushPromises, mount } from '@vue/test-utils'
import RepactadoView from '@/views/Atcl/Repactado/RepactadoView.vue'
import { getRepactadoFiltrado } from '@/Services/api/Contrato/Repactado.js'

const toastMocks = vi.hoisted(() => ({
  showError: vi.fn(),
  showSuccess: vi.fn(),
  showWarning: vi.fn(),
  handleApiError: vi.fn(),
}))

vi.mock('@/components/NavComponent.vue', () => ({
  default: { template: '<nav />' },
}))

vi.mock('@/components/Atcl/Repactado/ModalRepactado.vue', () => ({
  default: {
    name: 'ModalRepactado',
    props: ['show', 'repactadoData'],
    template: '<div class="modal-repactado" v-if="show" :data-repactado-id="repactadoData?.id" />',
  },
}))

vi.mock('@/components/Dpto/Resciciones/ModalObservacionesRescicion.vue', () => ({
  default: {
    name: 'ModalObservacionesRescicion',
    props: ['show', 'id', 'origen'],
    template: '<div class="modal-observacion" v-if="show" :data-id="id" :data-origen="origen" />',
  },
}))

vi.mock('@/Services/api/Contrato/Repactado.js', () => ({
  getRepactadoMes: vi.fn(),
  getRepactadoFiltrado: vi.fn(),
}))

vi.mock('@/composables/useToast', () => ({
  useToast: () => toastMocks,
}))

describe('RepactadoView', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('abre observaciones desde una fila con origen repactado', async () => {
    getRepactadoFiltrado.mockResolvedValue({
      data: {
        data: [{ id: 31, folio: 123, estado: 'Renegociado' }],
      },
    })

    const wrapper = mount(RepactadoView)
    await flushPromises()

    const botonObservaciones = wrapper.find('[aria-label="Ver observaciones"]')
    await botonObservaciones.trigger('click')

    const modal = wrapper.find('.modal-observacion')
    expect(modal.exists()).toBe(true)
    expect(modal.attributes('data-id')).toBe('31')
    expect(modal.attributes('data-origen')).toBe('repactado')
  })

  it('el lápiz abre el modal de edición con la fila seleccionada', async () => {
    getRepactadoFiltrado.mockResolvedValue({
      data: {
        data: [{ id: 31, folio: 123, estado: 'Renegociado' }],
      },
    })

    const wrapper = mount(RepactadoView)
    await flushPromises()

    const botonEditar = wrapper.find('[aria-label="Editar repactado"]')
    await botonEditar.trigger('click')

    const modal = wrapper.find('.modal-repactado')
    expect(modal.exists()).toBe(true)
    expect(modal.attributes('data-repactado-id')).toBe('31')
    expect(wrapper.find('.modal-observacion').exists()).toBe(false)
  })

  it('muestra la leyenda de estados en el encabezado del listado', async () => {
    getRepactadoFiltrado.mockResolvedValue({ data: { data: [] } })

    const wrapper = mount(RepactadoView)
    await flushPromises()

    const leyenda = wrapper.find('.tasaciones-leyenda-estados')
    expect(leyenda.exists()).toBe(true)
    expect(leyenda.text()).toContain('Cerrado')
    expect(leyenda.text()).toContain('Reingresa')
    expect(leyenda.text()).toContain('Retira Prop')
    expect(leyenda.find('.tasaciones-leyenda-estado--repactado-cerrado').exists()).toBe(true)
    expect(leyenda.find('.tasaciones-leyenda-estado--repactado-reingresa').exists()).toBe(true)
    expect(leyenda.find('.tasaciones-leyenda-estado--repactado-retira-prop').exists()).toBe(true)
  })

  it('aplica la clase de color al folio según el estado del repactado', async () => {
    getRepactadoFiltrado.mockResolvedValue({
      data: {
        data: [
          { id: 1, folio: 101, estado: 'Cerrado' },
          { id: 2, folio: 102, estado: 'Reingresa' },
          { id: 3, folio: 103, estado: 'Retira Prop' },
          { id: 4, folio: 104, estado: 'Renegociado' },
          { id: 5, folio: 105, estado: '' },
          { id: 6, folio: 106, estado: null },
          { id: 7, folio: 107, estado: '  cerrado  ' },
        ],
      },
    })

    const wrapper = mount(RepactadoView)
    await flushPromises()

    const filas = wrapper.findAll('#tablaRepactado tbody tr')
    const folios = filas.map((fila) => fila.find('td span'))

    expect(folios[0].classes()).toContain('tasaciones-folio--repactado-cerrado')
    expect(folios[1].classes()).toContain('tasaciones-folio--repactado-reingresa')
    expect(folios[2].classes()).toContain('tasaciones-folio--repactado-retira-prop')
    expect(folios[3].classes()).toEqual([])
    expect(folios[4].classes()).toEqual([])
    expect(folios[5].classes()).toEqual([])
    expect(folios[6].classes()).toContain('tasaciones-folio--repactado-cerrado')
    expect(folios[0].text()).toBe('101')
  })

  it('muestra guion en el folio cuando no viene informado', async () => {
    getRepactadoFiltrado.mockResolvedValue({
      data: {
        data: [
          { id: 1, folio: null, estado: 'Cerrado' },
          { id: 2, folio: undefined, estado: 'Reingresa' },
        ],
      },
    })

    const wrapper = mount(RepactadoView)
    await flushPromises()

    const folios = wrapper.findAll('#tablaRepactado tbody tr').map((fila) => fila.find('td span'))

    expect(folios[0].text()).toBe('-')
    expect(folios[1].text()).toBe('-')
  })
})
