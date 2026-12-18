<template>
  <NavComponent />

  <div class="d-flex">
    <div class="col-3 px-3">
      <h5 class="mb-4">Listados Propiedades</h5>
      <div>
        <div class="btn w-100 btn-sm mb-2" :class="currentForm === 'propiedades_alquiler' ? 'btn-primary' : 'btn-light'"
          @click="currentForm = 'propiedades_alquiler'">
          Listar Propiedades en {{ sector }}
        </div>

        <div class="btn w-100 btn-sm mb-2"
          :class="currentForm === 'propietarios_alquiler' ? 'btn-primary' : 'btn-light'"
          @click="currentForm = 'propietarios_alquiler'">
          Listar Propietarios en {{ sector }}
        </div>

        <div class="btn w-100 btn-sm mb-2" :class="currentForm === 'informe_novedades' ? 'btn-primary' : 'btn-light'"
          @click="currentForm = 'informe_novedades'" v-if="sector === 'Alquiler'">
          Informe de Novedades
        </div>

        <div class="btn w-100 btn-sm mb-2" :class="currentForm === 'listado_ofrecimiento' ? 'btn-primary' : 'btn-light'"
          @click="currentForm = 'listado_ofrecimiento'" v-if="sector === 'Alquiler'">
          Listado Tiempo de Ofrecimiento
        </div>

        <div class="btn w-100 btn-sm mb-2" :class="currentForm === 'ofrecimiento_venta' ? 'btn-primary' : 'btn-light'"
          @click="currentForm = 'ofrecimiento_venta'" v-if="sector === 'Venta'">
          Listar Ofrecimiento
        </div>
        <div class="btn w-100 btn-sm mb-2" :class="currentForm === 'devoluciones' ? 'btn-primary' : 'btn-light'"
          @click="currentForm = 'devoluciones'" v-if="sector === 'Venta'">
          Listar Devoluciones
        </div>

        <div class="btn w-100 btn-sm mb-2" :class="currentForm === 'listado_tasaciones' ? 'btn-primary' : 'btn-light'"
          @click="currentForm = 'listado_tasaciones'" v-if="sector === 'Venta'">
          Listar Tasaciones
        </div>

        <div class="btn w-100 btn-sm mb-2" :class="currentForm === 'listado_captadores' ? 'btn-primary' : 'btn-light'"
          @click="currentForm = 'listado_captadores'" v-if="sector === 'Venta'">
          Listar Captadores
        </div>

        <div class="btn w-100 btn-sm mb-2" :class="currentForm === 'listado_redes_sociales' ? 'btn-primary' : 'btn-light'"
          @click="currentForm = 'listado_redes_sociales'" v-if="sector === 'Venta'">
          Listado redes sociales
        </div>
      </div>
      <h5 class="mb-4" v-if="sector === 'Venta'">Listados Asesores</h5>
      <div>
        <div class="btn w-100 btn-sm mb-2" :class="currentForm === 'criterios_activos' ? 'btn-primary' : 'btn-light'"
          @click="currentForm = 'criterios_activos'" v-if="sector === 'Venta'">
          Listar Criterios Activos
        </div>
      </div>
      <div>
        <div class="btn w-100 btn-sm mb-2"
          :class="currentForm === 'consultas_ingresadas_fechas' ? 'btn-primary' : 'btn-light'"
          @click="currentForm = 'consultas_ingresadas_fechas'" v-if="sector === 'Venta'">
          Listar Consultas Ingresadas por Fechas
        </div>
      </div>
      <!-- <div>
        <div class="btn w-100 btn-sm mb-2" :class="currentForm === 'conversaciones' ? 'btn-primary' : 'btn-light'"
          @click="currentForm = 'conversaciones'" v-if="sector === 'Venta'">
          Listar Conversaciones
        </div>
      </div> -->
    </div>

    <div class="right-panel col-9">
      <div v-if="currentForm === 'propiedades_alquiler'" class="form-section">
        <div class="card border-primary mx-2">
          <div class="card-header bg-transparent border-primary">
            <label>Listar Propiedades en {{ sector }}</label>
          </div>
          <div class="card-body text-primary form-group">
            <div class="row" @submit.prevent="submitPropiedadesAlquiler">
              <div class="form-group col-md-4 px-1">
                <label for="input-calle" class="form-label">Calle</label>
                <div class="position-relative">
                  <input type="text" class="form-control form-control-sm" id="input-calle" placeholder="Calle"
                    v-model="calleSeleccionada" @input="filtrarCalles" @focus="mostrarLista" @blur="ocultarSugerencias"
                    autocomplete="off" />

                  <ul v-if="mostrarSugerencias && callesFiltradas.length"
                    class="position-absolute w-100 list-unstyled bg-white border border-top-0 shadow-sm busqueda-select">
                    <li v-for="calle in callesFiltradas" :key="calle.id" @mousedown="seleccionarCalle(calle)"
                      class="px-3 py-2 cursor-pointer hover:bg-light">
                      {{ calle.name }}
                    </li>
                  </ul>
                </div>
              </div>

              <div class="form-group col-md-4 px-1">
                <label for="input-zona" class="form-label">Zona</label>
                <div class="position-relative">
                  <input type="text" class="form-control form-control-sm" placeholder="Buscar zona..."
                    v-model="valorInputZonas" @focus="abrirZonas" @blur="cerrarZonas" />

                  <div v-if="mostrarZonas"
                    class="position-absolute w-100 bg-white border border-top-0 rounded-bottom shadow-sm"
                    style="max-height: 150px; overflow-y: auto; z-index: 1000" @mousedown.prevent="abrirZonas">
                    <div v-for="zona in zonasFiltradas" :key="zona.id" class="form-check">
                      <input class="form-check-input" type="checkbox" :value="zona.id" v-model="zonasSeleccionadas"
                        :id="`zona-${zona.id}`" />
                      <label class="form-check-label" :for="`zona-${zona.id}`">
                        {{ zona.name }}
                      </label>
                    </div>
                  </div>
                </div>
              </div>

              <div class="form-group col-md-4 px-1">
                <label for="input-Inmueble" class="form-label">Tipo Inmueble</label>
                <div class="position-relative">
                  <input type="text" class="form-control form-control-sm" placeholder="Buscar tipo inmueble..."
                    v-model="valorInputInmuebles" @focus="abrirInmuebles" @blur="cerrarInmuebles" />

                  <div v-if="mostrarInmuebles"
                    class="position-absolute w-100 bg-white border border-top-0 rounded-bottom shadow-sm"
                    style="max-height: 150px; overflow-y: auto; z-index: 1000" @mousedown.prevent="abrirInmuebles">
                    <div v-for="inmueble in inmuebleFiltrados" :key="inmueble.id" class="form-check">
                      <input class="form-check-input" type="checkbox" :value="inmueble.id"
                        v-model="inmueblesSeleccionados" :id="`inmueble-${inmueble.id}`" />
                      <label class="form-check-label" :for="`inmueble-${inmueble.id}`">
                        {{ inmueble.inmueble }}
                      </label>
                    </div>
                  </div>
                </div>
              </div>

              <div class="form-group col-md-3 px-1" v-if="props.sector === 'Alquiler'">
                <label class="form-label">Estado</label>
                <select v-model="formPropiedades.estado_id" class="form-control form-control-sm">
                  <option value="">Seleccione un estado</option>
                  <option v-for="estado in estados" :key="estado.id" :value="estado.id">
                    {{ estado.name }}
                  </option>
                </select>
              </div>
              <div class="form-group col-md-2 px-1" v-else>
                <label class="form-label">Estado</label>
                <select v-model="formPropiedades.estado_id" class="form-control form-control-sm">
                  <option value="">Seleccione un estado</option>
                  <option v-for="estado in estadosVenta" :key="estado.id" :value="estado.id">
                    {{ estado.name }}
                  </option>
                </select>
              </div>

              <div class="form-group col-md-2 px-1">
                <label class="form-label">Cartel</label>
                <select v-model="formPropiedades.cartel" class="form-control form-control-sm">
                  <option value="">Todos</option>
                  <option value="SI">SI</option>
                  <option value="NO">NO</option>
                  <option value="PENDIENTE">PENDIENTE</option>
                </select>
              </div>

              <div class="form-group col-md-2 px-1" v-if="props.sector === 'Venta'">
                <label class="form-label" for="autorizacion">Autorizacion</label>
                <select id="autorizacion" v-model="formPropiedades.autorizacion" class="form-control form-control-sm">
                  <option value="">Todos</option>
                  <option value="SI">Si</option>
                  <option value="NO">No</option>
                </select>
              </div>

              <div class="from-group col-md-2 px-1">
                <label class="form-label">Importe desde</label>
                <input type="number" class="form-control form-control-sm" v-model="formPropiedades.importe_minimo"
                  min="0" placeholder="Importe mínimo" />
              </div>
              <div class="from-group col-md-2 px-1">
                <label class="form-label">Importe hasta</label>
                <input type="number" class="form-control form-control-sm" v-model="formPropiedades.importe_maximo"
                  min="0" placeholder="Importe máximo" />
              </div>
              <div class="from-group col-md-3 px-1">
                <label class="form-label">Cant. Dormitorios</label>
                <input type="number" class="form-control form-control-sm" v-model="formPropiedades.cant_dorm" min="0"
                  placeholder="Cant. Dormitorios" />
              </div>

              <div class="col-md-2 mt-2">
                <label class="form-label" for="orden">Ordenar por</label>
                <select id="orden" class="form-control form-control-sm" v-model="formPropiedades.orden">
                  <option value="">Sin orden</option>
                  <option value="precio_asc">Precio (menor a mayor)</option>
                  <option value="precio_desc">Precio (mayor a menor)</option>
                  <option value="estado">Estado</option>
                  <option value="tipo">Tipo de inmueble</option>
                  <option value="zona">Zona</option>
                  <option value="calle">Calle</option>
                  <option value="codigo">Código</option>
                  <option value="autorizacion">Autorizacion</option>
                </select>
              </div>

              <div class="col-md-2 mt-2">
                <label class="form-label" for="captador">Captador</label>
                <select id="captador" class="form-control form-control-sm" v-model="formPropiedades.captador">
                  <option value="">Todos los captadores</option>
                  <option v-for="captador in captadoresSector" :key="captador.id" :value="captador.id">
                    {{ captador.nombre }}
                  </option>
                </select>
              </div>
              <div class="col-md-2 mt-2">
                <label class="form-label" for="llave">Llave</label>
                <select id="llave" class="form-control form-control-sm" v-model="formPropiedades.llave">
                  <option value="">Todos</option>
                  <option value="s">Si</option>
                  <option value="no">No</option>

                </select>
              </div>

              <!-- Filtro de mascota: solo aplica a Alquiler. Sí incluye registros con mascota SI; No incluye NO, vacío y nulo -->
              <div class="col-md-2 mt-2" v-if="props.sector === 'Alquiler'">
                <label class="form-label" for="mascota">Mascota</label>
                <select id="mascota" class="form-control form-control-sm" v-model="formPropiedades.mascota">
                  <option value="">Todos</option>
                  <option value="SI">Sí</option>
                  <option value="NO">No</option>
                </select>
              </div>

              <!-- ======== MEJORA DEL BOTÓN INFORMACIÓN A MOSTRAR ======== -->
              <div class="col-md-4 mt-2">
                <label class="form-label">Información a mostrar</label>
                <div class="dropdown w-100">
                  <button class="form-control form-control-sm text-start dropdown-toggle listar_boton_selector"
                    type="button" data-bs-toggle="dropdown" data-bs-auto-close="outside" aria-expanded="false"
                    id="infoDropdownBtn">
                    <span>
                      Mostrando <strong>{{ camposSeleccionados.length }}</strong> de
                      <strong>{{ informacionMostrar.length }}</strong> campos
                    </span>
                    <span class="badge bg-primary rounded-pill ms-2"
                      v-if="camposSeleccionados.length < informacionMostrar.length">
                      {{ informacionMostrar.length - camposSeleccionados.length }} ocultos
                    </span>
                  </button>
                  <div class="dropdown-menu p-3 w-100" style="max-height: 300px; overflow: auto; min-width: 300px">
                    <!-- Filtro de búsqueda -->
                    <div class="mb-2">
                      <input type="text" class="form-control form-control-sm" placeholder="Filtrar campos..."
                        v-model="filtroCampos" />
                    </div>
                    <!-- Botones de selección masiva -->
                    <div class="d-flex gap-2 mb-2">
                      <button class="btn btn-sm btn-outline-primary w-50" @click="seleccionarTodos">Seleccionar
                        todo</button>
                      <button class="btn btn-sm btn-outline-secondary w-50" @click="deseleccionarTodos">Deseleccionar
                        todo</button>
                    </div>
                    <hr />
                    <!-- Lista de checkboxes -->
                    <div class="row" id="infoList">
                      <div v-for="campo in camposFiltrados" :key="campo.key" class="col-md-6 mb-2">
                        <div class="form-check">
                          <input class="form-check-input campo-checkbox" type="checkbox" :value="campo.key"
                            v-model="camposSeleccionados" :id="`campo-${campo.key}`" />
                          <label class="form-check-label" :for="`campo-${campo.key}`">
                            {{ campo.label }}
                          </label>
                        </div>
                      </div>
                    </div>
                    <!-- Mensaje si no hay coincidencias -->
                    <div v-if="camposFiltrados.length === 0" class="text-muted text-center py-2">
                      No hay campos que coincidan con el filtro
                    </div>
                  </div>
                </div>
              </div>
              <!-- ======== FIN MEJORA ======== -->

              <div class="col-md-12 mt-2">
                <button type="button" class="btn btn-sm btn-primary w-100 mt-2" @click="submitPropiedadesAlquiler"
                  :disabled="!permiso">
                  Listar
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div v-if="currentForm === 'propietarios_alquiler'" class="form-section">
        <div class="card border-primary mx-2">
          <div class="card-header bg-transparent border-primary">
            <label>Listar Propietarios en {{ sector }}</label>
          </div>
          <div class="card-body text-primary form-group">
            <div class="row">
              <div class="col-md-8 position-relative">
                <label class="form-label"> Listar Propietarios</label>
                <input type="text" class="form-control form-control-sm" id="input-propietarios"
                  placeholder="Buscar por apellido o DNI..." v-model="busqueda" @input="buscar" autocomplete="off" />
                <ul v-if="sugerencias.length > 0" class="list-group position-absolute w-100 shadow-sm sugerencias-lista"
                  style="z-index: 1000; max-height: 200px; overflow-y: auto">
                  <li v-for="persona in sugerencias" :key="persona.id"
                    class="list-group-item list-group-item-action cursor-pointer py-1 small"
                    @click="seleccionarPersona(persona)">
                    {{ persona.apellido }}, {{ persona.nombre }} -
                    {{ persona.documento || 'Sin DNI' }}
                  </li>
                </ul>
              </div>

              <div class="col-md-4">
                <label class="form-label" for="orden">Ordenar por</label>
                <select id="orden" class="form-control form-control-sm" v-model="formPropietarios.orden">
                  <option value="">Sin orden</option>
                  <option value="precio_asc">Precio (menor a mayor)</option>
                  <option value="precio_desc">Precio (mayor a menor)</option>
                  <option value="estado">Estado</option>
                  <option value="tipo">Tipo de inmueble</option>
                  <option value="zona">Zona</option>
                  <option value="calle">Calle</option>
                </select>
              </div>

              <div class="col-md-12 mt-2">
                <button type="button" class="btn btn-sm btn-primary w-100 mt-2" @click="submitPropietariosAlquiler"
                  :disabled="!permisoPropietarios">
                  Listar
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div v-if="currentForm === 'informe_novedades'" class="form-section">
        <div class="card border-primary mx-2">
          <div class="card-header bg-transparent border-primary">
            <label>Informe de Novedades en {{ sector }}</label>
          </div>
          <div class="card-body text-primary form-group">
            <div class="row">
              <div class="col-md-6 p-1">
                <label class="form-label">Desde</label>
                <input type="date" class="form-control form-control-sm" v-model="formInformeNovedades.desde"
                  :max="formInformeNovedades.hasta" required />
              </div>
              <div class="col-md-6 p-1">
                <label class="form-label">Hasta</label>
                <input type="date" class="form-control form-control-sm" v-model="formInformeNovedades.hasta"
                  :min="formInformeNovedades.desde" required />
              </div>

              <div class="col-md-12 mt-2">
                <button type="button" class="btn btn-sm btn-primary w-100 mt-2" @click="submitInformeNovedades()"
                  :disabled="!permisoInformeNovedades">
                  Listar
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div v-if="currentForm === 'ofrecimiento_venta'" class="form-section">
        <div class="card border-primary mx-2">
          <div class="card-header bg-transparent border-primary">
            <label>Listar Propietarios en {{ sector }}</label>
          </div>
          <div class="card-body text-primary form-group">
            <div class="row">
              <div class="col-md-6 p-1">
                <label class="form-label">Desde</label>
                <input type="date" class="form-control form-control-sm" v-model="formOfrecimiento.fecha_desde"
                  required />
              </div>
              <div class="col-md-6 p-1">
                <label class="form-label">Hasta</label>
                <input type="date" class="form-control form-control-sm" v-model="formOfrecimiento.fecha_hasta"
                  required />
              </div>

              <div class="col-md-12 mt-2">
                <button type="button" class="btn btn-sm btn-primary w-100 mt-2" @click="submitOfrecimientoVenta()"
                  :disabled="!permisoOfrecimiento">
                  Listar
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div v-if="currentForm === 'devoluciones'" class="form-section">
        <div class="card border-primary mx-2">
          <div class="card-header bg-transparent border-primary">
            <label>Listar Devoluciones</label>
          </div>
          <div class="card-body text-primary form-group">
            <div class="row">
              <div class="col-md-4 p-1">
                <label class="form-label">Codigo</label>
                <input type="number" class="form-control form-control-sm" v-model="formDevoluciones.codigo" />
              </div>

              <div class="col-md-4 p-1">
                <label class="form-label">Desde</label>
                <input type="date" class="form-control form-control-sm" v-model="formDevoluciones.desde" />
              </div>
              <div class="col-md-4 p-1">
                <label class="form-label">Hasta</label>
                <input type="date" class="form-control form-control-sm" v-model="formDevoluciones.hasta" />
              </div>

              <div class="col-md-12 mt-2">
                <button type="button" class="btn btn-sm btn-primary w-100 mt-2" @click="submitDevoluciones()"
                  :disabled="!devolucionesVenta">
                  Listar
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div v-if="currentForm === 'listado_tasaciones'" class="form-section">
        <div class="card border-primary mx-2">
          <div class="card-header bg-transparent border-primary">
            <label>Listar Tasaciones</label>
          </div>
          <div class="card-body text-primary form-group">
            <div class="row">
              <div class="col-md-4 p-1 position-relative">
                <label class="form-label">Calle</label>
                <input type="text" class="form-control form-control-sm" placeholder="Buscar calle..."
                  v-model="filtroCalleTasacion" @input="filtrarCallesTasacionFiltro"
                  @focus="mostrarSugerenciasCalleTasacion = true" @blur="ocultarSugerenciasCalleTasacion"
                  autocomplete="off" />
                <ul v-if="mostrarSugerenciasCalleTasacion && sugerenciasCalleTasacion.length"
                  class="list-group position-absolute w-100 shadow-sm sugerencias-lista"
                  style="z-index: 1000; max-height: 200px; overflow-y: auto">
                  <li v-for="calle in sugerenciasCalleTasacion" :key="calle.id"
                    class="list-group-item list-group-item-action cursor-pointer py-1 small"
                    @mousedown="seleccionarCalleTasacionFiltro(calle)">
                    {{ calle.name }}
                  </li>
                </ul>
              </div>

              <div class="col-md-4 p-1 position-relative">
                <label class="form-label">Propietario</label>
                <input type="text" class="form-control form-control-sm" placeholder="Buscar por apellido o DNI..."
                  v-model="filtroPropietarioTasacion" @input="filtrarPropietariosTasacionesFiltro"
                  @focus="mostrarSugerenciasPropietarioTasacion = true" @blur="ocultarSugerenciasPropietarioTasacion"
                  autocomplete="off" />
                <ul v-if="mostrarSugerenciasPropietarioTasacion && sugerenciasPropietarioTasacion.length"
                  class="list-group position-absolute w-100 shadow-sm sugerencias-lista"
                  style="z-index: 1000; max-height: 200px; overflow-y: auto">
                  <li v-for="persona in sugerenciasPropietarioTasacion" :key="persona.id"
                    class="list-group-item list-group-item-action cursor-pointer py-1 small"
                    @mousedown="seleccionarPropietarioTasacionFiltro(persona)">
                    {{ persona.apellido }}, {{ persona.nombre }}
                    <span class="text-muted ms-1">({{ persona.documento || 'Sin DNI' }})</span>
                  </li>
                </ul>
              </div>

              <div class="col-md-2 p-1">
                <label class="form-label">Desde</label>
                <input type="date" class="form-control form-control-sm" v-model="formListadoTasaciones.fecha_desde"
                  :max="formListadoTasaciones.fecha_hasta" />
              </div>
              <div class="col-md-2 p-1">
                <label class="form-label">Hasta</label>
                <input type="date" class="form-control form-control-sm" v-model="formListadoTasaciones.fecha_hasta"
                  :min="formListadoTasaciones.fecha_desde" />
              </div>

              <div class="col-md-3 p-1">
                <label class="form-label">Tipo Inmueble</label>
                <select class="form-control form-control-sm" v-model="formListadoTasaciones.tipo_inmueble">
                  <option value="">Todos</option>
                  <option v-for="tipo in tiposInmuebleTasaciones" :key="tipo.id" :value="tipo.id">
                    {{ tipo.inmueble }}
                  </option>
                </select>
              </div>

              <div class="col-md-3 p-1">
                <label class="form-label">Tipo Tasación</label>
                <select class="form-control form-control-sm" v-model="formListadoTasaciones.tipo_tasacion">
                  <option value="">Todos</option>
                  <option v-for="tipo in tiposTasacion" :key="tipo" :value="tipo">
                    {{ tipo }}
                  </option>
                </select>
              </div>

              <div class="col-md-3 p-1">
                <label class="form-label">Tasador</label>
                <select class="form-control form-control-sm" v-model="formListadoTasaciones.tasador">
                  <option value="">Todos</option>
                  <option v-for="tasador in tasadoresTasaciones" :key="tasador.id" :value="tasador.id">
                    {{ tasador.nombre }}
                  </option>
                </select>
              </div>

              <div class="col-md-3 p-1">
                <label class="form-label">Tasación Informada Prop</label>
                <select class="form-control form-control-sm" v-model="formListadoTasaciones.tasacion_informada_prop">
                  <option value="">Todas</option>
                  <option v-for="opcion in opcionesTasacionInformada" :key="opcion" :value="opcion">
                    {{ opcion }}
                  </option>
                </select>
              </div>

              <div class="col-md-12 mt-2">
                <button type="button" class="btn btn-sm btn-primary w-100 mt-2" @click="submitListadoTasaciones()"
                  :disabled="!permisoTasaciones">
                  Listar
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div v-if="currentForm === 'listado_captadores'" class="form-section">
        <div class="card border-primary mx-2">
          <div class="card-header bg-transparent border-primary">
            <label>Listar Captadores</label>
          </div>
          <div class="card-body text-primary form-group">
            <div class="row">
              <div class="col-md-4 p-1">
                <label class="form-label">Operación</label>
                <select class="form-control form-control-sm" v-model="tipoCaptadores">
                  <option value="venta">Venta</option>
                  <option value="alquiler">Alquiler</option>
                </select>
              </div>

              <div class="col-md-12 mt-2">
                <button type="button" class="btn btn-sm btn-primary w-100 mt-2" @click="submitListadoCaptadores()"
                  :disabled="!permiso || captadoresCargando">
                  {{ captadoresCargando ? 'Listando...' : 'Listar' }}
                </button>
              </div>
            </div>
          </div>
        </div>

        <div class="card border-primary mx-2 mt-3" v-if="captadoresBuscado">
          <div class="card-header bg-transparent border-primary d-flex justify-content-between align-items-center">
            <label class="mb-0">Captadores de {{ tipoCaptadores === 'venta' ? 'Venta' : 'Alquiler' }}</label>
            <small class="text-muted">Total: {{ captadoresListado.length }}</small>
          </div>
          <div class="card-body p-0">
            <div class="table-responsive">
              <table class="table table-hover align-middle mb-0 proceso_reserva_table">
                <thead class="listado_tabla_titulo">
                  <tr class="text-center">
                    <th>Captador</th>
                    <th>Propiedades</th>
                  </tr>
                </thead>
                <tbody class="listado_tabla">
                  <tr v-for="captador in captadoresListado" :key="captador.captador_id" class="cursor-pointer"
                    :class="{ 'table-primary': captadorSeleccionado?.captador_id === captador.captador_id }"
                    @click="seleccionarCaptador(captador)">
                    <td>{{ captador.captador }}</td>
                    <td class="text-center">{{ captador.total }}</td>
                  </tr>
                  <tr v-if="captadoresListado.length === 0">
                    <td colspan="2" class="text-center text-muted">Sin resultados para la operación seleccionada</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <div class="card border-primary mx-2 mt-3" v-if="captadorSeleccionado">
          <div class="card-header bg-transparent border-primary d-flex justify-content-between align-items-center">
            <label class="mb-0">Propiedades de {{ captadorSeleccionado.captador }}</label>
            <small class="text-muted">Total: {{ captadorSeleccionado.propiedades.length }}</small>
          </div>
          <div class="card-body p-0">
            <div class="table-responsive">
              <table class="table table-hover align-middle mb-0 proceso_reserva_table">
                <thead class="listado_tabla_titulo">
                  <tr class="text-center">
                    <th>Código</th>
                    <th>Calle</th>
                    <th>Número</th>
                    <th>Piso</th>
                    <th>Depto</th>
                    <th>Zona</th>
                    <th>Tipo Inmueble</th>
                    <th>Dormitorios</th>
                    <th>Estado</th>
                    <th>Precio</th>
                  </tr>
                </thead>
                <tbody class="listado_tabla">
                  <tr v-for="propiedad in captadorSeleccionado.propiedades" :key="propiedad.id">
                    <td>{{ propiedad.codigo }}</td>
                    <td>{{ propiedad.calle }}</td>
                    <td>{{ propiedad.numero }}</td>
                    <td>{{ propiedad.piso }}</td>
                    <td>{{ propiedad.departamento }}</td>
                    <td>{{ propiedad.zona }}</td>
                    <td>{{ propiedad.tipo_inmueble }}</td>
                    <td>{{ propiedad.cantidad_dormitorios }}</td>
                    <td>{{ propiedad.estado }}</td>
                    <td>{{ propiedad.precio }}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>

      <div v-if="currentForm === 'listado_redes_sociales'" class="form-section">
        <div class="card border-primary mx-2">
          <div class="card-header bg-transparent border-primary">
            <label>Listado redes sociales</label>
          </div>
          <div class="card-body text-primary form-group">
            <div class="row">
              <div class="col-md-4 p-1">
                <label class="form-label">Código</label>
                <input type="number" class="form-control form-control-sm" v-model="formRedesSociales.codigo"
                  placeholder="Todos" />
              </div>

              <div class="col-md-4 p-1">
                <label class="form-label">Desde</label>
                <input type="date" class="form-control form-control-sm" v-model="formRedesSociales.desde"
                  :max="formRedesSociales.hasta" />
              </div>

              <div class="col-md-4 p-1">
                <label class="form-label">Hasta</label>
                <input type="date" class="form-control form-control-sm" v-model="formRedesSociales.hasta"
                  :min="formRedesSociales.desde" />
              </div>

              <div class="col-md-12 mt-2">
                <button type="button" class="btn btn-sm btn-primary w-100 mt-2" @click="submitListadoRedesSociales()"
                  :disabled="!permiso">
                  Listar
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div v-if="currentForm === 'criterios_activos'" class="form-section">
        <div class="card border-primary mx-2">
          <div class="card-header bg-transparent border-primary">
            <label>Listar Criterios Activos</label>
          </div>
          <div class="card-body text-primary form-group">
            <div class="row">

              <div class="col-md-3">
                <label>Asesores</label>
                <select class="form-control form-control-sm" v-model="formCriterios.asesor_id">
                  <option value="">Todos</option>
                  <option v-for="asesor in asesores" :key="asesor.id_usuario" :value="asesor.id_usuario">
                    {{ asesor.username }}
                  </option>
                </select>
              </div>

              <div class="col-md-3 px-1">
                <label>Zona</label>
                <div class="position-relative">
                  <input type="text" class="form-control form-control-sm" placeholder="Buscar zona..."
                    v-model="valorInputZonas" @focus="abrirZonas" @blur="cerrarZonas" />

                  <div v-if="mostrarZonas"
                    class="position-absolute w-100 bg-white border border-top-0 rounded-bottom shadow-sm"
                    style="max-height: 150px; overflow-y: auto; z-index: 1000" @mousedown.prevent="abrirZonas">
                    <div v-for="zona in zonasFiltradas" :key="zona.id" class="form-check">
                      <input class="form-check-input" type="checkbox" :value="zona.id" v-model="zonasSeleccionadas"
                        :id="`zona-${zona.id}`" />
                      <label class="form-check-label" :for="`zona-${zona.id}`">
                        {{ zona.name }}
                      </label>
                    </div>
                  </div>
                </div>
              </div>
              <div class="form-group col-md-3 px-1">
                <label>Tipo Inmueble</label>
                <div class="position-relative">
                  <input type="text" class="form-control form-control-sm" placeholder="Buscar tipo inmueble..."
                    v-model="valorInputInmuebles" @focus="abrirInmuebles" @blur="cerrarInmuebles" />

                  <div v-if="mostrarInmuebles"
                    class="position-absolute w-100 bg-white border border-top-0 rounded-bottom shadow-sm"
                    style="max-height: 150px; overflow-y: auto; z-index: 1000" @mousedown.prevent="abrirInmuebles">
                    <div v-for="inmueble in inmuebleFiltrados" :key="inmueble.id" class="form-check">
                      <input class="form-check-input" type="checkbox" :value="inmueble.id"
                        v-model="inmueblesSeleccionados" :id="`inmueble-${inmueble.id}`" />
                      <label class="form-check-label" :for="`inmueble-${inmueble.id}`">
                        {{ inmueble.inmueble }}
                      </label>
                    </div>
                  </div>
                </div>
              </div>
              <div class="form-group col-md-3 al  px-1">
                <label>Dormitorio</label>
                <input type="number" placeholder="3 Dorm" class="form-control form-control-sm"
                  v-model="formCriterios.cantidad_dormitorios" />
              </div>
              <div class="form-group col-md-2">
                <label class="form-group">Precio Minimo</label>
                <input type="text" inputmode="numeric" class="form-control form-control-sm" placeholder="$"
                  :value="formatearMonto(formCriterios.precio_minimo)"
                  @input="actualizarMontoCriterios($event, 'precio_minimo')" />
              </div>
              <div class="form-group col-md-2">
                <label class="form-group">Precio Maximo</label>
                <input type="text" inputmode="numeric" class="form-control form-control-sm" placeholder="$"
                  :value="formatearMonto(formCriterios.precio_maximo)"
                  @input="actualizarMontoCriterios($event, 'precio_maximo')" />
              </div>
              <div class="form-group col-md-2">
                <label class="form-group">Estado</label>
                <select class="form-select form-select-sm" v-model="formCriterios.estado">
                  <option value="">Seleccione un estado</option>
                  <option value="Potable">Potable</option>
                  <option value="Medio">Medio</option>
                  <option value="No Potable">No Potable</option>
                </select>
              </div>

              <div class="form-group col-md-3 px-1">
                <label>Desde</label>
                <input type="date" class="form-control form-control-sm" v-model="formCriterios.desde"
                  :max="formCriterios.hasta" />
              </div>
              <div class="form-group col-md-3 px-1">
                <label>Hasta</label>
                <input type="date" class="form-control form-control-sm" v-model="formCriterios.hasta"
                  :min="formCriterios.desde" />
              </div>

              <div class="col-md-6 mt-2">
                <button :disabled="!permisoCriteriosActivos || criteriosCargando" type="button"
                  class="btn btn-sm btn-primary w-100 mt-2" @click="submitCriteriosActivos()">
                  {{ criteriosCargando ? 'Listando...' : 'Listar' }}
                </button>
              </div>
              <div class="col-md-6 mt-2">
                <button :disabled="criteriosCargando" type="button"
                  class="btn btn-sm btn-outline-secondary w-100 mt-2" @click="limpiarFiltrosCriterios()">
                  Limpiar filtros
                </button>
              </div>

            </div>
          </div>
        </div>

        <div class="card border-primary mx-2 mt-3" v-if="criteriosBuscado">

          <div class="card-header bg-transparent border-primary d-flex justify-content-between align-items-center">
            <label class="mb-0">Resultados de Criterios Activos</label>
            <small class="text-muted">Total: {{ criteriosListado.length }}</small>
          </div>
          <div class="card-body p-0">
            <div class="table-responsive tabla-criterio-activos">
              <table class="table table-hover align-middle mb-0 proceso_reserva_table">
                <thead class="listado_tabla_titulo">
                  <tr class="text-center">
                    <th>Cliente</th>
                    <th>Teléfono</th>
                    <th>Tipo Inmueble</th>
                    <th>Categoría</th>
                    <th>Zona</th>
                    <th>Cant. Dormitorios</th>
                    <th>Cochera</th>
                    <th>Precio</th>
                    <th class="text-center">Conversación</th>
                  </tr>
                </thead>
                <tbody class="listado_tabla">
                  <tr v-for="(fila, index) in criteriosListado" :key="index">
                    <td>{{ fila.cliente }}</td>
                    <td>{{ fila.telefono }}</td>
                    <td>{{ fila.tipo_inmueble }}</td>
                    <td>{{ fila.categoria }}</td>
                    <td>{{ fila.zona }}</td>
                    <td>{{ fila.cant_dormitorios }}</td>
                    <td>{{ fila.cochera }}</td>
                    <td>{{ fila.precio }}</td>
                    <td class="text-center">
                      <button type="button" class="btn btn-sm btn-outline-primary" :disabled="!permisoConversacion"
                        @click="abrirConversacionCriterio(fila)">
                        <i class="bi bi-chat-left-text-fill"></i>
                      </button>
                    </td>
                  </tr>
                  <tr v-if="criteriosListado.length === 0">
                    <td colspan="9" class="text-center text-muted">Sin resultados para los filtros seleccionados</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>

      <div v-if="currentForm === 'consultas_ingresadas_fechas'" class="form-section">
        <div class="card border-primary mx-2">
          <div class="card-header bg-transparent border-primary">
            <label>Listar Consultas Ingresadas por Fechas</label>
          </div>
          <div class="card-body text-primary form-group">
            <div class="row">
              <div class="col-md-3 p-1">
                <label class="form-label">Desde</label>
                <input type="date" class="form-control form-control-sm" :max="formConsultasIngresadas.hasta"
                  v-model="formConsultasIngresadas.desde" />
              </div>
              <div class="col-md-3 p-1">
                <label class="form-label">Hasta</label>
                <input type="date" class="form-control form-control-sm" :min="formConsultasIngresadas.desde"
                  v-model="formConsultasIngresadas.hasta" />
              </div>

              <div class="col-md-3 p-1">
                <label class="form-label">Consultas</label>
                <select class="form-select form-select-sm" v-model="formConsultasIngresadas.consulta">
                  <option value="">Seleccione un Consulta</option>
                  <option value="Consultas Nuevas">Consultas Nuevas</option>
                  <option value="Reconsultas">Reconsultas</option>
                  <option value="Generales">Generales</option>

                </select>
              </div>
              <div class="col-md-3 p-1">
                <label class="form-label">Asesores</label>
                <select class="form-select form-select-sm" v-model="formConsultasIngresadas.asesor">
                  <option value="">Seleccione un Asesor</option>
                  <option v-for="asesor in asesores" :key="asesor.id_usuario" :value="asesor.id_usuario">
                    {{ asesor.username }}
                  </option>
                </select>

              </div>

              <div class="col-md-12 mt-2">
                <button type="button" class="btn btn-sm btn-primary w-100 mt-2" @click="submitConsultasIngresadas()"
                  :disabled="!permisoCriteriosPorFecha">
                  Listar
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- <div v-if="currentForm === 'conversaciones'" class="form-section">
        <div class="card border-primary mx-2">
          <div class="card-header bg-transparent border-primary">
            <label>Listar Conversaciones</label>
          </div>
          <div class="card-body text-primary form-group">
            <div class="row">
              <div class="col-md-3">
                <label>Asesores</label>
                <select class="form-control form-control-sm" v-model="formConversaciones.asesor_id">
                  <option value="">Todos</option>
                  <option v-for="asesor in asesores" :key="asesor.id_usuario" :value="asesor.id_usuario">
                    {{ asesor.username }}
                  </option>
                </select>
              </div>

              <div class="col-md-12 mt-2">
                <button type="button" class="btn btn-sm btn-primary w-100 mt-2" @click="submitConversaciones()"
                  :disabled="!permisoConversacion">
                  Listar
                </button>
              </div>
            </div>
          </div>
        </div>
      </div> -->

      <div v-if="currentForm === 'listado_ofrecimiento'" class="form-section">
        <div class="card border-primary mx-2">
          <div class="card-header bg-transparent border-primary">
            <label>Listado de Ofrecimiento</label>
          </div>
          <div class="card-body text-primary form-group">
            <div class="row">

              <div class="form-group col-md-3 px-1" v-if="props.sector === 'Alquiler'">
                <label class="form-label">Estado</label>
                <select v-model="formTiempoOfrecimiento.estado_id" class="form-control form-control-sm">
                  <option value="">Seleccione un estado</option>
                  <option v-for="estado in estados.filter(e => e.id === 1 || e.id === 2)" :key="estado.id"
                    :value="estado.id">
                    {{ estado.name }}
                  </option>
                </select>
              </div>

              <div class="col-md-6 ">
                <label class="form-label" for="orden">Ordenar por</label>
                <select id="orden" class="form-control form-control-sm" v-model="formTiempoOfrecimiento.orden">
                  <option value="">Sin orden</option>
                  <option value="estado">Estado</option>
                </select>
              </div>

              <div class="col-md-12 mt-2">
                <button type="button" class="btn btn-sm btn-primary w-100 mt-2" @click="submitTiempoOfrecimiento()"
                  :disabled="!permisoTiempoOfrecimiento">
                  Listar
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <ListadoPropiedadPdf ref="listadoPropiedadRef" :formData="formActual" />
      <ModalListadoConversaciones :show="mostrarModalConversaciones" :fila="filaConversacionSeleccionada"
        @close="mostrarModalConversaciones = false" />
    </div>
  </div>
