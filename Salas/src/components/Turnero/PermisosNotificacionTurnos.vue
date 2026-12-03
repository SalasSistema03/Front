<template>
  <div class="permisos-notificacion-turnos">
    <div class="d-flex flex-wrap justify-content-between align-items-start gap-2 mb-2">
      <div>
        <h6 class="fw-bold mb-3 pb-2">Notificaciones de turnos</h6>
        <p class="text-muted small mb-0">
          Elegí si este usuario recibe avisos cuando se carga un turno y en qué sectores.
        </p>
      </div>
    </div>

    <div v-if="!usuarioId" class="alert alert-info mb-0">
      Seleccioná un usuario para configurar sus notificaciones de turnos.
    </div>

    <template v-else>
      <div class="form-check form-switch mb-3">
        <input
          id="notificaciones-turnos-activo"
          v-model="activo"
          class="form-check-input"
          type="checkbox"
          role="switch"
          :disabled="cargando || guardando"
        />
        <label class="form-check-label fw-semibold" for="notificaciones-turnos-activo">
          Recibir notificaciones de turnos
        </label>
      </div>

      <div v-if="cargando" class="text-muted small">Cargando sectores y permisos...</div>

      <template v-else>
        <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-2">
          <span class="fw-semibold small">Sectores habilitados</span>
          <div v-if="activo && sectores.length > 0" class="d-flex gap-2">
            <button type="button" class="btn btn-link btn-sm p-0" @click="seleccionarTodos">
              Seleccionar todos
            </button>
            <button type="button" class="btn btn-link btn-sm p-0" @click="limpiarSeleccion">
              Limpiar
            </button>
          </div>
        </div>

        <div v-if="sectores.length === 0" class="text-muted small">
          No hay sectores de turnos disponibles.
        </div>

        <div v-else class="row g-2">
          <div v-for="sector in sectores" :key="sector.id" class="col-sm-6 col-lg-4">
            <div class="form-check">
              <input
                :id="`notificacion-sector-${sector.id}`"
                v-model="sectoresSeleccionados"
                class="form-check-input"
                type="checkbox"
                :value="sector.id"
                :disabled="!activo || guardando"
              />
              <label
                class="form-check-label"
                :class="{ 'text-muted': !activo }"
                :for="`notificacion-sector-${sector.id}`"
              >
                {{ sector.nombre }}
              </label>
            </div>
          </div>
        </div>

        <div class="d-flex align-items-center gap-3 mt-3">
          <button
            type="button"
            class="btn btn-primary btn-sm"
            :disabled="guardando"
            @click="guardarPermisos"
          >
            <span
              v-if="guardando"
              class="spinner-border spinner-border-sm me-1"
              aria-hidden="true"
            ></span>
            {{ guardando ? 'Guardando...' : 'Guardar notificaciones' }}
          </button>

          <span v-if="mensaje" :class="['small', esError ? 'text-danger' : 'text-success']">
            {{ mensaje }}
          </span>
        </div>
      </template>
    </template>
  </div>
</template>

<script setup>
import { ref, watch } from 'vue'
import { getSector } from '@/Services/api/Turnero/turneroApi'
import {
  getPermisosNotificacionUsuario,
  guardarPermisosNotificacionUsuario,
} from '@/Services/api/Turnero/notificacionesApi'

const props = defineProps({
  usuarioId: {
    type: [Number, String],
    default: '',
  },
})

const sectores = ref([])
const sectoresSeleccionados = ref([])
const activo = ref(false)
const cargando = ref(false)
const guardando = ref(false)
const mensaje = ref('')
const esError = ref(false)

const normalizarIds = (ids) => {
  if (!Array.isArray(ids)) return []
  return ids.map((id) => Number(id)).filter((id) => Number.isInteger(id) && id > 0)
}

const cargarDatos = async () => {
  mensaje.value = ''
  esError.value = false

  if (!props.usuarioId) {
    sectores.value = []
    sectoresSeleccionados.value = []
    activo.value = false
    return
  }

  cargando.value = true

  try {
    const [respuestaSectores, respuestaConfiguracion] = await Promise.all([
      getSector(),
      getPermisosNotificacionUsuario(props.usuarioId),
    ])

    sectores.value = respuestaSectores.data?.data ?? respuestaSectores.data ?? []

    const configuracion = respuestaConfiguracion.data?.data ?? respuestaConfiguracion.data ?? {}
    activo.value = Boolean(configuracion.activo)
    sectoresSeleccionados.value = normalizarIds(configuracion.sectores)
  } catch (error) {
    console.error('Error cargando permisos de notificación de turnos:', error)
    mensaje.value = 'No se pudieron cargar los permisos de notificación.'
    esError.value = true
  } finally {
    cargando.value = false
  }
}

const guardarPermisos = async () => {
  if (!props.usuarioId) return

  guardando.value = true
  mensaje.value = ''
  esError.value = false

  try {
    const respuesta = await guardarPermisosNotificacionUsuario(props.usuarioId, {
      activo: activo.value,
      sectores: sectoresSeleccionados.value,
    })

    const configuracion = respuesta.data?.data ?? respuesta.data ?? {}
    activo.value = Boolean(configuracion.activo)
    sectoresSeleccionados.value = normalizarIds(configuracion.sectores)

    mensaje.value = 'Notificaciones guardadas correctamente.'
  } catch (error) {
    console.error('Error guardando permisos de notificación de turnos:', error)
    mensaje.value = error?.response?.data?.error || 'Error al guardar las notificaciones.'
    esError.value = true
  } finally {
    guardando.value = false
  }
}

const seleccionarTodos = () => {
  sectoresSeleccionados.value = sectores.value.map((sector) => sector.id)
}

const limpiarSeleccion = () => {
  sectoresSeleccionados.value = []
}

watch(
  () => props.usuarioId,
  () => cargarDatos(),
  { immediate: true }
)
</script>

<style scoped>
.permisos-notificacion-turnos {
  padding: 0;
  background: transparent;
}
</style>
