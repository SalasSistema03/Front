import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { flushPromises, mount } from '@vue/test-utils'
import CargarSellado from '@/components/Contable/Sellado/CargarSellado.vue'
import ResultadoSellado from '@/components/Contable/Sellado/ResultadoSellado.vue'
import * as SelladoApi from '@/Services/api/Contable/selladoApi'

const mocks = vi.hoisted(() => ({
  calcularSelladoService: vi.fn(),
  guardarResultadoService: vi.fn(),
  getRegistrosService: vi.fn(),
  getSelladoPrecarcadoService: vi.fn(),
  showSuccess: vi.fn(),
  showError: vi.fn(),
}))

vi.mock('@/Services/api/Contable/selladoApi.js', () => ({
  calcularSelladoService: mocks.calcularSelladoService,
  guardarResultadoService: mocks.guardarResultadoService,
  getRegistrosService: mocks.getRegistrosService,
  getSelladoPrecarcadoService: mocks.getSelladoPrecarcadoService,
}))

vi.mock('@/composables/useToast.js', () => ({
  useToast: () => ({
    showSuccess: mocks.showSuccess,
    showError: mocks.showError,
  }),
}))

let wrapper

const montar = async () => {
  wrapper = mount(CargarSellado)
  await flushPromises()
}

const folioInput = (w) => w.find('input[type="number"]')

const basePrecarga = (overrides = {}) => ({
  id_registro_sellado: 55,
  tipo_contrato: 1,
  informe: 1,
  inq_prop: 0,
  monto_alquiler_comercial: 0,
  monto_alquiler_vivienda: 80000,
  cantidad_meses: 24,
  monto_contrato: '',
  nombre: 'X',
  hojas: 3,
  ...overrides,
})