</template>

<script setup>
import { ref, nextTick, onMounted, computed } from 'vue'
import NavComponent from '../../../components/NavComponent.vue'
import ListadoPropiedadPdf from '../../../components/Atcl/Listado/ListadoPropiedadPdf.vue'
import ModalListadoConversaciones from '@/components/Atcl/Listado/ModalListadoConversaciones.vue'
import { usePropiedadBusqueda } from '../../../composables/atcl/usePropiedadBusqueda'
import { getEstadoAlquiler, verificarPermiso, getEstadoVenta, ListarCriteriosActivos, ListarCaptadores } from '@/Services/api/Atcl/AtclApi'
import { PropietariosActivos } from '@/Services/api/Atcl/Listados/ListadoApi'
import { TasacionesActivas } from '@/Services/api/Atcl/Tasaciones/TasacionesApi'
import { useToast } from '@/composables/useToast'
import { useCurrencyInput } from '@/composables/useCurrencyInput'
import { getAsesor } from '@/Services/api/Atcl/AtclApi'
import { isAdmin } from '../../../Services/business/auth'

const props = defineProps({
  sector: {
    type: String,
    required: true,
  },
})
const { showError } = useToast()
// Desestructuración del composable
const {
  calleSeleccionada,
  filtrarCalles,
  mostrarLista,
  ocultarSugerencias,
  mostrarSugerencias,
  callesFiltradas,
  seleccionarCalle,
  calleId,
  valorInputZonas,
  abrirZonas,
  cerrarZonas,
  mostrarZonas,
  zonasFiltradas,
  zonasSeleccionadas,
  valorInputInmuebles,
  abrirInmuebles,
  cerrarInmuebles,
  mostrarInmuebles,
  inmuebleFiltrados,
  inmueblesSeleccionados,
} = usePropiedadBusqueda()

