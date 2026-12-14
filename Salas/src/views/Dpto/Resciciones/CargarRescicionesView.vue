<template>
  <NavComponent />

  <div class="px-3">
    <div class="row">
      <!-- Filtro -->
      <div class="m-0 p-0 col-md-4">
        <div class="card">
          <div class="card-header p-0"><strong>Filtros de búsqueda</strong></div>
          <div class="card-body card-body_dptoTec p-1 m-0">
            <div class="row">
              <div class="col-md-3 form-group busqueda_dptoTec ps-3 pe-1">
                <label>Mes</label>
                <select v-model="mes" class="form-control form-control-sm">
                  <option value="">Todos</option>
                  <option :value="1">Enero</option>
                  <option :value="2">Febrero</option>
                  <option :value="3">Marzo</option>
                  <option :value="4">Abril</option>
                  <option :value="5">Mayo</option>
                  <option :value="6">Junio</option>
                  <option :value="7">Julio</option>
                  <option :value="8">Agosto</option>
                  <option :value="9">Septiembre</option>
                  <option :value="10">Octubre</option>
                  <option :value="11">Noviembre</option>
                  <option :value="12">Diciembre</option>
                </select>
              </div>

              <div class="col-md-2 form-group busqueda_dptoTec px-1">
                <label>Año</label>
                <select v-model="anio" class="form-control form-control-sm">
                  <option v-for="año in obtenerAñoMenos3()" :key="año" :value="año">{{ año }}</option>
                </select>
              </div>

              <div class="col-md-3 form-group busqueda_dptoTec px-1">
                <label for="">Estado</label>
                <select v-model="filtroEstado" class="form-control form-control-sm">
                  <option value="">Todos</option>
                  <option v-for="estado in estadoDpto" :key="estado.id" :value="estado.id">
                    {{ estado.estado }}
                  </option>
                </select>
              </div>

              <div class="col-md-2 form-group busqueda_dptoTec px-1">
                <label for="">Usuario</label>
                <select v-model="filtroAsesor" class="form-control form-control-sm">
                  <option value="">Todos</option>
                  <option v-for="asesor in usuariosDpto" :key="asesor.id" :value="asesor.id">
                    {{ asesor.username }}
                  </option>
                </select>
              </div>

              <div class="col-md-2 form-group busqueda_dptoTec ps-1 pe-3">
                <label for="">Folio</label>
                <input type="text" placeholder="Buscar" v-model="folio" class="form-control form-control-sm" />
              </div>
            </div>
          </div>
        </div>
      </div>

      <div class="m-0 px-1 col-md-4">
        <div class="card">
          <div class="card-header p-0"><strong>Realizados por usuario</strong></div>
          <div class="card-body card-body_dptoTec p-1 m-0">
            <div v-if="usuariosDpto.length" class="d-flex flex-wrap g-1 pt-2">
              <div v-for="asesor in usuariosDpto" :key="asesor.id" class="flex-grow-1 px-1">
                <div class="border rounded p-1 dpto_recuadro_usuarios text-center h-100">
                  <div class="text-muted text-truncate dptoTec_fuente_realizados" :title="asesor.username">
                    {{ asesor.username }}
                  </div>
                  <div class="fw-bold fs-6">0</div>
                </div>
              </div>
            </div>
            <div v-else class="text-muted small">No hay usuarios disponibles.</div>
          </div>
        </div>
      </div>

      <div class="m-0 p-0 col-md-4">
        <div class="card">
          <div class="card-header p-0"><strong>Total Resciciones</strong></div>
          <div class="card-body card-body_dptoTec p-1 m-0">
            <!-- Resultados -->
            <div class="d-flex flex-wrap g-1 pt-2">
              <!-- Total -->
              <div class="col-4 flex-grow-1 px-1 text-center">
                <div class="border rounded p-1 dpto_recuadro_estados_total h-100">
                  <div class="text-muted dptoTec_fuente_realizados">Total</div>
                  <div class="fw-bold fs-6">{{ totalResciciones }}</div>
                </div>
              </div>
              <!-- Realizados -->
              <div class="col-4 flex-grow-1 px-1 text-center">
                <div class="border rounded p-1 dpto_recuadro_estados_realizados h-100">
                  <div class="text-muted dptoTec_fuente_realizados">Realizados</div>
                  <div class="fw-bold fs-6">{{ rescicionesRealizadas }}</div>
                </div>
              </div>
              <!-- Restantes -->
              <div class="col-4 flex-grow-1 px-1 text-center">
                <div class="border rounded p-1 dpto_recuadro_estados_restantes h-100">
                  <div class="text-muted dptoTec_fuente_realizados">Restantes</div>
                  <div class="fw-bold fs-6">{{ rescicionesRestantes }}</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Tabla -->
    <div class="proceso_dpto_tec_contenedor mt-2">
      <table class="table table-striped table-hover proceso_reserva_table">
        <thead>
          <tr class="text-center">
            <th>Folio</th>
            <th>Asesor</th>
            <th>Domicilio</th>
            <th>Estado</th>
            <th>Fecha Reserva</th>
            <th>Dias Transcurridos</th>
            <th>Verificado por</th>
            <th>Fecha Inventario</th>
            <th>Acciones</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="item in historial" :key="item.id">
            <td>{{ item.folio }}</td>
            <td>{{ item.asesor }}</td>
            <td>{{ item.domicilio }}</td>
            <td>{{ item.estado }}</td>
            <td>{{ item.fechaReserva }}</td>
            <td>{{ item.diasTranscurridos }}</td>
            <td>{{ item.verificadoPor }}</td>
            <td>{{ item.fechaInventario }}</td>
            <td class="p-1 text-center text-nowrap" style="width: 1%"></td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import NavComponent from '../../../components/NavComponent.vue'
import { useFiltroMesAnio } from '@/composables/useFiltroMesAnio'

const { mes, anio, obtenerAñoMenos3 } = useFiltroMesAnio()

// Datos estáticos de la maqueta: la vista aún no consume la API de rescisiones.
const filtroEstado = ref('')
const filtroAsesor = ref('')
const folio = ref('')
const estadoDpto = ref([])
const usuariosDpto = ref([])
const historial = ref([])
const totalResciciones = ref(0)
const rescicionesRealizadas = ref(0)
const rescicionesRestantes = ref(0)
</script>
