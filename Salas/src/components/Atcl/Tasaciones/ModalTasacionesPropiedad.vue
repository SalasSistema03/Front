<template>
  <BaseModal :show="show" size="fullscreen" @close="emit('close')">
    <template #title>
      <i
        :class="soloLectura ? 'bi bi-eye me-2' : tasacionData ? 'bi bi-pencil-square me-2' : 'bi bi-cloud-upload me-2'"></i>
      {{ soloLectura ? 'Ver Tasación' : tasacionData ? 'Editar Tasación' : 'Carga de Tasaciones' }}
    </template>

    <template #body>
      <div class="row tasaciones-body-scroll-tasacion tasacion-modal-body">
        <div class="col-md-9 row">
          <div class="col-md-8 mb-2 px-2">
            <div class="card shadow-sm h-100">
              <div class="card-header">
                <div class="tasacion-seccion-header">
                  <i class="bi bi-house-door"></i>
                  <span> - DATOS DE LA PROPIEDAD</span>
                </div>
              </div>
              <div class="card-body row pb-2 d-flex justify-content-center">
                <div class="col-md-3 form-group px-2">
                  <label for="inmueble">Inmueble</label>
                  <select id="inmueble" class="form-control form-control-sm" v-model="form.inmuebleId"
                    :disabled="soloLectura">
                    <option value="">Seleccione un inmueble</option>
                    <option v-for="inmueble in inmuebles" :key="inmueble.id" :value="inmueble.id">
                      {{ inmueble.inmueble }}
                    </option>
                  </select>
                </div>
                <div class="col-md-4 form-group px-2">
                  <label for="input-calle">Calle</label>
                  <div class="position-relative">
                    <input type="text" class="form-control form-control-sm" id="input-calle" placeholder="Calle"
                      v-model="calleSeleccionada" @input="filtrarCallesTasacion" @focus="mostrarLista"
                      :disabled="soloLectura" @blur="ocultarSugerencias" autocomplete="off" />

                    <ul v-if="!soloLectura && mostrarSugerencias && callesFiltradas.length"
                      class="position-absolute w-100 list-unstyled bg-white border border-top-0 shadow-sm busqueda-select"
                      style="z-index: 1060; max-height: 200px; overflow-y: auto; top: 100%; left: 0;">
                      <li v-for="calle in callesFiltradas" :key="calle.id" @mousedown="seleccionarCalleTasacion(calle)"
                        class="px-3 py-2 cursor-pointer hover:bg-light">
                        {{ calle.name }}
                      </li>
                    </ul>
                  </div>
                </div>
                <div class="col-md-2 form-group px-2">
                  <label for="numero-calle">Nº Calle</label>
                  <input type="text" id="numero-calle" class="form-control form-control-sm" autocomplete="off"
                    placeholder="9100" v-model="form.numeroCalle" :disabled="soloLectura" />
                </div>
                <div class="col-md-1 form-group px-2">
                  <label for="piso">Piso</label>
                  <input type="text" id="piso" class="form-control form-control-sm" autocomplete="off" placeholder="1"
                    v-model="form.piso" :disabled="soloLectura" />
                </div>
                <div class="col-md-2 form-group px-2">
                  <label for="departamento">Departamento</label>
                  <input type="text" id="departamento" class="form-control form-control-sm" autocomplete="off"
                    placeholder="A" v-model="form.departamento" :disabled="soloLectura" />
                </div>
                <div class="col-md-4 form-group px-2">
                  <label for="localidad">Localidad</label>
                  <select id="localidad" class="form-control form-control-sm" v-model="form.localidadId"
                    :disabled="soloLectura">
                    <option value="">Seleccione una localidad</option>
                    <option v-for="localidad in localidades" :key="localidad.id" :value="localidad.id">
                      {{ localidad.name }}
                    </option>
                  </select>
                </div>
                <div class="col-md-2 form-group px-2">
                  <label for="folio">Folio</label>
                  <input id="folio" type="number" class="form-control form-control-sm" autocomplete="off"
                    placeholder="1234" v-model.number="form.folio" :disabled="soloLectura" />
                </div>
                <div class="col-md-2 form-group px-2">
                  <label for="m2-lote">m² Lote</label>
                  <input id="m2-lote" type="number" step="1" min="0" class="form-control form-control-sm"
                    autocomplete="off" placeholder="Ej: 500" v-model.number="form.m2Lote" :disabled="soloLectura" />
                </div>
                <div class="col-md-2 form-group px-2">
                  <label for="m2-cub">m² Cub.</label>
                  <input id="m2-cub" type="number" step="1" min="0" class="form-control form-control-sm"
                    autocomplete="off" placeholder="Ej: 300" v-model.number="form.m2Cub" :disabled="soloLectura" />
                </div>
              </div>
            </div>
          </div>

          <div class="col-md-4 mb-2 px-2">
            <div class="card shadow-sm h-100">
              <div class="card-header">
                <div class="tasacion-seccion-header">
                  <i class="bi bi-person"></i>
                  <span> - DATOS DEL PROPIETARIO</span>
                </div>
              </div>
              <div class="card-body row pb-2 d-flex justify-content-center">
                <div class="col-md-12 form-group px-2 position-relative">
                  <label for="propietario">Propietario</label>
                  <div class="input-group input-group-sm shadow-sm">
                    <span class="input-group-text bg-white border-end-0 text-muted">
                      <i class="bi bi-search"></i>
                    </span>
                    <input id="propietario" type="text" class="form-control border-start-0 ps-0"
                      placeholder="Buscar por apellido o DNI..." v-model="form.propietario" @input="buscarPropietario"
                      :disabled="soloLectura" autocomplete="off" />
                  </div>
                  <ul v-if="!soloLectura && sugerenciasPropietario.length"
                    class="list-group position-absolute w-100 shadow sugerencias-propietario">
                    <li v-for="persona in sugerenciasPropietario" :key="persona.id"
                      class="list-group-item list-group-item-action cursor-pointer py-2 small fw-semibold"
                      @click="seleccionarPropietario(persona)">
                      <i class="bi bi-person-check text-primary me-2"></i>
                      {{ persona.apellido }}, {{ persona.nombre }}
                      <span class="text-muted fw-normal ms-1">({{ persona.documento || 'Sin DNI' }})</span>
                    </li>
                  </ul>
                </div>
                <div class="col-md-12 form-group px-2">
                  <label for="ingreso">Ingreso</label>
                  <select id="ingreso" class="form-control form-control-sm" v-model="form.ingreso"
                    :disabled="soloLectura">
                    <option value="">Seleccione un ingreso</option>
                    <option v-for="item in ingreso" :key="item" :value="item">
                      {{ item }}
                    </option>
                  </select>
                </div>
                <div v-if="!soloLectura" class="col-md-12 form-group px-3">
                  <button type="button" class="btn btn-secondary btn-sm w-100 fw-bold shadow-sm"
                    @click="abrirModalCargaPersona">
                    <i class="bi bi-person-vcard"></i> Crear Nueva Persona
                  </button>
                </div>
              </div>
            </div>
          </div>

          <div class="col-md-7  px-2">
            <div class="card shadow-sm h-100">
              <div class="card-header">
                <div class="tasacion-seccion-header">
                  <i class="bi bi-calculator"></i>
                  <span> - DATOS DE LA TASACION</span>
                </div>
              </div>
              <div class="card-body row pb-2 d-flex justify-content-center">
                <div class="col-md-4 form-group px-2">
                  <label for="tipo-tasacion">Tipo Tasacion</label>
                  <select id="tipo-tasacion" class="form-control form-control-sm" v-model="form.tipoTasacion"
                    :disabled="soloLectura">
                    <option value="">Seleccione tasacion</option>
                    <option v-for="tipo in TipoTasacion" :key="tipo" :value="tipo">
                      {{ tipo }}
                    </option>
                  </select>
                </div>
                <div class="col-md-3 form-group px-2">
                  <label for="tasacion-venta">Venta</label>
                  <input id="tasacion-venta" type="text" inputmode="numeric" class="form-control form-control-sm"
                    autocomplete="off" placeholder="U$S 40.000" :disabled="soloLectura || bloquearTasacionVenta"
                    :value="formatearMonto(form.tasacionVenta)" @input="actualizarMonto($event, 'tasacionVenta')" />
                </div>
                <div class="col-md-3 form-group px-2">
                  <label for="tasacion-alquiler">Alquiler</label>
                  <input id="tasacion-alquiler" type="text" inputmode="numeric" class="form-control form-control-sm"
                    autocomplete="off" placeholder="$ 100.000" :disabled="soloLectura || bloquearTasacionAlquiler"
                    :value="formatearMonto(form.tasacionAlquiler)"
                    @input="actualizarMonto($event, 'tasacionAlquiler')" />
                </div>
                <div class="col-md-3 form-group px-2">
                  <label for="costo-tasacion">Precio</label>
                  <input id="costo-tasacion" type="text" inputmode="numeric" class="form-control form-control-sm"
                    autocomplete="off" placeholder="$ 15.00 " :value="formatearMonto(form.costoTasacion)"
                    @input="actualizarMonto($event, 'costoTasacion')" :disabled="soloLectura" />
                </div>
                <div class="col-md-2 form-group px-2">
                  <label for="tasador">Tasador</label>
                  <select id="tasador" class="form-control form-control-sm" v-model="form.tasadorId"
                    :disabled="soloLectura">
                    <option value="">Seleccione un tasador</option>
                    <option v-for="tasador in tasadores" :key="tasador.id_usuario_sector" :value="tasador.id_usuario">
                      {{ tasador.usuario_username }}
                    </option>
                  </select>
                </div>
                <div class="col-md-3 form-group px-2">
                  <label for="tasacion-informada">Informada Prop</label>
                  <select id="tasacion-informada" class="form-control form-control-sm" v-model="form.tasacionInformada"
                    :disabled="soloLectura">
                    <option value="">Seleccione una opción</option>
                    <option v-for="item in tasacionInformada" :key="item" :value="item">
                      {{ item }}
                    </option>
                  </select>
                </div>
                <div class="col-md-3 form-group px-2">
                  <label for="fecha-tasacion">Fecha</label>
                  <input id="fecha-tasacion" type="date" class="form-control form-control-sm" v-model="form.fecha"
                    :disabled="soloLectura" />

                </div>
              </div>
            </div>
          </div>

          <div class="col-md-5 px-2">
            <div class="card shadow-sm h-100">
              <div class="card-header">
                <div class="tasacion-seccion-header">
                  <i class="bi bi-chat-left-text"></i>
                  <span> - OBSERVACIONES</span>
                </div>
              </div>
              <div class="card-body row pb-2">
                <div class="col-md-12 form-group px-2">
                  <label for="observaciones">Observaciones</label>
                  <textarea id="observaciones" class="form-control form-control-sm" rows="5"
                    v-model="form.observaciones" :disabled="soloLectura"></textarea>
                </div>
              </div>
            </div>
          </div>

        </div>


        <div class="col-md-3  px-2">
          <div class="card shadow-sm h-100">
            <div class="card-header">
              <div class="tasacion-seccion-header">
                <i class="bi-camera"></i>
                <span> - FOTOS DE LA TASACIÓN</span>
              </div>
            </div>
            <div class="card-body row pb-2 d-flex justify-content-center">

              <div v-if="!soloLectura" class="form-group px-2">
                <label for="fotos-tasacion">Seleccionar fotos</label>
                <input id="fotos-tasacion" type="file" class="form-control form-control-sm mb-3"
                  accept="image/jpeg, image/jpg, image/png" multiple @change="agregarFotosPendientes" />
                <!-- <small class="text-muted">JPG o PNG. Las fotos nuevas, los comentarios y las eliminaciones se aplican al
                  guardar la tasación.</small> -->
              </div>

              <!-- Carrusel estilo PropiedadDetalleView: imagen + barra de comentario por foto -->
              <div v-if="slidesFotos.length" id="carouselFotosTasacion" class="carousel slide px-2">
                <div class="carousel-inner w-100 rounded shadow-sm bg-dark">
                  <div v-for="(slide, i) in slidesFotos" :key="slide.clave" class="carousel-item w-100"
                    :class="{ active: i === indiceFoto }">
                    <div class="d-flex flex-column w-100">
                      <div class="position-relative overflow-hidden"
                        :style="{ height: '40vh', cursor: slide.tipo === 'existente' ? 'pointer' : 'default' }"
                        @click="abrirVisorFoto(slide, i)">
                        <img :src="slide.src" class="position-absolute top-0 start-0 w-100 h-100"
                          style="object-fit: cover"
                          :alt="slide.tipo === 'existente' ? 'Foto de la tasación' : 'Foto nueva de la tasación'">
                        <span v-if="slide.tipo === 'nueva'"
                          class="badge bg-warning text-dark position-absolute top-0 start-0 m-2">
                          Foto nueva
                        </span>
                      </div>
                      <div class="p-2 bg-white flex-shrink-0 border-top d-flex gap-1 align-items-center">
                        <input v-if="slide.tipo === 'existente'" type="text"
                          class="form-control form-control-sm bg-light flex-grow-1" placeholder="Comentario..."
                          v-model="slide.foto.notes" :disabled="soloLectura">
                        <input v-else type="text" class="form-control form-control-sm bg-light flex-grow-1"
                          placeholder="Comentario..." v-model="slide.foto.comentario" :disabled="soloLectura">
                        <button v-if="!soloLectura && slide.tipo === 'existente'" type="button"
                          class="btn btn-danger btn-sm flex-shrink-0" @click="eliminarFotoExistente(slide.foto.id)">
                          Eliminar
                        </button>
                        <button v-if="!soloLectura && slide.tipo === 'nueva'" type="button"
                          class="btn btn-danger btn-sm flex-shrink-0" @click="quitarFotoPendiente(slide.indice)">
                          Quitar
                        </button>
                      </div>
                    </div>
                  </div>
                </div>

                <button v-if="slidesFotos.length > 1" class="carousel-control-prev" type="button"
                  aria-label="Foto anterior" @click="fotoAnterior">
                  <span class="carousel-control-prev-icon bg-dark rounded-circle p-1"
                    style="width: 1.5rem; height: 1.5rem"></span>
                </button>
                <button v-if="slidesFotos.length > 1" class="carousel-control-next" type="button"
                  aria-label="Foto siguiente" @click="fotoSiguiente">
                  <span class="carousel-control-next-icon bg-dark rounded-circle p-1"
                    style="width: 1.5rem; height: 1.5rem"></span>
                </button>
              </div>

              <div v-else
                class="d-flex align-items-center justify-content-center text-muted border rounded bg-light px-2"
                style="height: 120px">
                <i class="bi bi-camera-fill fs-3 me-2"></i> Sin fotos cargadas.
              </div>
            </div>
          </div>
        </div>

      </div>
    </template>
    <template #footer>
      <button v-if="tasacionData?.id && !soloLectura" class="btn btn-danger btn-sm" @click="eliminarTasacion"
        :disabled="eliminando || guardando">
        {{ eliminando ? 'Eliminando...' : 'Eliminar' }}
      </button>
      <button v-if="!soloLectura" class="btn btn-primary btn-sm" @click="guardarTasacion"
        :disabled="guardando || eliminando">
        <i :class="tasacionData ? 'bi bi-check-circle me-1' : 'bi bi-save me-1'"></i>
        {{ guardando ? 'Guardando...' : (tasacionData ? 'Actualizar' : 'Guardar') }}
      </button>
      <button v-else type="button" class="btn btn-secondary btn-sm" @click="emit('close')">
        Cerrar
      </button>

    </template>
  </BaseModal>

  <ModalCargaPersona :persona-data="personaParaVer" :show="modalCargaAbierto" @close="modalCargaAbierto = false">
  </ModalCargaPersona>

  <ModalImagenesPropiedad :propiedad="propiedadVisor" :fotos="fotosExistentes" :index="indiceVisorFoto"
    :show="mostrarVisorFotos" @close="mostrarVisorFotos = false" />
