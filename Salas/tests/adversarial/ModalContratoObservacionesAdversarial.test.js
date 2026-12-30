import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { flushPromises, mount } from '@vue/test-utils'
import ModalContrato from '@/components/Contrato/Contrato Nuevo/ModalContrato.vue'
import * as ContratoApi from '@/Services/api/Contrato/Contrato'

const mocks = vi.hoisted(() => ({
  verificarPermisoUsuario: vi.fn(),
  showError: vi.fn(),
  showSuccess: vi.fn(),
}))

vi.mock('@/Services/api/Contrato/Contrato', () => ({
  verificarPermisoUsuario: mocks.verificarPermisoUsuario,
}))

vi.mock('@/components/base/BaseModal.vue', () => ({
  default: {
    name: 'BaseModal',
    props: ['show', 'size'],
    template: `<div v-if="show"><slot name="title" /><slot name="body" /><slot name="footer" /></div>`,
  },
}))

vi.mock('@/composables/useToast', () => ({
  useToast: () => ({ showError: mocks.showError, showSuccess: mocks.showSuccess }),
}))

vi.mock('@/composables/useDateFormatter', () => ({
  useDateFormatter: () => ({
    formatDate: (f) => f,
    formatPeriod: (f) => f,
    formatDateForInput: (f) => f || '',
  }),
}))

const estados = [
  { id: 3, estado: 'Activo' },
  { id: 4, estado: 'Reserva Caída' },
]

const baseContrato = (overrides = {}) => ({
  id: 7,
  id_historial_estado_contrato: 55,
  meses_contrato: 12,
  precio_alquiler: 90000,
  historial_estado_contrato: { id_estado: 3 },
  propiedad: { folios: [{ folio: 123, empresa_id: 1 }] },
  registro_sellado: {
    monto_alquiler_comercial: 90000,
    monto_alquiler_vivienda: 0,
    monto_contrato: null,
    cantidad_meses: 12,
    tipo_contrato: 2,
    informe: 1,
    inq_prop: 'SI',
  },
  ...overrides,
})

let wrapper

const montar = (contrato, props = {}) => {
  wrapper = mount(ModalContrato, {
    props: { show: true, contrato, estados, ...props },
  })
  return flushPromises().then(() => wrapper)
}

const btnGuardar = (w) => w.findAll('button').find((b) => b.text().includes('Guardar Cambios'))

const seleccionarEstado = async (w, id) => {
  const select = w.find('select')
  await select.setValue(String(id))
}

