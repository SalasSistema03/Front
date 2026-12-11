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

const estados = [{ id: 3, estado: 'Activo' }]

const baseContrato = (overrides = {}) => ({
  id: 7,
  meses_contrato: 12,
  precio_alquiler: 0,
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

describe('ModalContrato - adversarial', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    wrapper = undefined
    ContratoApi.verificarPermisoUsuario.mockResolvedValue({ data: [] })
  })
  afterEach(() => wrapper?.unmount())

  // F6
  it('F6: contrato.precio_alquiler=0 y sellado.monto_alquiler_vivienda=90000 → guardar usa 90000 y monto_contrato=1080000', async () => {
    await montar(baseContrato())
    expect(wrapper.vm.form.precio_alquiler).toBe(90000)

    await btnGuardar(wrapper).trigger('click')
    await flushPromises()
    const emitado = wrapper.emitted('guardar')
    expect(emitado).toHaveLength(1)
    expect(emitado[0][0].precio_alquiler).toBe(90000)
    expect(emitado[0][0].precio_alquiler).not.toBe(0)
    expect(emitado[0][0].monto_contrato).toBe(1080000)
  })
})