// Estados reactivos
const currentForm = ref('propiedades_alquiler')
const estados = ref([])

const listadoPropiedadRef = ref(null)
const mostrarModalConversaciones = ref(false)
const filaConversacionSeleccionada = ref(null)
const camposSeleccionados = ref([])
const permiso = ref(false)
const formActual = ref({})
const propietario = ref([])
const busqueda = ref('')
const sugerencias = ref([])
const personaSeleccionada = ref(null)
const informacionMostrar = ref([])
const estadosVenta = ref([])
const asesores = ref([])

const permisoOfrecimiento = ref(false)
const propietariosVenta = ref(false)
const propietariosAlquiler = ref(false)
const devolucionesVenta = ref(false)
const permisoCriteriosPorFecha = ref(false)
const permisoCriteriosActivos = ref(false)
const permisoConversacion = ref(false)
const permisoInformeNovedades = ref(false)
const isUserAdmin = ref(false)
const permisoTiempoOfrecimiento = ref(false)
const permisoTasaciones = ref(false)
const tipoCaptadores = ref('venta')
const captadoresListado = ref([])
const captadoresCargando = ref(false)
const captadoresBuscado = ref(false)
const captadorSeleccionado = ref(null)
const tasaciones = ref([])
const filtroCalleTasacion = ref('')
const mostrarSugerenciasCalleTasacion = ref(false)
const filtroPropietarioTasacion = ref('')
const mostrarSugerenciasPropietarioTasacion = ref(false)
const opcionesTasacionInformada = [
  'Cancelado',
  'No Pasado',
  'Pasado, Ingreso',
  'Pasado, No Ingreso',
  'Pendiente',
]

