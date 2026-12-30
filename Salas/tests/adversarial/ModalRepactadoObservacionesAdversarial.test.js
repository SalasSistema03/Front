import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { flushPromises, mount } from '@vue/test-utils'
import ModalRepactado from '@/components/Atcl/Repactado/ModalRepactado.vue'
import * as RepactadoApi from '@/Services/api/Contrato/Repactado'

const mocks = vi.hoisted(() => ({
  showError: vi.fn(),
  showSuccess: vi.fn(),
  handleApiError: vi.fn(),
}))

vi.mock('@/Services/api/Contrato/Repactado', () => ({
  getEstadosRepactado: vi.fn(),
  updateRepactado: vi.fn(),
}))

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

vi.mock('@/components/Atcl/Repactado/ConversacionRepactado.vue', () => ({
  default: {
    name: 'ConversacionRepactado',
    props: ['repactadoId', 'activa', 'soloLectura'],
    template: '<div class="conversacion-stub" />',
  },
}))

vi.mock('@/composables/useToast', () => ({
  useToast: () => ({
    showError: mocks.showError,
    showSuccess: mocks.showSuccess,
    handleApiError: mocks.handleApiError,
  }),
}))

const estados = [{ id: 3, estado: 'Activo' }]

const baseRepactado = (overrides = {}) => ({
  id: 7,
  propiedadId: 10,
  folio: '123',
  estado: 'Activo',
  estadoId: 3,
  observaciones: 'Observación anterior',
  viejo: 1000,
  montoDocumento: 0,
  reconocimiento: 0,
  nuevo: '',
  ...overrides,
})

let wrapper

const montar = async (repactado, extraProps = {}) => {
  wrapper = mount(ModalRepactado, {
    props: { show: true, repactadoData: repactado, ...extraProps },
  })
  await flushPromises()
  return wrapper
}

const btnActualizar = (w) => w.findAll('button').find((b) => b.text().includes('Actualizar'))
const btnCerrar = (w) => w.findAll('button').find((b) => b.text().trim() === 'Cerrar')

