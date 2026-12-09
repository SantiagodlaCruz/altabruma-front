<template>
  <canvas
    ref="canvasRef"
    class="pointer-events-none fixed inset-0 z-0 h-full w-full"
    aria-hidden="true"
  />
</template>

<script setup lang="ts">
interface EmberParticle {
  x: number
  y: number
  vx: number
  vy: number
  size: number
  color: string
  alpha: number
  maxAlpha: number
  life: number
  maxLife: number
  twinkleSpeed: number
  twinklePhase: number
  isSpark: boolean
}

const canvasRef = ref<HTMLCanvasElement | null>(null)
let ctx: CanvasRenderingContext2D | null = null
let animationFrameId: number | null = null
let particles: EmberParticle[] = []

// Mouse tracking
let mouseX = -9999
let mouseY = -9999
let targetMouseX = -9999
let targetMouseY = -9999
let lastMouseX = 0
let lastMouseY = 0
let isFirstMove = true

// Paleta de brasas de tueste y polvo de aroma dorado de Altabruma
const emberColors = [
  '208, 172, 84',  // Oro Altabruma (#D0AC54)
  '223, 191, 107', // Oro brillante (#DFBF6B)
  '245, 230, 190', // Destello champaña
  '177, 147, 74',  // Ámbar tostado (#B1934A)
  '255, 248, 230', // Blanco cálido incandescente
]

function createParticle(x: number, y: number, vx: number, vy: number): EmberParticle {
  const color = emberColors[Math.floor(Math.random() * emberColors.length)]
  const isSpark = Math.random() < 0.25 // 25% de las partículas son micro-destellos de 4 puntas
  const size = isSpark ? 2.5 + Math.random() * 2.0 : 1.0 + Math.random() * 2.2

  const maxLife = 50 + Math.random() * 45
  const angle = Math.random() * Math.PI * 2
  const speed = 0.5 + Math.random() * 2.2

  return {
    x: x + (Math.random() - 0.5) * 8,
    y: y + (Math.random() - 0.5) * 8,
    vx: vx * 0.16 + Math.cos(angle) * speed,
    vy: vy * 0.16 + Math.sin(angle) * speed - 0.65 - Math.random() * 0.8, // Ascenso suave como brasa
    size,
    color,
    alpha: 0,
    maxAlpha: 0.65 + Math.random() * 0.35,
    life: 0,
    maxLife,
    twinkleSpeed: 0.08 + Math.random() * 0.12,
    twinklePhase: Math.random() * Math.PI * 2,
    isSpark,
  }
}

function spawnEmbers(x: number, y: number, vx: number, vy: number, count: number) {
  if (particles.length > 200) return

  for (let i = 0; i < count; i++) {
    particles.push(createParticle(x, y, vx, vy))
  }

  if (!animationFrameId) {
    animationFrameId = requestAnimationFrame(render)
  }
}

function handleMouseMove(e: MouseEvent) {
  targetMouseX = e.clientX
  targetMouseY = e.clientY

  if (isFirstMove) {
    lastMouseX = targetMouseX
    lastMouseY = targetMouseY
    mouseX = targetMouseX
    mouseY = targetMouseY
    isFirstMove = false
    spawnEmbers(targetMouseX, targetMouseY, 0, 0, 3)
    return
  }

  const dx = targetMouseX - lastMouseX
  const dy = targetMouseY - lastMouseY
  const dist = Math.hypot(dx, dy)

  // Desprender chispas con fluidez según la velocidad del ratón
  const count = dist > 40 ? 3 : dist > 15 ? 2 : 1
  spawnEmbers(targetMouseX, targetMouseY, dx, dy, count)

  lastMouseX = targetMouseX
  lastMouseY = targetMouseY
}