</template>

<script setup>
import BaseModal from '@/components/base/BaseModal.vue'
import ModalCargaPersona from '@/components/Atcl/Propiedad/ModalCargaPersona.vue'
import ModalImagenesPropiedad from '@/components/Atcl/Propiedad/ModalImagenesPropiedad.vue'
import { urlImagen } from '@/utils/urlImagenes.js'
import {
  buscaPersona,
  getInmueble,
  guardarNuevaTasacion,
  actualizarTasacion,
  eliminarTasacion as eliminarTasacionApi,
} from '@/Services/api/Atcl/AtclApi'
import { reactive, ref, computed, onMounted, onBeforeUnmount, watch } from 'vue'
import { useLocalidades } from '../../../composables/atcl/useLocalidades'
import { useCalleAutocomplete } from '../../../composables/atcl/useCalleAutocomplete'
import { useCurrencyInput } from '../../../composables/useCurrencyInput'
import { asesoresTasacion } from '@/Services/api/Atcl/Alquiler/Alquiler'

const props = defineProps({
  show: {
    type: Boolean,
    default: false,
  },
  tasacionData: {
    type: Object,
    default: null,
  },
  soloLectura: {
    type: Boolean,
    default: false,
  },
})
const inmuebles = ref([])
const { localidades, cargarLocalidades } = useLocalidades()
const {
  callesFiltradas,
  mostrarSugerencias,
  calleSeleccionada,
  calleId,
  cargarCalles,
  filtrarCalles,
  seleccionarCalle,
  ocultarSugerencias,
  mostrarLista,
} = useCalleAutocomplete()
const ingreso = [
  'Correo',
  'Difusion',
  'Facebook',
  'Instagram',
  'Presencial',
  'Presencial Candioti',
  'Presencial Tribunales',
  'Recomendacion',
  'Sitio Web',
  'Telefonicamente',
  'Telefonicamente Candioti',
  'Telefonicamente Tribunales',
  'Zona Prop',
  'Whatsapp',
  'Otro',
]
const modalCargaAbierto = ref(false)
const personaParaVer = ref(null)
const form = reactive({
  inmuebleId: '',
  calle: '',
  id_calle: null,
  numeroCalle: '',
  piso: '',
  departamento: '',
  localidadId: '',
  folio: null,
  m2Lote: null,
  m2Cub: null,
  propietarioId: null,
  propietario: '',
  ingreso: '',
  tipoTasacion: '',
  tasacionVenta: null,
  tasacionAlquiler: null,
  costoTasacion: null,
  tasadorId: '',
  tasacionInformada: '',
  observaciones: '',
  fecha: null
})
const { formatearMonto, actualizarMonto: actualizarMontoInput } = useCurrencyInput()
const actualizarMonto = (event, campo) => {
  actualizarMontoInput(event, (valor) => {
    form[campo] = valor
  })
}
const TipoTasacion = ref(['Alquiler', 'Venta', 'Alquiler y Venta'])
const bloquearTasacionVenta = ref(false)
const bloquearTasacionAlquiler = ref(false)
const tasacionInformada = ref([
  'Cancelado',
  'No Pasado',
  'Pasado, Ingreso',
  'Pasado, No Ingreso',
  'Pendiente',
])
const tasadores = ref([])
const sugerenciasPropietario = ref([])
let timeoutBusquedaPropietario = null

