import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { flushPromises, mount } from '@vue/test-utils'
import { nextTick } from 'vue'
import RepactadoView from '@/views/Atcl/Repactado/RepactadoView.vue'
import * as RepactadoApi from '@/Services/api/Contrato/Repactado.js'

const toastMocks = vi.hoisted(() => ({
  showError: vi.fn(),
  showSuccess: vi.fn(),
  showWarning: vi.fn(),
  handleApiError: vi.fn(),
}))

vi.mock('@/components/NavComponent.vue', () => ({
  default: { template: '<nav />' },
}))

vi.mock('@/components/Dpto/Resciciones/ModalObservacionesRescicion.vue', () => ({
  default: {
    name: 'ModalObservacionesRescicion',
    props: ['show', 'id', 'origen'],
    template: '<div class="modal-observacion" v-if="show" :data-id="id" :data-origen="origen" />',
  },
}))

vi.mock('@/components/Atcl/Repactado/ConversacionRepactado.vue', () => ({
  default: {
    name: 'ConversacionRepactado',
    props: ['repactadoId', 'activa'],
    template: '<div class="conversacion-stub" />',
  },
}))

vi.mock('@/Services/api/Contrato/Repactado.js', () => ({
  getRepactadoMes: vi.fn(),
  getRepactadoFiltrado: vi.fn(),
  getEstadosRepactado: vi.fn(),
  updateRepactado: vi.fn(),
}))

vi.mock('@/composables/useToast', () => ({
  useToast: () => toastMocks,
}))

const estados = [
  { id: 3, estado: 'Activo' },
  { id: 4, estado: 'Cerrado' },
]

const filas = [
  {
    id: 11,
    propiedadId: 101,
    folio: '123',
    estado: 'Activo',
    estadoId: 3,
    observaciones: 'Observación anterior del repactado 11',
    viejo: 1000,
    montoDocumento: 0,
    reconocimiento: 0,
    nuevo: '',
  },
  {
    id: 22,
    propiedadId: 202,
    folio: '456',
    estado: 'Activo',
    estadoId: 3,
    observaciones: 'Observación anterior del repactado 22',
    viejo: 2000,
    montoDocumento: 0,
    reconocimiento: 0,
    nuevo: '',
  },
]

const textareaEnBody = () => document.body.querySelector('#rep-observaciones')

const botonEnBody = (texto) =>
  [...document.body.querySelectorAll('button')].find((b) => b.textContent.includes(texto))

let wrapper

