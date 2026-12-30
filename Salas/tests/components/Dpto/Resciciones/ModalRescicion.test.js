import { beforeEach, describe, expect, it, vi } from 'vitest'
import { flushPromises, mount } from '@vue/test-utils'
import ModalRescicion from '@/components/Dpto/Resciciones/ModalRescicion.vue'
import * as InventarioApi from '@/Services/api/Dpto/Inventario'
import * as RescicionApi from '@/Services/api/Contrato/Rescicion.js'

vi.mock('@/components/base/BaseModal.vue', () => ({
  default: {
    name: 'BaseModal',
    props: ['show', 'size'],
    template: `
      <div v-if="show">
        <slot name="title" />
        <slot name="body" />
        <slot name="footer" />
      </div>
    `,
  },
}))

vi.mock('@/Services/api/Dpto/Inventario', () => ({
  getUsuariosDpto: vi.fn(),
}))

vi.mock('@/Services/api/Contrato/Rescicion.js', () => ({
  updateRescicion: vi.fn(),
}))

const toastMocks = vi.hoisted(() => ({
  showSuccess: vi.fn(),
  showError: vi.fn(),
  handleApiError: vi.fn(),
}))

vi.mock('@/composables/useToast', () => ({
  useToast: () => toastMocks,
}))

const rescicion = {
  id: 15,
  folio: 12345,
  fechaVerificacion: '2026-05-01',
  verificadoId: 3,
  verificado: 'jperez',
  fechaCierre: '2026-05-15',
  observacion: 'Sin novedades',
}