const permisoPropietarios = computed(() =>
  props.sector === 'Alquiler' ? propietariosAlquiler.value : propietariosVenta.value
)

// === NUEVAS VARIABLES PARA EL FILTRO Y SELECCIÓN ===
const filtroCampos = ref('')

const formRedesSociales = ref({
  codigo: '',
  desde: '',
  hasta: '',
  sector: props.sector,
  pertenece: 'listadoRedesSociales',
})

const submitListadoRedesSociales = async () => {
  const { desde, hasta } = formRedesSociales.value
  if (desde && hasta && desde > hasta) {
    showError('El rango de fechas es inválido')
    return
  }
  formActual.value = { ...formRedesSociales.value }
  await nextTick()
  listadoPropiedadRef.value?.generarPdf()
}

// Computed para campos filtrados
const camposFiltrados = computed(() => {
  if (!filtroCampos.value.trim()) {
    return informacionMostrar.value
  }
  const query = filtroCampos.value.toLowerCase().trim()
  return informacionMostrar.value.filter(campo =>
    campo.label.toLowerCase().includes(query)
  )
})

const callesTasaciones = computed(() => {
  const mapa = new Map()
  for (const tasacion of tasaciones.value) {
    const calle = tasacion.calle_relacion
    if (!calle?.name) continue
    const id = calle.id ?? tasacion.calle
    if (!mapa.has(id)) {
      mapa.set(id, { id, name: calle.name })
    }
  }
  return Array.from(mapa.values()).sort((a, b) => a.name.localeCompare(b.name))
})