//funcion para traer todos los inmuebles
const getInmuebles = async () => {
  try {
    const response = await getInmueble()
    inmuebles.value = response.data
    //console.log(response)
  } catch (error) {
    console.error('Error al obtener inmuebles:', error)
  }
}

const abrirModalCargaPersona = () => {
  modalCargaAbierto.value = true
  personaParaVer.value = null // Reinicia los datos de la persona al abrir el modal
}

const buscarPropietario = () => {
  if (timeoutBusquedaPropietario) clearTimeout(timeoutBusquedaPropietario)

  form.propietarioId = null
  const texto = form.propietario.trim()
  if (!texto) {
    sugerenciasPropietario.value = []
    return
  }

  timeoutBusquedaPropietario = setTimeout(async () => {
    try {
      const esDni = /^\d+$/.test(texto)
      const params = esDni ? { dni: texto } : { apellido: texto }
      const response = await buscaPersona(params)
      sugerenciasPropietario.value = response.data.slice(0, 100)
    } catch (error) {
      console.error('Error buscando propietario:', error)
      sugerenciasPropietario.value = []
    }
  }, 300)
}

const seleccionarPropietario = (persona) => {
  form.propietario = `${persona.apellido}, ${persona.nombre}`
  form.propietarioId = persona.id
  sugerenciasPropietario.value = []
}

