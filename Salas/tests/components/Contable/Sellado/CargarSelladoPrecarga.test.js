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

const datosPrecarga = {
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
}

let wrapper

const montar = async () => {
  wrapper = mount(CargarSellado)
  await flushPromises()
}

const folioInput = (w) => w.find('input[type="number"]')

describe('CargarSellado - precarga de folio', () => {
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
  })

  afterEach(() => {
    wrapper?.unmount()
  })

  it('1. precarga null no muestra error, no llama showError y deja el formulario editable', async () => {
    SelladoApi.getSelladoPrecarcadoService.mockResolvedValue({ data: null })
    await montar()

    await folioInput(wrapper).setValue('123')
    await folioInput(wrapper).trigger('blur')
    await flushPromises()

    expect(mocks.showError).not.toHaveBeenCalled()
    expect(mocks.showSuccess).not.toHaveBeenCalled()
    expect(wrapper.vm.form.folio).toBe(123)
    expect(wrapper.vm.form.id_registro_sellado).toBe('')
    expect(wrapper.vm.form.tipo_contrato).toBe('')
    expect(wrapper.vm.form.monto_alquiler).toBe('')
    await wrapper.findAll('input[type="number"]')[2].setValue('5000')
    expect(wrapper.vm.form.monto_alquiler).toBe(5000)
  })

  it('2. precarga con datos normaliza tipos y calcula monto_contrato', async () => {
    SelladoApi.getSelladoPrecarcadoService.mockResolvedValue({ data: datosPrecarga })
    await montar()

    await folioInput(wrapper).setValue('123')
    await folioInput(wrapper).trigger('blur')
    await flushPromises()

    expect(wrapper.vm.form.id_registro_sellado).toBe(55)
    expect(wrapper.vm.form.nombre).toBe('X')
    expect(wrapper.vm.form.cantidad_meses).toBe(24)
    expect(wrapper.vm.form.monto_alquiler).toBe(80000)
    expect(wrapper.vm.form.monto_contrato).toBe(1920000)
    expect(wrapper.vm.form.hojas).toBe(3)
    expect(wrapper.vm.form.informe).toBe('SI')
    expect(wrapper.vm.form.inq_prop).toBe('NO')
    expect(wrapper.vm.form.tipo_contrato).toBe('Vivienda')
    expect(mocks.showSuccess).toHaveBeenCalled()
    expect(mocks.showError).not.toHaveBeenCalled()
  })

  it('3. precarga con strings ya normalizados se conservan y usa monto comercial', async () => {
    SelladoApi.getSelladoPrecarcadoService.mockResolvedValue({
      data: {
        ...datosPrecarga,
        id_registro_sellado: 56,
        monto_alquiler_comercial: 50000,
        monto_alquiler_vivienda: 10000,
        monto_contrato: '600000',
        nombre: 'Y',
        hojas: 2,
        tipo_contrato: 'Comercio',
        informe: 'SI',
        inq_prop: 'SI',
      },
    })
    await montar()

    await folioInput(wrapper).setValue('123')
    await folioInput(wrapper).trigger('blur')
    await flushPromises()

    expect(wrapper.vm.form.tipo_contrato).toBe('Comercio')
    expect(wrapper.vm.form.informe).toBe('SI')
    expect(wrapper.vm.form.inq_prop).toBe('SI')
    expect(wrapper.vm.form.monto_alquiler).toBe(50000)
    expect(wrapper.vm.form.monto_contrato).toBe('600000')
  })

  it('4. precarga + submit + registroGuardado llama guardarResultadoService con id_registro_sellado y resultado', async () => {
    SelladoApi.getSelladoPrecarcadoService.mockResolvedValue({ data: datosPrecarga })
    await montar()

    await folioInput(wrapper).setValue('123')
    await folioInput(wrapper).trigger('blur')
    await flushPromises()

    await wrapper.find('form').trigger('submit')
    await flushPromises()

    const resultadoEditado = { gasto_administrativo: 12500, iva_gasto_adm: 2625 }
    wrapper.findComponent(ResultadoSellado).vm.$emit('registroGuardado', resultadoEditado)
    await flushPromises()

    expect(mocks.guardarResultadoService).toHaveBeenCalledWith(
      expect.objectContaining({ id_registro_sellado: 55, resultado: resultadoEditado }),
    )
  })

  it('5. boton Limpiar tras precarga restaura id_registro_sellado, empresa e inq_prop', async () => {
    SelladoApi.getSelladoPrecarcadoService.mockResolvedValue({ data: datosPrecarga })
    await montar()

    await folioInput(wrapper).setValue('123')
    await folioInput(wrapper).trigger('blur')
    await flushPromises()

    expect(wrapper.vm.form.id_registro_sellado).toBe(55)

    const btnLimpiar = wrapper.findAll('button').find((b) => b.text().includes('Limpiar'))
    await btnLimpiar.trigger('click')
    await flushPromises()

    expect(wrapper.vm.form.id_registro_sellado).toBe('')
    expect(wrapper.vm.form.empresa).toBe('1')
    expect(wrapper.vm.form.inq_prop).toBe('NO')
  })

  it('6. submit a mano sin precarga calcula monto_contrato alquiler x meses', async () => {
    SelladoApi.getSelladoPrecarcadoService.mockResolvedValue({ data: null })
    await montar()

    wrapper.vm.form.monto_alquiler = 1000
    wrapper.vm.form.cantidad_meses = 12

    await wrapper.find('form').trigger('submit')
    await flushPromises()

    expect(mocks.calcularSelladoService).toHaveBeenCalledWith(
      expect.objectContaining({ monto_contrato: 12000 }),
    )
  })
})