const sugerenciasCalleTasacion = computed(() => {
  const texto = filtroCalleTasacion.value.trim().toLowerCase()
  if (!texto) return []
  return callesTasaciones.value
    .filter((calle) => calle.name.toLowerCase().includes(texto))
    .slice(0, 10)
})

const propietariosTasaciones = computed(() => {
  const mapa = new Map()
  for (const tasacion of tasaciones.value) {
    const propietario = tasacion.propietario_relacion
    if (!propietario?.id) continue
    if (!mapa.has(propietario.id)) {
      mapa.set(propietario.id, {
        id: propietario.id,
        nombre: propietario.nombre || '',
        apellido: propietario.apellido || '',
        documento: propietario.documento || '',
      })
    }
  }
  return Array.from(mapa.values()).sort((a, b) =>
    `${a.apellido} ${a.nombre}`.localeCompare(`${b.apellido} ${b.nombre}`)
  )
})

const sugerenciasPropietarioTasacion = computed(() => {
  const texto = filtroPropietarioTasacion.value.trim().toLowerCase()
  if (!texto) return []
  return propietariosTasaciones.value
    .filter((propietario) => {
      const completo = `${propietario.apellido} ${propietario.nombre}`.toLowerCase()
      const invertido = `${propietario.nombre} ${propietario.apellido}`.toLowerCase()
      return (
        completo.includes(texto) ||
        invertido.includes(texto) ||
        (propietario.documento || '').includes(texto)
      )
    })
    .slice(0, 10)
})