const filtrarCallesTasacion = () => {
  filtrarCalles()
  form.calle = calleSeleccionada.value
  form.id_calle = calleId.value
}

const seleccionarCalleTasacion = (calle) => {
  seleccionarCalle(calle)
  form.calle = calleSeleccionada.value
  form.id_calle = calleId.value
}

const cargarCallesTasacion = async () => {
  try {
    await cargarCalles()
  } catch (error) {
    console.error('Error al cargar calles para tasaciones:', error)
  }
}

const asesoresTasadores = async () => {
  try {
    //console.log('antes')
    const response = await asesoresTasacion()
    tasadores.value = response.data
    //console.log(response)
    console.log(tasadores.value)
  } catch ($e) {
    console.log($e)
  }
}

const guardando = ref(false)
const eliminando = ref(false)

// Fotos de la tasación (antes en SeccionFotosTasacion.vue, unificado acá):
// existentes editables, nuevas pendientes y eliminadas; todo se aplica al guardar.
const fotosExistentes = ref([])
const notasOriginalesFotos = ref({})
const fotosPendientes = ref([])
const fotosEliminadas = ref([])
const indiceFoto = ref(0)

function inicializarFotos(fotos) {
  const lista = fotos || []
  fotosExistentes.value = lista.map((f) => ({ ...f }))
  notasOriginalesFotos.value = Object.fromEntries(lista.map((f) => [f.id, f.notes ?? '']))
  fotosPendientes.value = []
  fotosEliminadas.value = []
  indiceFoto.value = 0
}