describe('CargarSellado - adversarial', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    wrapper = undefined
    SelladoApi.calcularSelladoService.mockResolvedValue({
      data: { data: { gasto_administrativo: 10000 } },
    })
    SelladoApi.getRegistrosService.mockResolvedValue({
      data: { data: { registros: [] }, permisos: { guardar: true } },
    })
    SelladoApi.guardarResultadoService.mockResolvedValue({})
    SelladoApi.getSelladoPrecarcadoService.mockReset()
    SelladoApi.getSelladoPrecarcadoService.mockResolvedValue({ data: null })
  })

  afterEach(() => {
    wrapper?.unmount()
  })

  // F4
  it('F4: precarga A (id 55) luego B sin id → guardar no arrastra id 55', async () => {
    await montar()
    SelladoApi.getSelladoPrecarcadoService.mockResolvedValueOnce({ data: basePrecarga({ id_registro_sellado: 55 }) })
    await folioInput(wrapper).setValue('1')
    await folioInput(wrapper).trigger('blur')
    await flushPromises()
    expect(wrapper.vm.form.id_registro_sellado).toBe(55)

    SelladoApi.getSelladoPrecarcadoService.mockResolvedValueOnce({ data: null })
    await folioInput(wrapper).setValue('2')
    await folioInput(wrapper).trigger('blur')
    await flushPromises()

    await wrapper.find('form').trigger('submit')
    await flushPromises()
    const res = { gasto_administrativo: 12500 }
    wrapper.findComponent(ResultadoSellado).vm.$emit('registroGuardado', res)
    await flushPromises()

    const call = mocks.guardarResultadoService.mock.calls.at(-1)?.[0]
    expect(call?.id_registro_sellado).not.toBe(55)
  })

  // F1
  it('F1a: tipo_contrato=3 precarga → Cochera en form', async () => {
    await montar()
    SelladoApi.getSelladoPrecarcadoService.mockResolvedValueOnce({ data: basePrecarga({ tipo_contrato: 3 }) })
    await folioInput(wrapper).setValue('1')
    await folioInput(wrapper).trigger('blur')
    await flushPromises()
    expect(wrapper.vm.form.tipo_contrato).toBe('Cochera')
  })

  it('F1b: tipo_contrato=99 no debe mapear silenciosamente a Cochera(3) en payload de calculo', async () => {
    await montar()
    SelladoApi.getSelladoPrecarcadoService.mockResolvedValueOnce({ data: basePrecarga({ tipo_contrato: 99 }) })
    await folioInput(wrapper).setValue('1')
    await folioInput(wrapper).trigger('blur')
    await flushPromises()

    // comportamiento correcto: form no debe quedar en un valor que handleSubmit mapee a Cochera(3)
    // aceptamos '' (invalido) como correcto
    expect(wrapper.vm.form.tipo_contrato).toBe('')

    wrapper.vm.form.monto_alquiler = 1000
    wrapper.vm.form.cantidad_meses = 12
    await wrapper.find('form').trigger('submit')
    await flushPromises()
    const payload = mocks.calcularSelladoService.mock.calls.at(-1)?.[0]
    expect(payload?.tipo_contrato).not.toBe(3)
  })

  // F5
  it('F5: monto_contrato="0" explicito se respeta (no se reemplaza por alquiler x meses)', async () => {
    await montar()
    SelladoApi.getSelladoPrecarcadoService.mockResolvedValueOnce({ data: null })
    await flushPromises()
    wrapper.vm.form.monto_alquiler = 1000
    wrapper.vm.form.cantidad_meses = 12
    wrapper.vm.form.monto_contrato = '0'
    await wrapper.find('form').trigger('submit')
    await flushPromises()
    const payload = mocks.calcularSelladoService.mock.calls.at(-1)?.[0]
    expect(Number(payload?.monto_contrato)).toBe(0)
  })

  // F9
  it('F9a: precarga null seco → sin crash, form editable', async () => {
    await montar()
    SelladoApi.getSelladoPrecarcadoService.mockResolvedValueOnce({ data: null })
    await folioInput(wrapper).setValue('1')
    await folioInput(wrapper).trigger('blur')
    await flushPromises()
    expect(mocks.showError).not.toHaveBeenCalled()
    await wrapper.findAll('input[type="number"]')[2]?.setValue?.(5000)
    expect(wrapper.vm.form.monto_alquiler).toBeDefined()
  })

  it('F9b: precarga {data:null} → sin crash', async () => {
    await montar()
    SelladoApi.getSelladoPrecarcadoService.mockResolvedValueOnce({ data: { data: null } })
    await folioInput(wrapper).setValue('1')
    await folioInput(wrapper).trigger('blur')
    await flushPromises()
    expect(mocks.showError).not.toHaveBeenCalled()
  })

  it('F9c: precarga {} → sin crash', async () => {
    await montar()
    SelladoApi.getSelladoPrecarcadoService.mockResolvedValueOnce({ data: {} })
    await folioInput(wrapper).setValue('1')
    await folioInput(wrapper).trigger('blur')
    await flushPromises()
    expect(mocks.showError).not.toHaveBeenCalled()
  })

  // F-extra
  it('F-extra1: informe="0" string e inq_prop=1 → NO/SI', async () => {
    await montar()
    SelladoApi.getSelladoPrecarcadoService.mockResolvedValueOnce({ data: basePrecarga({ informe: '0', inq_prop: 1 }) })
    await folioInput(wrapper).setValue('1')
    await folioInput(wrapper).trigger('blur')
    await flushPromises()
    expect(wrapper.vm.form.informe).toBe('NO')
    expect(wrapper.vm.form.inq_prop).toBe('SI')
  })

  it('F-extra2: doble precarga A(55)→B(77) → guardar usa 77', async () => {
    await montar()
    SelladoApi.getSelladoPrecarcadoService.mockResolvedValueOnce({ data: basePrecarga({ id_registro_sellado: 55 }) })
    await folioInput(wrapper).setValue('1')
    await folioInput(wrapper).trigger('blur')
    await flushPromises()

    SelladoApi.getSelladoPrecarcadoService.mockResolvedValueOnce({ data: basePrecarga({ id_registro_sellado: 77 }) })
    await folioInput(wrapper).setValue('2')
    await folioInput(wrapper).trigger('blur')
    await flushPromises()

    await wrapper.find('form').trigger('submit')
    await flushPromises()
    const res = { gasto_administrativo: 12500 }
    wrapper.findComponent(ResultadoSellado).vm.$emit('registroGuardado', res)
    await flushPromises()

    const call = mocks.guardarResultadoService.mock.calls.at(-1)?.[0]
    expect(call?.id_registro_sellado).toBe(77)
  })
})
