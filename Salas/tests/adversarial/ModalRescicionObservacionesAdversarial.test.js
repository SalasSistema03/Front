import { beforeEach, describe, expect, it, vi } from 'vitest'
import { flushPromises, mount } from '@vue/test-utils'
import ModalRescicion from '@/components/Dpto/Resciciones/ModalRescicion.vue'
import * as InventarioApi from '@/Services/api/Dpto/Inventario'
import * as RescicionApi from '@/Services/api/Contrato/Rescicion.js'

vi.mock('@/components/base/BaseModal.vue', () => ({
  default: {
    name: 'BaseModal',
    props: ['show', 'size'],
    emits: ['close'],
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

const usuariosRespuesta = (id, username) => ({
  data: [{ id_usuario: id, usuario: { username } }],
})

const diferido = () => {
  let resolve
  let reject
  const promise = new Promise((res, rej) => {
    resolve = res
    reject = rej
  })
  return { promise, resolve, reject }
}

const rescicionBase = {
  id: 15,
  folio: 12345,
  fechaVerificacion: '2026-05-01',
  verificadoId: 3,
  verificado: 'jperez',
  fechaCierre: '2026-05-15',
  observacion: 'Observaci�n anterior que no debe reaparecer',
}

const botonGuardarDe = (wrapper) =>
  wrapper.findAll('button').find((b) => b.text().includes('Guardar'))

describe('ModalRescicion observaciones (adversarial)', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    InventarioApi.getUsuariosDpto.mockResolvedValue(usuariosRespuesta(3, 'jperez'))
    RescicionApi.updateRescicion.mockResolvedValue({
      data: { success: true, message: 'Rescisi�n actualizada correctamente.', data: { ...rescicionBase } },
    })
  })

  it('ADVERSARIAL la observaci�n previa no se filtra al textarea ni al payload si no se escribe nada', async () => {
    const wrapper = mount(ModalRescicion, {
      props: { show: true, rescicionData: { ...rescicionBase, observacion: 'OBSERVACION VIEJA' } },
    })
    await flushPromises()

    const textarea = wrapper.find('#resc-observacion')
    expect(textarea.element.value).toBe('')

    const guardar = botonGuardarDe(wrapper)
    await guardar.trigger('click')
    await flushPromises()

    expect(RescicionApi.updateRescicion).toHaveBeenCalledWith({
      id: 15,
      fecha_verificacion: '2026-05-01',
      verificado: 3,
      fecha_cierre: '2026-05-15',
      observacion: null,
    })
  })

  it('ADVERSARIAL al reabrir con otra fila no arrastra lo tipeado ni la observaci�n previa', async () => {
    const wrapper = mount(ModalRescicion, {
      props: { show: true, rescicionData: { ...rescicionBase, observacion: 'VIEJA A' } },
    })
    await flushPromises()

    await wrapper.find('#resc-observacion').setValue('borrador sin guardar')
    await wrapper.setProps({ show: false })
    await flushPromises()

    await wrapper.setProps({
      show: true,
      rescicionData: {
        id: 16,
        fechaVerificacion: '2026-06-02',
        verificadoId: 4,
        verificado: 'mlopez',
        fechaCierre: '2026-06-20',
        observacion: 'VIEJA B',
      },
    })
    await flushPromises()

    expect(wrapper.find('#resc-observacion').element.value).toBe('')
    expect(wrapper.find('#resc-fecha-verificacion').element.value).toBe('2026-06-02')

    await botonGuardarDe(wrapper).trigger('click')
    await flushPromises()

    expect(RescicionApi.updateRescicion).toHaveBeenCalledWith({
      id: 16,
      fecha_verificacion: '2026-06-02',
      verificado: 4,
      fecha_cierre: '2026-06-20',
      observacion: null,
    })
  })

  it('ADVERSARIAL cambiar rescicionData con el modal abierto reemplaza los campos y vacía la observación', async () => {
    const wrapper = mount(ModalRescicion, {
      props: { show: true, rescicionData: rescicionBase },
    })
    await flushPromises()

    await wrapper.find('#resc-observacion').setValue('texto actual')
    await wrapper.setProps({
      rescicionData: { ...rescicionBase, id: 22, fechaVerificacion: '2026-07-01', observacion: 'otra vieja' },
    })
    await flushPromises()

    expect(wrapper.find('#resc-observacion').element.value).toBe('')
    expect(wrapper.find('#resc-fecha-verificacion').element.value).toBe('2026-07-01')
  })

  it('ADVERSARIAL reapertura con getUsuariosDpto pendiente permite guardar los datos de la nueva fila sin arrastrar la anterior', async () => {
    const pendiente = diferido()
    InventarioApi.getUsuariosDpto
      .mockResolvedValueOnce(usuariosRespuesta(3, 'jperez'))
      .mockImplementationOnce(() => pendiente.promise)

    const wrapper = mount(ModalRescicion, {
      props: { show: true, rescicionData: rescicionBase },
    })
    await flushPromises()

    await wrapper.find('#resc-observacion').setValue('borrador A')
    await wrapper.setProps({ show: false })
    await flushPromises()

    await wrapper.setProps({
      show: true,
      rescicionData: {
        id: 17,
        fechaVerificacion: '2026-08-03',
        verificadoId: 4,
        verificado: 'mlopez',
        fechaCierre: '2026-08-19',
        observacion: 'VIEJA B',
      },
    })

    // El formulario debe estar cargado aun antes de que resuelva la petici�n de usuarios.
    expect(wrapper.find('#resc-observacion').element.value).toBe('')
    expect(wrapper.find('#resc-fecha-verificacion').element.value).toBe('2026-08-03')

    await botonGuardarDe(wrapper).trigger('click')
    await flushPromises()

    expect(RescicionApi.updateRescicion).toHaveBeenCalledWith({
      id: 17,
      fecha_verificacion: '2026-08-03',
      verificado: 4,
      fecha_cierre: '2026-08-19',
      observacion: null,
    })

    pendiente.resolve(usuariosRespuesta(4, 'mlopez'))
    await flushPromises()
  })

  it('ADVERSARIAL una respuesta tard�a de getUsuariosDpto no pisa las opciones de la apertura vigente', async () => {
    const primera = diferido()
    const segunda = diferido()
    InventarioApi.getUsuariosDpto
      .mockImplementationOnce(() => primera.promise)
      .mockImplementationOnce(() => segunda.promise)

    const wrapper = mount(ModalRescicion, {
      props: { show: false, rescicionData: null },
    })

    await wrapper.setProps({ show: true, rescicionData: rescicionBase })
    await wrapper.setProps({ show: false })
    await wrapper.setProps({ show: true, rescicionData: { ...rescicionBase, id: 18 } })

    segunda.resolve(usuariosRespuesta(4, 'mlopez'))
    await flushPromises()
    expect(wrapper.findAll('#resc-verificado option').map((o) => o.text())).toContain('mlopez')

    // Llega tarde la respuesta de la apertura anterior.
    primera.resolve(usuariosRespuesta(3, 'jperez'))
    await flushPromises()

    const opciones = wrapper.findAll('#resc-verificado option').map((o) => o.text())
    expect(opciones).toContain('mlopez')
    expect(opciones).not.toContain('jperez')
  })

  it('ADVERSARIAL un error tard�o de getUsuariosDpto no vac�a las opciones de la apertura vigente', async () => {
    const primera = diferido()
    const segunda = diferido()
    InventarioApi.getUsuariosDpto
      .mockImplementationOnce(() => primera.promise)
      .mockImplementationOnce(() => segunda.promise)

    const wrapper = mount(ModalRescicion, {
      props: { show: false, rescicionData: null },
    })

    await wrapper.setProps({ show: true, rescicionData: rescicionBase })
    await wrapper.setProps({ show: false })
    await wrapper.setProps({ show: true, rescicionData: { ...rescicionBase, id: 19 } })

    segunda.resolve(usuariosRespuesta(4, 'mlopez'))
    await flushPromises()

    primera.reject(new Error('falla tard�a'))
    await flushPromises()

    const opciones = wrapper.findAll('#resc-verificado option').map((o) => o.text())
    expect(opciones).toContain('mlopez')
  })

  it('ADVERSARIAL observaci�n con solo tabs y saltos de l�nea se env�a como null', async () => {
    const wrapper = mount(ModalRescicion, {
      props: { show: true, rescicionData: rescicionBase },
    })
    await flushPromises()

    await wrapper.find('#resc-observacion').setValue('\t \n  \n\t')
    await botonGuardarDe(wrapper).trigger('click')
    await flushPromises()

    expect(RescicionApi.updateRescicion).toHaveBeenCalledWith(
      expect.objectContaining({ observacion: null })
    )
  })

  it('ADVERSARIAL observaci�n con espacios alrededor se env�a tal cual', async () => {
    const wrapper = mount(ModalRescicion, {
      props: { show: true, rescicionData: rescicionBase },
    })
    await flushPromises()

    await wrapper.find('#resc-observacion').setValue('  texto con bordes  ')
    await botonGuardarDe(wrapper).trigger('click')
    await flushPromises()

    expect(RescicionApi.updateRescicion).toHaveBeenCalledWith(
      expect.objectContaining({ observacion: '  texto con bordes  ' })
    )
  })

  it('ADVERSARIAL fechas vac�as y verificado sin seleccionar se env�an como null', async () => {
    const wrapper = mount(ModalRescicion, {
      props: { show: true, rescicionData: rescicionBase },
    })
    await flushPromises()

    await wrapper.find('#resc-fecha-verificacion').setValue('')
    await wrapper.find('#resc-verificado').setValue('')
    await wrapper.find('#resc-fecha-cierre').setValue('')
    await botonGuardarDe(wrapper).trigger('click')
    await flushPromises()

    expect(RescicionApi.updateRescicion).toHaveBeenCalledWith({
      id: 15,
      fecha_verificacion: null,
      verificado: null,
      fecha_cierre: null,
      observacion: null,
    })
  })

  it('ADVERSARIAL un error de la API destraba el bot�n, avisa el error y no emite eventos', async () => {
    RescicionApi.updateRescicion.mockRejectedValueOnce(new Error('500'))
    const wrapper = mount(ModalRescicion, {
      props: { show: true, rescicionData: rescicionBase },
    })
    await flushPromises()

    const guardar = botonGuardarDe(wrapper)
    await guardar.trigger('click')
    await flushPromises()

    expect(toastMocks.handleApiError).toHaveBeenCalledTimes(1)
    expect(wrapper.emitted('rescicionGuardada')).toBeUndefined()
    expect(wrapper.emitted('close')).toBeUndefined()
    expect(guardar.attributes('disabled')).toBeUndefined()
    expect(guardar.text()).toContain('Guardar Cambios')
  })

  it('ADVERSARIAL sin rescicionData.id no env�a, avisa y no emite eventos', async () => {
    const wrapper = mount(ModalRescicion, {
      props: { show: true, rescicionData: { ...rescicionBase, id: undefined } },
    })
    await flushPromises()

    await botonGuardarDe(wrapper).trigger('click')
    await flushPromises()

    expect(RescicionApi.updateRescicion).not.toHaveBeenCalled()
    expect(toastMocks.showError).toHaveBeenCalled()
    expect(wrapper.emitted('close')).toBeUndefined()
    expect(wrapper.emitted('rescicionGuardada')).toBeUndefined()
  })

  it('ADVERSARIAL un doble clic r�pido en Guardar no env�a dos actualizaciones', async () => {
    const pendiente = diferido()
    RescicionApi.updateRescicion.mockImplementationOnce(() => pendiente.promise)
    const wrapper = mount(ModalRescicion, {
      props: { show: true, rescicionData: rescicionBase },
    })
    await flushPromises()

    const boton = botonGuardarDe(wrapper).element
    boton.click()
    boton.click()

    expect(RescicionApi.updateRescicion).toHaveBeenCalledTimes(1)

    pendiente.resolve({ data: { success: true, message: 'ok', data: { ...rescicionBase } } })
    await flushPromises()
    expect(wrapper.emitted('rescicionGuardada')).toHaveLength(1)
  })
})