describe('ModalContrato observaciones - adversarial', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    wrapper = undefined
    ContratoApi.verificarPermisoUsuario.mockResolvedValue({ data: [] })
  })

  afterEach(() => wrapper?.unmount())

  it('historial con HTML/espacios no se precarga ni se refleja en el textarea', async () => {
    await montar(
      baseContrato({
        historial_estado_contrato: {
          id_estado: 3,
          observaciones: '   <b>Observación</b><script>alert(1)</script>   ',
        },
      }),
    )

    const textarea = wrapper.find('textarea')
    expect(textarea.exists()).toBe(true)
    expect(textarea.element.value).toBe('')
    expect(wrapper.vm.form.observaciones).toBe('')

    await btnGuardar(wrapper).trigger('click')
    await flushPromises()
    expect(wrapper.emitted('guardar')).toHaveLength(1)
    expect(wrapper.emitted('guardar')[0][0].observaciones).toBe('')
  })

  it('reapertura del modal con el mismo contrato no conserva la observación tipeada', async () => {
    const contrato = baseContrato({
      historial_estado_contrato: { id_estado: 3, observaciones: 'Histórica' },
    })
    await montar(contrato)

    await wrapper.find('textarea').setValue('Observación tipeada')
    expect(wrapper.vm.form.observaciones).toBe('Observación tipeada')

    await wrapper.setProps({ show: false })
    await wrapper.setProps({ show: true })
    await flushPromises()

    expect(wrapper.vm.form.observaciones).toBe('')
    expect(wrapper.find('textarea').element.value).toBe('')
  })

  it('Reserva Caída con observación solo de espacios no emite guardar y llama a showError', async () => {
    await montar(
      baseContrato({
        historial_estado_contrato: { id_estado: 4, observaciones: 'Histórica' },
      }),
    )

    await wrapper.find('textarea').setValue('   \t\n  ')
    await btnGuardar(wrapper).trigger('click')
    await flushPromises()

    expect(wrapper.emitted('guardar')).toBeUndefined()
    expect(mocks.showError).toHaveBeenCalledWith('Debe ingresar una observación para este estado.')
  })

  it('Reserva Caída sin observación nueva queda bloqueada aunque el histórico tenga texto', async () => {
    await montar(
      baseContrato({
        historial_estado_contrato: { id_estado: 4, observaciones: 'Observación anterior' },
      }),
    )

    await btnGuardar(wrapper).trigger('click')
    await flushPromises()

    expect(wrapper.emitted('guardar')).toBeUndefined()
    expect(mocks.showError).toHaveBeenCalledTimes(1)
    // El estado "Reserva Caída" con id de tipo string también debe reconocerse.
    await wrapper.setProps({
      contrato: baseContrato({
        historial_estado_contrato: { id_estado: '4', observaciones: 'Otra anterior' },
      }),
    })
    await flushPromises()
    await btnGuardar(wrapper).trigger('click')
    await flushPromises()
    expect(wrapper.emitted('guardar')).toBeUndefined()
    expect(mocks.showError).toHaveBeenCalledTimes(2)
  })

  it('Reserva Caída con observación real y resto del payload: guarda lo escrito y conserva el contrato', async () => {
    await montar(
      baseContrato({
        historial_estado_contrato: {
          id_estado: 4,
          observaciones: 'Histórica que no debe precargarse',
          gastos_administrativos: 500,
          cuotas_ga: 6,
        },
      }),
    )

    await wrapper.find('textarea').setValue('  Se cae la reserva por falta de documentación  ')
    await btnGuardar(wrapper).trigger('click')
    await flushPromises()

    expect(mocks.showError).not.toHaveBeenCalled()
    const emitado = wrapper.emitted('guardar')
    expect(emitado).toHaveLength(1)
    expect(emitado[0][0]).toMatchObject({
      id_proceso: 7,
      id_historial: 55,
      observaciones: '  Se cae la reserva por falta de documentación  ',
      id_estado: 4,
      gastos_administrativos: 500,
      cuotas: 6,
      cant_meses: 12,
      precio_alquiler: 90000,
      monto_contrato: 1080000,
      tipo_contrato: 'Comercio',
      informe: 'SI',
    })
  })

  it('cambiar a Reserva Caída desde el select exige observación y no emite con texto vacío', async () => {
    await montar(baseContrato({ historial_estado_contrato: { id_estado: 3 } }))

    await seleccionarEstado(wrapper, 4)
    expect(wrapper.find('textarea').attributes('required')).toBeDefined()

    await btnGuardar(wrapper).trigger('click')
    await flushPromises()

    expect(wrapper.emitted('guardar')).toBeUndefined()
    expect(mocks.showError).toHaveBeenCalledWith('Debe ingresar una observación para este estado.')

    await wrapper.find('textarea').setValue('Motivo')
    await btnGuardar(wrapper).trigger('click')
    await flushPromises()
    expect(wrapper.emitted('guardar')).toHaveLength(1)
    expect(wrapper.emitted('guardar')[0][0].observaciones).toBe('Motivo')
  })

  it('contrato sin historial_estado_contrato: textarea vacío y guardar no rompe', async () => {
    await montar(baseContrato({ historial_estado_contrato: null }))

    expect(wrapper.find('textarea').element.value).toBe('')
    await btnGuardar(wrapper).trigger('click')
    await flushPromises()

    expect(mocks.showError).not.toHaveBeenCalled()
    const emitado = wrapper.emitted('guardar')
    expect(emitado).toHaveLength(1)
    expect(emitado[0][0].observaciones).toBe('')
  })

  it('prop contrato null no rompe al abrir y el textarea arranca vacío', async () => {
    await montar(null)

    expect(wrapper.find('textarea').element.value).toBe('')
    await btnGuardar(wrapper).trigger('click')
    await flushPromises()
    expect(mocks.showError).not.toHaveBeenCalled()
    expect(wrapper.emitted('guardar')[0][0].observaciones).toBe('')
  })
})
