import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { flushPromises, mount } from '@vue/test-utils'
import ModalConsorcio from '@/components/Impuestos/Expensas/Consorcios/Modales/ModalConsorcio.vue'
import * as ExpensasApi from '@/Services/api/Impuestos/expensasApi.js'

const mocks = vi.hoisted(() => ({
  crearEdificioService: vi.fn(),
  actualizarEdificioService: vi.fn(),
  error: vi.fn(),
  success: vi.fn(),
}))

vi.mock('@/Services/api/Impuestos/expensasApi.js', () => ({
  crearEdificioService: mocks.crearEdificioService,
  actualizarEdificioService: mocks.actualizarEdificioService,
}))

vi.mock('@/utils/alertas', () => ({
  alertas: {
    error: mocks.error,
    success: mocks.success,
  },
}))

vi.mock('@/components/base/BaseModal.vue', () => ({
  default: {
    name: 'BaseModal',
    props: ['show'],
    template: `
      <div v-if="show">
        <slot name="title" />
        <slot name="body" />
        <slot name="footer" />
      </div>
    `,
  },
}))

vi.mock('@/components/base/SelectPredictivo.vue', () => ({
  default: {
    name: 'SelectPredictivo',
    props: ['modelValue'],
    emits: ['update:modelValue'],
    template: `
      <input
        aria-label="Administrador"
        :value="modelValue"
        @input="$emit('update:modelValue', $event.target.value)"
      />
    `,
  },
}))

const propsBase = {
  show: true,
  modoEdicion: false,
  consorcio: null,
  listaCalles: [{ id: 12, name: 'San Martín' }],
  listaAdministradores: [{ id: 34, nombre: 'Administración Centro' }],
  listaBancos: [{ id: 7, cbu: '007', nombre: 'Banco Nación' }],
}

let wrapper

const montar = async (props = {}) => {
  wrapper = mount(ModalConsorcio, { props: { ...propsBase, ...props } })
  await flushPromises()
  return wrapper
}

const seleccionarCalle = async () => {
  const inputCalle = wrapper.find('input[placeholder="Escribí para buscar..."]')
  await inputCalle.trigger('focus')
  await inputCalle.setValue('San')
  await wrapper.get('button.list-group-item-action').trigger('click')
}

const completarDatosRequeridos = async () => {
  await wrapper.find('input[required][type="text"]').setValue('Consorcio Centro')
  await seleccionarCalle()
  await wrapper.find('input[type="number"]').setValue('123')
  await wrapper.get('[aria-label="Administrador"]').setValue('34')
}

const completarDatosDeposito = async ({ tipoCuenta } = {}) => {
  await completarDatosRequeridos()
  await wrapper.find('select').setValue('DEPOSITO')
  await wrapper.find('input[placeholder^="Ingrese CBU"]').setValue('0071234567890123456789')
  await wrapper.find('input[placeholder="Ingrese el titular de la cuenta"]').setValue('Titular Ejemplo')
  await wrapper.find('input[placeholder^="Ingrese CUIT"]').setValue('20-12345678-9')
  if (tipoCuenta) await wrapper.findAll('select')[1].setValue(tipoCuenta)
}

const guardar = async () => {
  await wrapper.findAll('button').find((button) => button.text().includes('Guardar Cambios')).trigger('click')
  await flushPromises()
}

describe('ModalConsorcio - datos bancarios de depósito', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    wrapper = undefined
    ExpensasApi.crearEdificioService.mockResolvedValue({ data: { message: 'Consorcio creado' } })
    ExpensasApi.actualizarEdificioService.mockResolvedValue({ data: { message: 'Consorcio actualizado' } })
  })

  afterEach(() => {
    wrapper?.unmount()
  })

  it('muestra las opciones de tipo de cuenta solo para depósito', async () => {
    await montar()

    expect(wrapper.find('select').exists()).toBe(true)
    expect(wrapper.findAll('select')).toHaveLength(1)
    expect(wrapper.find('select').findAll('option').map((option) => option.text())).toEqual([
      'SELECCIONE',
      'EFECTIVO',
      'TRANSFERENCIA',
      'DEPOSITO',
      'CHEQUE',
    ])
    expect(wrapper.text()).not.toContain('Tipo de cuenta')

    await wrapper.find('select').setValue('DEPOSITO')

    const selectores = wrapper.findAll('select')
    expect(selectores).toHaveLength(2)
    expect(selectores[1].findAll('option').map((option) => option.element.value)).toEqual([
      '',
      'CUENTA CORRIENTE',
      'CAJA DE AHORRO',
      'CUENTA ÚNICA',
      'CUENTA ESPECIAL',
    ])

    await selectores[0].setValue('TRANSFERENCIA')
    expect(wrapper.findAll('select')).toHaveLength(1)
  })

  it('precarga el tipo de cuenta en edición y lo limpia para un consorcio nuevo', async () => {
    await montar({
      modoEdicion: true,
      consorcio: {
        id: 5,
        nombre_consorcio: 'Consorcio Norte',
        altura: 321,
        id_administrador_consorcio: 34,
        id_calle: 12,
        metodo_pago: 'DEPOSITO',
        tipo_cuenta: 'CAJA DE AHORRO',
      },
    })

    expect(wrapper.findAll('select')[1].element.value).toBe('CAJA DE AHORRO')
    wrapper.unmount()

    await montar({
      modoEdicion: false,
      consorcio: { metodo_pago: 'DEPOSITO', tipo_cuenta: 'CUENTA CORRIENTE' },
    })

    expect(wrapper.findAll('select')).toHaveLength(1)
    await wrapper.find('select').setValue('DEPOSITO')
    expect(wrapper.findAll('select')[1].element.value).toBe('')
  })

  it('envía tipo_cuenta junto con los datos del depósito al crear', async () => {
    await montar()
    await completarDatosDeposito({ tipoCuenta: 'CUENTA CORRIENTE' })

    await guardar()

    expect(mocks.error).not.toHaveBeenCalled()
    expect(ExpensasApi.crearEdificioService).toHaveBeenCalledWith(
      expect.objectContaining({
        nombre: 'Consorcio Centro',
        calle: 12,
        altura: 123,
        administra: '34',
        metodo_pago: 'DEPOSITO',
        numero_cbu: '0071234567890123456789',
        banco: 'Banco Nación',
        id_banco: 7,
        titular: 'Titular Ejemplo',
        cuit: '20-12345678-9',
        tipo_cuenta: 'CUENTA CORRIENTE',
        administrador: '34',
      }),
    )
    expect(wrapper.emitted('close')).toHaveLength(1)
    expect(wrapper.emitted('recargar')).toHaveLength(1)
  })

  it('rechaza el depósito sin tipo de cuenta sin invocar el servicio', async () => {
    await montar()
    await completarDatosDeposito()

    await guardar()

    expect(mocks.error).toHaveBeenCalledWith(
      'Por favor, seleccione el tipo de cuenta para el depósito.',
    )
    expect(ExpensasApi.crearEdificioService).not.toHaveBeenCalled()
    expect(wrapper.emitted('close')).toBeUndefined()
    expect(wrapper.emitted('recargar')).toBeUndefined()
  })
})
