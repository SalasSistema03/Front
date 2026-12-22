import { beforeEach, describe, expect, it, vi } from 'vitest'
import { flushPromises, mount } from '@vue/test-utils'
import ModalObservacionesRescicion from '@/components/Dpto/Resciciones/ModalObservacionesRescicion.vue'
import * as RescicionApi from '@/Services/api/Contrato/Rescicion.js'

const toastMocks = vi.hoisted(() => ({
  showError: vi.fn(),
}))

vi.mock('@/components/base/BaseModal.vue', () => ({
  default: {
    name: 'BaseModal',
    props: ['show', 'size'],
    template: `
      <div class="base-modal" v-if="show">
        <slot name="title" />
        <slot name="body" />
        <slot name="footer" />
      </div>
    `,
  },
}))

vi.mock('@/composables/useToast', () => ({
  useToast: () => toastMocks,
}))

vi.mock('@/Services/api/Contrato/Rescicion.js', () => ({
  getObservacionesRescicion: vi.fn(),
}))

const respuestaCompleta = {
  data: {
    success: true,
    data: {
      reservas: [
        {
          id: 10,
          fechaCarga: '2026-12-10 08:15:00',
          estado: 'RESERVADA',
          observacion: 'Observación de reserva',
          cargadoPor: 'alopez',
        },
      ],
      contratos: [
        {
          id: 11,
          fechaCarga: '2026-12-11 09:30:00',
          estado: 'CONTRATO FIRMADO',
          observacion: 'Observación de contrato nuevo',
          cargadoPor: 'mgomez',
        },
      ],
      inventarios: [
        {
          id: 12,
          fechaCarga: '2026-12-12 11:45:00',
          estado: 'INVENTARIO LISTO',
          observacion: 'Observación de inventario',
          cargadoPor: 'rdiaz',
        },
      ],
      repactados: [
        {
          id: 5,
          fechaCarga: '2026-12-15 09:00:00',
          estado: 'Renegociado',
          observacion: 'Observación de repactado',
          cargadoPor: 'mlopez',
        },
      ],
      rescisiones: [
        {
          id: 2,
          fechaCarga: '2026-12-16 10:30:00',
          estado: 'RESCICION',
          observacion: 'Observación de rescisión',
          cargadoPor: 'jperez',
        },
        {
          id: 1,
          fechaCarga: null,
          estado: 'VTO. CONTRATO',
          observacion: null,
          cargadoPor: null,
        },
      ],
    },
  },
}

const etapas = [
  { id: 'reserva', titulo: 'Reserva', fecha: '10/12/2026', estado: 'RESERVADA', observacion: 'Observación de reserva', usuario: 'alopez', icono: '.bi-file-earmark-check' },
  { id: 'contrato', titulo: 'Contratos Nuevos', fecha: '11/12/2026', estado: 'CONTRATO FIRMADO', observacion: 'Observación de contrato nuevo', usuario: 'mgomez', icono: '.bi-file-earmark-plus' },
  { id: 'inventario', titulo: 'Inventario', fecha: '12/12/2026', estado: 'INVENTARIO LISTO', observacion: 'Observación de inventario', usuario: 'rdiaz', icono: '.bi-tools' },
  { id: 'repactado', titulo: 'Repactado', fecha: '15/12/2026', estado: 'Renegociado', observacion: 'Observación de repactado', usuario: 'mlopez', icono: '.bi-file-earmark-text' },
  { id: 'rescicion', titulo: 'Rescisión', fecha: '16/12/2026', estado: 'RESCICION', observacion: 'Observación de rescisión', usuario: 'jperez', icono: '.bi-file-earmark-x' },
]

