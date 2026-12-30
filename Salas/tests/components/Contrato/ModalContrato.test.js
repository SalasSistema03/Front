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
    template: `
      <div v-if="show">
        <slot name="title" />
        <slot name="body" />
        <slot name="footer" />
      </div>
    `,
  },
}))

vi.mock('@/composables/useToast', () => ({
  useToast: () => ({
    showError: mocks.showError,
    showSuccess: mocks.showSuccess,
  }),
}))

vi.mock('@/composables/useDateFormatter', () => ({
  useDateFormatter: () => ({
    formatDate: (fecha) => fecha,
    formatPeriod: (fecha) => fecha,
    formatDateForInput: (fecha) => fecha || '',
  }),
}))

const estados = [{ id: 3, estado: 'Activo' }]

const baseContrato = (overrides = {}) => ({
  id: 7,
  meses_contrato: 12,
  precio_alquiler: 90000,
  historial_estado_contrato: { id_estado: 3 },
  propiedad: { folios: [{ folio: 123, empresa_id: 1 }] },
  registro_sellado: {
    monto_alquiler_comercial: 0,
    monto_alquiler_vivienda: 90000,
    monto_contrato: null,
    cantidad_meses: 12,
    tipo_contrato: 2,
    informe: 1,
    inq_prop: 'SI',
  },
  ...overrides,
})

let wrapper

const montar = (contrato) => {
  wrapper = mount(ModalContrato, { props: { show: true, contrato, estados } })
  return flushPromises().then(() => wrapper)
}

const btnGuardar = (w) => w.findAll('button').find((b) => b.text().includes('Guardar Cambios'))

