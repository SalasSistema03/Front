<template>
  <div class="container-fluid">
    <div class="row vh-50">

      <!-- IZQUIERDA: FORMULARIO -->
      <div class="col-12 col-lg-6 h-100 overflow-auto">
        <div class="card shadow-sm h-100">
          <div class="card-body p-3">

            <form @submit.prevent="handleSubmit" class="container-fluid px-0">

              <div class="row g-3 ">
                <div class="col-md-3  form-group">

                  <label class="form-label fw-bold small  text-muted">Folio</label>
                  <div class="d-flex gap-1">
                    <div class="col-5">
                      <select name="" id="" class="form-select form-select-sm shadow-sm" v-model="form.empresa">
                        <option value="1">-</option>
                        <option value="2">C</option>
                        <option value="3">T</option>
                      </select>
                    </div>

                    <input type="number" v-model="form.folio" @blur="buscarFolioPrecargado"
                      @keyup.enter="buscarFolioPrecargado" class="form-control form-control-sm shadow-sm" required />

                    <!-- <input type="number" v-model="form.folio"
                      class="form-control form-control-sm shadow-sm" required /> -->

                  </div>

                </div>

                <div class="col-md-4 form-group">
                  <label class="form-label fw-bold small  text-muted">Nombre del Inquilino</label>
                  <input type="text" v-model="form.nombre" class="form-control form-control-sm shadow-sm" required />
                </div>

                <div class="col-md-2 form-group">
                  <label class="form-label fw-bold small  text-muted">C/Meses</label>
                  <input type="number" v-model="form.cantidad_meses" class="form-control form-control-sm shadow-sm"
                    required />
                </div>

                <div class="col-md-3 form-group">
                  <label class="form-label fw-bold small  text-muted">Monto Alquiler</label>
                  <div class="input-group input-group-sm shadow-sm">
                    <input type="number" v-model="form.monto_alquiler" class="form-control" required />
                  </div>
                </div>
              </div>

              <div class="row g-3 ">
                <div class="col-12 col-md-3 form-group">
                  <label class="form-label fw-bold small  text-muted">Monto Doc.</label>
                  <div class="input-group input-group-sm shadow-sm">
                    <input type="number" v-model="form.monto_documento" class="form-control" />
                  </div>
                </div>

                <div class="col-12 col-md-3 form-group">
                  <label class="form-label fw-bold small  text-muted">Monto Contrato</label>
                  <div class="input-group input-group-sm shadow-sm">
                    <input type="number" v-model="form.monto_contrato" class="form-control" />
                  </div>
                </div>

                <div class="col-12 col-md-3 form-group">
                  <label class="form-label fw-bold small  text-muted">C/Hojas</label>
                  <input type="number" v-model="form.hojas" class="form-control form-control-sm shadow-sm" required />
                </div>

                <div class="col-12 col-md-3 form-group">
                  <label class="form-label fw-bold small  text-muted">Informe</label>
                  <select v-model="form.informe" class="form-select form-select-sm shadow-sm">
                    <option value="SI">SI</option>
                    <option value="NO">NO</option>
                  </select>
                </div>
              </div>

              <div class="row g-3  border-bottom pb-4">
                <div class="col-12 col-md-3 form-group">
                  <label class="form-label fw-bold small  text-muted">Cant. Inf.</label>
                  <input type="number" v-model="form.cantidad_informes"
                    class="form-control form-control-sm shadow-sm" />
                </div>

                <div class="col-12 col-md-3 form-group">
                  <label class="form-label fw-bold small  text-muted">Contrato</label>
                  <select v-model="form.tipo_contrato" class="form-select form-select-sm shadow-sm" required>
                    <option disabled value="">Seleccione...</option>
                    <option value="Vivienda">Vivienda</option>
                    <option value="Comercio">Comercio</option>
                    <option value="Cochera">Cochera</option>
                  </select>
                </div>

                <!-- Inq-Prop -->
                <div class="col-12 col-md-2 form-group">
                  <label class="form-label fw-bold small  text-muted">Inq-Prop</label>
                  <select v-model="form.inq_prop" class="form-select form-select-sm shadow-sm" required>
                    <option value="SI">SI</option>
                    <option value="NO">NO</option>
                  </select>
                </div>

                <div class="col-12 col-md-4 form-group">
                  <label class="form-label fw-bold small  text-muted">Inicio Contrato</label>
                  <input type="date" v-model="form.fecha_inicio" class="form-control form-control-sm shadow-sm"
                    required />
                </div>
              </div>

              <div class="row g-2 align-items-center">
                <div class="col-12 col-md-auto">
                  <button type="button" class="btn btn-outline-secondary btn-sm w-100 px-4" @click="resetForm">
                    Limpiar
                  </button>
                </div>

                <div class="col-10 col-md-7 ms-auto">
                  <button type="submit" class="btn btn-primary btn-sm w-100 fw-bold shadow" v-if="permisos.guardar">
                    {{ loading ? 'Calculando...' : 'Calcular Gastos' }}
                  </button>
                </div>

                <div class="col-2 col-md-auto text-end" v-if="permisos.datosDeCalculo || permisos.acciones">
                  <button class="btn   btn-sm shadow-sm" type="button" data-bs-toggle="dropdown">
                    <i class="bi bi-gear engrtanaje"></i>
                  </button>
                  <ul class="dropdown-menu dropdown-menu-end">
                    <li><a class="dropdown-item" href="#" @click.prevent="mostrarModal = true"
                        v-if="permisos.datosDeCalculo"> Datos de Cálculo</a></li>
                    <li><a class="dropdown-item" href="#" @click.prevent="mostrarModalAcciones = true"
                        v-if="permisos.acciones">Acciones</a></li>
                  </ul>
                </div>
              </div>

            </form>
          </div>
        </div>
      </div>



      <!-- DERECHA: RESULTADOS -->
      <div class="col-12 col-lg-6 h-100 overflow-auto">
        <div class="card shadow-sm h-100">
          <div class="card-body p-2">
            <div v-if="resultado">
              <ResultadoSellado :datos="resultado" @registroGuardado="guardarRegistro" />
            </div>
            <div v-else class="alert alert-light text-center">
              Complete el formulario para ver los cálculos.
            </div>
          </div>
        </div>
      </div>

    </div>

    <div v-if="cargando" class="text-center p-5">
      <div class="spinner-border text-primary" role="status"></div>
      <p class="mt-2">Cargando configuración...</p>
    </div>



    <div class="row mt-3" v-if="registros.length > 0 && !cargando">
      <div class="col-12">
        <div class="card shadow-sm">
          <div class="card-body p-2">
            <div class="table-responsive table-scroll-container">
              <table class="table table-striped table-hover w-100" id="tablaDatos">
                <thead>
                  <tr>
                    <th>Folio</th>
                    <th>Nombre</th>
                    <th class="text-center">Meses</th>
                    <th class="text-end">Monto Contrato</th>
                    <th class="text-center">Hojas</th>
                    <th class="text-center">Informe</th>
                    <th>Tipo Contrato</th>
                    <th class="text-center">Inq-Prop</th>
                    <th class="text-end">Sellado</th>
                    <th>Usuario</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="(item, index) in registros" :key="index">
                    <td>{{ item.folio }}</td>
                    <td class="td_nombre">{{ item.nombre }}</td>
                    <td class="text-center">{{ item.cantidad_meses }}</td>

                    <td class="text-end fw-semibold">{{ formatearMoneda(item.monto_contrato) }}</td>

                    <td class="text-center">{{ item.hojas }}</td>
                    <td class="text-center">{{ item.informe }}</td>
                    <td>{{ item.tipo_contrato }}</td>
                    <td class="text-center">{{ item.inq_prop }}</td>

                    <td class="text-end fw-bold text-primary">{{ formatearMoneda(item.sellado) }}</td>

                    <td>{{ item.usuario.username || "-" }}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>

  <!-- Importar Modales -->
  <ModalDatosCalculos v-if="mostrarModal" :estaAbiertoDatosCalculos="mostrarModal" @cerrar="mostrarModal = false" />
  <ModalAcciones v-if="mostrarModalAcciones" :estaAbierto="mostrarModalAcciones"
    @cerrarModalAcciones="mostrarModalAcciones = false" @recargarTablaDatos="obtenerRegistros" />
