// Host que sirve /imagenes, /documentos e /inventario (alias de Apache).
// Definir VITE_IMAGENES_URL en Front/Salas/.env para cambiarlo sin tocar código.
const BASE = import.meta.env.VITE_IMAGENES_URL || 'http://10.10.10.191'

// Las fotos de tasaciones (/tasaciones, contenedor 10.10.10.156) pueden servirse
// desde otro host (alias local) con VITE_TASACIONES_IMAGENES_URL; por defecto usan BASE.
const BASE_TASACIONES = import.meta.env.VITE_TASACIONES_IMAGENES_URL || BASE

export const urlImagen = (ruta) =>
  `${String(ruta).startsWith('/tasaciones/') ? BASE_TASACIONES : BASE}${ruta}`