const tiposInmuebleTasaciones = computed(() => {
  const mapa = new Map()
  for (const tasacion of tasaciones.value) {
    const tipo = tasacion.tipo_inmueble
    if (!tipo?.id) continue
    if (!mapa.has(tipo.id)) {
      mapa.set(tipo.id, { id: tipo.id, inmueble: tipo.inmueble || '' })
    }
  }
  return Array.from(mapa.values()).sort((a, b) => a.inmueble.localeCompare(b.inmueble))
})

const tiposTasacion = computed(() => {
  const tipos = new Set(
    tasaciones.value.map((tasacion) => tasacion.tipo_tasacion).filter(Boolean)
  )
  return Array.from(tipos).sort()
})

const tasadoresTasaciones = computed(() => {
  const mapa = new Map()
  for (const tasacion of tasaciones.value) {
    const id = tasacion.tasador_sector?.id_usuario ?? tasacion.tasador
    if (!id) continue
    if (!mapa.has(id)) {
      mapa.set(id, {
        id,
        nombre:
          tasacion.tasador_sector?.usuario?.username ||
          tasacion.tasador_sector?.usuario?.name ||
          (typeof tasacion.tasador === 'string' ? tasacion.tasador : `Tasador ${id}`),
      })
    }
  }
  return Array.from(mapa.values()).sort((a, b) => a.nombre.localeCompare(b.nombre))
})

const filtrarCallesTasacionFiltro = () => {
  formListadoTasaciones.value.calle = ''
  formListadoTasaciones.value.calle_busqueda = filtroCalleTasacion.value.trim()
}

const seleccionarCalleTasacionFiltro = (calle) => {
  formListadoTasaciones.value.calle = calle.id
  formListadoTasaciones.value.calle_busqueda = ''
  filtroCalleTasacion.value = calle.name
  mostrarSugerenciasCalleTasacion.value = false
}

const ocultarSugerenciasCalleTasacion = () => {
  setTimeout(() => {
    mostrarSugerenciasCalleTasacion.value = false
  }, 200)
}

const filtrarPropietariosTasacionesFiltro = () => {
  formListadoTasaciones.value.propietario = ''
  formListadoTasaciones.value.propietario_busqueda = filtroPropietarioTasacion.value.trim()
}

const seleccionarPropietarioTasacionFiltro = (propietario) => {
  formListadoTasaciones.value.propietario = propietario.id
  formListadoTasaciones.value.propietario_busqueda = ''
  filtroPropietarioTasacion.value = `${propietario.apellido}, ${propietario.nombre}`
  mostrarSugerenciasPropietarioTasacion.value = false
}

const ocultarSugerenciasPropietarioTasacion = () => {
  setTimeout(() => {
    mostrarSugerenciasPropietarioTasacion.value = false
  }, 200)
}