</template>

<script setup>
import { ref, watch, onMounted } from 'vue';
import ResultadoSellado from './ResultadoSellado.vue';
import ModalDatosCalculos from './Modales/ModalDatosCalculos.vue';
import ModalAcciones from './Modales/ModalAcciones.vue';
//import { alertas } from '../../../utils/alertas.js'
import { formatearMoneda as formatearMonedaHelper } from '@/utils/formatters.js'
//import { calcularSelladoService, guardarResultadoService, getRegistrosService } from '../../../Services/api/Contable/selladoApi.js'
import { useToast } from '@/composables/useToast.js';
import { calcularSelladoService, guardarResultadoService, getRegistrosService, getSelladoPrecarcadoService } from '../../../Services/api/Contable/selladoApi.js'

const mostrarModal = ref(false);
const mostrarModalAcciones = ref(false);
const cargando = ref(false);
const { showSuccess, showError } = useToast();

// Helpers locales equivalentes a los de ModalContrato.vue (no hay util compartido en src/utils)

/**
 * Indica si un valor precargado debe pisar el campo del formulario.
 * Conserva valores como 0 o false; solo descarta null, undefined y ''.
 *
 * @param {unknown} valor
 * @returns {boolean}
 */
const tieneValor = (valor) => valor != null && valor !== '';

