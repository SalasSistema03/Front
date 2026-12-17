<template>
  <BaseModal :show="show" size="" @close="$emit('close')">
    <template #title>
      <i class="bi bi-cloud-upload me-2"></i>Cargar Resciciones
    </template>

    <template #body>
      <div class="row g-2">
        <div class="col-md-4 form-group">
          <label for="modal-carga-mes">Mes</label>
          <select id="modal-carga-mes" class="form-select form-select-sm" v-model="form.mes">
            <option v-for="(mes, index) in meses" :key="index" :value="index + 1">{{ mes }}</option>
          </select>
        </div>
        <div class="col-md-4 form-group">
          <label for="modal-carga-anio">Año</label>
          <input id="modal-carga-anio" type="number" class="form-control form-control-sm"
            v-model.number="form.anio" :min="ANIO_MINIMO" :max="ANIO_MAXIMO">
        </div>
        <div class="col-md-4 form-group">
          <label for="modal-carga-empresa">Empresa</label>
          <select id="modal-carga-empresa" class="form-select form-select-sm" v-model="form.empresa">
            <option value="1">Atilio Salas SRL</option>
            <option value="2">Dolly J. Pianesi</option>
            <option value="3">Giusiano Maria Florencia</option>
          </select>
        </div>
      </div>
    </template>

    <template #footer>
      <button type="button" class="btn btn-secondary btn-sm" @click="$emit('close')">Cancelar</button>
      <button type="button" class="btn btn-primary btn-sm" @click="confirmarCarga">Cargar</button>
    </template>
  </BaseModal>
</template>

<script setup>
import { ref, watch } from 'vue'
import BaseModal from '@/components/base/BaseModal.vue'

const props = defineProps({
  show: {
    type: Boolean,
    default: false,
  },
})

const emit = defineEmits(['close', 'cargar'])

const meses = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre']
const ANIO_MINIMO = 2026
const ANIO_MAXIMO = new Date().getFullYear() + 50

const form = ref({
  mes: 1,
  anio: ANIO_MINIMO,
  empresa: '1',
})

/**
 * Inicializa el formulario con el mes y año actuales y la empresa 1.
 * Se aplica cada vez que el modal se abre.
 */
const reiniciarFormulario = () => {
  const hoy = new Date()

  form.value = {
    mes: hoy.getMonth() + 1,
    anio: Math.min(Math.max(hoy.getFullYear(), ANIO_MINIMO), ANIO_MAXIMO),
    empresa: '1',
  }
}

watch(
  () => props.show,
  (isShown) => {
    if (isShown) reiniciarFormulario()
  },
  { immediate: true }
)

/**
 * Emite los valores elegidos para cargar las resciciones del período y cierra el modal.
 */
const confirmarCarga = () => {
  emit('cargar', {
    mes: Number(form.value.mes),
    anio: Number(form.value.anio),
    empresa: form.value.empresa,
  })
  emit('close')
}
</script>