watch(() => props.tasacionData?.fotos, inicializarFotos, { immediate: true })

function agregarFotosPendientes(event) {
  const archivos = Array.from(event.target.files || [])
  archivos.forEach((file) => {
    fotosPendientes.value.push({
      file,
      preview: URL.createObjectURL(file),
      comentario: '',
    })
  })
  // Mostrar la última foto recién agregada
  indiceFoto.value = Math.max(slidesFotos.value.length - 1, 0)
  event.target.value = ''
}

function quitarFotoPendiente(index) {
  URL.revokeObjectURL(fotosPendientes.value[index].preview)
  fotosPendientes.value.splice(index, 1)
}

function eliminarFotoExistente(fotoId) {
  if (!confirm('¿Eliminar esta foto?')) return
  fotosExistentes.value = fotosExistentes.value.filter((f) => f.id !== fotoId)
  fotosEliminadas.value.push(fotoId)
}

onBeforeUnmount(() => {
  fotosPendientes.value.forEach((f) => URL.revokeObjectURL(f.preview))
})

// Carrusel: una sola lista (existentes + nuevas) con índice actual y navegación circular
const slidesFotos = computed(() => [
  ...fotosExistentes.value.map((f) => ({ clave: `existente-${f.id}`, src: urlImagen(f.url), tipo: 'existente', foto: f })),
  ...fotosPendientes.value.map((f, i) => ({ clave: `pendiente-${i}`, src: f.preview, tipo: 'nueva', foto: f, indice: i })),
])

