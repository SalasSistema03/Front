<template>
  <BaseModal :show="show" size="lg" @close="emit('close')">
    <!-- ===================================================== -->
    <!-- HEADER -->
    <!-- ===================================================== -->

    <template #title>
      <div class="d-flex align-items-center gap-2">
        <i class="bi bi-file-earmark-text text-primary"></i>

        <div>
          <div class="fw-semibold">
            CONTRATO · FOLIO {{ formatearFolio(contrato?.propiedad?.folios) }}
          </div>

          <div class="small text-muted fw-normal">
            <i class="bi bi-geo-alt me-1"></i>
            {{ contrato?.propiedad?.calle?.name }}
            {{ contrato?.propiedad?.numero_calle }}

            <span v-if="contrato?.propiedad?.piso"> · Piso {{ contrato.propiedad.piso }} </span>

            <span v-if="contrato?.propiedad?.departamento">
              · Dpto {{ contrato.propiedad.departamento }}
            </span>
          </div>
        </div>
      </div>
    </template>

    <!-- ===================================================== -->
    <!-- BODY -->
    <!-- ===================================================== -->

    <template #body>
      <form class="contrato-form contrato-form-scroll px-2">
        <!-- ================================================= -->
        <!-- 1. ESTADO Y PROCESO -->
        <!-- ================================================= -->

        <div class="contrato-seccion">
          <div class="contrato-seccion-header">
            <i class="bi bi-diagram-3"></i>
            <span>ESTADO Y PROCESO</span>
          </div>

          <div class="row g-3">
            <!-- Estado -->
            <div class="col-md-3 form-group">
              <label class="form-label"> Estado de Contrato </label>

              <select v-model="form.id_estado" class="form-select form-select-sm">
                <option value="">Seleccionar Estado</option>

                <option v-for="estado in estados" :key="estado.id" :value="estado.id">
                  {{ estado.estado }}
                </option>
              </select>
            </div>

            <!-- Inventario -->
            <div class="col-md-2 form-group">
              <label class="form-label"> Inventario </label>

              <input
                type="date"
                v-model="form.fecha_inventario"
                class="form-control form-control-sm"
                disabled
              />
            </div>

            <!-- Carpeta -->
            <div class="col-md-2 form-group">
              <label class="form-label"> Carpeta Presentada</label>

              <input
                type="date"
                v-model="form.fecha_comercial_presenta_carpeta"
                class="form-control form-control-sm"
              />
            </div>

            <!-- Preaprobado -->
            <div class="col-md-2 form-group">
              <label class="form-label"> Preaprobado </label>

              <input
                type="date"
                v-model="form.fecha_preaprobada"
                class="form-control form-control-sm"
              />
            </div>

            <!-- Reserva -->
            <div class="col-md-2 form-group">
              <label class="form-label"> Reserva </label>

              <input
                type="date"
                v-model="form.fecha_reserva"
                class="form-control form-control-sm"
                disabled
              />
            </div>

            <div class="col-md-2 form-group">
              <label class="form-label">Firma Contrato </label>

              <input
                type="date"
                v-model="form.fecha_firma_contrato"
                class="form-control form-control-sm"
              />
            </div>

            <div class="col-md-2 form-group">
              <label class="form-label"> Firma Autorización </label>

              <input
                type="date"
                v-model="form.fecha_autorizacion"
                class="form-control form-control-sm"
              />
            </div>

            <div class="col-md-2 form-group">
              <label class="form-label"> Entrega de Llaves </label>

              <input
                type="date"
                v-model="form.fecha_finalizacion_firma_cobro"
                class="form-control form-control-sm"
              />
            </div>
          </div>
        </div>

        <!-- ================================================= -->
        <!-- 2. TIRILLA -->
        <!-- ================================================= -->

        <div class="contrato-seccion">
          <div class="contrato-seccion-header">
            <i class="bi bi-receipt"></i>
            <span>TIRILLA</span>
          </div>

          <div class="row g-3">
            <!-- Gastos -->
            <div class="col-md-2 form-group">
              <label class="form-label"> Gasto Administrativo </label>

              <input
                type="number"
                v-model="form.gastos_administrativos"
                class="form-control form-control-sm"
                min="0"
                :disabled="selladoConfirmado"
              />
            </div>

            <div class="col-md-2 form-group">
              <label class="form-label"> Cuotas</label>
              <input
                type="number"
                v-model="form.cuotas"
                class="form-control form-control-sm"
                min="0"
                :disabled="selladoConfirmado"
              />
            </div>
            <div class="col-md-2 form-group">
              <label class="form-label"> Cant. Meses </label>

              <input
                type="number"
                v-model="form.cant_meses"
                class="form-control form-control-sm"
                min="0"
                :disabled="selladoConfirmado"
              />
            </div>
            <!-- Monto alquiler -->
            <div class="col-md-2 form-group">
              <label class="form-label"> Monto Alquiler </label>

              <input
                type="number"
                v-model="form.precio_alquiler"
                class="form-control form-control-sm"
                min="0"
                :disabled="selladoConfirmado"
              />
            </div>
            <!-- Monto -->
            <div class="col-md-2 form-group">
              <label class="form-label"> Monto Documentación </label>

              <input
                type="number"
                v-model="form.monto"
                class="form-control form-control-sm"
                min="0"
                :disabled="selladoConfirmado"
              />
            </div>

            <!-- Hojas -->
            <div class="col-md-2 form-group">
              <label class="form-label"> Hojas </label>

              <input
                type="number"
                v-model="form.chojas"
                class="form-control form-control-sm"
                min="0"
                :disabled="selladoConfirmado"
              />
            </div>

            <!-- Informe -->
            <div class="col-md-2 form-group">
              <label class="form-label"> Informe </label>

              <select v-model="form.informe" class="form-select form-select-sm" :disabled="selladoConfirmado">
                <option value="">Seleccionar</option>
                <option value="SI">SI</option>
                <option value="NO">NO</option>
              </select>
            </div>

            <!-- Cant Informe -->
            <div class="col-md-2 form-group">
              <label class="form-label"> Cant. Inf. </label>

              <input
                type="number"
                v-model="form.CantInforme"
                class="form-control form-control-sm"
                min="0"
                :disabled="selladoConfirmado"
              />
            </div>

            <!-- Contrato -->
            <div class="col-md-2 form-group">
              <label class="form-label"> Tipo de Contrato </label>

              <select v-model="form.tipo_contrato" class="form-select form-select-sm" :disabled="selladoConfirmado">
                <option value="">Seleccionar</option>
                <option value="Vivienda">Vivienda</option>
                <option value="Comercio">Comercio</option>
                <option value="Cochera">Cochera</option>
              </select>
            </div>

            <!-- Inq Prop -->
            <div class="col-md-2 form-group">
              <label class="form-label"> Inquilino / Propietario </label>

              <select v-model="form.inquilino_propietario" class="form-select form-select-sm" :disabled="selladoConfirmado">
                <option value="">Seleccionar</option>
                <option value="NO">NO</option>
                <option value="SI">SI</option>
              </select>
            </div>

            <!-- Inicio Contrato -->
            <div class="col-md-2 form-group">
              <label class="form-label"> Inicio Contrato </label>
              <input
                type="date"
                v-model="form.fecha_inicio_contrato"
                class="form-control form-control-sm"
                :disabled="selladoConfirmado"
              />
            </div>
          </div>
        </div>

        <div class="contrato-seccion">
          <div class="contrato-seccion-header">
            <i class="bi bi-chat-left-text"></i>
            <span>OBSERVACIONES</span>
          </div>

          <textarea
            v-model="form.observaciones"
            class="form-control form-control-sm"
            rows="4"
            placeholder="Ingrese observaciones..."
            :required="requiereObservacion"
          ></textarea>
          <!-- <div v-if="requiereObservacion && observacionInvalida" class="invalid-feedback">
            La observación es obligatoria para el estado Reserva caída.
          </div> -->
        </div>
      </form>
    </template>

    <!-- ===================================================== -->
    <!-- FOOTER -->
    <!-- ===================================================== -->

    <template #footer>
      <button type="button" class="btn btn-outline-secondary btn-sm" @click="emit('close')">
        <i class="bi bi-x-lg me-1"></i>
        Cancelar
      </button>

      <button type="button" class="btn btn-primary btn-sm" @click="guardarCambios">
        <i class="bi bi-check-lg me-1"></i>
        Guardar Cambios
      </button>
    </template>
  </BaseModal>
