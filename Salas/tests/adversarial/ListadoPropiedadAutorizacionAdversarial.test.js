import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import { flushPromises, mount } from '@vue/test-utils'

// Pruebas adversariales del select «Autorización» de ListadoPropiedad.vue.
// Atacan lo que el test del tester no ejercita: el cableado real botón→submit→PDF,
// el valor en el DOM, el viaje de vuelta a Todos (''), la fuga hacia otros
// formularios del mismo componente y el comportamiento con `sector` inesperado.
// Las que reproducen un defecto quedan fallando a propósito (regresión).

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
  generarPdf: vi.fn(),
}))

vi.mock('@/components/NavComponent.vue', () => ({
  default: { name: 'NavComponent', template: '<div data-testid="stub-nav" />' },
}))

// A diferencia del stub del tester, este declara la prop formData y registra
// generarPdf: permite probar qué recibe realmente el PDF, no solo formActual.
vi.mock('@/components/Atcl/Listado/ListadoPropiedadPdf.vue', () => ({
  default: {
    name: 'ListadoPropiedadPdf',
    props: ['formData'],
    template: '<div data-testid="stub-pdf" />',
    methods: { generarPdf: mocks.generarPdf },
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

let wrapper

const montar = async (sector) => {
  wrapper = mount(ListadoPropiedad, { props: { sector } })
  await flushPromises()
  return wrapper
}

// Mismo localizador por label que usa el test del tester.
const selectAutorizacion = (w) => {
  const label = w.findAll('label').find((l) => l.text() === 'Autorizacion')
  if (!label.exists()) return null
  const selectEl = label.element.parentElement.querySelector('select')
  return w.findAll('select').find((s) => s.element === selectEl) ?? null
}

const labelAutorizacion = (w) => w.findAll('label').find((l) => l.text() === 'Autorizacion')

const botonListar = (w) => w.findAll('button').find((b) => b.text().trim() === 'Listar')

const pdfStub = (w) => w.findComponent({ name: 'ListadoPropiedadPdf' })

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
  wrapper?.unmount()
  wrapper = undefined
  vi.clearAllMocks()
})

describe('ListadoPropiedad - select Autorización (adversarial)', () => {
  // ------------------------------------------------------------------
  // Cableado real: el test del tester llama vm.submitPropiedadesAlquiler()
  // directo, así que pasarían aunque se rompa el @click del botón, el
  // :formData del PDF o la llamada a generarPdf().
  // ------------------------------------------------------------------
  it('atacar el cableado: clic en Listar (sin vm.submit) debe llamar generarPdf del PDF con autorizacion viajando en la prop formData', async () => {
    const w = await montar('Venta')
    const select = selectAutorizacion(w)
    expect(select.exists()).toBe(true)

    await select.setValue('SI')
    await flushPromises()

    await botonListar(w).trigger('click')
    await flushPromises()

    expect(mocks.generarPdf).toHaveBeenCalledTimes(1)
    const formData = pdfStub(w).props('formData')
    expect(formData.autorizacion).toBe('SI')
    expect(formData.pertenece).toBe('listadoPropiedades')
  })

  it('atacar el default en el DOM: el select montado debe tener value "" y la opción visible Todos, no solo el ref en ""', async () => {
    const w = await montar('Venta')
    const select = selectAutorizacion(w)

    expect(select.element.value).toBe('')
    const seleccionada = select.findAll('option').find((o) => o.element.selected)
    expect(seleccionada.text()).toBe('Todos')
  })

  it('volver a Todos restaura el sin-filtro: SI -> "" -> submit deja autorizacion "" en el payload', async () => {
    const w = await montar('Venta')
    const select = selectAutorizacion(w)

    await select.setValue('SI')
    await flushPromises()
    expect(w.vm.formPropiedades.autorizacion).toBe('SI')

    await select.setValue('')
    await flushPromises()
    expect(w.vm.formPropiedades.autorizacion).toBe('')

    await botonListar(w).trigger('click')
    await flushPromises()

    expect('autorizacion' in w.vm.formActual).toBe(true)
    expect(w.vm.formActual.autorizacion).toBe('')
    expect(pdfStub(w).props('formData').autorizacion).toBe('')
  })

  // ------------------------------------------------------------------
  // Confinamiento: autorizacion=SI en Propiedades no debe colarse en el
  // payload de Propietarios, Ofrecimiento ni Tasaciones (también Venta).
  // ------------------------------------------------------------------
  it('fuga a Propietarios: con autorizacion=SI cargado, listar propietarios no debe enviar la clave autorizacion', async () => {
    const w = await montar('Venta')
    await selectAutorizacion(w).setValue('SI')
    await flushPromises()

    w.vm.currentForm = 'propietarios_alquiler'
    await flushPromises()
    await botonListar(w).trigger('click')
    await flushPromises()

    expect(w.vm.formActual.pertenece).toBe('estadoPropietario')
    expect('autorizacion' in w.vm.formActual).toBe(false)
    expect('autorizacion' in pdfStub(w).props('formData')).toBe(false)
  })

  it('fuga a Ofrecimiento: con autorizacion=SI cargado, listar ofrecimiento venta no debe enviar la clave autorizacion', async () => {
    const w = await montar('Venta')
    await selectAutorizacion(w).setValue('SI')
    await flushPromises()

    w.vm.currentForm = 'ofrecimiento_venta'
    await flushPromises()
    await botonListar(w).trigger('click')
    await flushPromises()

    expect(w.vm.formActual.pertenece).toBe('ofrecimientoVenta')
    expect('autorizacion' in w.vm.formActual).toBe(false)
  })

  it('fuga a Tasaciones: con autorizacion=SI cargado, listar tasaciones no debe enviar la clave autorizacion', async () => {
    const w = await montar('Venta')
    await selectAutorizacion(w).setValue('SI')
    await flushPromises()

    w.vm.currentForm = 'listado_tasaciones'
    await flushPromises()
    await botonListar(w).trigger('click')
    await flushPromises()

    expect(w.vm.formActual.pertenece).toBe('listadoTasaciones')
    expect('autorizacion' in w.vm.formActual).toBe(false)
  })

  // ------------------------------------------------------------------
  // Alquiler: el select no se ve, pero formPropiedades siempre lleva
  // autorizacion. El backend (FiltrosPdfService) trata '' como sin filtro,
  // así que el payload de Alquiler debe viajar con '' y no con un filtro.
  // ------------------------------------------------------------------
  it('Alquiler sin select: el payload de propiedades viaja con autorizacion "" (sin filtro), sector Alquiler', async () => {
    const w = await montar('Alquiler')
    expect(selectAutorizacion(w)).toBeNull()

    await botonListar(w).trigger('click')
    await flushPromises()

    expect(w.vm.formActual.pertenece).toBe('listadoPropiedades')
    expect(w.vm.formActual.sector).toBe('Alquiler')
    expect(w.vm.formActual.autorizacion).toBe('')
  })

  // ------------------------------------------------------------------
  // sector inesperado: characterization del comportamiento híbrido actual.
  // Con 'venta' minúscula el script cae en las ramas else (venta) pero el
  // template exige 'Venta' estricto: sin select y sin botones solo-Venta.
  // Hoy es inalcanzable (las vistas hardcodean 'Venta'/'Alquiler').
  // ------------------------------------------------------------------
  it.each(['venta', 'VENTA', ''])(
    'sector=%j no renderiza el select pero igual envía el payload con ese sector y autorizacion ""',
    async (sector) => {
      const w = await montar(sector)
      expect(selectAutorizacion(w)).toBeNull()

      await botonListar(w).trigger('click')
      await flushPromises()

      expect(w.vm.formActual.sector).toBe(sector)
      expect(w.vm.formActual.autorizacion).toBe('')
    },
  )

  // ------------------------------------------------------------------
  // DEFECTOS (fallan a propósito hasta que se corrijan)
  // ------------------------------------------------------------------
  it('accesibilidad: el label Autorizacion debe estar asociado al select con for/id no vacíos (como Ordenar por/Captador/Llave)', async () => {
    const w = await montar('Venta')
    const label = labelAutorizacion(w)
    const select = selectAutorizacion(w)

    expect(label.exists()).toBe(true)
    expect(select.exists()).toBe(true)
    expect(select.element.id).not.toBe('')
    expect(label.element.htmlFor).toBe(select.element.id)
  })

  it('payload vivo tras el submit: cambiar el select después de listar no debe mutar formActual ya enviado al PDF', async () => {
    const w = await montar('Venta')
    await selectAutorizacion(w).setValue('SI')
    await flushPromises()

    await botonListar(w).trigger('click')
    await flushPromises()
    expect(w.vm.formActual.autorizacion).toBe('SI')

    // Sin volver a hacer submit: el payload ya entregado al PDF no debe cambiar.
    await selectAutorizacion(w).setValue('NO')
    await flushPromises()

    expect(w.vm.formActual.autorizacion).toBe('SI')
    expect(pdfStub(w).props('formData').autorizacion).toBe('SI')
  })

  it('residuo al cambiar de sector sin remount: Venta con SI y luego Alquiler no debe seguir filtrando autorizacion=SI en el payload', async () => {
    const w = await montar('Venta')
    await selectAutorizacion(w).setValue('SI')
    await flushPromises()

    await w.setProps({ sector: 'Alquiler' })
    await flushPromises()
    expect(selectAutorizacion(w)).toBeNull()

    await botonListar(w).trigger('click')
    await flushPromises()

    expect(w.vm.formActual.autorizacion).not.toBe('SI')
  })
})