watch(() => slidesFotos.value.length, (total) => {
  if (indiceFoto.value > total - 1) indiceFoto.value = Math.max(total - 1, 0)
})

function fotoAnterior() {
  const total = slidesFotos.value.length
  if (total > 1) indiceFoto.value = (indiceFoto.value - 1 + total) % total
}

function fotoSiguiente() {
  const total = slidesFotos.value.length
  if (total > 1) indiceFoto.value = (indiceFoto.value + 1) % total
}

// Visor de fotos (mismo modal que en PropiedadDetalleView): clic en una foto existente lo abre en ese índice
const mostrarVisorFotos = ref(false)
const indiceVisorFoto = ref(0)

const propiedadVisor = computed(() => ({
  calle: { name: props.tasacionData?.calle_relacion?.name || 'Tasación' },
  numero_calle: props.tasacionData?.numero_calle || '',
  piso: props.tasacionData?.piso || '',
  departamento: props.tasacionData?.departamento || '',
}))

function abrirVisorFoto(slide, indice) {
  if (slide.tipo !== 'existente') return
  // Las existentes van primero en el carrusel: el índice del slide coincide con el del visor
  indiceVisorFoto.value = indice
  mostrarVisorFotos.value = true
}

const resetForm = () => {
  form.inmuebleId = ''
  form.calle = ''
  form.id_calle = null
  form.numeroCalle = ''
  form.piso = ''
  form.departamento = ''
  form.localidadId = ''
  form.folio = null
  form.m2Lote = null
  form.m2Cub = null
  form.propietarioId = null
  form.propietario = ''
  form.ingreso = ''
  form.tipoTasacion = ''
  form.tasacionVenta = null
  form.tasacionAlquiler = null
  form.costoTasacion = null
  form.tasadorId = ''
  form.tasacionInformada = ''
  form.observaciones = ''
  form.fecha = null
  calleSeleccionada.value = ''
  calleId.value = null
  sugerenciasPropietario.value = []
}