</template>

<script setup>
import { computed, ref, watch, onMounted } from 'vue'
import BaseModal from '@/components/base/BaseModal.vue'
import { verificarPermisoUsuario } from '@/Services/api/Contrato/Contrato'
import { useDateFormatter } from '@/composables/useDateFormatter'
const props = defineProps({
  show: { type: Boolean, default: false },
  contrato: { type: Object, default: null },
  estados: { type: Array, default: () => [] },
})
import { useToast } from '@/composables/useToast'

const { showError } = useToast()

const emit = defineEmits(['close', 'guardar'])
const usuarioTirilla = ref([])
const usuarioControlaTirilla = ref([])
const { formatDateForInput } = useDateFormatter()

const normalizarFecha = (valor) => {
  if (!valor) return ''
  return formatDateForInput(valor) || ''
}

const normalizarInforme = (valor) => {
  if (valor === 1 || String(valor).toUpperCase() === 'SI') return 'SI'
  if (valor === 0 || String(valor).toUpperCase() === 'NO') return 'NO'
  return valor ?? ''
}

const normalizarTipoContrato = (valor) => {
  if (valor == null || valor === '') return '';
  if (typeof valor === 'number') {
    const tiposNum = { 1: 'Vivienda', 2: 'Comercio', 3: 'Cochera' };
    return tiposNum[valor] ?? '';
  }
  const texto = String(valor).trim();
  if (['Vivienda', 'Comercio', 'Cochera'].includes(texto)) return texto;
  const porNumero = { 1: 'Vivienda', 2: 'Comercio', 3: 'Cochera' };
  if (porNumero[texto]) return porNumero[texto];
  return '';
};

