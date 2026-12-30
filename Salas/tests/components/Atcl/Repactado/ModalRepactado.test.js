import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { flushPromises, mount } from '@vue/test-utils'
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

let wrapper

const montar = async (repactado, extraProps = {}) => {
  wrapper = mount(ModalRepactado, {
    props: { show: true, repactadoData: repactado, ...extraProps },
  })
  await flushPromises()
  return wrapper
}

const btnActualizar = (w) => w.findAll('button').find((b) => b.text().includes('Actualizar'))

describe('ModalRepactado', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    wrapper = undefined
    RepactadoApi.getEstadosRepactado.mockResolvedValue({ data: { data: estados } })
    RepactadoApi.updateRepactado.mockResolvedValue({ data: { data: { id: 7 } } })
  })

  afterEach(() => {
    wrapper?.unmount()
  })

  it('en modo edición inicia con el campo Observaciones vacío aunque el repactado tenga observación anterior', async () => {
    await montar(baseRepactado())

    expect(wrapper.vm.form.observaciones).toBe('')
    expect(wrapper.find('#rep-observaciones').element.value).toBe('')
  })

  it('al escribir una observación nueva y guardar envía solo la nueva, no la anterior', async () => {
    await montar(baseRepactado())

    await wrapper.find('#rep-observaciones').setValue('Observación nueva')
    await btnActualizar(wrapper).trigger('click')
    await flushPromises()

    expect(RepactadoApi.updateRepactado).toHaveBeenCalledTimes(1)
    const payload = RepactadoApi.updateRepactado.mock.calls[0][0]
    expect(payload.observaciones_estado).toBe('Observación nueva')
    expect(payload.observaciones_estado).not.toBe('Observación anterior')
    expect(wrapper.emitted('repactadoGuardado')).toHaveLength(1)
    expect(wrapper.emitted('close')).toHaveLength(1)
  })

  it('al guardar sin escribir observación envía observaciones_estado null', async () => {
    await montar(baseRepactado())

    await btnActualizar(wrapper).trigger('click')
    await flushPromises()

    expect(RepactadoApi.updateRepactado).toHaveBeenCalledTimes(1)
    const payload = RepactadoApi.updateRepactado.mock.calls[0][0]
    expect(payload.observaciones_estado).toBeNull()
    expect(mocks.showError).not.toHaveBeenCalled()
  })

  it('al cerrar y reabrir con la misma referencia el campo Observaciones vuelve a estar vacío', async () => {
    const repactado = baseRepactado()
    await montar(repactado)

    await wrapper.find('#rep-observaciones').setValue('Escrita antes de cerrar')
    expect(wrapper.vm.form.observaciones).toBe('Escrita antes de cerrar')

    await wrapper.setProps({ show: false })
    await wrapper.setProps({ show: true, repactadoData: repactado })
    await flushPromises()

    expect(wrapper.vm.form.observaciones).toBe('')
    expect(wrapper.find('#rep-observaciones').element.value).toBe('')

    await btnActualizar(wrapper).trigger('click')
    await flushPromises()
    const payload = RepactadoApi.updateRepactado.mock.calls[0][0]
    expect(payload.observaciones_estado).toBeNull()
  })

  it('muestra el título Editar Repactado cuando hay repactadoData', async () => {
    await montar(baseRepactado())

    expect(wrapper.text()).toContain('Editar Repactado')
    expect(wrapper.text()).not.toContain('Nuevo Repactado')
  })

  it('muestra el título Nuevo Repactado cuando no hay repactadoData', async () => {
    await montar(null)

    expect(wrapper.text()).toContain('Nuevo Repactado')
    expect(wrapper.text()).not.toContain('Editar Repactado')
  })

  it('en edición mantiene habilitados los campos editables y visible el botón Actualizar', async () => {
    await montar(baseRepactado())

    expect(wrapper.find('#rep-observaciones').element.disabled).toBe(false)
    expect(wrapper.find('#rep-estado').element.disabled).toBe(false)
    expect(wrapper.find('#rep-nuevo').element.disabled).toBe(false)
    expect(btnActualizar(wrapper)).toBeDefined()
  })

  it('el footer no muestra botón Cerrar', async () => {
    await montar(baseRepactado())

    const botonCerrar = wrapper.findAll('button').find((b) => b.text().trim() === 'Cerrar')
    expect(botonCerrar).toBeUndefined()
  })

  it('al cambiar repactadoData recarga el formulario y la observación escrita vuelve a estar vacía', async () => {
    await montar(baseRepactado())

    await wrapper.find('#rep-observaciones').setValue('Escrita antes de cambiar de repactado')
    expect(wrapper.vm.form.observaciones).toBe('Escrita antes de cambiar de repactado')

    await wrapper.setProps({
      repactadoData: baseRepactado({
        id: 8,
        folio: '456',
        observaciones: 'Otra observación anterior',
      }),
    })
    await flushPromises()

    expect(wrapper.vm.form.id).toBe(8)
    expect(wrapper.vm.form.folio).toBe('456')
    expect(wrapper.vm.form.observaciones).toBe('')
    expect(wrapper.find('#rep-observaciones').element.value).toBe('')
  })

  it('al guardar con observación de solo espacios envía observaciones_estado null', async () => {
    await montar(baseRepactado())

    await wrapper.find('#rep-observaciones').setValue('   ')
    await btnActualizar(wrapper).trigger('click')
    await flushPromises()

    expect(RepactadoApi.updateRepactado).toHaveBeenCalledTimes(1)
    const payload = RepactadoApi.updateRepactado.mock.calls[0][0]
    expect(payload.observaciones_estado).toBeNull()
    expect(payload.observaciones_estado).not.toBe('   ')
  })

  it('al reabrir con la carga de estados pendiente y guardar no arrastra la observación anterior', async () => {
    const repactado = baseRepactado()
    await montar(repactado)

    await wrapper.find('#rep-observaciones').setValue('Escrita antes de cerrar')
    expect(wrapper.vm.form.observaciones).toBe('Escrita antes de cerrar')

    await wrapper.setProps({ show: false })

    let resolver
    RepactadoApi.getEstadosRepactado.mockImplementationOnce(
      () =>
        new Promise((resolve) => {
          resolver = resolve
        })
    )

    await wrapper.setProps({ show: true, repactadoData: repactado })
    expect(wrapper.vm.form.observaciones).toBe('')

    await btnActualizar(wrapper).trigger('click')
    try {
      expect(RepactadoApi.updateRepactado).toHaveBeenCalledTimes(1)
      const payload = RepactadoApi.updateRepactado.mock.calls[0][0]
      expect(payload.observaciones_estado).toBeNull()
    } finally {
      resolver({ data: { data: estados } })
      await flushPromises()
    }
  })
})