const cargarDatosEdicion = (datos) => {
  form.inmuebleId = datos.tipo_inmueble?.id || datos.tipo_inmueble || ''
  form.calle = datos.calle_relacion?.name || ''
  form.id_calle = datos.calle || datos.calle_relacion?.id || null
  calleSeleccionada.value = datos.calle_relacion?.name || ''
  calleId.value = datos.calle || datos.calle_relacion?.id || null
  form.numeroCalle = datos.numero_calle || ''
  form.piso = datos.piso || ''
  form.departamento = datos.departamento || ''
  form.localidadId = datos.id_localidad || datos.localidad?.id || ''
  form.folio = datos.folio || null
  form.m2Lote = datos.m2_lote !== null && datos.m2_lote !== undefined && datos.m2_lote !== '' ? Math.round(Number(datos.m2_lote)) : null
  form.m2Cub = datos.m2_cub !== null && datos.m2_cub !== undefined && datos.m2_cub !== '' ? Math.round(Number(datos.m2_cub)) : null
  form.fecha = datos.fecha ? String(datos.fecha).slice(0, 10) : null

  const propRel = datos.propietario_relacion
  if (propRel) {
    form.propietarioId = propRel.id
    form.propietario = `${propRel.apellido || ''}, ${propRel.nombre || ''}`.trim()
  } else {
    form.propietarioId = datos.propietario || null
    form.propietario = datos.propietario || ''
  }

  form.ingreso = datos.origen || ''
  form.tipoTasacion = datos.tipo_tasacion || ''
  form.tasacionVenta = datos.tasacion_venta || null
  form.tasacionAlquiler = datos.tasacion_alquiler || null
  form.costoTasacion = datos.costo_tasacion || null
  form.tasadorId = datos.tasador || datos.tasador_sector?.id_usuario || ''
  form.tasacionInformada = datos.tasacion_informada_prop || ''
  form.observaciones = datos.observaciones || ''
}