/* const getUsuarioOptionValue = (usuario) => {
  if (!usuario) return ''
  if (typeof usuario === 'object') {
    return usuario.usuario_id ?? usuario.id ?? usuario.usuario?.id ?? ''
  }
  return usuario
}
 */
/**
 * Arma el estado inicial del formulario desde el contrato recibido.
 * Prioridad: los datos del proceso (meses y precio) y, si no traen
 * valor (null/undefined/''; y 0 para el precio), los del sellado
 * vinculado al proceso (relación `registro_sellado`). Del sellado,
 * el precio se toma del lado comercial salvo que esté vacío/0, en
 * cuyo caso se usa el de vivienda. `monto_contrato` viene del sellado
 * o, si falta, se deriva como precio × meses cuando ambos son
 * finitos y no vacíos.
 *
 * Las observaciones no se precargan: el campo arranca vacío para registrar
 * una observación nueva; el historial se consulta en el modal de observaciones.
 *
 * @param {object|null} contrato Contrato con proceso, historial y sellado vinculado.
 * @returns {object} Estado inicial de los campos del formulario (con `observaciones` vacío).
 */
const getFormFromContrato = (contrato) => {
  const hc = contrato?.historial_estado_contrato
  const meses = contrato?.meses_contrato
  const precio_alquiler = contrato?.precio_alquiler
  const sellado = contrato?.registro_sellado

  const mesesResueltos = meses ?? sellado?.cantidad_meses ?? ''
  const comercial = sellado?.monto_alquiler_comercial
  const comercialVacio =
    comercial === null || comercial === undefined || comercial === '' || Number(comercial) === 0
  const montoAlquilerSellado = comercialVacio ? sellado?.monto_alquiler_vivienda : comercial
  const precioSinValor =
    precio_alquiler === null ||
    precio_alquiler === undefined ||
    precio_alquiler === '' ||
    Number(precio_alquiler) === 0
  const precioResuelto = precioSinValor ? (montoAlquilerSellado ?? '') : precio_alquiler

  let monto_contrato = sellado?.monto_contrato
  if (monto_contrato === null || monto_contrato === undefined || monto_contrato === '') {
    const precioNumero = Number(precioResuelto)
    const mesesNumero = Number(mesesResueltos)
    monto_contrato =
      precioResuelto !== '' &&
      mesesResueltos !== '' &&
      Number.isFinite(precioNumero) &&
      Number.isFinite(mesesNumero)
        ? precioNumero * mesesNumero
        : ''
  }

  return {
    id_estado: hc?.id_estado ?? '',
    fecha_inventario: normalizarFecha(contrato?.historial_estado_dpto?.fecha_inventario),
    fecha_comercial_presenta_carpeta: normalizarFecha(hc?.fecha_comercial_presenta_carpeta),
    fecha_preaprobada: normalizarFecha(hc?.fecha_preaprobada),
    fecha_reserva: normalizarFecha(hc?.fecha_reserva ?? contrato?.fecha_reserva),
    gastos_administrativos: hc?.gastos_administrativos ?? sellado?.gasto_administrativo ?? '',
    fecha_firma_contrato: normalizarFecha(hc?.fecha_firma_contrato),
    fecha_autorizacion: normalizarFecha(hc?.fecha_autorizacion),
    fecha_inicio_contrato: normalizarFecha(sellado?.fecha_inicio),
    fecha_finalizacion_firma_cobro: normalizarFecha(hc?.fecha_finalizacion_firma_cobro),
    cant_meses: mesesResueltos,
    precio_alquiler: precioResuelto,
    folio: contrato?.propiedad?.folios ?? [],
    monto: sellado?.monto_documento ?? '',
    monto_contrato,
    chojas: sellado?.hojas ?? '',
    informe: normalizarInforme(sellado?.informe),
    CantInforme: sellado?.cantidad_informes ?? '',
    tipo_contrato: normalizarTipoContrato(sellado?.tipo_contrato),
    inquilino_propietario: normalizarInforme(sellado?.inq_prop),
    cuotas: hc?.cuotas_ga ?? '',
    observaciones: '',
  }
}

