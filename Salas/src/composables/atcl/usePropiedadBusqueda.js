import { ref, computed, onMounted, watch } from 'vue'
import { buscarPropiedad, buscaPersona, verificarPermiso } from '../../Services/api/Atcl/AtclApi'
import { useCalleAutocomplete } from './useCalleAutocomplete'
import { useInmuebles } from './useInmuebles'
import { useZona } from './useZona'
import { useToast } from '@/composables/useToast';

export function usePropiedadBusqueda() {
  const {
    callesFiltradas,
    mostrarSugerencias,
    calleSeleccionada,
    calleId,
    cargarCalles,
    filtrarCalles,
    seleccionarCalle,
    ocultarSugerencias,
    mostrarLista
  } = useCalleAutocomplete()

  const { inmuebles, cargarInmuebles } = useInmuebles()
  const { zonas, cargarZonas } = useZona()
  const zonasSeleccionadas = ref([])
  const busquedaZonas = ref('')
  const inmueblesSeleccionados = ref([])
  const busquedaInmuebles = ref('')
  const mostrarInmuebles = ref(false)
  const mostrarZonas = ref(false)
  const cerrarInmueblesTimeoutId = ref(null)
  const cerrarZonasTimeoutId = ref(null)

  const busqueda = ref('')
  const codigo = ref('')
  const cochera = ref('')
  const mascotas = ref('')
  const habitaciones = ref('')
  const desde = ref('')
  const hasta = ref('')
  const orden = ref('')
  const ampliar = ref('')
  const propietarioId = ref(null)
  const propietarioTexto = ref('')
  const sugerenciasPropietario = ref([])
  const permisoFiltrarPropietario = ref(false)
  let timeoutBusquedaPropietario = null
  const propiedades = ref([])
  const buscando = ref(false)
  const haBuscado = ref(false)
  const { handleApiError, showError } = useToast()

  const zonasFiltradas = computed(() => {
    if (!busquedaZonas.value) return zonas.value
    return zonas.value.filter(zona =>
      zona.name.toLowerCase().includes(busquedaZonas.value.toLowerCase())
    )
  })

  const inmuebleFiltrados = computed(() => {
    if (!busquedaInmuebles.value) return inmuebles.value
    return inmuebles.value.filter(inmueble =>
      inmueble.inmueble.toLowerCase().includes(busquedaInmuebles.value.toLowerCase())
    )
  })

  const textoResumenZonas = computed(() => {
    const ids = zonasSeleccionadas.value
    const n = ids.length
    if (n === 0) return ''
    if (n === 1) {
      const id = ids[0]
      const z = zonas.value.find((x) => x.id == id)
      return z?.name ?? ''
    }
    return `${n} zonas seleccionadas`
  })

  const textoResumenInmuebles = computed(() => {
    const ids = inmueblesSeleccionados.value
    const n = ids.length
    if (n === 0) return ''
    if (n === 1) {
      const id = ids[0]
      const item = inmuebles.value.find((x) => x.id == id)
      return item?.inmueble ?? ''
    }
    return `${n} tipos de inmueble seleccionados`
  })

  const valorInputZonas = computed({
    get() {
      return mostrarZonas.value ? busquedaZonas.value : textoResumenZonas.value
    },
    set(val) {
      if (mostrarZonas.value) busquedaZonas.value = val
    }
  })

  const valorInputInmuebles = computed({
    get() {
      return mostrarInmuebles.value ? busquedaInmuebles.value : textoResumenInmuebles.value
    },
    set(val) {
      if (mostrarInmuebles.value) busquedaInmuebles.value = val
    }
  })

  const abrirInmuebles = () => {
    if (cerrarInmueblesTimeoutId.value) {
      clearTimeout(cerrarInmueblesTimeoutId.value)
      cerrarInmueblesTimeoutId.value = null
    }
    busquedaInmuebles.value = ''
    mostrarInmuebles.value = true
  }

  const cerrarInmuebles = () => {
    if (cerrarInmueblesTimeoutId.value) clearTimeout(cerrarInmueblesTimeoutId.value)
    cerrarInmueblesTimeoutId.value = setTimeout(() => {
      mostrarInmuebles.value = false
    }, 250)
  }

  const abrirZonas = () => {
    if (cerrarZonasTimeoutId.value) {
      clearTimeout(cerrarZonasTimeoutId.value)
      cerrarZonasTimeoutId.value = null
    }
    busquedaZonas.value = ''
    mostrarZonas.value = true
  }

  const cerrarZonas = () => {
    if (cerrarZonasTimeoutId.value) clearTimeout(cerrarZonasTimeoutId.value)
    cerrarZonasTimeoutId.value = setTimeout(() => {
      mostrarZonas.value = false
    }, 250)
  }

  // Búsqueda predictiva de propietarios en el padrón, reutilizando el endpoint existente.
  const buscarPropietario = () => {
    if (timeoutBusquedaPropietario) clearTimeout(timeoutBusquedaPropietario)

    propietarioId.value = null
    const texto = propietarioTexto.value.trim()
    if (!texto) {
      sugerenciasPropietario.value = []
      return
    }

    timeoutBusquedaPropietario = setTimeout(async () => {
      try {
        const esDni = /^\d+$/.test(texto)
        const params = esDni ? { dni: texto } : { apellido: texto }
        const response = await buscaPersona(params)
        sugerenciasPropietario.value = (Array.isArray(response.data) ? response.data : []).slice(0, 100)
      } catch (error) {
        handleApiError(error)
        sugerenciasPropietario.value = []
      }
    }, 300)
  }

  const seleccionarPropietario = (persona) => {
    propietarioId.value = persona.id
    propietarioTexto.value = `${persona.apellido}, ${persona.nombre}`
    sugerenciasPropietario.value = []
  }

  const ocultarSugerenciasPropietario = () => {
    sugerenciasPropietario.value = []
  }

  const limpiarPropietario = () => {
    propietarioId.value = null
    propietarioTexto.value = ''
    sugerenciasPropietario.value = []
  }

  const filtrar = async () => {
    if (buscando.value) return

    if (busqueda.value == 4 && !propietarioId.value) {
      showError('Seleccione un propietario para realizar la búsqueda')
      return
    }

    const filtros = {
      busqueda: busqueda.value || null,
      codigo: codigo.value || null,
      calle_id: calleId.value || null,
      inmuebles: inmueblesSeleccionados.value.length ? inmueblesSeleccionados.value : null,
      zonas: zonasSeleccionadas.value.length ? zonasSeleccionadas.value : null,
      cochera: cochera.value || null,
      mascotas: mascotas.value || null,
      habitaciones: habitaciones.value !== null && habitaciones.value !== undefined ? habitaciones.value : null,
      desde: desde.value || null,
      hasta: hasta.value || null,
      orden: busqueda.value == 4 ? null : orden.value || null,
      ampliar: ampliar.value ? 1 : 0,
      propietario_id: busqueda.value == 4 ? propietarioId.value : null
    }

    buscando.value = true
    haBuscado.value = true
    propiedades.value = []

    try {
      const response = await buscarPropiedad(filtros)
      propiedades.value = Array.isArray(response.data) ? response.data : []
    } catch (error) {
      handleApiError(error)
    } finally {
      buscando.value = false
    }
  }

  const limpiarCampos = () => {
    busqueda.value = ''
    codigo.value = ''
    calleId.value = null
    inmueblesSeleccionados.value = []
    zonasSeleccionadas.value = []
    cochera.value = null
    mascotas.value = null
    habitaciones.value = null
    desde.value = null
    hasta.value = null
    orden.value = null
    ampliar.value = false
    limpiarPropietario()
  }

  const verPropiedad = (propiedad) => {
    window.open(`/propiedad-detalle/${propiedad.id}`, '_blank')
  }

  // Al salir del modo Propietario se descarta la selección para no filtrar por error.
  watch(busqueda, (nuevo) => {
    if (nuevo == 4) {
      orden.value = null
    } else {
      limpiarPropietario()
    }
  })

  onMounted(async () => {
    await cargarCalles()
    await cargarInmuebles()
    await cargarZonas()

    try {
      const response = await verificarPermiso('filtrarPropiedadPropietario')
      permisoFiltrarPropietario.value = response?.data === true
    } catch {
      permisoFiltrarPropietario.value = false
    }
  })

  return {
    callesFiltradas,
    mostrarSugerencias,
    calleSeleccionada,
    calleId,
    cargarCalles,
    filtrarCalles,
    seleccionarCalle,
    ocultarSugerencias,
    mostrarLista,
    inmuebles,
    zonas,
    zonasSeleccionadas,
    busquedaZonas,
    inmueblesSeleccionados,
    busquedaInmuebles,
    mostrarInmuebles,
    mostrarZonas,
    cerrarInmueblesTimeoutId,
    cerrarZonasTimeoutId,
    busqueda,
    codigo,
    cochera,
    mascotas,
    habitaciones,
    desde,
    hasta,
    orden,
    ampliar,
    propietarioId,
    propietarioTexto,
    sugerenciasPropietario,
    permisoFiltrarPropietario,
    buscarPropietario,
    seleccionarPropietario,
    ocultarSugerenciasPropietario,
    limpiarPropietario,
    propiedades,
    buscando,
    haBuscado,
    zonasFiltradas,
    inmuebleFiltrados,
    valorInputZonas,
    valorInputInmuebles,
    abrirInmuebles,
    cerrarInmuebles,
    abrirZonas,
    cerrarZonas,
    filtrar,
    verPropiedad,
    limpiarCampos
  }
}
