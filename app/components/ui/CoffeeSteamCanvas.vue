<template>
  <canvas
    ref="canvasRef"
    class="pointer-events-none fixed inset-0 z-0 h-full w-full"
    aria-hidden="true"
  />
</template>

<script setup lang="ts">
import { ALTABRUMA_THEME } from '~/theme/altabruma'

interface SteamParticle {
  x: number
  y: number
  vx: number
  vy: number
  radius: number
  growthRate: number
  opacity: number
  maxOpacity: number
  life: number
  maxLife: number
  color: { r: number; g: number; b: number }
  swirlAngle: number
  swirlSpeed: number
  wobbleFreq: number
  wobbleAmp: number
}

const canvasRef = ref<HTMLCanvasElement | null>(null)
let ctx: CanvasRenderingContext2D | null = null
let animationFrameId: number | null = null
let particles: SteamParticle[] = []

// Mouse tracking
let lastMouseX = 0
let lastMouseY = 0
let isFirstMove = true

// Ethereal Coffee Steam Palette desde el tema centralizado
const steamPalette = ALTABRUMA_THEME.steamPalette

function createParticle(
  x: number,
  y: number,
  inheritedVx: number,
  inheritedVy: number,
  tangentX: number,
  tangentY: number
): SteamParticle {
  const color = steamPalette[Math.floor(Math.random() * steamPalette.length)]
  const maxLife = 60 + Math.random() * 45
  // Opacidad balanceada con presencia y suavidad
  const maxOpacity = 0.055 + Math.random() * 0.04
  // Cuerpo del vapor: 10px a 13px iniciales con expansión suave
  const initialRadius = 10 + Math.random() * 3
  const growthRate = 0.55 + Math.random() * 0.45

  // Air curl velocity: combination of movement drag + perpendicular vortex wisp
  const vortexFactor = (Math.random() - 0.5) * 1.3
  const vx = inheritedVx * 0.14 + tangentX * vortexFactor + (Math.random() - 0.5) * 0.7
  // Upward convection (steam rising gently)
  const vy = inheritedVy * 0.14 + tangentY * vortexFactor - 0.7 - Math.random() * 0.85

  return {
    x: x + (Math.random() - 0.5) * 6,
    y: y + (Math.random() - 0.5) * 6,
    vx,
    vy,
    radius: initialRadius,
    growthRate,
    opacity: 0,
    maxOpacity,
    life: 0,
    maxLife,
    color,
    swirlAngle: Math.random() * Math.PI * 2,
    swirlSpeed: (Math.random() - 0.5) * 0.03,
    wobbleFreq: 0.04 + Math.random() * 0.04,
    wobbleAmp: 0.35 + Math.random() * 0.45,
  }
}

function spawnSteamAt(
  x: number,
  y: number,
  vx: number,
  vy: number,
  tangentX: number,
  tangentY: number,
  count: number
) {
  if (particles.length > 400) return

  for (let i = 0; i < count; i++) {
    particles.push(createParticle(x, y, vx, vy, tangentX, tangentY))
  }

  if (!animationFrameId) {
    animationFrameId = requestAnimationFrame(render)
  }
}

function handleMouseMove(e: MouseEvent) {
  const currentX = e.clientX
  const currentY = e.clientY

  if (isFirstMove) {
    lastMouseX = currentX
    lastMouseY = currentY
    isFirstMove = false
    spawnSteamAt(currentX, currentY, 0, 0, 0, 0, 3)
    return
  }

  const dx = currentX - lastMouseX
  const dy = currentY - lastMouseY
  const dist = Math.hypot(dx, dy)

  if (dist < 1.5) return

  // Perpendicular unit vector to create curling wisps around cursor path
  const normalX = -dy / dist
  const normalY = dx / dist

  // Smooth interpolation steps so fast mouse movements leave a continuous silky ribbon
  const steps = Math.min(Math.max(Math.floor(dist / 8), 1), 10)
  const countPerStep = dist > 35 ? 2 : 1

  for (let i = 1; i <= steps; i++) {
    const t = i / steps
    const interpX = lastMouseX + dx * t
    const interpY = lastMouseY + dy * t
    spawnSteamAt(interpX, interpY, dx, dy, normalX, normalY, countPerStep)
  }

  lastMouseX = currentX
  lastMouseY = currentY
}

function render() {
  if (!ctx || !canvasRef.value) {
    animationFrameId = null
    return
  }

  // Clear full logical canvas
  const w = window.innerWidth
  const h = window.innerHeight
  ctx.clearRect(0, 0, w, h)

  // Use 'lighter' blend for silky, glowing, layered ethereal smoke
  ctx.globalCompositeOperation = 'lighter'

  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i]
    p.life++

    if (p.life >= p.maxLife) {
      particles.splice(i, 1)
      continue
    }

    const progress = p.life / p.maxLife

    // Fluid aerodynamics: turbulence wobble and upward thermal drift
    const wobble = Math.sin(p.life * p.wobbleFreq + p.swirlAngle) * p.wobbleAmp
    p.x += p.vx + wobble
    p.y += p.vy

    // Upward buoyancy & air resistance
    p.vy -= 0.025
    p.vx *= 0.965
    p.vy *= 0.975

    // Delicate expansion as steam disperses into the air
    p.radius += p.growthRate
    p.growthRate *= 0.98

    // Smooth bell-curve alpha fade (gentle birth -> soft presence -> dissolution)
    let currentAlpha: number
    if (progress < 0.25) {
      currentAlpha = (progress / 0.25) * p.maxOpacity
    } else {
      currentAlpha = (1 - (progress - 0.25) / 0.75) * p.maxOpacity
    }

    // Soft feathered radial gradient mimicking natural vapor
    const rad = Math.max(p.radius, 1)
    const gradient = ctx.createRadialGradient(
      p.x,
      p.y,
      0,
      p.x,
      p.y,
      rad
    )

    const { r, g, b } = p.color
    gradient.addColorStop(0, `rgba(${r}, ${g}, ${b}, ${currentAlpha * 0.85})`)
    gradient.addColorStop(0.3, `rgba(${r}, ${g}, ${b}, ${currentAlpha * 0.45})`)
    gradient.addColorStop(0.65, `rgba(${r}, ${g}, ${b}, ${currentAlpha * 0.15})`)
    gradient.addColorStop(1, `rgba(${r}, ${g}, ${b}, 0)`)

    ctx.fillStyle = gradient
    ctx.beginPath()
    ctx.arc(p.x, p.y, rad, 0, Math.PI * 2)
    ctx.fill()
  }

  ctx.globalCompositeOperation = 'source-over'

  if (particles.length > 0) {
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

  // Set internal buffer size multiplied by Device Pixel Ratio (Retina)
  canvas.width = Math.floor(w * dpr)
  canvas.height = Math.floor(h * dpr)

  // Explicit CSS display size
  canvas.style.width = `${w}px`
  canvas.style.height = `${h}px`

  // Scale context to match logical coordinate space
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
