import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import { flushPromises, mount } from '@vue/test-utils'

const mocks = vi.hoisted(() => ({
  getEstadoAlquiler: vi.fn(),
  verificarPermiso: vi.fn(),
  getEstadoVenta: vi.fn(),
  ListarCaptadores: vi.fn(),
  getAsesor: vi.fn(),
  PropietariosActivos: vi.fn(),
  TasacionesActivas: vi.fn(),
  isAdmin: vi.fn(),
  showError: vi.fn(),
  showSuccess: vi.fn(),
}))

// Componentes hijos pesados: se estuban para montar el componente de forma aislada.
vi.mock('@/components/NavComponent.vue', () => ({
  default: { name: 'NavComponent', template: '<div data-testid="stub-nav" />' },
}))

vi.mock('@/components/Atcl/Listado/ListadoPropiedadPdf.vue', () => ({
  default: {
    name: 'ListadoPropiedadPdf',
    props: ['formData'],
    template: '<div data-testid="stub-pdf" />',
    methods: { generarPdf: vi.fn() },
  },
}))

vi.mock('@/components/Atcl/Listado/ModalListadoConversaciones.vue', () => ({
  default: { name: 'ModalListadoConversaciones', template: '<div data-testid="stub-modal-conv" />' },
}))

vi.mock('@/Services/api/Atcl/AtclApi', () => ({
  getEstadoAlquiler: mocks.getEstadoAlquiler,
  verificarPermiso: mocks.verificarPermiso,
  getEstadoVenta: mocks.getEstadoVenta,
  ListarCaptadores: mocks.ListarCaptadores,
  getAsesor: mocks.getAsesor,
}))

vi.mock('@/Services/api/Atcl/Listados/ListadoApi', () => ({
  PropietariosActivos: mocks.PropietariosActivos,
}))

vi.mock('@/Services/api/Atcl/Tasaciones/TasacionesApi', () => ({
  TasacionesActivas: mocks.TasacionesActivas,
}))

vi.mock('@/composables/useToast', () => ({
  useToast: () => ({
    showError: mocks.showError,
    showSuccess: mocks.showSuccess,
  }),
}))

vi.mock('@/composables/useCurrencyInput', () => ({
  useCurrencyInput: () => ({
    formatearMonto: (valor) => valor,
    actualizarMonto: vi.fn(),
  }),
}))

vi.mock('@/Services/business/auth', () => ({
  isAdmin: mocks.isAdmin,
}))

vi.mock('@/composables/atcl/usePropiedadBusqueda', () => ({
  usePropiedadBusqueda: () => ({
    calleSeleccionada: { value: '' },
    filtrarCalles: vi.fn(),
    mostrarLista: vi.fn(),
    ocultarSugerencias: vi.fn(),
    callesFiltradas: [],
    seleccionarCalle: vi.fn(),
    calleId: { value: null },
    valorInputZonas: { value: '' },
    abrirZonas: vi.fn(),
    cerrarZonas: vi.fn(),
    zonasFiltradas: [],
    zonasSeleccionadas: { value: [] },
    valorInputInmuebles: { value: '' },
    abrirInmuebles: vi.fn(),
    cerrarInmuebles: vi.fn(),
    mostrarInmuebles: { value: false },
    inmuebleFiltrados: [],
    inmueblesSeleccionados: { value: [] },
  }),
}))

import ListadoPropiedad from '@/components/Atcl/Listado/ListadoPropiedad.vue'

const mountComponent = (sector) =>
  mount(ListadoPropiedad, {
    props: { sector },
  })

// Localiza el select de Autorización por su label (es el único con ese label).
const selectAutorizacion = (wrapper) => {
  const label = wrapper.findAll('label').find((l) => l.text() === 'Autorizacion')
  if (!label.exists()) return null
  const selectEl = label.element.parentElement.querySelector('select')
  return wrapper.findAll('select').find((s) => s.element === selectEl) ?? null
}

// Localiza el select de Mascota por su label.
const selectMascota = (wrapper) => {
  const label = wrapper.findAll('label').find((l) => l.text() === 'Mascota')
  if (!label) return null
  const selectEl = label.element.parentElement.querySelector('select')
  return wrapper.findAll('select').find((s) => s.element === selectEl) ?? null
}