describe('RepactadoView - flujo real de edición de observaciones (adversarial)', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    wrapper = undefined
    document.querySelectorAll('.modal').forEach((el) => el.remove())
    RepactadoApi.getRepactadoFiltrado.mockResolvedValue({ data: { data: filas } })
    RepactadoApi.getEstadosRepactado.mockResolvedValue({ data: { data: estados } })
    RepactadoApi.updateRepactado.mockResolvedValue({ data: { data: { id: 11 } } })
  })

  afterEach(() => {
    wrapper?.unmount()
    document.querySelectorAll('.modal').forEach((el) => el.remove())
  })

  it('editar fila con observación abre el textarea vacío, guarda solo lo nuevo y no filtra la anterior a la fila siguiente', async () => {
    wrapper = mount(RepactadoView)
    await flushPromises()

    const botonesEditar = wrapper.findAll('[aria-label="Editar repactado"]')
    expect(botonesEditar).toHaveLength(2)

    // Editar la primera fila y escribir una observación nueva.
    await botonesEditar[0].trigger('click')
    await flushPromises()

    expect(textareaEnBody()).not.toBeNull()
    expect(textareaEnBody().value).toBe('')

    textareaEnBody().value = 'Observación nueva para el 11'
    textareaEnBody().dispatchEvent(new Event('input'))
    await nextTick()

    botonEnBody('Actualizar').click()
    await flushPromises()

    expect(RepactadoApi.updateRepactado).toHaveBeenCalledTimes(1)
    const primerPayload = RepactadoApi.updateRepactado.mock.calls[0][0]
    expect(primerPayload.id).toBe(11)
    expect(primerPayload.observaciones_estado).toBe('Observación nueva para el 11')
    expect(JSON.stringify(primerPayload)).not.toContain('Observación anterior del repactado 11')
    expect(RepactadoApi.getRepactadoFiltrado.mock.calls.length).toBeGreaterThanOrEqual(2)

    // El guardado anterior emitió close y cerró el modal. Editar la segunda fila
    // debe arrancar vacío y no arrastrar la observación tipeada ni la de la fila.
    const botonesEditarDespues = wrapper.findAll('[aria-label="Editar repactado"]')
    await botonesEditarDespues[1].trigger('click')
    await flushPromises()

    expect(textareaEnBody().value).toBe('')

    botonEnBody('Actualizar').click()
    await flushPromises()

    expect(RepactadoApi.updateRepactado).toHaveBeenCalledTimes(2)
    const segundoPayload = RepactadoApi.updateRepactado.mock.calls[1][0]
    expect(segundoPayload.id).toBe(22)
    expect(segundoPayload.observaciones_estado).toBeNull()
    expect(JSON.stringify(segundoPayload)).not.toContain('Observación nueva para el 11')
    expect(JSON.stringify(segundoPayload)).not.toContain('Observación anterior del repactado 22')
  })

  it('cerrar con la X tras escribir y volver a editar la misma fila arranca con el textarea vacío', async () => {
    wrapper = mount(RepactadoView)
    await flushPromises()

    await wrapper.findAll('[aria-label="Editar repactado"]')[0].trigger('click')
    await flushPromises()

    textareaEnBody().value = 'Escrita y abandonada'
    textareaEnBody().dispatchEvent(new Event('input'))
    await nextTick()
    expect(wrapper.findComponent({ name: 'ModalRepactado' }).exists()).toBe(true)

    const cerrar = document.body.querySelector('.modal .btn-close')
    expect(cerrar).not.toBeNull()
    cerrar.click()
    await flushPromises()

    await wrapper.findAll('[aria-label="Editar repactado"]')[0].trigger('click')
    await flushPromises()

    expect(textareaEnBody().value).toBe('')

    botonEnBody('Actualizar').click()
    await flushPromises()
    const payload = RepactadoApi.updateRepactado.mock.calls[0][0]
    expect(payload.observaciones_estado).toBeNull()
    expect(JSON.stringify(payload)).not.toContain('Escrita y abandonada')
  })

  it('el ojo de la tabla abre solo el modal de observaciones y nunca el de edición', async () => {
    wrapper = mount(RepactadoView)
    await flushPromises()

    const ojos = wrapper.findAll('[aria-label="Ver observaciones"]')
    expect(ojos).toHaveLength(2)
    await ojos[0].trigger('click')
    await flushPromises()

    const observacion = wrapper.find('.modal-observacion')
    expect(observacion.exists()).toBe(true)
    expect(observacion.attributes('data-id')).toBe('11')
    expect(observacion.attributes('data-origen')).toBe('repactado')

    const modalEdicion = wrapper.findComponent({ name: 'ModalRepactado' })
    expect(modalEdicion.props('show')).toBe(false)
    expect(modalEdicion.props('repactadoData')).toBeNull()
  })

  it('el lápiz abre solo edición editable, nunca observaciones y sin forma de activar solo lectura', async () => {
    wrapper = mount(RepactadoView)
    await flushPromises()

    await wrapper.findAll('[aria-label="Editar repactado"]')[0].trigger('click')
    await flushPromises()

    const modalEdicion = wrapper.findComponent({ name: 'ModalRepactado' })
    expect(modalEdicion.props('show')).toBe(true)
    expect(modalEdicion.props('repactadoData').id).toBe(11)
    expect(Object.keys(modalEdicion.props())).not.toContain('soloLectura')
    expect(wrapper.findComponent({ name: 'ModalObservacionesRescicion' }).props('show')).toBe(false)
    expect(wrapper.find('.modal-observacion').exists()).toBe(false)

    const textarea = textareaEnBody()
    expect(textarea).not.toBeNull()
    expect(textarea.disabled).toBe(false)
    expect(textarea.value).toBe('')

    expect(botonEnBody('Cerrar')).toBeUndefined()
    expect(botonEnBody('Actualizar')).toBeDefined()

    const conversacion = wrapper.findComponent({ name: 'ConversacionRepactado' })
    expect(conversacion.exists()).toBe(true)
    expect(Object.keys(conversacion.props())).not.toContain('soloLectura')
    expect(conversacion.attributes('solo-lectura')).toBeUndefined()
  })
})