/**
 * Normaliza el flag de informe / inq-prop a 'SI' o 'NO' para los selects.
 * Acepta 1/'1' y 0/'0' (además de 'SI'/'NO' sin distinción de
 * mayúsculas, con trim); null/'' devuelve '' y cualquier otro valor
 * se devuelve tal cual.
 *
 * @param {unknown} valor
 * @returns {unknown}
 */
const normalizarInforme = (valor) => {
  if (valor == null || valor === '') return '';
  const texto = String(valor).trim().toUpperCase();
  if (texto === 'SI' || texto === '1') return 'SI';
  if (texto === 'NO' || texto === '0') return 'NO';
  return valor ?? '';
};

/**
 * Normaliza el tipo de contrato a 'Vivienda', 'Comercio' o 'Cochera'.
 * Acepta los códigos numéricos 1/2/3 como número o como string; un
 * valor desconocido devuelve '' para no inventar un tipo (el select
 * queda sin selección y el envío no lo convierte en Cochera).
 *
 * @param {unknown} valor
 * @returns {string}
 */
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

/**
 * Valores iniciales del formulario (también usados al limpiar).
 * `id_registro_sellado` vacío = sin precarga; al guardar sin ese id,
 * el backend resuelve el registro elegible por folio+empresa.
 *
 * @returns {object}
 */
const obtenerFormularioInicial = () => ({
  empresa: '1',
  folio: '',
  nombre: '',
  cantidad_meses: '',
  monto_alquiler: '',
  monto_documento: '',
  monto_contrato: '',
  hojas: '',
  informe: 'NO',
  cantidad_informes: 0,
  inq_prop: 'NO',
  tipo_contrato: '',
  fecha_inicio: '',
  id_registro_sellado: ''
});

const form = ref(obtenerFormularioInicial());

// Al cambiar folio o empresa se limpia el id precargado: ese id pertenece
// al folio+empresa anterior y no debe reutilizarse. Con flush 'sync' la
// limpieza ocurre en el mismo ciclo del cambio, antes de precargar/guardar.
watch(() => [form.value.folio, form.value.empresa], () => {
  form.value.id_registro_sellado = '';
}, { flush: 'sync' });

const registros = ref([]);
const permisos = ref({
  datosDeCalculo: false,
  acciones: false,
  guardar: false
});
const resultado = ref(null);
const loading = ref(false);
const error = ref(null);


/**
 * Precarga el formulario desde el sellado elegible del folio+empresa.
 * Se dispara con blur/Enter en el input de folio. Cada campo solo pisa
 * el formulario si trae valor (ver tieneValor), salvo el id, que siempre
 * se sobrescribe o se limpia para no conservar uno anterior. Si no hay
 * datos precargados no se muestra error: se sigue con la carga manual.
 * El monto de alquiler se toma del lado (comercial/vivienda) que traiga
 * > 0 y, si no viene monto_contrato, se deriva como alquiler × meses.
 *
 * @returns {Promise<void>}
 */