describe('ModalObservacionesRescicion', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    RescicionApi.getObservacionesRescicion.mockResolvedValue(respuestaCompleta)
  })

  it('consulta con origen rescisión, ordena las 5 pestañas del ciclo y activa Rescisión', async () => {
    const wrapper = mount(ModalObservacionesRescicion, {
      props: { show: true, id: 15, origen: 'rescicion' },
    })
    await flushPromises()

    expect(RescicionApi.getObservacionesRescicion).toHaveBeenCalledWith(15, 'rescicion')
    expect(wrapper.findAll('[role="tab"]').map((tab) => tab.text().trim())).toEqual([
      'Reserva',
      'Contratos Nuevos',
      'Inventario',
      'Repactado',
      'Rescisión',
    ])
    expect(wrapper.find('#rescicion-tab').classes()).toContain('active')
    expect(wrapper.find('#rescicion').classes()).toEqual(expect.arrayContaining(['show', 'active']))
  })

  it('activa Repactado al abrir desde origen repactado', async () => {
    const wrapper = mount(ModalObservacionesRescicion, {
      props: { show: true, id: 21, origen: 'repactado' },
    })
    await flushPromises()

    expect(RescicionApi.getObservacionesRescicion).toHaveBeenCalledWith(21, 'repactado')
    expect(wrapper.find('#repactado-tab').classes()).toContain('active')
    expect(wrapper.find('#repactado').classes()).toEqual(expect.arrayContaining(['show', 'active']))
  })

  it('renderiza las 5 etapas con fechas dd/mm/yyyy y sus encabezados correspondientes', async () => {
    const wrapper = mount(ModalObservacionesRescicion, {
      props: { show: true, id: 15 },
    })
    await flushPromises()

    for (const etapa of etapas) {
      await wrapper.find(`#${etapa.id}-tab`).trigger('click')

      const encabezados = wrapper.findAll(`#${etapa.id} thead th`).map((th) => th.text())
      expect(encabezados).toEqual(['Fecha de Carga', 'Estado', 'Observación', 'Cargado Por'])

      const filas = wrapper.findAll(`#${etapa.id} tbody tr`)
      expect(filas).toHaveLength(1)
      expect(filas[0].text()).toContain(etapa.fecha)
      expect(filas[0].text()).toContain(etapa.estado)
      expect(filas[0].text()).toContain(etapa.observacion)
      expect(filas[0].text()).toContain(etapa.usuario)
    }
  })

  it('muestra guiones cuando faltan fecha, estado o usuario en una observación válida', async () => {
    RescicionApi.getObservacionesRescicion.mockResolvedValue({
      data: {
        success: true,
        data: {
          reservas: [{ id: 1, fechaCarga: null, estado: null, observacion: 'Solo texto', cargadoPor: null }],
          contratos: [],
          inventarios: [],
          repactados: [],
          rescisiones: [],
        },
      },
    })

    const wrapper = mount(ModalObservacionesRescicion, {
      props: { show: true, id: 15 },
    })
    await flushPromises()

    await wrapper.find('#reserva-tab').trigger('click')
    const celdas = wrapper.findAll('#reserva tbody tr td').map((td) => td.text())
    expect(celdas).toEqual(['—', '—', 'Solo texto', '—'])
  })

  it('muestra el estado vacío sin tablas en las 5 pestañas cuando no hay filas', async () => {
    RescicionApi.getObservacionesRescicion.mockResolvedValue({
      data: {
        success: true,
        data: { reservas: [], contratos: [], inventarios: [], repactados: [], rescisiones: [] },
      },
    })

    const wrapper = mount(ModalObservacionesRescicion, {
      props: { show: true, id: 15 },
    })
    await flushPromises()

    expect(wrapper.findAll('table')).toHaveLength(0)
    for (const etapa of etapas) {
      expect(wrapper.find(`#${etapa.id}`).text()).toContain(etapa.titulo)
      expect(wrapper.find(`#${etapa.id}`).text()).toContain('Sin observaciones.')
      expect(wrapper.find(`#${etapa.id} ${etapa.icono}`).exists()).toBe(true)
    }
  })

  it('filtra observaciones nulas, vacías y compuestas solo por espacios en todas las pestañas', async () => {
    RescicionApi.getObservacionesRescicion.mockResolvedValue({
      data: {
        success: true,
        data: {
          reservas: [
            { id: 1, observacion: null },
            { id: 2, observacion: '   ' },
            { id: 3, observacion: 'Reserva útil' },
          ],
          contratos: [
            { id: 4, observacion: '' },
            { id: 5, observacion: '  \t ' },
          ],
          inventarios: [
            { id: 6, observacion: undefined },
            { id: 7, observacion: 'Inventario útil' },
          ],
          repactados: [
            { id: 8, observacion: '' },
            { id: 9, observacion: '   ' },
          ],
          rescisiones: [
            { id: 10, observacion: null },
            { id: 11, observacion: '   ' },
            { id: 12, observacion: 'Observación útil' },
          ],
        },
      },
    })

    const wrapper = mount(ModalObservacionesRescicion, {
      props: { show: true, id: 15, origen: 'rescicion' },
    })
    await flushPromises()

    expect(wrapper.findAll('#reserva tbody tr')).toHaveLength(1)
    expect(wrapper.find('#reserva tbody').text()).toContain('Reserva útil')
    expect(wrapper.find('#contrato table').exists()).toBe(false)
    expect(wrapper.find('#contrato').text()).toContain('Sin observaciones.')
    expect(wrapper.findAll('#inventario tbody tr')).toHaveLength(1)
    expect(wrapper.find('#inventario tbody').text()).toContain('Inventario útil')
    expect(wrapper.find('#repactado table').exists()).toBe(false)
    expect(wrapper.find('#repactado').text()).toContain('Sin observaciones.')
    expect(wrapper.findAll('#rescicion tbody tr')).toHaveLength(1)
    expect(wrapper.find('#rescicion tbody').text()).toContain('Observación útil')
  })

  it('limpia las 5 listas al cerrar el modal y al reabrir sin id', async () => {
    const wrapper = mount(ModalObservacionesRescicion, {
      props: { show: true, id: 15 },
    })
    await flushPromises()
    expect(wrapper.findAll('table')).toHaveLength(5)

    RescicionApi.getObservacionesRescicion.mockClear()
    await wrapper.setProps({ show: false })
    await wrapper.setProps({ show: true, id: null })
    await flushPromises()

    expect(RescicionApi.getObservacionesRescicion).not.toHaveBeenCalled()
    expect(wrapper.findAll('table')).toHaveLength(0)
    for (const etapa of etapas) {
      expect(wrapper.find(`#${etapa.id}`).text()).toContain('Sin observaciones.')
    }
  })

  it('no llama a la API si no recibe un id', async () => {
    const wrapper = mount(ModalObservacionesRescicion, {
      props: { show: true, id: null },
    })
    await flushPromises()

    expect(RescicionApi.getObservacionesRescicion).not.toHaveBeenCalled()
    expect(wrapper.find('#rescicion').text()).toContain('Sin observaciones.')
    expect(wrapper.findAll('table')).toHaveLength(0)
  })

  it('limpia las 5 listas y muestra error si falla la API', async () => {
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {})
    const wrapper = mount(ModalObservacionesRescicion, {
      props: { show: true, id: 15 },
    })
    await flushPromises()
    expect(wrapper.findAll('table')).toHaveLength(5)

    RescicionApi.getObservacionesRescicion.mockRejectedValueOnce(new Error('fallo de red'))
    await wrapper.setProps({ show: false })
    await wrapper.setProps({ show: true, id: 16 })
    await flushPromises()

    expect(toastMocks.showError).toHaveBeenCalledWith('Error al obtener las observaciones.')
    expect(wrapper.findAll('table')).toHaveLength(0)
    for (const etapa of etapas) {
      expect(wrapper.find(`#${etapa.id}`).text()).toContain('Sin observaciones.')
    }
    errorSpy.mockRestore()
  })
})