describe('ModalRepactado observaciones - adversarial', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    wrapper = undefined
    RepactadoApi.getEstadosRepactado.mockResolvedValue({ data: { data: estados } })
    RepactadoApi.updateRepactado.mockResolvedValue({ data: { data: { id: 7 } } })
  })

  afterEach(() => {
    wrapper?.unmount()
    vi.restoreAllMocks()
  })

  it('reabrir y guardar antes de que resuelvan los estados envía la observación tipeada en la apertura anterior', async () => {
    let resolverSegundaCarga
    const segundaCarga = new Promise((resolve) => {
      resolverSegundaCarga = resolve
    })

    RepactadoApi.getEstadosRepactado
      .mockResolvedValueOnce({ data: { data: estados } })
      .mockImplementationOnce(() => segundaCarga)

    await montar(baseRepactado())

    await wrapper.find('#rep-observaciones').setValue('Escrita antes de cerrar')
    await wrapper.setProps({ show: false })
    await wrapper.setProps({ show: true, repactadoData: baseRepactado() })

    // La carga de estados quedó pendiente: el formulario todavía conserva la
    // apertura anterior y el botón Actualizar sigue disponible.
    await btnActualizar(wrapper).trigger('click')
    const llamadas = [...RepactadoApi.updateRepactado.mock.calls]

    resolverSegundaCarga({ data: { data: estados } })
    await flushPromises()

    expect(llamadas).toHaveLength(1)
    expect(llamadas[0][0].observaciones_estado).toBeNull()
  })

  it('cambiar repactadoData con el modal abierto descarta la observación tipeada y recarga el repactado', async () => {
    await montar(baseRepactado())
    await wrapper.find('#rep-observaciones').setValue('Tipeada para el repactado 7')

    await wrapper.setProps({
      repactadoData: baseRepactado({ id: 8, observaciones: 'Observación anterior del 8' }),
    })
    await flushPromises()

    expect(wrapper.vm.form.id).toBe(8)
    expect(wrapper.vm.form.observaciones).toBe('')
    expect(wrapper.find('#rep-observaciones').element.value).toBe('')
  })

  it('observación anterior con HTML/script no se precarga ni viaja en el payload al guardar sin escribir', async () => {
    const observacionMaliciosa = '<b>Anterior</b><script>window.__xssRepactado = 1</script>'
    await montar(baseRepactado({ observaciones: observacionMaliciosa }))

    expect(wrapper.find('#rep-observaciones').element.value).toBe('')
    expect(wrapper.find('#rep-observaciones').element.textContent).toBe('')
    expect(wrapper.find('script').exists()).toBe(false)

    await btnActualizar(wrapper).trigger('click')
    await flushPromises()

    const payload = RepactadoApi.updateRepactado.mock.calls[0][0]
    expect(payload.observaciones_estado).toBeNull()
    expect(JSON.stringify(payload)).not.toContain('Anterior')
    expect(JSON.stringify(payload)).not.toContain('<script>')
    expect(window.__xssRepactado).toBeUndefined()
  })

  it('escribir HTML/script como observación nueva se envía como texto literal sin crear nodos HTML', async () => {
    await montar(baseRepactado())
    const nueva = '<img src=x onerror="window.__xssNueva = 1">'

    await wrapper.find('#rep-observaciones').setValue(nueva)
    await btnActualizar(wrapper).trigger('click')
    await flushPromises()

    const payload = RepactadoApi.updateRepactado.mock.calls[0][0]
    expect(payload.observaciones_estado).toBe(nueva)
    expect(wrapper.find('img').exists()).toBe(false)
    expect(window.__xssNueva).toBeUndefined()
  })

  it('guardar con solo espacios no arrastra la observación anterior', async () => {
    await montar(baseRepactado({ observaciones: 'Anterior que no debe viajar' }))
    await wrapper.find('#rep-observaciones').setValue('   \t\n  ')

    await btnActualizar(wrapper).trigger('click')
    await flushPromises()

    const payload = RepactadoApi.updateRepactado.mock.calls[0][0]
    expect(payload.observaciones_estado).not.toBe('Anterior que no debe viajar')
    expect(JSON.stringify(payload)).not.toContain('Anterior que no debe viajar')
    const enviado = payload.observaciones_estado
    expect(enviado === null || String(enviado).trim() === '').toBe(true)
  })

  it('modo solo lectura con observaciones null, undefined o cadena vacía deja el textarea vacío y deshabilitado', async () => {
    for (const valor of [null, undefined, '']) {
      await montar(baseRepactado({ observaciones: valor }), { soloLectura: true })
      const textarea = wrapper.find('#rep-observaciones')
      expect(textarea.element.value).toBe('')
      expect(textarea.element.disabled).toBe(true)
      wrapper.unmount()
      wrapper = undefined
    }
  })

  it('modo solo lectura muestra el texto HTML como literal, sin botón Actualizar y Cerrar emite close', async () => {
    const observacion = '<b>Ver como texto</b><script>window.__xssLectura = 1</script>'
    await montar(baseRepactado({ observaciones: observacion }), { soloLectura: true })

    const textarea = wrapper.find('#rep-observaciones')
    expect(textarea.element.value).toBe(observacion)
    expect(wrapper.find('script').exists()).toBe(false)
    expect(btnActualizar(wrapper)).toBeUndefined()
    expect(RepactadoApi.updateRepactado).not.toHaveBeenCalled()

    await btnCerrar(wrapper).trigger('click')
    expect(wrapper.emitted('close')).toHaveLength(1)
  })

  it('pasar de solo lectura a edición al reabrir limpia la observación mostrada y guarda null', async () => {
    await montar(baseRepactado(), { soloLectura: true })
    expect(wrapper.find('#rep-observaciones').element.value).toBe('Observación anterior')

    await wrapper.setProps({ show: false })
    await wrapper.setProps({ show: true, soloLectura: false })
    await flushPromises()

    expect(wrapper.find('#rep-observaciones').element.value).toBe('')
    await btnActualizar(wrapper).trigger('click')
    await flushPromises()
    expect(RepactadoApi.updateRepactado.mock.calls[0][0].observaciones_estado).toBeNull()
  })

  it('reabrir con otra referencia de repactadoData tras escribir limpia el campo y usa el nuevo id', async () => {
    await montar(baseRepactado())
    await wrapper.find('#rep-observaciones').setValue('Tipeada en el 7')

    await wrapper.setProps({ show: false })
    await wrapper.setProps({
      show: true,
      repactadoData: baseRepactado({ id: 8, observaciones: 'Otra anterior' }),
    })
    await flushPromises()

    expect(wrapper.find('#rep-observaciones').element.value).toBe('')
    await btnActualizar(wrapper).trigger('click')
    await flushPromises()

    const payload = RepactadoApi.updateRepactado.mock.calls[0][0]
    expect(payload.id).toBe(8)
    expect(payload.observaciones_estado).toBeNull()
    expect(JSON.stringify(payload)).not.toContain('Tipeada en el 7')
    expect(JSON.stringify(payload)).not.toContain('Otra anterior')
  })

  it('repactadoData sin estado ni estadoId no llama a updateRepactado ni envía la observación tipeada', async () => {
    await montar(baseRepactado({ estado: undefined, estadoId: undefined }))
    await wrapper.find('#rep-observaciones').setValue('No debe enviarse')

    await btnActualizar(wrapper).trigger('click')
    await flushPromises()

    expect(mocks.showError).toHaveBeenCalledWith('Seleccione un estado.')
    expect(RepactadoApi.updateRepactado).not.toHaveBeenCalled()
    expect(wrapper.emitted('repactadoGuardado')).toBeUndefined()
    expect(wrapper.emitted('close')).toBeUndefined()
  })

  it('repactadoData sin id no llama a updateRepactado aunque se haya tipeado una observación', async () => {
    await montar(baseRepactado({ id: null }))
    await wrapper.find('#rep-observaciones').setValue('No debe enviarse')

    await btnActualizar(wrapper).trigger('click')
    await flushPromises()

    expect(mocks.showError).toHaveBeenCalledWith('No hay un repactado cargado para actualizar.')
    expect(RepactadoApi.updateRepactado).not.toHaveBeenCalled()
  })

  it('si falla la carga de estados el modal igual carga en edición vacío y guarda null', async () => {
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {})
    RepactadoApi.getEstadosRepactado.mockRejectedValueOnce(new Error('500'))

    await montar(baseRepactado())

    expect(wrapper.vm.form.estadoId).toBe(3)
    expect(wrapper.find('#rep-observaciones').element.value).toBe('')

    await btnActualizar(wrapper).trigger('click')
    await flushPromises()

    const payload = RepactadoApi.updateRepactado.mock.calls[0][0]
    expect(payload.estado).toBe(3)
    expect(payload.observaciones_estado).toBeNull()
    expect(consoleError).toHaveBeenCalled()
  })

  it('si updateRepactado falla mantiene el modal abierto y reintenta con la observación nueva, no con la anterior', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {})
    RepactadoApi.updateRepactado.mockRejectedValueOnce(new Error('Error 500'))

    await montar(baseRepactado())
    await wrapper.find('#rep-observaciones').setValue('Observación nueva')

    await btnActualizar(wrapper).trigger('click')
    await flushPromises()

    expect(mocks.handleApiError).toHaveBeenCalledTimes(1)
    expect(wrapper.emitted('repactadoGuardado')).toBeUndefined()
    expect(wrapper.emitted('close')).toBeUndefined()
    expect(wrapper.vm.guardando).toBe(false)
    expect(wrapper.find('#rep-observaciones').element.value).toBe('Observación nueva')

    RepactadoApi.updateRepactado.mockResolvedValueOnce({ data: { data: { id: 7 } } })
    await btnActualizar(wrapper).trigger('click')
    await flushPromises()

    expect(RepactadoApi.updateRepactado).toHaveBeenCalledTimes(2)
    const segundoPayload = RepactadoApi.updateRepactado.mock.calls[1][0]
    expect(segundoPayload.observaciones_estado).toBe('Observación nueva')
    expect(wrapper.emitted('repactadoGuardado')).toHaveLength(1)
  })

  it('mientras el guardado está en curso el botón Actualizar queda deshabilitado y un segundo clic no reenvía', async () => {
    let resolverGuardado
    const guardadoPendiente = new Promise((resolve) => {
      resolverGuardado = resolve
    })
    RepactadoApi.updateRepactado.mockImplementationOnce(() => guardadoPendiente)

    await montar(baseRepactado())
    const boton = btnActualizar(wrapper)
    await boton.trigger('click')

    expect(boton.attributes('disabled')).toBeDefined()
    expect(boton.text()).toContain('Guardando...')

    await boton.trigger('click')
    expect(RepactadoApi.updateRepactado).toHaveBeenCalledTimes(1)

    resolverGuardado({ data: { data: { id: 7 } } })
    await flushPromises()
  })
})