const buscarFolioPrecargado = async () => {
  if (!form.value.folio) return;
  try {
  //console.log("Buscando folio:", form.value);
    const response = await getSelladoPrecarcadoService(form.value.folio, form.value.empresa);
    const cuerpo = response.data;
    const datos =
      cuerpo && typeof cuerpo === 'object' && 'data' in cuerpo ? cuerpo.data : cuerpo;
    //console.log("Datos precargados recibidos:", datos);

    if (!datos || (typeof datos === 'object' && Object.keys(datos).length === 0)) {
      console.log("No se encontraron datos precargados para este folio");
      return;
    }

    // El id siempre se sobrescribe (o se limpia si no viene): nunca se
    // conserva el de una precarga anterior.
    if (tieneValor(datos.id_registro_sellado)) {
      form.value.id_registro_sellado = datos.id_registro_sellado;
    } else {
      form.value.id_registro_sellado = '';
    }
    if (tieneValor(datos.nombre)) form.value.nombre = datos.nombre;
    if (tieneValor(datos.cantidad_meses)) form.value.cantidad_meses = datos.cantidad_meses;
    if (Number(datos.monto_alquiler_comercial) > 0) {
      form.value.monto_alquiler = datos.monto_alquiler_comercial;
    } else if (Number(datos.monto_alquiler_vivienda) > 0) {
      form.value.monto_alquiler = datos.monto_alquiler_vivienda;
    }
    if (tieneValor(datos.monto_documento)) form.value.monto_documento = datos.monto_documento;
    if (tieneValor(datos.monto_contrato)) {
      form.value.monto_contrato = datos.monto_contrato;
    } else {
      const alquiler = Number(form.value.monto_alquiler);
      const meses = Number(form.value.cantidad_meses);
      if (alquiler > 0 && meses > 0) form.value.monto_contrato = alquiler * meses;
    }
    if (tieneValor(datos.hojas)) form.value.hojas = datos.hojas;
    if (tieneValor(datos.informe)) form.value.informe = normalizarInforme(datos.informe);
    if (tieneValor(datos.cantidad_informes)) {
      form.value.cantidad_informes = datos.cantidad_informes;
    }
    if (tieneValor(datos.inq_prop)) form.value.inq_prop = normalizarInforme(datos.inq_prop);
    if (tieneValor(datos.tipo_contrato)) {
      form.value.tipo_contrato = normalizarTipoContrato(datos.tipo_contrato);
    }
    if (tieneValor(datos.fecha_inicio)) form.value.fecha_inicio = datos.fecha_inicio;

    showSuccess('Datos del folio encontrados y precargados');
  } catch (err) {
    // Sin datos precargados se deja la carga manual, sin mostrar error
    console.log("No se encontraron datos precargados para este folio",err);
  }

};

/* const showModal = ref(false);
 */

/**
 * Calcula el sellado (sin guardar) y deja el resultado para editarlo.
 * Si falta monto_contrato lo deriva como alquiler × meses. El payload
 * convierte montos y cantidades a número, el informe a 1/0 y el tipo
 * de contrato a 1/2/3; un tipo vacío o desconocido se envía tal cual,
 * sin forzarlo a Cochera (3).
 *
 * @returns {Promise<void>}
 */
const handleSubmit = async () => {
  loading.value = true;
  error.value = null;
  resultado.value = null;

  if (form.value.monto_contrato === '' || form.value.monto_contrato == null) {
    const alquiler = Number(form.value.monto_alquiler);
    const meses = Number(form.value.cantidad_meses);
    if (alquiler > 0 && meses > 0) form.value.monto_contrato = alquiler * meses;
  }

  // Mapeamos los datos para que coincidan EXACTAMENTE con lo que probaste en Postman
  const payload = {
    ...form.value,
    // Convertimos "SI"/"NO" a 1 o 0 si tu API lo requiere así
    informe: form.value.informe === 'SI' ? 1 : 0,
    // Aseguramos que los montos sean números y no strings
    monto_alquiler: Number(form.value.monto_alquiler),
    monto_documento: Number(form.value.monto_documento),
    monto_contrato: Number(form.value.monto_contrato),
    cantidad_meses: Number(form.value.cantidad_meses),
    hojas: Number(form.value.hojas),
    cantidad_informes: Number(form.value.cantidad_informes),
    // Agregamos campos que faltaban pero que Postman pide
    inq_prop: form.value.inq_prop === 'SI' ? 'SI' : 'NO',
     // Mapeo de tipo_contrato: solo valores conocidos; '' no se convierte en 3.
     tipo_contrato: form.value.tipo_contrato === 'Vivienda' ? 1
       : form.value.tipo_contrato === 'Comercio' ? 2
       : form.value.tipo_contrato === 'Cochera' ? 3
       : form.value.tipo_contrato
  };

  try {
    const response = await calcularSelladoService(payload);
    //console.log("Respuesta del servidor:", response.data);
    resultado.value = response.data;
  } catch (err) {
    // Si el error es 500, ahora podremos ver el mensaje del servidor
    error.value = err.response?.data?.message || "Error en el servidor";
  } finally {
    loading.value = false;
  }

};

