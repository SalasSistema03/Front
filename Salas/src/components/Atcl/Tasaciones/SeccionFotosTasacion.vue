<template>
  <div class="col-12 row">
    <div class="contrato-seccion-header pt-3">
      <i class="bi bi-diagram-3"></i>
      <span>FOTOS DE LA TASACIÓN</span>
    </div>

    <div v-if="!soloLectura" class="col-md-12 form-group mb-2">
      <label for="fotos-tasacion">Seleccionar fotos</label>
      <input id="fotos-tasacion" type="file" class="form-control form-control-sm"
        accept="image/jpeg, image/jpg, image/png" multiple @change="agregarFotosPendientes" />
      <small class="text-muted">JPG o PNG. Las fotos nuevas, los comentarios y las eliminaciones se aplican al guardar la tasación.</small>
    </div>

    <!-- Fotos nuevas (pendientes) -->
    <div v-if="fotosPendientes.length" class="col-md-12 mb-2">
      <h6 class="text-warning">⚠ Fotos nuevas</h6>
      <div class="row g-1">
        <div v-for="(foto, index) in fotosPendientes" :key="'pending-' + index" class="col-md-4">
          <div class="card border-warning">
            <img :src="foto.preview" class="card-img-top img-thumbnail" style="height: 160px; object-fit: cover;"
              alt="Foto nueva de la tasación">
            <div class="card-body">
              <textarea class="form-control form-control-sm" rows="1" placeholder="Comentario..."
                v-model="foto.comentario"></textarea>
              <button v-if="!soloLectura" type="button" class="btn btn-danger btn-sm w-100 mt-1"
                @click="quitarFotoPendiente(index)">
                Quitar
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Fotos ya guardadas -->
    <div v-if="fotosExistentes.length" class="col-md-12">
      <div class="row g-1">
        <div v-for="foto in fotosExistentes" :key="foto.id" class="col-md-4">
          <div class="card">
            <a :href="urlImagen(foto.url)" target="_blank" rel="noopener">
              <img :src="urlImagen(foto.url)" class="card-img-top img-thumbnail" style="height: 160px; object-fit: cover;"
                alt="Foto de la tasación">
            </a>
            <div class="card-body">
              <textarea class="form-control form-control-sm" rows="1" placeholder="Comentario..." v-model="foto.notes"
                :disabled="soloLectura"></textarea>
              <small v-if="foto.created_at" class="text-muted">Cargada: {{ formatDate(foto.created_at) }}</small>
              <button v-if="!soloLectura" type="button" class="btn btn-danger btn-sm w-100 mt-1"
                @click="eliminarFotoExistente(foto.id)">
                Eliminar
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>

    <div v-else-if="!fotosPendientes.length" class="col-md-12">
      <p class="text-muted small mb-0">Sin fotos cargadas.</p>
    </div>
  </div>
</template>

<script setup>
import { ref, watch, onBeforeUnmount } from 'vue'
import { urlImagen } from '@/utils/urlImagenes.js'

const props = defineProps({
  fotos: { type: Array, default: () => [] },
  soloLectura: { type: Boolean, default: false },
})

const fotosExistentes = ref([])
const notasOriginales = ref({})
const fotosPendientes = ref([])
const fotosEliminadas = ref([])

function inicializar(fotos) {
  const lista = fotos || []
  fotosExistentes.value = lista.map((f) => ({ ...f }))
  notasOriginales.value = Object.fromEntries(lista.map((f) => [f.id, f.notes ?? '']))
  fotosPendientes.value = []
  fotosEliminadas.value = []
}

watch(() => props.fotos, inicializar, { immediate: true })

function formatDate(dateString) {
  if (!dateString) return ''
  return new Date(dateString).toLocaleDateString('es-AR', {
    day: '2-digit', month: '2-digit', year: 'numeric',
  })
}

function agregarFotosPendientes(event) {
  const archivos = Array.from(event.target.files || [])
  archivos.forEach((file) => {
    fotosPendientes.value.push({
      file,
      preview: URL.createObjectURL(file),
      comentario: '',
    })
  })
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

// Cambios listos para el FormData de la tasación (mismo patrón que ModalCargaFotos en propiedades)
function obtenerCambios() {
  const modificadas = fotosExistentes.value
    .filter((f) => (f.notes ?? '') !== (notasOriginales.value[f.id] ?? ''))
    .map((f) => ({ id: f.id, notes: f.notes ?? '' }))

  return {
    nuevas: fotosPendientes.value,
    eliminadas: fotosEliminadas.value,
    modificadas,
  }
}

defineExpose({ obtenerCambios })
</script>
