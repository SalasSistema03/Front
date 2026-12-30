import { beforeEach, describe, expect, it, vi } from 'vitest'
import { flushPromises, mount } from '@vue/test-utils'
import ModalObservacionAlquiler from '@/components/Atcl/Alquiler/ModalObservacionAlquiler.vue'
import { getHistorialReservaAlquiler } from '@/Services/api/Atcl/Alquiler/Alquiler'

vi.mock('@/components/base/BaseModal.vue', () => ({
  default: {
    name: 'BaseModal',
    props: ['show', 'size'],
    template: '<div v-if="show"><slot name="title" /><slot name="body" /><slot name="footer" /></div>',
  },
}))

vi.mock('@/composables/useToast', () => ({
  useToast: () => ({ showError: vi.fn() }),
}))

vi.mock('@/Services/api/Atcl/Alquiler/Alquiler', () => ({
  getHistorialReservaAlquiler: vi.fn(),
}))

const baseData = (overrides = {}) => ({
  resultado: [],
  historialContratoNuevos: [],
  historialDptoNuevos: [],
  historialRepactados: [],
  historialResciciones: [],
  historialRenovaciones: [],
  ...overrides,
})

const montar = async (data, sector = 'contrato') => {
  getHistorialReservaAlquiler.mockResolvedValueOnce({ data })
  const wrapper = mount(ModalObservacionAlquiler, {
    props: { show: true, sector, observacion: '30' },
  })
  await flushPromises()
  return wrapper
}

describe('ModalObservacionAlquiler Contratos Nuevos - adversarial', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('fila de Contratos Nuevos con clave observacion muestra el texto en la celda de Observación', async () => {
    const wrapper = await montar(
      baseData({
        historialContratoNuevos: [
          {
            id: 20,
            fecha_carga: '2026-12-11 09:00:00',
            nombre_estado: 'Activo',
            observacion: 'Texto con clave alternativa',
            nombre_usuario: 'mlopez',
          },
        ],
      }),
    )

    const filas = wrapper.findAll('#contratos-nuevos tbody tr')
    expect(filas).toHaveLength(1)
    expect(filas[0].text()).toContain('Texto con clave alternativa')
  })

  it('si observacion es solo espacios y observaciones trae texto real, la fila no debe descartarse', async () => {
    const wrapper = await montar(
      baseData({
        historialContratoNuevos: [
          {
            id: 21,
            fecha_carga: '2026-12-11 09:00:00',
            nombre_estado: 'Activo',
            observacion: '   ',
            observaciones: 'Texto real en la otra clave',
            nombre_usuario: 'mlopez',
          },
        ],
      }),
    )

    const filas = wrapper.findAll('#contratos-nuevos tbody tr')
    expect(filas).toHaveLength(1)
    expect(filas[0].text()).toContain('Texto real en la otra clave')
  })

  it('descarta null, undefined, cadena vacía y solo espacios, y conserva la mezcla con texto', async () => {
    const wrapper = await montar(
      baseData({
        historialContratoNuevos: [
          { id: 30, fecha_carga: '2026-12-01', nombre_estado: 'A', observaciones: null, nombre_usuario: 'u1' },
          { id: 31, fecha_carga: '2026-12-02', nombre_estado: 'B', nombre_usuario: 'u2' },
          { id: 32, fecha_carga: '2026-12-03', nombre_estado: 'C', observaciones: undefined, nombre_usuario: 'u3' },
          { id: 33, fecha_carga: '2026-12-04', nombre_estado: 'D', observaciones: '', nombre_usuario: 'u4' },
          { id: 34, fecha_carga: '2026-12-05', nombre_estado: 'E', observaciones: ' \t\n ', nombre_usuario: 'u5' },
          { id: 35, fecha_carga: '2026-12-06', nombre_estado: 'F', observaciones: '  Con texto  ', nombre_usuario: 'u6' },
        ],
      }),
    )

    const filas = wrapper.findAll('#contratos-nuevos tbody tr')
    expect(filas).toHaveLength(1)
    expect(filas[0].text()).toContain('Con texto')
    expect(filas[0].text()).not.toContain('u1')
    expect(wrapper.find('#contratos-nuevos').text()).not.toContain('Aquí se mostrará')
  })

  it('si todas las filas de Contratos Nuevos tienen observación vacía muestra solo el estado vacío sin tabla ni filas', async () => {
    const wrapper = await montar(
      baseData({
        historialContratoNuevos: [
          { id: 40, observaciones: null },
          { id: 41, observaciones: '' },
          { id: 42, observaciones: '   ' },
          { id: 43 },
        ],
      }),
    )

    expect(wrapper.find('#contratos-nuevos table').exists()).toBe(false)
    expect(wrapper.find('#contratos-nuevos tbody tr').exists()).toBe(false)
    expect(wrapper.find('#contratos-nuevos').text()).toContain(
      'Aquí se mostrará la información de los contratos nuevos.',
    )
  })

  it('HTML en la observación se escapa y no se inyecta como marcado', async () => {
    const wrapper = await montar(
      baseData({
        historialContratoNuevos: [
          {
            id: 50,
            fecha_carga: '2026-12-11',
            nombre_estado: 'Activo',
            observaciones: '<img src=x onerror=alert(1)><b>negrita</b>',
            nombre_usuario: 'mlopez',
          },
        ],
      }),
    )

    const celda = wrapper.findAll('#contratos-nuevos tbody tr td')[2]
    expect(celda.text()).toContain('<img src=x onerror=alert(1)>')
    expect(celda.find('img').exists()).toBe(false)
    expect(celda.find('b').exists()).toBe(false)
  })

  it('el filtro de observaciones no se aplica a las pestañas Reserva ni Inventario', async () => {
    const wrapper = await montar(
      baseData({
        resultado: [
          {
            id: 60,
            fecha_carga: '2026-12-10',
            estado: { estado: 'Reservada' },
            observaciones: '',
            quien_cargo: 'alopez',
          },
        ],
        historialDptoNuevos: [
          {
            id: 61,
            fecha_carga: '2026-12-11',
            estado: { estado: 'En proceso' },
            observaciones: '   ',
            quien_cargo: { username: 'jperez' },
          },
        ],
        historialContratoNuevos: [
          { id: 62, fecha_carga: '2026-12-12', nombre_estado: 'Activo', observaciones: '   ', nombre_usuario: 'x' },
        ],
      }),
      'contrato',
    )

    // Contratos Nuevos filtra la fila vacía.
    expect(wrapper.findAll('#contratos-nuevos tbody tr')).toHaveLength(0)

    // Reserva conserva su fila aunque la observación esté vacía.
    expect(wrapper.findAll('#reserva tbody tr')).toHaveLength(1)
    expect(wrapper.find('#reserva').text()).toContain('Reservada')

    // Inventario conserva su fila aunque la observación sea solo espacios.
    expect(wrapper.findAll('#servicios-tecnico tbody tr')).toHaveLength(1)
    expect(wrapper.find('#servicios-tecnico').text()).toContain('En proceso')
  })

  it('historialContratoNuevos ausente o undefined no rompe y muestra estado vacío', async () => {
    const wrapper = await montar({
      resultado: [],
      historialDptoNuevos: [],
      historialRepactados: [],
      historialResciciones: [],
    })

    expect(wrapper.find('#contratos-nuevos table').exists()).toBe(false)
    expect(wrapper.find('#contratos-nuevos').text()).toContain(
      'Aquí se mostrará la información de los contratos nuevos.',
    )
  })
})
