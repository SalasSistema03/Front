import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import SeccionFotosTasacion from '@/components/Atcl/Tasaciones/SeccionFotosTasacion.vue'

const fotosMock = [
  { id: 10, url: '/tasaciones/tasacion_1/tasacion_1_0.jpg', notes: 'Frente', created_at: '2026-12-01T10:00:00' },
  { id: 11, url: '/tasaciones/tasacion_1/tasacion_1_1.jpg', notes: 'Living', created_at: '2026-12-01T10:00:00' },
]

const mountSeccion = (props = {}) =>
  mount(SeccionFotosTasacion, {
    props: { fotos: fotosMock, soloLectura: false, ...props },
  })

describe('SeccionFotosTasacion', () => {
  beforeEach(() => {
    URL.createObjectURL = vi.fn((file) => `blob:${file.name}`)
    URL.revokeObjectURL = vi.fn()
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('muestra las fotos existentes con su comentario', () => {
    const wrapper = mountSeccion()
    const textareas = wrapper.findAll('textarea')

    expect(textareas).toHaveLength(2)
    expect(textareas[0].element.value).toBe('Frente')
    expect(wrapper.findAll('img')).toHaveLength(2)
  })

  it('sin fotos muestra el mensaje y el input de carga', () => {
    const wrapper = mountSeccion({ fotos: [] })

    expect(wrapper.text()).toContain('Sin fotos cargadas.')
    expect(wrapper.find('#fotos-tasacion').exists()).toBe(true)
  })

  it('en solo lectura no muestra input ni botones de eliminar', () => {
    const wrapper = mountSeccion({ soloLectura: true })

    expect(wrapper.find('#fotos-tasacion').exists()).toBe(false)
    expect(wrapper.text()).not.toContain('Eliminar')
    expect(wrapper.find('textarea').attributes('disabled')).toBeDefined()
  })

  it('eliminar una foto existente la marca en obtenerCambios', async () => {
    const confirmSpy = vi.spyOn(window, 'confirm').mockReturnValue(true)
    const wrapper = mountSeccion()

    const btnEliminar = wrapper.findAll('button').find((b) => b.text() === 'Eliminar')
    await btnEliminar.trigger('click')

    expect(confirmSpy).toHaveBeenCalled()
    expect(wrapper.vm.obtenerCambios().eliminadas).toEqual([10])
    expect(wrapper.findAll('textarea')).toHaveLength(1)
  })

  it('editar el comentario de una foto existente aparece como modificada', async () => {
    const wrapper = mountSeccion()

    await wrapper.findAll('textarea')[1].setValue('Living comedor')

    expect(wrapper.vm.obtenerCambios().modificadas).toEqual([{ id: 11, notes: 'Living comedor' }])
  })

  it('agregar fotos pendientes las expone con su archivo y comentario', async () => {
    const wrapper = mountSeccion({ fotos: [] })
    const file = new File(['x'], 'patio.jpg', { type: 'image/jpeg' })
    const input = wrapper.find('#fotos-tasacion')

    Object.defineProperty(input.element, 'files', { value: [file] })
    await input.trigger('change')

    const cambios = wrapper.vm.obtenerCambios()
    expect(cambios.nuevas).toHaveLength(1)
    expect(cambios.nuevas[0].file).toBe(file)
    expect(wrapper.text()).toContain('Fotos nuevas')
  })

  it('quitar una foto pendiente la quita de los cambios', async () => {
    const wrapper = mountSeccion({ fotos: [] })
    const file = new File(['x'], 'patio.jpg', { type: 'image/jpeg' })
    const input = wrapper.find('#fotos-tasacion')

    Object.defineProperty(input.element, 'files', { value: [file] })
    await input.trigger('change')

    const btnQuitar = wrapper.findAll('button').find((b) => b.text() === 'Quitar')
    await btnQuitar.trigger('click')

    expect(wrapper.vm.obtenerCambios().nuevas).toEqual([])
  })
})
