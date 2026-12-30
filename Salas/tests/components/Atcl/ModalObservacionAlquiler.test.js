import { beforeEach, describe, expect, it, vi } from 'vitest'
import { flushPromises, mount } from '@vue/test-utils'
import ModalObservacionAlquiler from '@/components/Atcl/Alquiler/ModalObservacionAlquiler.vue'
import { getHistorialReservaAlquiler } from '@/Services/api/Atcl/Alquiler/Alquiler'

const toastMocks = vi.hoisted(() => ({
  showError: vi.fn(),
}))

vi.mock('@/components/base/BaseModal.vue', () => ({
  default: {
    name: 'BaseModal',
    props: ['show', 'size'],
    template: '<div class="base-modal" v-if="show"><slot name="title" /><slot name="body" /><slot name="footer" /></div>',
  },
}))

vi.mock('@/composables/useToast', () => ({
  useToast: () => toastMocks,
}))

vi.mock('@/Services/api/Atcl/Alquiler/Alquiler', () => ({
  getHistorialReservaAlquiler: vi.fn(),
}))

const respuestaHistorial = {
  data: {
    resultado: [
      {
        id: 1,
        fecha_carga: '2026-12-10 10:00:00',
        estado: { estado: 'Reservada' },
        observaciones: 'Observación de reserva',
        quien_cargo: 'alopez',
      },
    ],
    historialContratoNuevos: [],
    historialDptoNuevos: [],
    historialRepactados: [
      {
        id: 5,
        fechaCarga: '2026-12-15 09:00:00',
        estado: 'Renegociado',
        observacion: 'Observación de repactado',
        cargadoPor: 'mlopez',
      },
      { id: 6, fechaCarga: null, estado: null, observacion: '   ', cargadoPor: null },
    ],
    historialResciciones: [
      {
        id: 7,
        fechaCarga: '2026-12-16 10:30:00',
        estado: 'RESCICION',
        observacion: 'Observación de rescisión',
        cargadoPor: 'jperez',
      },
    ],
  },
}