describe('ModalRescicion', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    InventarioApi.getUsuariosDpto.mockResolvedValue({
      data: [
        { id_usuario: 3, usuario: { username: 'jperez' } },
        { id_usuario: 4, usuario: { username: 'mlopez' } },
      ],
    })
    RescicionApi.updateRescicion.mockResolvedValue({
      data: { success: true, message: 'Rescisión actualizada correctamente.', data: { ...rescicion } },
    })
  })

  it('muestra los cuatro campos y los carga con los datos de la rescisión', async () => {
    const wrapper = mount(ModalRescicion, {
      props: { show: true, rescicionData: rescicion },
    })
    await flushPromises()

    expect(wrapper.text()).toContain('Editar Rescisión')
    expect(wrapper.text()).toContain('Fecha Verificación')
    expect(wrapper.text()).toContain('Verificado')
    expect(wrapper.text()).toContain('Fecha de Cierre')
    expect(wrapper.text()).toContain('Observación')

    expect(wrapper.find('#resc-fecha-verificacion').element.value).toBe('2026-05-01')
    expect(wrapper.find('#resc-verificado').element.value).toBe('3')
    expect(wrapper.find('#resc-fecha-cierre').element.value).toBe('2026-05-15')
    // La observación anterior no se precarga: el modal arranca vacío para cargar una nueva.
    expect(wrapper.find('#resc-observacion').element.value).toBe('')

    const opciones = wrapper.findAll('#resc-verificado option').map((o) => o.text())
    expect(opciones).toContain('jperez')
    expect(opciones).toContain('mlopez')
  })

  it('abre el textarea de observación vacío aunque rescicionData.observacion tenga texto', async () => {
    const wrapper = mount(ModalRescicion, {
      props: { show: true, rescicionData: { ...rescicion, observacion: 'Observación anterior con texto' } },
    })
    await flushPromises()

    expect(wrapper.find('#resc-observacion').element.value).toBe('')
  })

  it('envía el texto de la observación nueva tal cual', async () => {
    const wrapper = mount(ModalRescicion, {
      props: { show: true, rescicionData: rescicion },
    })
    await flushPromises()

    await wrapper.find('#resc-observacion').setValue('  Nueva observación  ')
    const botonGuardar = wrapper.findAll('button').find((b) => b.text().includes('Guardar Cambios'))
    await botonGuardar.trigger('click')
    await flushPromises()

    expect(RescicionApi.updateRescicion).toHaveBeenCalledWith(
      expect.objectContaining({ observacion: '  Nueva observación  ' })
    )
  })

  it('envía observacion null cuando está vacía', async () => {
    const wrapper = mount(ModalRescicion, {
      props: { show: true, rescicionData: rescicion },
    })
    await flushPromises()

    const botonGuardar = wrapper.findAll('button').find((b) => b.text().includes('Guardar Cambios'))
    await botonGuardar.trigger('click')
    await flushPromises()

    expect(RescicionApi.updateRescicion).toHaveBeenCalledWith(
      expect.objectContaining({ observacion: null })
    )
  })

  it('envía observacion null cuando contiene solo espacios', async () => {
    const wrapper = mount(ModalRescicion, {
      props: { show: true, rescicionData: rescicion },
    })
    await flushPromises()

    await wrapper.find('#resc-observacion').setValue('    ')
    const botonGuardar = wrapper.findAll('button').find((b) => b.text().includes('Guardar Cambios'))
    await botonGuardar.trigger('click')
    await flushPromises()

    expect(RescicionApi.updateRescicion).toHaveBeenCalledWith(
      expect.objectContaining({ observacion: null })
    )
  })

  it('recarga el formulario al cambiar rescicionData con el modal abierto', async () => {
    const wrapper = mount(ModalRescicion, {
      props: { show: true, rescicionData: rescicion },
    })
    await flushPromises()

    await wrapper.find('#resc-observacion').setValue('Borrador sin guardar')

    const otraRescicion = {
      id: 16,
      folio: 54321,
      fechaVerificacion: '2026-06-02',
      verificadoId: 4,
      verificado: 'mlopez',
      fechaCierre: '2026-06-20',
      observacion: 'Otra observación anterior',
    }
    await wrapper.setProps({ rescicionData: otraRescicion })
    await flushPromises()

    expect(wrapper.find('#resc-fecha-verificacion').element.value).toBe('2026-06-02')
    expect(wrapper.find('#resc-verificado').element.value).toBe('4')
    expect(wrapper.find('#resc-fecha-cierre').element.value).toBe('2026-06-20')
    expect(wrapper.find('#resc-observacion').element.value).toBe('')
  })

  it('al reabrir el modal la observación vuelve a estar vacía', async () => {
    const wrapper = mount(ModalRescicion, {
      props: { show: true, rescicionData: rescicion },
    })
    await flushPromises()

    await wrapper.find('#resc-observacion').setValue('Texto que no se guardó')

    await wrapper.setProps({ show: false })
    await flushPromises()
    await wrapper.setProps({ show: true })
    await flushPromises()

    expect(wrapper.find('#resc-observacion').element.value).toBe('')
    expect(wrapper.find('#resc-fecha-verificacion').element.value).toBe('2026-05-01')
  })

  it('envía null en fechas y verificado vacíos', async () => {
    const wrapper = mount(ModalRescicion, {
      props: {
        show: true,
        rescicionData: { id: 20, fechaVerificacion: '', verificadoId: '', fechaCierre: '', observacion: '' },
      },
    })
    await flushPromises()

    const botonGuardar = wrapper.findAll('button').find((b) => b.text().includes('Guardar Cambios'))
    await botonGuardar.trigger('click')
    await flushPromises()

    expect(RescicionApi.updateRescicion).toHaveBeenCalledWith({
      id: 20,
      fecha_verificacion: null,
      verificado: null,
      fecha_cierre: null,
      observacion: null,
    })
  })

  it('envía los campos con el id de usuario seleccionado y emite rescicionGuardada', async () => {
    const wrapper = mount(ModalRescicion, {
      props: { show: true, rescicionData: rescicion },
    })
    await flushPromises()

    await wrapper.find('#resc-verificado').setValue('4')
    await wrapper.find('#resc-observacion').setValue('Actualizado')

    const botonGuardar = wrapper.findAll('button').find((b) => b.text().includes('Guardar Cambios'))
    await botonGuardar.trigger('click')
    await flushPromises()

    expect(RescicionApi.updateRescicion).toHaveBeenCalledWith({
      id: 15,
      fecha_verificacion: '2026-05-01',
      verificado: 4,
      fecha_cierre: '2026-05-15',
      observacion: 'Actualizado',
    })
    expect(wrapper.emitted('rescicionGuardada')).toHaveLength(1)
    expect(wrapper.emitted('close')).toHaveLength(1)
  })
})
