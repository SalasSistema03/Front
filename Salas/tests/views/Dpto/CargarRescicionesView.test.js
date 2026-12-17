import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { DOMWrapper, flushPromises, mount } from '@vue/test-utils'
import CargarRescicionesView from '@/views/Dpto/Resciciones/CargarRescicionesView.vue'
import BaseModal from '@/components/base/BaseModal.vue'
import { getRescicionesFiltrado, getRescicionesMes } from '@/Services/api/Contrato/Rescicion.js'

const toastMocks = vi.hoisted(() => ({
  showError: vi.fn(),
  showSuccess: vi.fn(),
  showWarning: vi.fn(),
  handleApiError: vi.fn(),
}))

// El navbar real depende del store de autenticación; para la prueba se reemplaza.
vi.mock('@/components/NavComponent.vue', () => ({
  default: { template: '<nav />' },
}))

vi.mock('@/components/Dpto/Resciciones/ModalRescicion.vue', () => ({
  default: {
    name: 'ModalRescicion',
    props: ['show', 'rescicionData'],
    template: '<div class="modal-rescicion" v-if="show" />',
  },
}))

vi.mock('@/components/Dpto/Resciciones/ModalObservacionesRescicion.vue', () => ({
  default: {
    name: 'ModalObservacionesRescicion',
    props: ['show', 'id', 'origen'],
    template: '<div class="modal-observacion" v-if="show" :data-id="id" :data-origen="origen" />',
  },
}))

vi.mock('@/Services/api/Contrato/Rescicion.js', () => ({
  getRescicionesMes: vi.fn(),
  getRescicionesFiltrado: vi.fn(),
}))

vi.mock('@/composables/useToast', () => ({
  useToast: () => toastMocks,
}))

const filaRescicion = {
  id: 15,
  propiedadId: 7,
  folio: 12345,
  vencimientoContrato: '2026-05-10',
  direccion: 'San Martín 123 Piso 2 Depto A',
  cochera: 'SI',
  situacion: 'RESCISION',
  propietario: 'Pérez Juan',
  fechaVerificacion: '2026-05-01',
  verificadoId: 3,
  verificado: 'jperez',
  fechaCierre: '2026-05-15',
  observacion: 'Sin novedades',
}

