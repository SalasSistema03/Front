import { beforeEach, describe, expect, it, vi } from 'vitest'
import { flushPromises, mount } from '@vue/test-utils'
import ModalObservacionesRescicion from '@/components/Dpto/Resciciones/ModalObservacionesRescicion.vue'
import * as RescicionApi from '@/Services/api/Contrato/Rescicion.js'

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
  useToast: () => ({
    showError: vi.fn(),
  }),
}))

vi.mock('@/Services/api/Contrato/Rescicion.js', () => ({
  getObservacionesRescicion: vi.fn(),
}))

const respuesta = {
  data: {
    success: true,
    data: {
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
      repactados: [
        {
          id: 5,
          fechaCarga: '2026-12-15 09:00:00',
          estado: 'Renegociado',
          observacion: 'Observación de repactado',
          cargadoPor: 'mlopez',
        },
      ],
    },
  },
}

describe('ModalObservacionesRescicion', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    RescicionApi.getObservacionesRescicion.mockResolvedValue(respuesta)
  })

  it('consulta con origen rescisión, ordena Repactado primero y activa Rescisión', async () => {
    const wrapper = mount(ModalObservacionesRescicion, {
      props: { show: true, id: 15, origen: 'rescicion' },
    })
    await flushPromises()

    expect(RescicionApi.getObservacionesRescicion).toHaveBeenCalledWith(15, 'rescicion')
    expect(wrapper.findAll('[role="tab"]').map((tab) => tab.text().trim())).toEqual(['Repactado', 'Rescisión'])
    expect(wrapper.find('#rescicion-tab').classes()).toContain('active')
  })

  it('activa Repactado al abrir desde origen repactado', async () => {
    const wrapper = mount(ModalObservacionesRescicion, {
      props: { show: true, id: 21, origen: 'repactado' },
    })
    await flushPromises()

    expect(RescicionApi.getObservacionesRescicion).toHaveBeenCalledWith(21, 'repactado')
    expect(wrapper.find('#repactado-tab').classes()).toContain('active')
  })

  it('muestra la tabla de rescisión con fecha dd/mm/yyyy y guion cuando falta el dato', async () => {
    const wrapper = mount(ModalObservacionesRescicion, {
      props: { show: true, id: 15 },
    })
    await flushPromises()

    const encabezados = wrapper.findAll('#rescicion thead th').map((th) => th.text())
    expect(encabezados).toEqual(['Fecha de Carga', 'Estado', 'Observación', 'Cargado Por'])

    const filas = wrapper.findAll('#rescicion tbody tr')
    expect(filas).toHaveLength(1)
    expect(filas[0].text()).toContain('16/12/2026')
    expect(filas[0].text()).toContain('RESCICION')
    expect(filas[0].text()).toContain('Observación de rescisión')
    expect(filas[0].text()).toContain('jperez')
  })

  it('muestra la tabla de repactado al cambiar de pestaña', async () => {
    const wrapper = mount(ModalObservacionesRescicion, {
      props: { show: true, id: 15 },
    })
    await flushPromises()

    await wrapper.find('#repactado-tab').trigger('click')

    const filas = wrapper.findAll('#repactado tbody tr')
    expect(filas).toHaveLength(1)
    expect(filas[0].text()).toContain('15/12/2026')
    expect(filas[0].text()).toContain('Renegociado')
    expect(filas[0].text()).toContain('Observación de repactado')
    expect(filas[0].text()).toContain('mlopez')
  })

  it('muestra el estado vacío en ambas pestañas cuando no hay filas', async () => {
    RescicionApi.getObservacionesRescicion.mockResolvedValue({
      data: { success: true, data: { rescisiones: [], repactados: [] } },
    })

    const wrapper = mount(ModalObservacionesRescicion, {
      props: { show: true, id: 15 },
    })
    await flushPromises()

    expect(wrapper.find('#rescicion').text()).toContain('Sin observaciones.')
    expect(wrapper.find('#repactado').text()).toContain('Sin observaciones.')
    expect(wrapper.findAll('table')).toHaveLength(0)
    expect(wrapper.find('#rescicion .bi-file-earmark-x').exists()).toBe(true)
    expect(wrapper.find('#repactado .bi-file-earmark-text').exists()).toBe(true)
  })

  it('filtra observaciones nulas y compuestas solo por espacios', async () => {
    RescicionApi.getObservacionesRescicion.mockResolvedValue({
      data: {
        success: true,
        data: {
          rescisiones: [
            { id: 1, observacion: null },
            { id: 2, observacion: '   ' },
            { id: 3, observacion: 'Observación útil' },
          ],
          repactados: [{ id: 4, observacion: '' }],
        },
      },
    })

    const wrapper = mount(ModalObservacionesRescicion, {
      props: { show: true, id: 15, origen: 'rescicion' },
    })
    await flushPromises()

    expect(wrapper.findAll('#rescicion tbody tr')).toHaveLength(1)
    expect(wrapper.find('#rescicion tbody').text()).toContain('Observación útil')
    expect(wrapper.findAll('#repactado tbody tr')).toHaveLength(0)
  })

  it('no llama a la API si no recibe un id', async () => {
    const wrapper = mount(ModalObservacionesRescicion, {
      props: { show: true, id: null },
    })
    await flushPromises()

    expect(RescicionApi.getObservacionesRescicion).not.toHaveBeenCalled()
    expect(wrapper.find('#rescicion').text()).toContain('Sin observaciones.')
  })
})