/**
 * Persiste el resultado editado en ResultadoSellado.
 * Envía el id precargado (`id_registro_sellado`, o '' si no hubo
 * precarga) junto con el formulario; el backend actualiza ese registro
 * o, sin id, resuelve el elegible por folio+empresa. Si guarda bien,
 * limpia el formulario y refresca el listado.
 *
 * @param {object} resultadoEditado
 * @returns {Promise<void>}
 */
const guardarRegistro = async (resultadoEditado) => {
  try {
    const payload = {
      ...form.value,
      id_registro_sellado: form.value.id_registro_sellado,
      resultado: resultadoEditado
    };
    await guardarResultadoService(payload);

    //Formatear formulario y resultado para que el usuario vea que se guardó correctamente
    resetForm();

    showSuccess('Registro guardado correctamente');
    // 3. Ejecutar al guardar el registro
    obtenerRegistros();
  } catch (err) {
    alert("Error al guardar: " + (err.response?.data?.message || err.message));
  }
};

const obtenerRegistros = async () => {
  cargando.value = true;
  try {
    const response = await getRegistrosService();
    //console.log(response.data.data.registros);
    //console.log(response.data.permisos);
    if (response.data.permisos) {
      permisos.value = response.data.permisos;
    }
    registros.value = response.data.data.registros || response.data;
  } catch (err) {
    showError('Error De conexion ' + (err.response?.data?.message || err.message));
    //alert("Error al obtener registros: " + (err.response?.data?.message || err.message));
  } finally {
    cargando.value = false;
  }
};

/**
 * Reinicia el formulario a obtenerFormularioInicial() y limpia
 * resultado/error. Restaura también los defaults de ese literal
 * (empresa '1', informe/inq_prop 'NO', cantidad_informes 0 e
 * id_registro_sellado ''), que un vaciado clave por clave perdería.
 *
 * @returns {void}
 */
const resetForm = () => {
  form.value = obtenerFormularioInicial();
  resultado.value = null;
  error.value = null;
};

// Función para formatear a pesos argentinos
const formatearMoneda = (valor) => formatearMonedaHelper(valor, true);

// 3. EJECUTAR AL CARGAR EL COMPONENTE
onMounted(() => {
  obtenerRegistros();
});



</script>

<style scoped>
/* Contenedor para el scroll vertical (opcional) */
.table-scroll-container {
  max-height: 25vh;
  /* Ajusta la altura máxima a tu gusto */
  overflow-y: auto;
}

#tablaDatos {
  /* Eliminé border: 10vh porque crearía un borde gigante.
     Si querías un borde fino, usa 1px o 2px */
  border: 1px solid rgba(0, 175, 154, 0.96);
}

#tablaDatos th {
  color: rgba(0, 175, 154, 0.96);
  font-size: 80%;
  background-color: white;
  position: sticky;
  /* Mantiene el encabezado fijo al hacer scroll vertical */
  top: 0;
  z-index: 1;
}

#tablaDatos td {
  color: blue;
  font-size: 60%;
  padding: 0.4%;
  /* Evita que el texto se rompa en varias líneas */
}

#tablaDatos .td_nombre {
  color: black;
  font-size: 80%;
}

/* --- Tus estilos de engranaje se mantienen igual --- */
.engrtanaje {
  color: rgb(0, 0, 0);
  background: transparent;
  border: none;
  font-size: 1.0rem;
  transition: color 0.3s ease, transform 0.3s ease;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 5px;
}

.engrtanaje:hover {
  color: rgb(0, 85, 185);
  transform: scale(1.1);
}

.engrtanaje .bi-gear {
  display: inline-block;
  animation: girar 4s linear infinite;
}

@keyframes girar {
  from {
    transform: rotate(0deg);
  }

  to {
    transform: rotate(360deg);
  }
}
</style>