// Funciones de selección masiva (operan sobre los campos filtrados)
const seleccionarTodos = () => {
  // Agrega todos los campos visibles (filtrados) a los seleccionados
  const keysFiltradas = camposFiltrados.value.map(c => c.key)
  const nuevos = new Set([...camposSeleccionados.value, ...keysFiltradas])
  camposSeleccionados.value = Array.from(nuevos)
}

const deseleccionarTodos = () => {
  // Remueve solo los campos visibles (filtrados) de los seleccionados
  const keysFiltradas = new Set(camposFiltrados.value.map(c => c.key))
  camposSeleccionados.value = camposSeleccionados.value.filter(
    key => !keysFiltradas.has(key)
  )
}
// === FIN NUEVAS VARIABLES ===

// Si es alquiler muestra un conjunto de columnas
// Si es venta muestra otro más amplio
if (props.sector === 'Alquiler') {
  informacionMostrar.value = [
    { key: 'cod_alquiler', label: 'C. Alquiler' },
    { key: 'folio', label: 'Folio / Empresa' },
    { key: 'direccion', label: 'Dirección' },
    { key: 'zona', label: 'Zona' },
    { key: 'p_d', label: 'P / D' },
    { key: 'dormitorio', label: 'Dorm.' },
    { key: 'cochera', label: 'Cochera' },
    { key: 'inmueble', label: 'Inmueble' },
    { key: 'mascota', label: 'Mascota' },
    { key: 'estado', label: 'Estado' },
    { key: 'precio', label: 'Precio' },
    { key: 'llave', label: 'Llave' },
    { key: 'comentarioLlave', label: 'Comentario Llave' },
    { key: 'cartel', label: 'Cartel' },
    { key: 'comentarioCartel', label: 'Comentario Cartel' },
    { key: 'foto', label: 'Foto' },
    { key: 'video', label: 'Videos' },
    { key: 'documentacion', label: 'Documentacion' },
    { key: 'usuario', label: 'Usuario' },
    { key: 'reel', label: 'Reel' },
    { key: 'flyer', label: 'Flyer' },
    { key: 'captador', label: 'Captador' },
    { key: 'web', label: 'Web' },
    { key: 'autorizacion', label: 'Autorizacion' },
    { key: 'novedades', label: 'Novedades' },
    { key: 'propietario', label: 'Propietario' },
  ]
} else {
  informacionMostrar.value = [
    { key: 'cod_venta', label: 'C. Venta' },
    { key: 'folio', label: 'Folio / Empresa' },
    { key: 'direccion', label: 'Dirección' },
    { key: 'zona', label: 'Zona' },
    { key: 'p_d', label: 'P / D' },
    { key: 'dormitorio', label: 'Dorm.' },
    { key: 'cochera', label: 'Cochera' },
    { key: 'inmueble', label: 'Inmueble' },
    { key: 'estado', label: 'Estado' },
    { key: 'precio', label: 'Precio' },
    { key: 'cartel', label: 'Cartel' },
    { key: 'foto', label: 'Foto' },
    { key: 'video', label: 'Videos' },
    { key: 'documentacion', label: 'Documentacion' },
    { key: 'usuario', label: 'Usuario' },
    { key: 'propietario', label: 'Propietario' },
    { key: 'fecha alta', label: 'Fecha alta' },
    { key: 'clausula venta', label: 'Clausula Venta' },
    { key: 'descripcion', label: 'Descripcion' },
    { key: 'llave', label: 'LLave' },
    { key: 'comentarioLlave', label: 'Comentario Llave' },
    { key: 'autorizacion', label: 'Autorizacion' },
    { key: 'compartida', label: 'Compartida' },
    { key: 'reel', label: 'Reel' },
    { key: 'flyer', label: 'Flyer' },
    { key: 'captador', label: 'Captador' },
    { key: 'zonaprop', label: 'ZonaProp' },
    { key: 'web', label: 'Web' },
    { key: 'vendedor', label: 'Vendedor' },
    { key: 'novedades', label: 'Novedades' },
  ]
}

// Inicializar campos seleccionados
if (props.sector === 'Alquiler') {
  camposSeleccionados.value = [
    'cod_alquiler',
    'direccion',
    'p_d',
    'estado',
    'usuario',
    'folio',
    'propietario',
  ]
}

//Variables para guardar los datos del formulario
const formPropiedades = ref({
  calle: '',
  zona_id: '',
  tipo: '',
  estado_id: '',
  importe_minimo: '',
  importe_maximo: '',
  pertenece: 'listadoPropiedades',
  orden: '',
  informacionMostrar: [],
  sector: props.sector,
  cartel: '',
  llave: '',
  mascota: '',
  autorizacion: '',
  cant_dorm: '',
  captador: '',
})

const formTiempoOfrecimiento = ref({
  orden: 'estado',
  estado_id: '1',
  sector: props.sector,
  pertenece: 'tiempoOfrecimiento',
})

const formPropietarios = ref({
  propietario: '',
  sector: props.sector,
  orden: '',
  pertenece: 'estadoPropietario',
})

const formOfrecimiento = ref({
  fecha_desde: '',
  fecha_hasta: '',
  sector: props.sector,
  pertenece: 'ofrecimientoVenta',
})

const formDevoluciones = ref({
  codigo: '',
  desde: '',
  hasta: '',
  sector: props.sector,
  pertenece: 'devoluciones',
})

const formListadoTasaciones = ref({
  calle: '',
  calle_busqueda: '',
  propietario: '',
  propietario_busqueda: '',
  tipo_inmueble: '',
  tipo_tasacion: '',
  tasador: '',
  tasacion_informada_prop: '',
  fecha_desde: '',
  fecha_hasta: '',
  sector: props.sector,
  pertenece: 'listadoTasaciones',
})

const criteriosListado = ref([])
const criteriosCargando = ref(false)
const criteriosBuscado = ref(false)

const { formatearMonto, actualizarMonto: actualizarMontoInput } = useCurrencyInput()
const actualizarMontoCriterios = (event, campo) => {
  actualizarMontoInput(event, (valor) => {
    formCriterios.value[campo] = valor
  })
}

const formCriterios = ref({
  asesor_id: '',
  estado: '',
  zona_id: '',
  tipo: '',
  cantidad_dormitorios: '',
  precio_minimo: '',
  precio_maximo: '',
  desde: '',
  hasta: '',
  sector: props.sector,
  pertenece: 'criteriosActivos',
})

const formConsultasIngresadas = ref({
  desde: '',
  hasta: '',
  consulta: '',
  asesor: '',
  sector: props.sector,
  pertenece: 'consultasIngresadas',
})

const formConversaciones = ref({
  asesor_id: '',
  sector: props.sector,
  pertenece: 'conversaciones',
})

const formInformeNovedades = ref({
  desde: '',
  hasta: '',
  sector: props.sector,
  pertenece: 'informeNovedades',
})

const cargarTasaciones = async () => {
  try {
    const response = await TasacionesActivas()
    tasaciones.value = response?.data?.data || []
  } catch (error) {
    console.error('Error al cargar tasaciones:', error)
  }
}

const captadoresSector = ref([])

const cargarCaptadoresSector = async () => {
  try {
    const { data } = await ListarCaptadores({ tipo: props.sector === 'Alquiler' ? 'alquiler' : 'venta' })
    captadoresSector.value = (data?.data || []).map((c) => ({ id: c.captador_id, nombre: c.captador }))
  } catch (error) {
    console.error('Error al cargar captadores del sector:', error)
  }
}

