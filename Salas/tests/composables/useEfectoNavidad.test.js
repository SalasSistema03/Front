import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { defineComponent } from 'vue'
import { mount } from '@vue/test-utils'
import { useEfectoNavidad } from '@/composables/useEfectoNavidad'

describe('useEfectoNavidad', () => {
  let mockCtx
  let rafSpy

  const montarComposable = () => {
    const Comp = defineComponent({
      setup() {
        useEfectoNavidad()
        return () => null
      }
    })
    return mount(Comp)
  }

  beforeEach(() => {
    mockCtx = {
      setTransform: vi.fn(),
      clearRect: vi.fn(),
      save: vi.fn(),
      restore: vi.fn(),
      translate: vi.fn(),
      rotate: vi.fn(),
      scale: vi.fn(),
      beginPath: vi.fn(),
      moveTo: vi.fn(),
      quadraticCurveTo: vi.fn(),
      closePath: vi.fn(),
      fill: vi.fn(),
      stroke: vi.fn(),
      rect: vi.fn(),
      arc: vi.fn()
    }

    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(mockCtx)
    rafSpy = vi.spyOn(window, 'requestAnimationFrame').mockImplementation(() => 1)
    vi.spyOn(window, 'cancelAnimationFrame').mockImplementation(() => {})
  })

  afterEach(() => {
    vi.restoreAllMocks()
    document.querySelectorAll('.efecto-navidad-canvas').forEach((el) => el.remove())
  })

  it('no dispara gorritos cuando Math.random supera la probabilidad', () => {
    vi.spyOn(performance, 'now').mockReturnValue(1000)
    vi.spyOn(Math, 'random').mockReturnValue(0.8)

    const wrapper = montarComposable()
    window.dispatchEvent(new MouseEvent('click', { clientX: 100, clientY: 100 }))

    expect(rafSpy).not.toHaveBeenCalled()
    wrapper.unmount()
  })

  it('dispara gorritos cuando Math.random está dentro de la probabilidad y respeta el cooldown', () => {
    const nowSpy = vi.spyOn(performance, 'now').mockReturnValue(1000)
    vi.spyOn(Math, 'random').mockReturnValue(0.1)

    const wrapper = montarComposable()

    // Primer clic: debe iniciar la animación
    window.dispatchEvent(new MouseEvent('click', { clientX: 100, clientY: 100 }))
    expect(rafSpy).toHaveBeenCalledTimes(1)

    // Segundo clic dentro del cooldown (< 450 ms): no debe volver a disparar
    nowSpy.mockReturnValue(1200)
    window.dispatchEvent(new MouseEvent('click', { clientX: 120, clientY: 120 }))
    expect(rafSpy).toHaveBeenCalledTimes(1)

    wrapper.unmount()
  })
})