watch(
  () => props.show,
  (isShown) => {
    if (isShown) {
      if (props.tasacionData) {
        cargarDatosEdicion(props.tasacionData)
      } else {
        resetForm()
      }
      inicializarFotos(props.tasacionData?.fotos || [])
    }
  },
  { immediate: true }
)

const guardarTasacion = async () => {
  const datosTasacion = { ...form, fecha: form.fecha || null, id_calle: calleId.value }
  datosTasacion.m2Lote = datosTasacion.m2Lote === null || datosTasacion.m2Lote === '' ? null : Math.round(Number(datosTasacion.m2Lote))
  datosTasacion.m2Cub = datosTasacion.m2Cub === null || datosTasacion.m2Cub === '' ? null : Math.round(Number(datosTasacion.m2Cub))

  // FormData (como la carga de propiedad): los null se omiten y el back los guarda como null.
  const formData = new FormData()
  Object.entries(datosTasacion).forEach(([key, value]) => {
    if (value !== null && value !== undefined) formData.append(key, value)
  })

  // Fotos: nuevas (fotos[] + comentarios[] en el mismo orden), eliminadas y comentarios editados
  fotosPendientes.value.forEach((foto) => {
    formData.append('fotos[]', foto.file)
    formData.append('comentarios[]', foto.comentario ?? '')
  })
  if (fotosEliminadas.value.length) {
    formData.append('fotos_eliminadas', JSON.stringify(fotosEliminadas.value))
  }
  const fotosModificadas = fotosExistentes.value
    .filter((f) => (f.notes ?? '') !== (notasOriginalesFotos.value[f.id] ?? ''))
    .map((f) => ({ id: f.id, notes: f.notes ?? '' }))
  if (fotosModificadas.length) {
    formData.append('fotos_modificadas', JSON.stringify(fotosModificadas))
  }

  guardando.value = true
  try {
    if (props.tasacionData?.id) {
      await actualizarTasacion(props.tasacionData.id, formData)
    } else {
      await guardarNuevaTasacion(formData)
    }
    emit('tasacionCreada')
    emit('close')
  } catch (error) {
    console.error('Error al procesar tasación:', error)
    window.alert(error.response?.data?.message || 'No se pudo guardar la tasación.')
  } finally {
    guardando.value = false
  }
}

const eliminarTasacion = async () => {
  const tasacionId = props.tasacionData?.id
  if (!tasacionId || guardando.value || eliminando.value) return
  /*  if (!window.confirm('¿Está seguro de que desea eliminar esta tasación?')) return */

  eliminando.value = true
  try {
    await eliminarTasacionApi(tasacionId)
    emit('tasacionCreada')
    emit('close')
  } catch (error) {
    console.error('Error al eliminar tasación:', error)
    window.alert(error.response?.data?.message || 'No se pudo eliminar la tasación.')
  } finally {
    eliminando.value = false
  }
}

watch(
  () => form.tipoTasacion,
  (newVal) => {
    if (newVal === 'Venta') {
      bloquearTasacionAlquiler.value = true
      bloquearTasacionVenta.value = false
    } else if (newVal === 'Alquiler') {
      bloquearTasacionVenta.value = true
      bloquearTasacionAlquiler.value = false
    } else {
      bloquearTasacionVenta.value = false
      bloquearTasacionAlquiler.value = false
    }
  },
)

const emit = defineEmits(['close', 'tasacionCreada'])
onMounted(() => {
  cargarLocalidades()
  cargarCallesTasacion()
  getInmuebles()
  asesoresTasadores()
})
</script>