// Carga de datos inicial
// cuando carga el componente trae estados, propietarios, permisos y asesores
onMounted(async () => {
  cargarCaptadoresSector()

  try {
    isUserAdmin.value = await isAdmin()
  } catch (error) {
    console.error('Error al verificar admin:', error)
  }

  // 1. Obtener Permisos primero para que la interfaz se habilite rápido
  try {
    if (props.sector === 'Alquiler') {
      const [resPermiso, resPropAlq, resNovedades, resTiempoOfrecimiento] = await Promise.all([
        verificarPermiso('listarPropiedadesAlquiler'),
        verificarPermiso('listarPropietarioAlquiler'),
        verificarPermiso('listarInformeNovedades'),
        verificarPermiso('listarTiempoOfrecimiento'),
      ])
      permiso.value = resPermiso?.data ?? false
      propietariosAlquiler.value = resPropAlq?.data ?? false
      permisoInformeNovedades.value = resNovedades?.data ?? false
      permisoTiempoOfrecimiento.value = resTiempoOfrecimiento?.data ?? false
    } else {
      const [resPermiso, resOfrecimiento, resPropVenta, resDev, resCriterios, resCriteriosActivos, resConversacion, resTasacione] = await Promise.all([
        verificarPermiso('listarPropiedadesVenta'),
        verificarPermiso('listarOfrecimientoVenta'),
        verificarPermiso('listarPropietarioVenta'),
        verificarPermiso('listarDevolucionesVenta'),
        verificarPermiso('listarCriteriosPorFecha'),
        verificarPermiso('listarCriteriosActivos'),
        verificarPermiso('listarConversacionesVenta'),
        verificarPermiso('listarTasaciones'),
      ])
      permiso.value = resPermiso?.data ?? false
      permisoOfrecimiento.value = resOfrecimiento?.data ?? false
      propietariosVenta.value = resPropVenta?.data ?? false
      devolucionesVenta.value = resDev?.data ?? false
      permisoCriteriosPorFecha.value = resCriterios?.data ?? false
      permisoCriteriosActivos.value = resCriteriosActivos?.data ?? false
      permisoConversacion.value = resConversacion?.data ?? false
      permisoTasaciones.value = resTasacione?.data ?? false
    }
  } catch (error) {
    console.error('Error al obtener permisos:', error)
  }

  // 2. Obtener datos de selectores y tablas
  try {
    const [resEstados, resPropietarios, resEstadoVenta, resAsesores] = await Promise.all([
      getEstadoAlquiler(),
      PropietariosActivos(),
      getEstadoVenta(),
      getAsesor(),
    ])

    estados.value = resEstados?.data || []
    estadosVenta.value = resEstadoVenta?.data || []
    propietario.value = resPropietarios?.data || []
    asesores.value = resAsesores?.data || []

    //si el usuario es admin que saque el id_usuario:3 del asesores.value
    if (isUserAdmin.value === false && asesores.value.length > 0) {
      asesores.value = asesores.value.filter(
        (a) =>  a.id_usuario !== 18,
      )
    }
  } catch (error) {
    console.error('Error al cargar datos principales:', error)
  }

  if (props.sector === 'Venta') {
    await cargarTasaciones()
  }
})

// Lógica de búsqueda de propietarios
const buscar = () => {
  const texto = busqueda.value.trim().toLowerCase()
  if (!texto) {
    sugerencias.value = []
    personaSeleccionada.value = null
    formPropietarios.value.propietario = null
    return
  }
  const vistos = new Set()
  sugerencias.value = propietario.value
    .filter((p) => {
      if (vistos.has(p.id)) return false
      vistos.add(p.id)
      return (
        p.apellido?.toLowerCase().includes(texto) ||
        p.nombre?.toLowerCase().includes(texto) ||
        p.documento?.includes(texto)
      )
    })
    .slice(0, 20)
}

const seleccionarPersona = (persona) => {
  personaSeleccionada.value = persona
  busqueda.value = `${persona.apellido}, ${persona.nombre}`
  sugerencias.value = []
  formPropietarios.value.propietario = persona.id
}

// Submits
const submitPropiedadesAlquiler = async () => {
  formPropiedades.value.calle = calleId?.value ?? ''
  formPropiedades.value.zona_id = zonasSeleccionadas?.value ?? []
  formPropiedades.value.tipo = inmueblesSeleccionados?.value ?? []
  formPropiedades.value.informacionMostrar = camposSeleccionados.value

  formActual.value = { ...formPropiedades.value }
  await nextTick()
  listadoPropiedadRef.value?.generarPdf()
}

const submitPropietariosAlquiler = async () => {
  formPropietarios.value.propietario = personaSeleccionada.value?.id ?? null
  formActual.value = { ...formPropietarios.value }
  console.log('Datos enviados al PDF:', formActual.value) // Agregado para que veas en consola que sí se envía
  await nextTick()
  listadoPropiedadRef.value?.generarPdf()
}

const submitOfrecimientoVenta = async () => {
  //datos del form
  //console.log(formOfrecimiento.value)
  formActual.value = formOfrecimiento.value
  await nextTick()
  listadoPropiedadRef.value?.generarPdf()
}

const submitDevoluciones = async () => {
  //console.log(formDevoluciones.value)
  if (
    !formDevoluciones.value.codigo ||
    !formDevoluciones.value.desde ||
    !formDevoluciones.value.hasta
  ) {
    showError('Debe ingresar un codigo o rango de fechas')
    return
  }
  try {
    formActual.value = formDevoluciones.value
    await nextTick()
    listadoPropiedadRef.value?.generarPdf()
  } catch {
    showError('Error al generar PDF en servidor')
  }
}

const submitListadoTasaciones = async () => {
  const { fecha_desde, fecha_hasta } = formListadoTasaciones.value
  if (fecha_desde && fecha_hasta && fecha_desde > fecha_hasta) {
    showError('El rango de fechas es inválido')
    return
  }
  formActual.value = { ...formListadoTasaciones.value }
  await nextTick()
  listadoPropiedadRef.value?.generarPdf()
}

const submitCriteriosActivos = async () => {
  formCriterios.value.zona_id = zonasSeleccionadas?.value ?? []
  formCriterios.value.tipo = inmueblesSeleccionados?.value ?? []

  criteriosCargando.value = true
  try {
    const { data } = await ListarCriteriosActivos({ ...formCriterios.value })
    criteriosListado.value = data?.data || []
  } catch (error) {
    console.error('Error al listar criterios activos:', error)
    criteriosListado.value = []
    showError('Error al obtener los criterios activos')
  } finally {
    criteriosBuscado.value = true
    criteriosCargando.value = false
  }
}

// Limpia los filtros del formulario de criterios activos y oculta los resultados.
const limpiarFiltrosCriterios = () => {
  formCriterios.value = {
    asesor_id: '',
    estado: '',
    zona_id: '',
    tipo: '',
    cantidad_dormitorios: '',
    precio_minimo: '',
    precio_maximo: '',
    desde: '',
    hasta: '',
    sector: props.sector,
    pertenece: 'criteriosActivos',
  }
  zonasSeleccionadas.value = []
  inmueblesSeleccionados.value = []
  criteriosListado.value = []
  criteriosBuscado.value = false
}

const submitListadoCaptadores = async () => {
  captadoresCargando.value = true
  captadorSeleccionado.value = null
  try {
    const { data } = await ListarCaptadores({ tipo: tipoCaptadores.value })
    captadoresListado.value = data?.data || []
  } catch (error) {
    console.error('Error al listar captadores:', error)
    captadoresListado.value = []
    showError('Error al obtener los captadores')
  } finally {
    captadoresBuscado.value = true
    captadoresCargando.value = false
  }
}

const seleccionarCaptador = (captador) => {
  captadorSeleccionado.value = captador
}

const submitConsultasIngresadas = async () => {
  formActual.value = formConsultasIngresadas.value
  if (!formActual.value.consulta) {
    showError('Debe seleccionar un tipo de consulta')
    return
  }
  await nextTick()
  listadoPropiedadRef.value?.generarPdf()
}

const submitConversaciones = async () => {
  formActual.value = formConversaciones.value
  await nextTick()
  listadoPropiedadRef.value?.generarPdf()
}

// Abre el modal con la conversación de un solo criterio (fila de la tabla de criterios activos).
const abrirConversacionCriterio = (fila) => {
  filaConversacionSeleccionada.value = {
    ...fila,
    sector: props.sector,
  }
  mostrarModalConversaciones.value = true
}

const submitTiempoOfrecimiento = async () => {
  formActual.value = formTiempoOfrecimiento.value
  await nextTick()
  listadoPropiedadRef.value?.generarPdf()
}

const submitInformeNovedades = async () => {
  if (!formInformeNovedades.value.desde || !formInformeNovedades.value.hasta) {
    showError('Debe especificar un rango de fechas')
    return
  }
  formActual.value = formInformeNovedades.value
  await nextTick()
  listadoPropiedadRef.value?.generarPdf()
}
</script>