beforeEach(() => {
  mocks.getEstadoAlquiler.mockResolvedValue({ data: [] })
  mocks.getEstadoVenta.mockResolvedValue({ data: [] })
  mocks.PropietariosActivos.mockResolvedValue({ data: [] })
  mocks.getAsesor.mockResolvedValue({ data: [] })
  mocks.ListarCaptadores.mockResolvedValue({ data: { data: [] } })
  mocks.TasacionesActivas.mockResolvedValue({ data: { data: [] } })
  mocks.verificarPermiso.mockResolvedValue({ data: true })
  mocks.isAdmin.mockResolvedValue(false)
})

afterEach(() => {
  vi.clearAllMocks()
})

describe('ListadoPropiedad - select Autorización', () => {
  describe('sector = Venta', () => {
    it('no renderiza el select Mascota', async () => {
      const wrapper = mountComponent('Venta')
      await flushPromises()

      expect(selectMascota(wrapper)).toBeNull()
    })

    it('renderiza el select con opciones Todos/Si/No, values ""/"SI"/"NO" y valor por defecto Todos', async () => {
      const wrapper = mountComponent('Venta')
      await flushPromises()

      const select = selectAutorizacion(wrapper)
      expect(select.exists()).toBe(true)

      const options = select.findAll('option')
      expect(options).toHaveLength(3)
      expect(options.map((o) => o.element.value)).toEqual(['', 'SI', 'NO'])
      expect(options.map((o) => o.text())).toEqual(['Todos', 'Si', 'No'])

      expect(wrapper.vm.formPropiedades.autorizacion).toBe('')
    })

    it.each([
      ['SI', 'Si'],
      ['NO', 'No'],
    ])('al elegir %s, formPropiedades.autorizacion queda en %s y viaja en formActual al enviar', async (valor, texto) => {
      const wrapper = mountComponent('Venta')
      await flushPromises()

      const select = selectAutorizacion(wrapper)
      expect(select.exists()).toBe(true)

      await select.setValue(valor)
      await flushPromises()

      expect(wrapper.vm.formPropiedades.autorizacion).toBe(valor)

      await wrapper.vm.submitPropiedadesAlquiler()
      expect(wrapper.vm.formActual.autorizacion).toBe(valor)
    })
  })

  describe('sector = Alquiler', () => {
    it('no renderiza el select Autorización', async () => {
      const wrapper = mountComponent('Alquiler')
      await flushPromises()

      expect(selectAutorizacion(wrapper)).toBeNull()
    })

    it('renderiza el select Mascota con opciones Todos/Sí/No, values ""/"SI"/"NO" y valor por defecto Todos', async () => {
      const wrapper = mountComponent('Alquiler')
      await flushPromises()

      const select = selectMascota(wrapper)
      expect(select.exists()).toBe(true)

      const options = select.findAll('option')
      expect(options).toHaveLength(3)
      expect(options.map((o) => o.element.value)).toEqual(['', 'SI', 'NO'])
      expect(options.map((o) => o.text())).toEqual(['Todos', 'Sí', 'No'])

      expect(wrapper.vm.formPropiedades.mascota).toBe('')
    })

    it.each(['SI', 'NO'])(
      'al elegir %s, formPropiedades.mascota queda en ese valor y viaja en formActual al enviar',
      async (valor) => {
        const wrapper = mountComponent('Alquiler')
        await flushPromises()

        const select = selectMascota(wrapper)
        expect(select.exists()).toBe(true)

        await select.setValue(valor)
        await flushPromises()

        expect(wrapper.vm.formPropiedades.mascota).toBe(valor)

        await wrapper.vm.submitPropiedadesAlquiler()
        expect(wrapper.vm.formActual.mascota).toBe(valor)
      },
    )

    it('incluye Mascota en informacionMostrar y en el PDF al seleccionar la casilla', async () => {
      const wrapper = mountComponent('Alquiler')
      await flushPromises()

      await wrapper.find('#campo-mascota').setValue(true)
      await flushPromises()

      await wrapper.vm.submitPropiedadesAlquiler()
      await flushPromises()

      const pdf = wrapper.findComponent({ name: 'ListadoPropiedadPdf' })
      expect(pdf.props('formData').informacionMostrar).toContain('mascota')
    })
  })
})