describe('ModalContrato', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    wrapper = undefined
    ContratoApi.verificarPermisoUsuario.mockResolvedValue({ data: [] })
  })

  afterEach(() => {
    wrapper?.unmount()
  })

  it('7. precarga desde sellado: precio alquiler cae a vivienda y monto_contrato se recalcula al guardar', async () => {
    const contrato = baseContrato({
      id: 7,
      meses_contrato: 12,
      precio_alquiler: 90000,
      registro_sellado: {
        monto_alquiler_comercial: 0,
        monto_alquiler_vivienda: 90000,
        monto_contrato: null,
        cantidad_meses: 12,
        tipo_contrato: 2,
        informe: 1,
        inq_prop: 'SI',
      },
    })
    await montar(contrato)

    expect(wrapper.vm.form.precio_alquiler).toBe(90000)
    expect(wrapper.vm.form.cant_meses).toBe(12)
    expect(wrapper.vm.form.monto_contrato).toBe(1080000)
    expect(wrapper.vm.form.tipo_contrato).toBe('Comercio')
    expect(wrapper.vm.form.informe).toBe('SI')

    await btnGuardar(wrapper).trigger('click')
    await flushPromises()

    expect(mocks.showError).not.toHaveBeenCalled()
    const emitado = wrapper.emitted('guardar')
    expect(emitado).toHaveLength(1)
    expect(emitado[0][0]).toMatchObject({
      id_proceso: 7,
      precio_alquiler: 90000,
      monto_contrato: 1080000,
      tipo_contrato: 'Comercio',
      informe: 'SI',
    })
  })

  it('8. al guardar se recalcula precio x meses aunque monto_contrato del sellado sea otro', async () => {
    const contrato = baseContrato({
      id: 8,
      meses_contrato: 12,
      precio_alquiler: 75000,
      registro_sellado: {
        monto_alquiler_comercial: 75000,
        monto_alquiler_vivienda: 0,
        monto_contrato: 500000,
        cantidad_meses: 12,
        tipo_contrato: 1,
        informe: 0,
        inq_prop: 'NO',
      },
    })
    await montar(contrato)

    expect(wrapper.vm.form.monto_contrato).toBe(500000)
    expect(wrapper.vm.form.cant_meses).toBe(12)
    expect(wrapper.vm.form.precio_alquiler).toBe(75000)

    await btnGuardar(wrapper).trigger('click')
    await flushPromises()
    let emitado = wrapper.emitted('guardar')
    expect(emitado).toHaveLength(1)
    expect(emitado[0][0].monto_contrato).toBe(900000)
    expect(emitado[0][0].monto_contrato).not.toBe(500000)

    const inputMeses = wrapper.findAll('input[type="number"]')[2]
    await inputMeses.setValue('24')
    await btnGuardar(wrapper).trigger('click')
    await flushPromises()
    emitado = wrapper.emitted('guardar')
    expect(emitado).toHaveLength(2)
    expect(emitado[1][0].monto_contrato).toBe(1800000)
  })

  it('10. no precarga la observación anterior: el textarea arranca vacío aunque el histórico tenga texto', async () => {
    const contrato = baseContrato({
      id_historial_estado_contrato: 55,
      historial_estado_contrato: {
        id_estado: 3,
        observaciones: 'Ingresa al sector Contratos Nuevos',
      },
    })
    await montar(contrato)

    expect(wrapper.vm.form.observaciones).toBe('')
    expect(wrapper.find('textarea').element.value).toBe('')
  })

  it('11. al escribir una observación nueva y guardar emite solo la nueva, no la anterior', async () => {
    const contrato = baseContrato({
      id_historial_estado_contrato: 55,
      historial_estado_contrato: {
        id_estado: 3,
        observaciones: 'Ingresa al sector Contratos Nuevos',
      },
    })
    await montar(contrato)

    await wrapper.find('textarea').setValue('Observación nueva')
    await btnGuardar(wrapper).trigger('click')
    await flushPromises()

    const emitado = wrapper.emitted('guardar')
    expect(emitado).toHaveLength(1)
    expect(emitado[0][0].observaciones).toBe('Observación nueva')
    expect(emitado[0][0].id_proceso).toBe(7)
    expect(emitado[0][0].id_historial).toBe(55)
  })

  it('12. si no se escribe nada en un estado que no exige observación emite observaciones vacío', async () => {
    const contrato = baseContrato({
      id_historial_estado_contrato: 55,
      historial_estado_contrato: {
        id_estado: 3,
        observaciones: 'Ingresa al sector Contratos Nuevos',
      },
    })
    await montar(contrato)

    await btnGuardar(wrapper).trigger('click')
    await flushPromises()

    expect(mocks.showError).not.toHaveBeenCalled()
    const emitado = wrapper.emitted('guardar')
    expect(emitado).toHaveLength(1)
    expect(emitado[0][0].observaciones).toBe('')
  })

  it('13. al cambiar la prop contrato con otro histórico el campo vuelve a quedar vacío', async () => {
    const contratoA = baseContrato({
      id: 7,
      historial_estado_contrato: {
        id_estado: 3,
        observaciones: 'Ingresa al sector Contratos Nuevos',
      },
    })
    await montar(contratoA)
    await wrapper.find('textarea').setValue('Escrita manualmente')
    expect(wrapper.vm.form.observaciones).toBe('Escrita manualmente')

    const contratoB = baseContrato({
      id: 8,
      historial_estado_contrato: {
        id_estado: 3,
        observaciones: 'Otra observación histórica',
      },
    })
    await wrapper.setProps({ contrato: contratoB })
    await flushPromises()

    expect(wrapper.vm.form.observaciones).toBe('')
    expect(wrapper.find('textarea').element.value).toBe('')
  })

  it('14. al reabrir el modal con la misma referencia de contrato reinicia observaciones y el resto de los campos', async () => {
    const contrato = baseContrato({
      id: 7,
      meses_contrato: 12,
      precio_alquiler: 90000,
      historial_estado_contrato: {
        id_estado: 3,
        observaciones: 'Ingresa al sector Contratos Nuevos',
      },
    })
    await montar(contrato)
    await wrapper.find('textarea').setValue('Escrita antes de cerrar')
    await wrapper.find('input[type="number"]').setValue('1')
    expect(wrapper.vm.form.observaciones).toBe('Escrita antes de cerrar')

    await wrapper.setProps({ show: false })
    await wrapper.setProps({ show: true, contrato })
    await flushPromises()

    expect(wrapper.vm.form.observaciones).toBe('')
    expect(wrapper.find('textarea').element.value).toBe('')
    expect(wrapper.vm.form.precio_alquiler).toBe(90000)
    expect(wrapper.vm.form.cant_meses).toBe(12)
    expect(wrapper.vm.form.monto_contrato).toBe(1080000)

    await btnGuardar(wrapper).trigger('click')
    await flushPromises()

    const emitado = wrapper.emitted('guardar')
    expect(emitado).toHaveLength(1)
    expect(emitado[0][0].observaciones).toBe('')
    expect(emitado[0][0].observaciones).not.toBe('Escrita antes de cerrar')
  })

  it('15. tras cerrar y reabrir con la misma referencia, guarda solo la observación nueva escrita', async () => {
    const contrato = baseContrato({
      id: 7,
      historial_estado_contrato: {
        id_estado: 3,
        observaciones: 'Ingresa al sector Contratos Nuevos',
      },
    })
    await montar(contrato)
    await wrapper.find('textarea').setValue('Observación descartada')

    await wrapper.setProps({ show: false })
    await wrapper.setProps({ show: true, contrato })
    await flushPromises()

    expect(wrapper.find('textarea').element.value).toBe('')
    await wrapper.find('textarea').setValue('Observación reabierta')
    await btnGuardar(wrapper).trigger('click')
    await flushPromises()

    const emitado = wrapper.emitted('guardar')
    expect(emitado).toHaveLength(1)
    expect(emitado[0][0].observaciones).toBe('Observación reabierta')
    expect(emitado[0][0].observaciones).not.toBe('Observación descartada')
  })

  it('9. contrato sin registro_sellado no rompe al abrir ni al guardar y no inventa valores', async () => {
    const contrato = baseContrato({
      id: 9,
      meses_contrato: null,
      precio_alquiler: null,
      registro_sellado: null,
    })
    await montar(contrato)

    expect(wrapper.vm.form.precio_alquiler).toBe('')
    expect(wrapper.vm.form.cant_meses).toBe('')
    expect(wrapper.vm.form.monto_contrato).toBe('')
    expect(wrapper.vm.form.tipo_contrato).toBe('')
    expect(wrapper.vm.form.informe).toBe('')

    await btnGuardar(wrapper).trigger('click')
    await flushPromises()

    expect(mocks.showError).not.toHaveBeenCalled()
    const emitado = wrapper.emitted('guardar')
    expect(emitado).toHaveLength(1)
    expect(emitado[0][0].precio_alquiler).toBe('')
    expect(emitado[0][0].monto_contrato).toBe('')
  })
})
