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
    template: '<div v-if="show"><slot name="body" /><slot name="footer" /></div>',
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

let wrapper

const montar = async () => {
  wrapper = mount(ModalConsorcio, {
    props: {
      show: true,
      modoEdicion: false,
      consorcio: null,
      listaCalles: [{ id: 12, name: 'San Martín' }],
      listaAdministradores: [{ id: 34, nombre: 'Administración Centro' }],
      listaBancos: [{ id: 7, cbu: '007', nombre: 'Banco Nación' }],
    },
  })
  await flushPromises()
}

describe('ModalConsorcio - guardado repetido', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    wrapper = undefined
    ExpensasApi.crearEdificioService.mockResolvedValue({
      data: { message: 'Consorcio creado' },
    })
  })

  afterEach(() => wrapper?.unmount())

  it('no envía dos creaciones por dos clics síncronos en Guardar', async () => {
    await montar()

    await wrapper.find('input[required][type="text"]').setValue('Consorcio Centro')
    const inputCalle = wrapper.find('input[placeholder="Escribí para buscar..."]')
    await inputCalle.trigger('focus')
    await inputCalle.setValue('San')
    await wrapper.get('button.list-group-item-action').trigger('click')
    await wrapper.find('input[type="number"]').setValue('123')
    await wrapper.get('[aria-label="Administrador"]').setValue('34')

    const botonGuardar = wrapper
      .findAll('button')
      .find((button) => button.text().includes('Guardar Cambios'))

    botonGuardar.element.click()
    botonGuardar.element.click()

    expect(ExpensasApi.crearEdificioService).toHaveBeenCalledTimes(1)
  })
})
