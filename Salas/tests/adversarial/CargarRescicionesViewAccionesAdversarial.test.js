import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { flushPromises, mount } from '@vue/test-utils'
import CargarRescicionesView from '@/views/Dpto/Resciciones/CargarRescicionesView.vue'
import * as RescicionApi from '@/Services/api/Contrato/Rescicion.js'

const toastMocks = vi.hoisted(() => ({
  showError: vi.fn(),
  showSuccess: vi.fn(),
  showWarning: vi.fn(),
  handleApiError: vi.fn(),
}))

vi.mock('@/components/NavComponent.vue', () => ({
  default: { template: '<nav />' },
}))

vi.mock('@/components/Dpto/Resciciones/ModalCargarRescicion.vue', () => ({
  default: { name: 'ModalCargarRescicion', props: ['show'], template: '<div v-if="show" class="modal-cargar" />' },
}))

vi.mock('@/components/Dpto/Resciciones/ModalRescicion.vue', () => ({
  default: {
    name: 'ModalRescicion',
    props: ['show', 'rescicionData'],
    emits: ['close', 'rescicionGuardada'],
    template: '<div v-if="show" class="modal-rescicion" :data-id="rescicionData && rescicionData.id" />',
  },
}))

vi.mock('@/components/Dpto/Resciciones/ModalObservacionesRescicion.vue', () => ({
  default: {
    name: 'ModalObservacionesRescicion',
    props: ['show', 'id', 'origen'],
    template: '<div v-if="show" class="modal-observacion" :data-id="id" :data-origen="origen" />',
  },
}))

vi.mock('@/Services/api/Contrato/Rescicion.js', () => ({
  getRescicionesFiltrado: vi.fn(),
  getRescicionesMes: vi.fn(),
}))

vi.mock('@/composables/useToast', () => ({
  useToast: () => toastMocks,
}))

const fila = {
  id: 15,
  folio: 12345,
  situacion: 'RESCISION',
  direccion: 'San Mart�n 123',
  fechaVerificacion: '2026-05-01',
  verificadoId: 3,
  verificado: 'jperez',
  fechaCierre: '2026-05-15',
  observacion: 'Observaci�n previa',
}

describe('CargarRescicionesView acciones (adversarial)', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    RescicionApi.getRescicionesFiltrado.mockResolvedValue({ data: { data: [fila] } })
    RescicionApi.getRescicionesMes.mockResolvedValue({ data: { data: [] } })
  })

  afterEach(() => {
    document.body.innerHTML = ''
  })

  it('ADVERSARIAL "Ver observaciones" no abre el modal de edici�n y recibe el id de la fila', async () => {
    const wrapper = mount(CargarRescicionesView)
    await flushPromises()

    const verObservaciones = wrapper.findAll('.dropdown-item').find((b) => b.text().includes('Ver observaciones'))
    await verObservaciones.trigger('click')

    expect(wrapper.find('.modal-observacion').exists()).toBe(true)
    expect(wrapper.find('.modal-observacion').attributes('data-id')).toBe('15')
    expect(wrapper.find('.modal-rescicion').exists()).toBe(false)
  })

  it('ADVERSARIAL "Editar" abre solo edici�n con la fila y tras cerrar "Ver observaciones" abre solo el de observaciones', async () => {
    const wrapper = mount(CargarRescicionesView)
    await flushPromises()

    const editar = wrapper.findAll('.dropdown-item').find((b) => b.text().trim() === 'Editar')
    await editar.trigger('click')

    expect(wrapper.find('.modal-rescicion').exists()).toBe(true)
    expect(wrapper.find('.modal-rescicion').attributes('data-id')).toBe('15')
    expect(wrapper.find('.modal-observacion').exists()).toBe(false)

    await wrapper.findComponent({ name: 'ModalRescicion' }).vm.$emit('close')
    await flushPromises()
    expect(wrapper.find('.modal-rescicion').exists()).toBe(false)

    const verObservaciones = wrapper.findAll('.dropdown-item').find((b) => b.text().includes('Ver observaciones'))
    await verObservaciones.trigger('click')

    expect(wrapper.find('.modal-observacion').exists()).toBe(true)
    expect(wrapper.find('.modal-rescicion').exists()).toBe(false)
  })
})
