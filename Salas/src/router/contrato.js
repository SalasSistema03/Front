const routesContratos = [
  {
    path: '/contratos_nuevos',
    name: 'contratos_nuevos',
    component: () => import('../views/Contratos/ContratoAlquilerView.vue'),
    meta: {
      requiresAuth: true,
    },
  },
  {
    path: '/contratos_renovaciones',
    name: 'contratos_renovaciones',
    component: () => import('../views/Contratos/Renovaciones/RenovacionesView.vue'),
    meta: {
      requiresAuth: true,
      vistaId: 61,
    },
  },
]

export default routesContratos
