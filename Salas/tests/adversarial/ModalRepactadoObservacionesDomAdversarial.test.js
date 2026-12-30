import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { flushPromises, mount } from '@vue/test-utils'
import { nextTick } from 'vue'
import ModalRepactado from '@/components/Atcl/Repactado/ModalRepactado.vue'
import * as RepactadoApi from '@/Services/api/Contrato/Repactado'

const mocks = vi.hoisted(() => ({
  showError: vi.fn(),
  showSuccess: vi.fn(),
  handleApiError: vi.fn(),
}))

vi.mock('@/Services/api/Contrato/Repactado', () => ({
  getEstadosRepactado: vi.fn(),
  updateRepactado: vi.fn(),
}))

vi.mock('@/components/Atcl/Repactado/ConversacionRepactado.vue', () => ({
  default: {
    name: 'ConversacionRepactado',
    props: ['repactadoId', 'activa'],
    template: '<div class="conversacion-stub" />',
  },
}))

vi.mock('@/composables/useToast', () => ({
  useToast: () => ({
    showError: mocks.showError,
    showSuccess: mocks.showSuccess,
    handleApiError: mocks.handleApiError,
  }),
}))

const estados = [{ id: 3, estado: 'Activo' }]

const baseRepactado = (overrides = {}) => ({
  id: 7,
  propiedadId: 10,
  folio: '123',
  estado: 'Activo',
  estadoId: 3,
  observaciones: 'Observación anterior',
  viejo: 1000,
  montoDocumento: 0,
  reconocimiento: 0,
  nuevo: '',
  ...overrides,
})

const textareaEnBody = () => document.body.querySelector('#rep-observaciones')

const botonEnBody = (texto) =>
  [...document.body.querySelectorAll('button')].find((b) => b.textContent.includes(texto))

let wrapper

describe('ModalRepactado observaciones con BaseModal real (Teleport) - adversarial', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    wrapper = undefined
    document.body.innerHTML = ''
    RepactadoApi.getEstadosRepactado.mockResolvedValue({ data: { data: estados } })
    RepactadoApi.updateRepactado.mockResolvedValue({ data: { data: { id: 7 } } })
  })

  afterEach(() => {
    wrapper?.unmount()
    document.body.innerHTML = ''
  })

  it('en edición el textarea teleportado arranca vacío, tras escribir y reabrir vuelve a quedar vacío y guarda null', async () => {
    wrapper = mount(ModalRepactado, {
      props: { show: true, repactadoData: baseRepactado() },
    })
    await flushPromises()

    const textarea = textareaEnBody()
    expect(textarea).not.toBeNull()
    expect(textarea.value).toBe('')
    expect(textarea.disabled).toBe(false)

    textarea.value = 'Tipeada directo en el DOM'
    textarea.dispatchEvent(new Event('input'))
    await nextTick()
    expect(wrapper.vm.form.observaciones).toBe('Tipeada directo en el DOM')

    await wrapper.setProps({ show: false })
    await wrapper.setProps({ show: true, repactadoData: baseRepactado() })
    await flushPromises()

    expect(textareaEnBody().value).toBe('')
    expect(wrapper.vm.form.observaciones).toBe('')

    botonEnBody('Actualizar').click()
    await flushPromises()

    expect(RepactadoApi.updateRepactado).toHaveBeenCalledTimes(1)
    expect(RepactadoApi.updateRepactado.mock.calls[0][0].observaciones_estado).toBeNull()
  })

  it('pasar soloLectura en el DOM real no abre modo lectura: textarea vacío y habilitado, sin Cerrar y con Actualizar', async () => {
    wrapper = mount(ModalRepactado, {
      props: { show: true, repactadoData: baseRepactado(), soloLectura: true },
    })
    await flushPromises()

    const textarea = textareaEnBody()
    expect(textarea).not.toBeNull()
    expect(textarea.value).toBe('')
    expect(textarea.disabled).toBe(false)
    expect(botonEnBody('Actualizar')).toBeDefined()
    expect(botonEnBody('Cerrar')).toBeUndefined()
    expect(document.body.querySelector('.modal-title').textContent).toContain('Editar Repactado')

    const boton = botonEnBody('Actualizar')
    boton.click()
    await flushPromises()
    expect(RepactadoApi.updateRepactado).toHaveBeenCalledTimes(1)
    expect(RepactadoApi.updateRepactado.mock.calls[0][0].observaciones_estado).toBeNull()
  })

  it('en el DOM real todos los campos editables quedan habilitados y el footer solo tiene la acción Guardar/Actualizar', async () => {
    wrapper = mount(ModalRepactado, {
      props: { show: true, repactadoData: baseRepactado() },
    })
    await flushPromises()

    const editables = [
      '#rep-estado',
      '#rep-plazo',
      '#rep-condicion',
      '#rep-situacion',
      '#rep-observaciones',
      '#rep-cuentaCorriente',
      '#rep-nuevo',
    ]
    for (const selector of editables) {
      const campo = document.body.querySelector(selector)
      expect(campo).not.toBeNull()
      expect(campo.disabled).toBe(false)
    }

    const botonesFooter = [...document.body.querySelectorAll('.modal-footer button')]
    expect(botonesFooter).toHaveLength(1)
    expect(botonesFooter[0].textContent).toContain('Actualizar')
    expect(botonesFooter.some((b) => b.textContent.trim() === 'Cerrar')).toBe(false)
  })

  it('al desmontar el modal el Teleport se limpia del DOM', async () => {
    wrapper = mount(ModalRepactado, {
      props: { show: true, repactadoData: baseRepactado() },
    })
    await flushPromises()
    expect(textareaEnBody()).not.toBeNull()

    wrapper.unmount()
    wrapper = undefined
    expect(textareaEnBody()).toBeNull()
  })
})
