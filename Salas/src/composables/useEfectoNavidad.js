import { onBeforeUnmount, onMounted } from 'vue'

const MAX_GORRITOS = 500
const PROBABILIDAD_DISPARO = 0.50
const COOLDOWN_MS = 450

/**
 * Efecto navideño global: al hacer clic en cualquier parte de la pantalla
 * salen disparados gorritos de Papá Noel desde el punto del clic.
 *
 * Crea un canvas fijo sobre la aplicación (sin capturar clics) y anima las
 * partículas con físicas simples de gravedad y desvanecimiento. El bucle de
 * animación solo corre mientras hay gorritos visibles.
 */
export const useEfectoNavidad = () => {
  let canvas = null
  let ctx = null
  let frameId = null
  let gorritos = []
  let ancho = 0
  let alto = 0
  let tiempoAnterior = 0
  let ultimoDisparo = 0

  /**
   * Ajusta el tamaño del canvas al viewport y a la densidad de píxeles.
   */
  const ajustarTamano = () => {
    if (!canvas || !ctx) return
    const dpr = window.devicePixelRatio || 1
    ancho = window.innerWidth
    alto = window.innerHeight
    canvas.width = Math.floor(ancho * dpr)
    canvas.height = Math.floor(alto * dpr)
    canvas.style.width = `${ancho}px`
    canvas.style.height = `${alto}px`
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
  }

  /**
   * Genera un gorrito con velocidad y dirección aleatorias orientadas hacia
   * arriba para simular el disparo desde el clic.
   *
   * @param {number} x Coordenada horizontal del clic en píxeles CSS.
   * @param {number} y Coordenada vertical del clic en píxeles CSS.
   * @returns {object} Partícula con posición, velocidad y tiempo de vida.
   */
  const crearGorrito = (x, y) => {
    const angulo = -Math.PI / 2 + (Math.random() - 0.5) * Math.PI * 0.9
    const velocidad = 180 + Math.random() * 320
    return {
      x,
      y,
      vx: Math.cos(angulo) * velocidad,
      vy: Math.sin(angulo) * velocidad,
      tamano: 10 + Math.random() * 8,
      rotacion: Math.random() * Math.PI * 2,
      giro: (Math.random() - 0.5) * 8,
      balanceo: Math.random() * Math.PI * 2,
      balanceoVelocidad: 2 + Math.random() * 3,
      vida: 0,
      duracion: 900 + Math.random() * 900
    }
  }

  /**
   * Dibuja un gorrito de Papá Noel: gorro rojo con borde oscuro para
   * contrastar sobre fondos claros, pretina y pompón blancos.
   *
   * @param {object} gorrito Partícula a dibujar.
   * @param {number} alfa Opacidad entre 0 y 1.
   */
  const dibujarGorrito = (gorrito, alfa) => {
    const escala = gorrito.tamano / 16
    ctx.save()
    ctx.translate(gorrito.x, gorrito.y)
    ctx.rotate(gorrito.rotacion)
    ctx.scale(escala, escala)
    ctx.globalAlpha = alfa
    ctx.lineJoin = 'round'
    ctx.lineCap = 'round'

    // Gorro rojo inclinado hacia la derecha
    ctx.beginPath()
    ctx.moveTo(-8, 0)
    ctx.quadraticCurveTo(-2, -12, 8, -16)
    ctx.quadraticCurveTo(4, -7, 8, 0)
    ctx.closePath()
    ctx.fillStyle = '#d32f2f'
    ctx.fill()
    ctx.strokeStyle = '#7f1010'
    ctx.lineWidth = 1.2
    ctx.stroke()

    // Pretina blanca con contorno gris para que se distinga sobre blanco
    ctx.beginPath()
    ctx.rect(-10, -2, 20, 6)
    ctx.fillStyle = '#ffffff'
    ctx.fill()
    ctx.strokeStyle = '#9e9e9e'
    ctx.lineWidth = 0.9
    ctx.stroke()

    // Pompón en la punta
    ctx.beginPath()
    ctx.arc(8, -16, 3.4, 0, Math.PI * 2)
    ctx.fillStyle = '#ffffff'
    ctx.fill()
    ctx.strokeStyle = '#9e9e9e'
    ctx.lineWidth = 0.9
    ctx.stroke()

    ctx.restore()
  }

  /**
   * Avanza la simulación un fotograma y vuelve a solicitar el siguiente
   * mientras queden gorritos activos.
   *
   * @param {number} tiempo Marca de tiempo del fotograma en milisegundos.
   */
  const animar = (tiempo) => {
    const delta = Math.min((tiempo - tiempoAnterior) / 1000, 0.05)
    tiempoAnterior = tiempo

    ctx.clearRect(0, 0, ancho, alto)

    gorritos = gorritos.filter((gorrito) => {
      gorrito.vida += delta * 1000
      if (gorrito.vida >= gorrito.duracion) return false

      gorrito.vy += 420 * delta
      gorrito.vx *= 1 - 0.6 * delta
      gorrito.balanceo += gorrito.balanceoVelocidad * delta
      gorrito.x += (gorrito.vx + Math.cos(gorrito.balanceo) * 40) * delta
      gorrito.y += gorrito.vy * delta
      gorrito.rotacion += gorrito.giro * delta

      if (gorrito.y > alto + 30) return false

      const alfa = Math.max(0, 1 - gorrito.vida / gorrito.duracion)
      dibujarGorrito(gorrito, alfa)
      return true
    })

    if (gorritos.length > 0) {
      frameId = requestAnimationFrame(animar)
    } else {
      frameId = null
      ctx.clearRect(0, 0, ancho, alto)
    }
  }

  /**
   * Inicia el bucle de animación si no está activo.
   */
  const iniciarBucle = () => {
    if (frameId !== null) return
    tiempoAnterior = performance.now()
    frameId = requestAnimationFrame(animar)
  }

  /**
   * Dispara una ráfaga de gorritos desde la posición del clic y arranca la
   * animación. Si se supera el máximo de partículas se descartan las más
   * antiguas para no degradar el rendimiento.
   *
   * @param {MouseEvent} event Evento de clic del usuario.
   */
  const manejarClic = (event) => {
    const ahora = performance.now()
    if (ahora - ultimoDisparo < COOLDOWN_MS) return
    if (Math.random() >= PROBABILIDAD_DISPARO) return

    ultimoDisparo = ahora
    const cantidad = 1 + Math.floor(Math.random() * 3)
    for (let i = 0; i < cantidad; i++) {
      gorritos.push(crearGorrito(event.clientX, event.clientY))
    }
    if (gorritos.length > MAX_GORRITOS) {
      gorritos.splice(0, gorritos.length - MAX_GORRITOS)
    }
    iniciarBucle()
  }

  onMounted(() => {
    // Se respeta la preferencia del sistema de reducir animaciones.
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return

    canvas = document.createElement('canvas')
    canvas.className = 'efecto-navidad-canvas'
    canvas.setAttribute('aria-hidden', 'true')
    document.body.appendChild(canvas)
    ctx = canvas.getContext('2d')
    if (!ctx) {
      canvas.remove()
      canvas = null
      return
    }

    ajustarTamano()
    window.addEventListener('resize', ajustarTamano)
    // Fase de captura para que el efecto funcione aunque un componente
    // detenga la propagación del clic.
    window.addEventListener('click', manejarClic, true)
  })

  onBeforeUnmount(() => {
    window.removeEventListener('resize', ajustarTamano)
    window.removeEventListener('click', manejarClic, true)
    if (frameId !== null) cancelAnimationFrame(frameId)
    frameId = null
    gorritos = []
    if (canvas) {
      canvas.remove()
      canvas = null
    }
    ctx = null
  })
}
