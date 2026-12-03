<template>
  <Teleport to="body">
    <Transition name="turno-notificacion">
      <div
        v-if="turno"
        class="turno-notificacion-overlay"
        role="alertdialog"
        aria-live="assertive"
        aria-labelledby="turno-notificacion-titulo"
      >
        <div class="turno-notificacion-card">
          <div class="turno-notificacion-header">
            <span class="turno-notificacion-icono">
              <i class="bi bi-bell-fill"></i>
            </span>

            <div class="turno-notificacion-texto">
              <h5 id="turno-notificacion-titulo" class="turno-notificacion-titulo">
                Nuevo turno en {{ sector }}
              </h5>
              <p class="turno-notificacion-subtitulo">
                Hay una persona esperando ser atendida.
              </p>
            </div>

            <button
              type="button"
              class="turno-notificacion-cerrar"
              aria-label="Cerrar notificación"
              @click="$emit('cerrar')"
            >
              &times;
            </button>
          </div>

          <div class="turno-notificacion-cuerpo">
            <div class="turno-notificacion-numero">
              {{ identificador }}
            </div>

            <div class="turno-notificacion-datos">
              <span v-if="hora">
                <i class="bi bi-clock"></i>
                {{ hora }}
              </span>
              <span v-if="pendientes > 0">
                <i class="bi bi-people"></i>
                {{ pendientes }} más en espera
              </span>
            </div>
          </div>

          <div class="turno-notificacion-acciones">
            <button type="button" class="btn btn-light btn-sm" @click="$emit('cerrar')">
              Cerrar
            </button>
            <button
              v-if="puedeVerTurnero"
              type="button"
              class="btn btn-primary btn-sm"
              @click="$emit('ver-turnero')"
            >
              <i class="bi bi-display"></i>
              Ver turnero
            </button>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  turno: {
    type: Object,
    default: null,
  },
  pendientes: {
    type: Number,
    default: 0,
  },
  puedeVerTurnero: {
    type: Boolean,
    default: true,
  },
})

defineEmits(['cerrar', 'ver-turnero'])

const sector = computed(() => props.turno?.sector?.nombre || 'Sector')

const identificador = computed(() => {
  const tipo = props.turno?.tipo_identificador || ''
  const numero = props.turno?.numero_identificador || ''
  return `${tipo} ${numero}`.trim() || 'Turno sin identificar'
})

const hora = computed(() => {
  if (!props.turno?.fecha_carga) return ''

  const fecha = new Date(props.turno.fecha_carga)
  if (Number.isNaN(fecha.getTime())) return ''

  return fecha.toLocaleTimeString('es-AR', {
    hour: '2-digit',
    minute: '2-digit',
  })
})
</script>

<style scoped>
.turno-notificacion-overlay {
  position: fixed;
  inset: 0;
  z-index: 20000;
  display: flex;
  align-items: flex-end;
  justify-content: flex-end;
  padding: 1.5rem;
  pointer-events: none;
}

.turno-notificacion-card {
  width: min(380px, calc(100vw - 2rem));
  overflow: hidden;
  pointer-events: auto;
  background: #fff;
  border-left: 6px solid #2563eb;
  border-radius: 12px;
  box-shadow: 0 18px 45px rgba(15, 23, 42, 0.28);
}

.turno-notificacion-header {
  display: flex;
  gap: 0.85rem;
  align-items: flex-start;
  padding: 1rem 1rem 0.75rem;
}

.turno-notificacion-icono {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 42px;
  height: 42px;
  flex: 0 0 42px;
  color: #fff;
  background: #2563eb;
  border-radius: 50%;
  font-size: 1.2rem;
}

.turno-notificacion-texto {
  flex: 1;
  min-width: 0;
}

.turno-notificacion-titulo {
  margin: 0;
  font-size: 1rem;
  font-weight: 700;
  color: #0f172a;
}

.turno-notificacion-subtitulo {
  margin: 0.2rem 0 0;
  font-size: 0.85rem;
  color: #64748b;
}

.turno-notificacion-cerrar {
  border: 0;
  background: transparent;
  color: #94a3b8;
  font-size: 1.5rem;
  line-height: 1;
  cursor: pointer;
}

.turno-notificacion-cerrar:hover {
  color: #0f172a;
}

.turno-notificacion-cuerpo {
  padding: 0 1rem 0.75rem;
}

.turno-notificacion-numero {
  padding: 0.65rem 0.85rem;
  color: #1e3a8a;
  background: #eff6ff;
  border-radius: 8px;
  font-size: 1.35rem;
  font-weight: 700;
  letter-spacing: 0.03em;
}

.turno-notificacion-datos {
  display: flex;
  flex-wrap: wrap;
  gap: 0.75rem;
  margin-top: 0.65rem;
  color: #475569;
  font-size: 0.85rem;
}

.turno-notificacion-acciones {
  display: flex;
  justify-content: flex-end;
  gap: 0.5rem;
  padding: 0.75rem 1rem 1rem;
  border-top: 1px solid #e2e8f0;
}

.turno-notificacion-enter-active,
.turno-notificacion-leave-active {
  transition: opacity 0.2s ease, transform 0.2s ease;
}

.turno-notificacion-enter-from,
.turno-notificacion-leave-to {
  opacity: 0;
  transform: translateY(12px);
}

@media (max-width: 576px) {
  .turno-notificacion-overlay {
    padding: 0.75rem;
    justify-content: center;
  }

  .turno-notificacion-card {
    width: 100%;
  }
}
</style>