describe('CargarRescicionesView', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    getRescicionesFiltrado.mockResolvedValue({ data: { data: [] } })
    getRescicionesMes.mockResolvedValue({ data: { data: [] } })
  })

  afterEach(() => {
    document.body.innerHTML = ''
  })

  it('muestra el layout de una sola card de filtro y la tabla vacía de resciciones', async () => {
    const wrapper = mount(CargarRescicionesView)
    await flushPromises()

    expect(wrapper.text()).toContain('Filtrar Resciciones')
    expect(wrapper.text()).toContain('Listado de Resciciones')
    expect(wrapper.find('.card-header-tasaciones').text()).toContain('Filtrar Resciciones')
    expect(wrapper.findAll('.card-header-tasaciones')).toHaveLength(2)
    const labels = wrapper.findAll('.card-body label').map((l) => l.text())
    expect(labels).toEqual(['Folio', 'Mes', 'Año', 'Empresa', 'Domicilio'])
    expect(wrapper.text()).toContain('No se encontraron registros de rescisión.')

    const encabezados = wrapper.findAll('thead th').map((th) => th.text())
    expect(encabezados).toEqual([
      'Folio',
      'Vencimiento Contrato',
      'Domicilio',
      'Cochera',
      'Situación',
      'Propietario',
      'Fecha Verificación',
      'Verificado',
      'Fecha de Cierre',
      'Acciones',
    ])

    const botonBuscar = wrapper.findAll('button').find((b) => b.text() === 'Buscar')
    const botonCargar = wrapper.findAll('button').find((b) => b.text() === 'Cargar')
    expect(botonBuscar.element.closest('.row')).toBe(botonCargar.element.closest('.row'))

    // Una llamada del listado y otra de las sugerencias de domicilio.
    expect(getRescicionesFiltrado).toHaveBeenCalledTimes(2)
    expect(wrapper.findAll('tbody tr')).toHaveLength(1)
  })

  it('muestra las resciciones devueltas por el filtrado con las nuevas columnas', async () => {
    getRescicionesFiltrado.mockResolvedValue({ data: { data: [filaRescicion] } })

    const wrapper = mount(CargarRescicionesView)
    await flushPromises()

    const filas = wrapper.findAll('tbody tr')
    expect(filas).toHaveLength(1)
    expect(filas[0].text()).toContain('12345')
    expect(filas[0].text()).toContain('10/05/2026')
    expect(filas[0].text()).toContain('San Martín 123 Piso 2 Depto A')
    expect(filas[0].text()).toContain('RESCISION')
    expect(filas[0].text()).toContain('Pérez Juan')
    expect(filas[0].text()).toContain('01/05/2026')
    expect(filas[0].text()).toContain('jperez')
    expect(filas[0].text()).toContain('15/05/2026')
    expect(filas[0].text()).not.toContain('Sin novedades')
  })

  it('abre el modal de rescisión y el de observaciones desde el dropdown de acciones', async () => {
    getRescicionesFiltrado.mockResolvedValue({ data: { data: [filaRescicion] } })

    const wrapper = mount(CargarRescicionesView)
    await flushPromises()

    expect(wrapper.find('.modal-rescicion').exists()).toBe(false)
    expect(wrapper.find('.modal-observacion').exists()).toBe(false)

    const itemsDropdown = wrapper.findAll('.dropdown-item')
    expect(itemsDropdown.map((b) => b.text().trim())).toEqual(['Editar', 'Ver observaciones'])

    await itemsDropdown[0].trigger('click')
    expect(wrapper.find('.modal-rescicion').exists()).toBe(true)

    await itemsDropdown[1].trigger('click')
    expect(wrapper.find('.modal-observacion').exists()).toBe(true)
    expect(wrapper.find('.modal-observacion').attributes('data-id')).toBe('15')
    expect(wrapper.find('.modal-observacion').attributes('data-origen')).toBe('rescicion')
  })

  it('abre el modal de carga con mes, año y empresa por defecto', async () => {
    const wrapper = mount(CargarRescicionesView)
    await flushPromises()

    const modal = wrapper.findComponent(BaseModal)
    expect(modal.props('show')).toBe(false)

    const botonCargar = wrapper.findAll('button').find((b) => b.text() === 'Cargar')
    await botonCargar.trigger('click')
    await flushPromises()

    expect(modal.props('show')).toBe(true)
    expect(document.body.querySelector('.modal-title').textContent).toContain('Cargar Resciciones')

    const hoy = new Date()
    const mesEsperado = String(hoy.getMonth() + 1)
    const anioEsperado = String(Math.min(Math.max(hoy.getFullYear(), 2026), hoy.getFullYear() + 50))
    expect(document.body.querySelector('#modal-carga-mes').value).toBe(mesEsperado)
    expect(document.body.querySelector('#modal-carga-anio').value).toBe(anioEsperado)
    expect(document.body.querySelector('#modal-carga-empresa').value).toBe('1')
  })

  it('reinicia los campos del modal a los valores por defecto al reabrirlo', async () => {
    const wrapper = mount(CargarRescicionesView)
    await flushPromises()

    const botonCargar = wrapper.findAll('button').find((b) => b.text() === 'Cargar')
    await botonCargar.trigger('click')
    await flushPromises()

    await new DOMWrapper(document.body.querySelector('#modal-carga-mes')).setValue('1')
    await new DOMWrapper(document.body.querySelector('#modal-carga-empresa')).setValue('3')
    new DOMWrapper(document.body.querySelectorAll('.modal-footer button')[0]).trigger('click')
    await flushPromises()
    expect(wrapper.findComponent(BaseModal).props('show')).toBe(false)

    await botonCargar.trigger('click')
    await flushPromises()

    const hoy = new Date()
    expect(document.body.querySelector('#modal-carga-mes').value).toBe(String(hoy.getMonth() + 1))
    expect(document.body.querySelector('#modal-carga-empresa').value).toBe('1')
  })

  it('carga las resciciones con los valores elegidos en el modal sin refrescar el listado', async () => {
    getRescicionesMes.mockResolvedValue({ data: { data: [filaRescicion] } })

    const wrapper = mount(CargarRescicionesView)
    await flushPromises()

    const botonCargar = wrapper.findAll('button').find((b) => b.text() === 'Cargar')
    await botonCargar.trigger('click')
    await flushPromises()

    const modal = wrapper.findComponent(BaseModal)
    await new DOMWrapper(document.body.querySelector('#modal-carga-mes')).setValue('5')
    await new DOMWrapper(document.body.querySelector('#modal-carga-anio')).setValue('2027')
    await new DOMWrapper(document.body.querySelector('#modal-carga-empresa')).setValue('2')

    const botonesModal = Array.from(document.body.querySelectorAll('.modal-footer button'))
    botonesModal.find((b) => b.textContent.trim() === 'Cargar').click()
    await flushPromises()

    expect(getRescicionesMes).toHaveBeenCalledWith(5, 2027, '2')
    expect(toastMocks.showSuccess).toHaveBeenCalledWith('Rescisiones cargadas correctamente.')
    expect(modal.props('show')).toBe(false)
    expect(getRescicionesFiltrado).toHaveBeenCalledTimes(2)
  })

  it('muestra la leyenda de situaciones y colorea solo el folio según la situación', async () => {
    getRescicionesFiltrado.mockResolvedValue({
      data: {
        data: [
          { ...filaRescicion, id: 1, folio: 101, situacion: 'RESCICION' },
          { ...filaRescicion, id: 2, folio: 102, situacion: 'Reingresa' },
          { ...filaRescicion, id: 3, folio: 103, situacion: 'Retira Prop' },
          { ...filaRescicion, id: 4, folio: 104, situacion: 'VTO. CONTRATO' },
          { ...filaRescicion, id: 5, folio: 105, situacion: 'Cerrado' },
          { ...filaRescicion, id: 6, folio: 106, situacion: 'Renegociado' },
        ],
      },
    })

    const wrapper = mount(CargarRescicionesView)
    await flushPromises()

    const leyenda = wrapper.find('.tasaciones-leyenda-estados')
    expect(leyenda.exists()).toBe(true)
    expect(leyenda.text()).toContain('Rescisión')
    expect(leyenda.text()).toContain('Reingreso')
    expect(leyenda.text()).toContain('Retiro')

    const filas = wrapper.findAll('tbody tr')
    expect(filas[0].find('td span').classes()).toContain('tasaciones-folio--rescision')
    expect(filas[1].find('td span').classes()).toContain('tasaciones-folio--reingreso')
    expect(filas[2].find('td span').classes()).toContain('tasaciones-folio--retiro-rescision')
    expect(filas[3].find('td span').classes()).toEqual([])
    expect(filas[4].find('td span').classes()).toEqual([])
    expect(filas[5].find('td span').classes()).toEqual([])
  })

  it('envía el domicilio seleccionado al buscar', async () => {
    getRescicionesFiltrado.mockResolvedValue({ data: { data: [filaRescicion] } })

    const wrapper = mount(CargarRescicionesView)
    await flushPromises()

    const inputDomicilio = wrapper.find('input[placeholder="Buscar por domicilio..."]')
    expect(inputDomicilio.exists()).toBe(true)

    await inputDomicilio.trigger('focus')
    const sugerencia = wrapper.findAll('.list-group-item').find((b) => b.text() === filaRescicion.direccion)
    expect(sugerencia).toBeTruthy()
    await sugerencia.trigger('mousedown')
    await flushPromises()

    const botonBuscar = wrapper.findAll('button').find((b) => b.text() === 'Buscar')
    await botonBuscar.trigger('click')
    await flushPromises()

    expect(getRescicionesFiltrado).toHaveBeenCalledWith(
      null,
      expect.any(Number),
      expect.any(Number),
      '1',
      { domicilio: filaRescicion.direccion }
    )
  })

  it('muestra sugerencias solo con direcciones del período consultado', async () => {
    const direccionOtroMes = 'Rivadavia 999'
    let direccionRespuesta = filaRescicion.direccion

    getRescicionesFiltrado.mockImplementation(() =>
      Promise.resolve({ data: { data: [{ ...filaRescicion, direccion: direccionRespuesta }] } })
    )

    const wrapper = mount(CargarRescicionesView)
    await flushPromises()

    const selectMes = wrapper.find('select')
    const mesActual = Number(selectMes.element.value)
    const mesDistinto = mesActual === 1 ? 2 : 1

    direccionRespuesta = direccionOtroMes
    await selectMes.setValue(String(mesDistinto))
    await flushPromises()

    const inputDomicilio = wrapper.find('input[placeholder="Buscar por domicilio..."]')
    await inputDomicilio.trigger('focus')

    const sugerencias = wrapper.findAll('.list-group-item').map((b) => b.text())
    expect(sugerencias).toContain(direccionOtroMes)
    expect(sugerencias).not.toContain(filaRescicion.direccion)
  })

  it('muestra en el encabezado el período cargado inicialmente', async () => {
    const wrapper = mount(CargarRescicionesView)
    await flushPromises()

    const meses = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre']
    const hoy = new Date()
    const mesEsperado = meses[hoy.getMonth()]
    const anioEsperado = Math.min(Math.max(hoy.getFullYear(), 2026), hoy.getFullYear() + 50)

    const indicador = wrapper.find('.tasaciones-periodo-listado')
    expect(indicador.exists()).toBe(true)
    expect(indicador.text()).toBe(`${mesEsperado} ${anioEsperado}`)
  })

  it('no cambia el período del encabezado al cambiar selectores sin pulsar Buscar', async () => {
    const wrapper = mount(CargarRescicionesView)
    await flushPromises()

    const textoInicial = wrapper.find('.tasaciones-periodo-listado').text()
    const selectMes = wrapper.find('select')
    const mesActual = Number(selectMes.element.value)
    const mesDistinto = mesActual === 1 ? 2 : 1

    await selectMes.setValue(String(mesDistinto))
    await flushPromises()

    expect(wrapper.find('.tasaciones-periodo-listado').text()).toBe(textoInicial)
  })

  it('actualiza el período del encabezado al pulsar Buscar con otro período', async () => {
    const wrapper = mount(CargarRescicionesView)
    await flushPromises()

    const meses = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre']
    const hoy = new Date()
    const mesActual = hoy.getMonth() + 1
    const mesDistinto = mesActual === 1 ? 2 : 1
    const anioActual = Math.min(Math.max(hoy.getFullYear(), 2026), hoy.getFullYear() + 50)
    const anioDistinto = anioActual + 1

    const selectMes = wrapper.find('select')
    const grupoAnio = wrapper.findAll('.form-group').find((g) => g.find('label').text() === 'Año')
    const inputAnio = grupoAnio.find('input[type="number"]')
    await selectMes.setValue(String(mesDistinto))
    await inputAnio.setValue(String(anioDistinto))
    await flushPromises()

    const botonBuscar = wrapper.findAll('button').find((b) => b.text() === 'Buscar')
    await botonBuscar.trigger('click')
    await flushPromises()

    const indicador = wrapper.find('.tasaciones-periodo-listado')
    expect(indicador.text()).toBe(`${meses[mesDistinto - 1]} ${anioDistinto}`)
  })
})