describe('ModalObservacionAlquiler', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    getHistorialReservaAlquiler.mockResolvedValue(respuestaHistorial)
  })

  it('muestra las cinco solapas del ciclo y conserva la selección inicial de contratos nuevos', async () => {
    const wrapper = mount(ModalObservacionAlquiler, {
      props: {
        show: true,
        sector: 'contrato',
      },
    })
    await flushPromises()

    expect(getHistorialReservaAlquiler).not.toHaveBeenCalled()
    expect(wrapper.findAll('[role="tab"]').map((tab) => tab.text().trim())).toEqual([
      'Reserva',
      'Contratos Nuevos',
      'Inventario',
      'Repactado',
      'Rescisión',
    ])
    expect(wrapper.find('#contratos-nuevos-tab').classes()).toContain('active')
    expect(wrapper.find('#repactado-proceso-tab').exists()).toBe(true)
    expect(wrapper.find('#rescicion-proceso-tab').exists()).toBe(true)
  })

  it('conserva la selección inicial de servicios técnicos', async () => {
    const wrapper = mount(ModalObservacionAlquiler, {
      props: {
        show: true,
        sector: 'inventario',
      },
    })
    await flushPromises()

    expect(getHistorialReservaAlquiler).not.toHaveBeenCalled()
    expect(wrapper.findAll('[role="tab"]')).toHaveLength(5)
    expect(wrapper.find('#servicios-tecnico-tab').classes()).toContain('active')
  })

  it('activa Repactado o Rescisión al abrir según el sector recibido', async () => {
    const wrapperRepactado = mount(ModalObservacionAlquiler, {
      props: { show: true, sector: 'repactado', observacion: '15' },
    })
    await flushPromises()
    expect(wrapperRepactado.find('#repactado-proceso-tab').classes()).toContain('active')

    const wrapperRescicion = mount(ModalObservacionAlquiler, {
      props: { show: true, sector: 'rescicion', observacion: '15' },
    })
    await flushPromises()
    expect(wrapperRescicion.find('#rescicion-proceso-tab').classes()).toContain('active')
  })

  it('renderiza Repactado y Rescisión con fechas dd/mm/yyyy y filtra observaciones vacías', async () => {
    const wrapper = mount(ModalObservacionAlquiler, {
      props: { show: true, sector: 'repactado', observacion: '15' },
    })
    await flushPromises()

    expect(getHistorialReservaAlquiler).toHaveBeenCalledWith('15')
    const filasRepactado = wrapper.findAll('#repactado-proceso tbody tr')
    expect(filasRepactado).toHaveLength(1)
    expect(filasRepactado[0].text()).toContain('15/12/2026')
    expect(filasRepactado[0].text()).toContain('Renegociado')
    expect(filasRepactado[0].text()).toContain('Observación de repactado')
    expect(filasRepactado[0].text()).toContain('mlopez')

    await wrapper.find('#rescicion-proceso-tab').trigger('click')
    const filasRescicion = wrapper.findAll('#rescicion-proceso tbody tr')
    expect(filasRescicion).toHaveLength(1)
    expect(filasRescicion[0].text()).toContain('16/12/2026')
    expect(filasRescicion[0].text()).toContain('RESCICION')
    expect(filasRescicion[0].text()).toContain('Observación de rescisión')
    expect(filasRescicion[0].text()).toContain('jperez')
  })

  it('en Contratos Nuevos oculta filas con observaciones null, vacías o solo espacios y muestra las que tienen texto', async () => {
    getHistorialReservaAlquiler.mockResolvedValueOnce({
      data: {
        resultado: [],
        historialContratoNuevos: [
          {
            id: 10,
            fecha_carga: '2026-12-11 09:00:00',
            nombre_estado: 'Activo',
            observaciones: 'Firma pendiente',
            nombre_usuario: 'mlopez',
          },
          { id: 11, fecha_carga: '2026-12-12 10:00:00', nombre_estado: 'Activo', observaciones: null, nombre_usuario: 'alopez' },
          { id: 12, fecha_carga: '2026-12-13 11:00:00', nombre_estado: 'Activo', observaciones: '', nombre_usuario: 'jperez' },
          { id: 13, fecha_carga: '2026-12-14 12:00:00', nombre_estado: 'Activo', observaciones: '   ', nombre_usuario: 'mlopez' },
          {
            id: 14,
            fecha_carga: '2026-12-15 13:00:00',
            nombre_estado: 'Reservado',
            observaciones: 'Ingresa al sector Contratos Nuevos',
            nombre_usuario: 'jperez',
          },
        ],
        historialDptoNuevos: [],
        historialRepactados: [],
        historialResciciones: [],
      },
    })

    const wrapper = mount(ModalObservacionAlquiler, {
      props: { show: true, sector: 'contrato', observacion: '20' },
    })
    await flushPromises()

    expect(wrapper.find('#contratos-nuevos-tab').classes()).toContain('active')
    const filas = wrapper.findAll('#contratos-nuevos tbody tr')
    expect(filas).toHaveLength(2)
    expect(filas[0].text()).toContain('Firma pendiente')
    expect(filas[0].text()).toContain('mlopez')
    expect(filas[1].text()).toContain('Ingresa al sector Contratos Nuevos')
    expect(filas[1].text()).toContain('jperez')
    expect(wrapper.find('#contratos-nuevos').text()).not.toContain('Aquí se mostrará la información de los contratos nuevos.')
  })

  it('en Contratos Nuevos muestra el estado vacío si todas las filas tienen observación vacía', async () => {
    getHistorialReservaAlquiler.mockResolvedValueOnce({
      data: {
        resultado: [],
        historialContratoNuevos: [
          { id: 10, fecha_carga: '2026-12-11 09:00:00', nombre_estado: 'Activo', observaciones: null, nombre_usuario: 'mlopez' },
          { id: 11, fecha_carga: '2026-12-12 10:00:00', nombre_estado: 'Activo', observaciones: '', nombre_usuario: 'alopez' },
          { id: 12, fecha_carga: '2026-12-13 11:00:00', nombre_estado: 'Activo', observaciones: '   ', nombre_usuario: 'jperez' },
        ],
        historialDptoNuevos: [],
        historialRepactados: [],
        historialResciciones: [],
      },
    })

    const wrapper = mount(ModalObservacionAlquiler, {
      props: { show: true, sector: 'contrato', observacion: '21' },
    })
    await flushPromises()

    expect(wrapper.find('#contratos-nuevos table').exists()).toBe(false)
    expect(wrapper.find('#contratos-nuevos tbody tr').exists()).toBe(false)
    expect(wrapper.find('#contratos-nuevos').text()).toContain(
      'Aquí se mostrará la información de los contratos nuevos.',
    )
  })

  it('en Contratos Nuevos lee observacion u observaciones con texto real y oculta filas con ambas vacías', async () => {
    getHistorialReservaAlquiler.mockResolvedValueOnce({
      data: {
        resultado: [],
        historialContratoNuevos: [
          {
            id: 20,
            fecha_carga: '2026-12-17 09:00:00',
            nombre_estado: 'Activo',
            observacion: 'Texto en observacion',
            nombre_usuario: 'mlopez',
          },
          {
            id: 21,
            fecha_carga: '2026-12-18 10:00:00',
            nombre_estado: 'Reservado',
            observacion: '   ',
            observaciones: 'Texto en observaciones',
            nombre_usuario: 'alopez',
          },
          {
            id: 22,
            fecha_carga: '2026-12-19 11:00:00',
            nombre_estado: 'Activo',
            observacion: '   ',
            observaciones: '   ',
            nombre_usuario: 'jperez',
          },
          {
            id: 23,
            fecha_carga: '2026-12-20 12:00:00',
            nombre_estado: 'Activo',
            observacion: null,
            observaciones: '',
            nombre_usuario: 'jperez',
          },
        ],
        historialDptoNuevos: [],
        historialRepactados: [],
        historialResciciones: [],
      },
    })

    const wrapper = mount(ModalObservacionAlquiler, {
      props: { show: true, sector: 'contrato', observacion: '22' },
    })
    await flushPromises()

    const filas = wrapper.findAll('#contratos-nuevos tbody tr')
    expect(filas).toHaveLength(2)
    expect(filas[0].findAll('td')[2].text()).toBe('Texto en observacion')
    expect(filas[1].findAll('td')[2].text()).toBe('Texto en observaciones')
    expect(wrapper.find('#contratos-nuevos').text()).not.toContain('jperez')
  })

  it('muestra estado vacío y limpia las listas al cerrar o si falla la API', async () => {
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {})
    getHistorialReservaAlquiler.mockResolvedValueOnce({
      data: {
        resultado: [],
        historialContratoNuevos: [],
        historialDptoNuevos: [],
        historialRepactados: [{ id: 1, observacion: '' }],
        historialResciciones: [{ id: 2, observacion: null }],
      },
    })

    const wrapper = mount(ModalObservacionAlquiler, {
      props: { show: true, sector: 'repactado', observacion: '15' },
    })
    await flushPromises()

    expect(wrapper.find('#repactado-proceso table').exists()).toBe(false)
    expect(wrapper.find('#repactado-proceso').text()).toContain('Sin observaciones.')
    await wrapper.find('#rescicion-proceso-tab').trigger('click')
    expect(wrapper.find('#rescicion-proceso table').exists()).toBe(false)

    getHistorialReservaAlquiler.mockRejectedValueOnce(new Error('fallo de red'))
    await wrapper.setProps({ show: false })
    await wrapper.setProps({ show: true, sector: 'rescicion', observacion: '16' })
    await flushPromises()

    expect(toastMocks.showError).toHaveBeenCalledWith('Error al obtener el historial')
    expect(wrapper.find('#rescicion-proceso').text()).toContain('Sin observaciones.')
    errorSpy.mockRestore()
  })
})
