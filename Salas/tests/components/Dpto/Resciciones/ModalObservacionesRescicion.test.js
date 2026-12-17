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

  it('consulta el endpoint con el id y muestra las pestañas Rescisión y Repactado', async () => {
    const wrapper = mount(ModalObservacionesRescicion, {
      props: { show: true, id: 15 },
    })
    await flushPromises()

    expect(RescicionApi.getObservacionesRescicion).toHaveBeenCalledWith(15)
    expect(wrapper.find('#rescicion-tab').text()).toContain('Rescisión')
    expect(wrapper.find('#repactado-tab').text()).toContain('Repactado')
    expect(wrapper.find('#rescicion-tab').classes()).toContain('active')
  })

  it('muestra la tabla de rescisión con fecha dd/mm/yyyy y guion cuando falta el dato', async () => {
    const wrapper = mount(ModalObservacionesRescicion, {
      props: { show: true, id: 15 },
    })
    await flushPromises()

    const encabezados = wrapper.findAll('#rescicion thead th').map((th) => th.text())
    expect(encabezados).toEqual(['Fecha de Carga', 'Estado', 'Observación', 'Cargado Por'])

    const filas = wrapper.findAll('#rescicion tbody tr')
    expect(filas).toHaveLength(2)
    expect(filas[0].text()).toContain('16/12/2026')
    expect(filas[0].text()).toContain('RESCICION')
    expect(filas[0].text()).toContain('Observación de rescisión')
    expect(filas[0].text()).toContain('jperez')
    expect(filas[1].text()).toContain('—')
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
