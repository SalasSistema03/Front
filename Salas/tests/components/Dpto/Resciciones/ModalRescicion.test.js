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
    expect(wrapper.find('#resc-observacion').element.value).toBe('Sin novedades')

    const opciones = wrapper.findAll('#resc-verificado option').map((o) => o.text())
    expect(opciones).toContain('jperez')
    expect(opciones).toContain('mlopez')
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