const form = ref(getFormFromContrato(props.contrato))

const selladoConfirmado = computed(() => {
  const sellado = props.contrato?.registro_sellado
  return sellado && (sellado.confirmar === '1' || sellado.confirmar === 1 || sellado.finalizado === '1' || sellado.finalizado === 1)
})

const normalizarTexto = (valor) =>
  String(valor ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()

const requiereObservacion = computed(() => {
  const estadoSeleccionado = props.estados.find(
    (estado) => String(estado.id) === String(form.value.id_estado),
  )

  return normalizarTexto(estadoSeleccionado?.estado) === 'reserva caida'
})

const observacionInvalida = computed(
  () => requiereObservacion.value && !String(form.value.observaciones ?? '').trim(),
)

watch(
  () => props.contrato,
  (newContrato) => {
    form.value = getFormFromContrato(newContrato)
  },
  { immediate: true },
)

// Al reabrir el modal (show pasa a true) se reinicia el formulario desde el
// contrato actual para descartar ediciones previas sin guardar (por ejemplo,
// observaciones tipeadas) cuando el padre conserva la misma referencia de
// contrato al cerrar y volver a abrir; el watch de `contrato` no se dispara
// en ese caso y el campo quedaría con el valor viejo.
watch(
  () => props.show,
  (show) => {
    if (show) {
      form.value = getFormFromContrato(props.contrato)
    }
  },
)

const formatearFolio = (folios) => {
  if (!folios || folios.length === 0) return '-'
  return (
    folios
      .filter((f) => f.folio)
      .map((f) => {
        const num = f.folio
        if (f.empresa_id === 1) return `${num}`
        if (f.empresa_id === 2) return `CAN ${num}`
        if (f.empresa_id === 3) return `TRIB ${num}`
        return `${num}`
      })
      .join(' / ') || '-'
  )
}

/**
 * Valida y emite el contrato editado (evento 'guardar').
 * Si el estado exige observación y no hay, corta con error. Cuando
 * precio y meses son finitos y > 0 recalcula monto_contrato como
 * precio × meses y ese valor pisa al del formulario en el payload;
 * si no, se conserva el monto_contrato cargado.
 *
 * @returns {void}
 */
const guardarCambios = () => {
  if (observacionInvalida.value) {
    showError('Debe ingresar una observación para este estado.')
    return
  }

  const precioNumero = Number(form.value.precio_alquiler)
  const mesesNumero = Number(form.value.cant_meses)
  const monto_contrato =
    Number.isFinite(precioNumero) &&
    Number.isFinite(mesesNumero) &&
    precioNumero > 0 &&
    mesesNumero > 0
      ? precioNumero * mesesNumero
      : form.value.monto_contrato

  emit('guardar', {
    id_proceso: props.contrato?.id,
    id_historial: props.contrato?.id_historial_estado_contrato,
    ...form.value,
    monto_contrato,
  })
}

const permisotirilla = async () => {
  const response = await verificarPermisoUsuario('controlTirilla')

  usuarioTirilla.value = response.data
  usuarioControlaTirilla.value = response.data
  //console.log('aca')
  //console.log(usuarioTirilla.value)
}

onMounted(() => {
  permisotirilla()
})
</script>

<style>
.contrato-form {
  font-size: 12px;
}

.contrato-seccion {
  margin-bottom: 18px;
}

.contrato-seccion:last-child {
  margin-bottom: 0;
}

.contrato-seccion-header {
  display: flex;
  align-items: center;
  gap: 7px;

  color: var(--bs-primary);
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.4px;

  border-bottom: 1px solid #dee2e6;

  padding-bottom: 5px;
  margin-bottom: 12px;
}

.contrato-seccion-header i {
  font-size: 13px;
}

.contrato-form .form-label {
  font-size: 11px;
  font-weight: 600;
  color: #555;
  margin-bottom: 4px;
}

.contrato-form .form-control-sm,
.contrato-form .form-select-sm {
  font-size: 12px;
  min-height: 31px;
}

.contrato-form textarea {
  resize: vertical;
  min-height: 85px;
}

.contrato-form .form-control:disabled,
.contrato-form .form-select:disabled {
  background-color: #f1f3f5;
  opacity: 1;
}

.contrato-form .row {
  margin-bottom: 0;
}

.contrato-form-scroll {
  max-height: 65vh;
  /* ajustá según el alto del header/footer */
  overflow-y: auto;
  padding-right: 8px;
  /* para que la scrollbar no tape contenido */
}
</style>