function render() {
  if (!ctx || !canvasRef.value) {
    animationFrameId = null
    return
  }

  const w = window.innerWidth
  const h = window.innerHeight
  ctx.clearRect(0, 0, w, h)

  // Suave seguimiento del aura luminosa del cursor
  mouseX += (targetMouseX - mouseX) * 0.14
  mouseY += (targetMouseY - mouseY) * 0.14

  // 1. Resplandor etéreo sutil bajo el cursor (Aura de luz dorada líquida)
  if (targetMouseX > 0 && targetMouseY > 0) {
    const auraRadius = 140
    const aura = ctx.createRadialGradient(mouseX, mouseY, 0, mouseX, mouseY, auraRadius)
    aura.addColorStop(0, 'rgba(208, 172, 84, 0.08)')
    aura.addColorStop(0.5, 'rgba(208, 172, 84, 0.025)')
    aura.addColorStop(1, 'rgba(208, 172, 84, 0)')

    ctx.fillStyle = aura
    ctx.beginPath()
    ctx.arc(mouseX, mouseY, auraRadius, 0, Math.PI * 2)
    ctx.fill()
  }

  // 2. Partículas y chispas incandescentes
  ctx.globalCompositeOperation = 'lighter'

  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i]
    p.life++

    if (p.life >= p.maxLife) {
      particles.splice(i, 1)
      continue
    }

    const progress = p.life / p.maxLife

    // Física de flotación
    p.vy -= 0.015 // Ascenso térmico
    p.vx *= 0.965
    p.vy *= 0.965
    p.x += p.vx
    p.y += p.vy

    // Centelleo orgánico
    p.twinklePhase += p.twinkleSpeed
    const twinkle = Math.sin(p.twinklePhase) * 0.25 + 0.75

    // Desvanecimiento suave
    let currentAlpha: number
    if (progress < 0.2) {
      currentAlpha = (progress / 0.2) * p.maxAlpha
    } else {
      currentAlpha = (1 - (progress - 0.2) / 0.8) * p.maxAlpha
    }
    currentAlpha *= twinkle

    ctx.save()
    ctx.translate(p.x, p.y)

    // Halo luminoso alrededor de la chispa
    ctx.shadowColor = `rgba(${p.color}, 0.8)`
    ctx.shadowBlur = 8

    if (p.isSpark) {
      // Dibujar destello en cruz de 4 puntas
      ctx.fillStyle = `rgba(${p.color}, ${currentAlpha})`
      ctx.beginPath()
      const s = p.size * 1.6
      ctx.moveTo(0, -s)
      ctx.quadraticCurveTo(0, 0, s, 0)
      ctx.quadraticCurveTo(0, 0, 0, s)
      ctx.quadraticCurveTo(0, 0, -s, 0)
      ctx.quadraticCurveTo(0, 0, 0, -s)
      ctx.fill()
    } else {
      // Micro-punto de brasa redondeado
      ctx.fillStyle = `rgba(${p.color}, ${currentAlpha})`
      ctx.beginPath()
      ctx.arc(0, 0, p.size, 0, Math.PI * 2)
      ctx.fill()
    }

    ctx.restore()
  }

  ctx.globalCompositeOperation = 'source-over'

  if (particles.length > 0 || (targetMouseX > 0 && Math.hypot(targetMouseX - mouseX, targetMouseY - mouseY) > 1)) {
    animationFrameId = requestAnimationFrame(render)
  } else {
    animationFrameId = null
  }
}

function updateCanvasResolution() {
  if (!canvasRef.value) return
  const canvas = canvasRef.value
  const dpr = window.devicePixelRatio || 1
  const w = window.innerWidth
  const h = window.innerHeight

  canvas.width = Math.floor(w * dpr)
  canvas.height = Math.floor(h * dpr)
  canvas.style.width = `${w}px`
  canvas.style.height = `${h}px`

  if (ctx) {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
  }
}

onMounted(() => {
  if (!canvasRef.value) return
  ctx = canvasRef.value.getContext('2d')
  updateCanvasResolution()

  window.addEventListener('resize', updateCanvasResolution, { passive: true })
  window.addEventListener('mousemove', handleMouseMove, { passive: true })
})

onUnmounted(() => {
  if (animationFrameId) {
    cancelAnimationFrame(animationFrameId)
    animationFrameId = null
  }
  window.removeEventListener('resize', updateCanvasResolution)
  window.removeEventListener('mousemove', handleMouseMove)
  particles = []
})
</script>

