<template>
  <canvas
    ref="canvasRef"
    class="pointer-events-none fixed inset-0 z-0 h-full w-full"
    aria-hidden="true"
  />
</template>

<script setup lang="ts">
interface CoffeeBean {
  x: number
  y: number
  vx: number
  vy: number
  rx: number // radio horizontal
  ry: number // radio vertical
  rotation: number // rotación 2D plana
  rotationSpeed: number
  rollAngle: number // ángulo de volteo 3D
  rollSpeed: number
  life: number
  maxLife: number
  opacity: number
  maxOpacity: number
  style: 'gold' | 'roasted' | 'amber'
  chaffParticles?: { x: number; y: number; vx: number; vy: number; size: number; alpha: number }[]
}

const canvasRef = ref<HTMLCanvasElement | null>(null)
let ctx: CanvasRenderingContext2D | null = null
let animationFrameId: number | null = null
let beans: CoffeeBean[] = []

// Mouse tracking
let lastMouseX = 0
let lastMouseY = 0
let isFirstMove = true
let distanceAccumulator = 0

function createBean(x: number, y: number, inheritedVx: number, inheritedVy: number): CoffeeBean {
  // Dimensiones estilizadas de grano de especialidad
  const sizeMultiplier = 0.75 + Math.random() * 0.45
  const rx = 6.5 * sizeMultiplier
  const ry = 10.5 * sizeMultiplier

  // Estilos: Oro oficial Altabruma, Tostado intenso con cleft dorado, o Ámbar miel
  const styleTypes: ('gold' | 'roasted' | 'amber')[] = ['gold', 'roasted', 'gold', 'amber']
  const style = styleTypes[Math.floor(Math.random() * styleTypes.length)]

  // Impulso físico heredado del cursor + dispersión suave
  const angle = Math.random() * Math.PI * 2
  const speed = 0.8 + Math.random() * 1.8
  const vx = inheritedVx * 0.18 + Math.cos(angle) * speed
  const vy = inheritedVy * 0.18 + Math.sin(angle) * speed - 0.8 // Ligera elevación inicial

  const maxLife = 90 + Math.random() * 60 // ~2 a 2.5 segundos de vida

  // Pequeñas chispas doradas que acompañan al grano
  const chaffCount = Math.floor(Math.random() * 3)
  const chaffParticles = []
  for (let c = 0; c < chaffCount; c++) {
    chaffParticles.push({
      x: (Math.random() - 0.5) * 8,
      y: (Math.random() - 0.5) * 8,
      vx: (Math.random() - 0.5) * 0.8,
      vy: -0.3 - Math.random() * 0.6,
      size: 0.8 + Math.random() * 1.4,
      alpha: 0.4 + Math.random() * 0.5,
    })
  }

  return {
    x: x + (Math.random() - 0.5) * 10,
    y: y + (Math.random() - 0.5) * 10,
    vx,
    vy,
    rx,
    ry,
    rotation: Math.random() * Math.PI * 2,
    rotationSpeed: (Math.random() - 0.5) * 0.06,
    rollAngle: Math.random() * Math.PI * 2,
    rollSpeed: (Math.random() - 0.5) * 0.08, // Velocidad de volteo 3D
    life: 0,
    maxLife,
    opacity: 0,
    maxOpacity: 0.85 + Math.random() * 0.15,
    style,
    chaffParticles,
  }
}

function spawnBean(x: number, y: number, vx: number, vy: number) {
  if (beans.length > 55) return // Limitar para que no sobrecargue la pantalla

  beans.push(createBean(x, y, vx, vy))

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
    spawnBean(currentX, currentY, 0, 0)
    return
  }

  const dx = currentX - lastMouseX
  const dy = currentY - lastMouseY
  const dist = Math.hypot(dx, dy)

  distanceAccumulator += dist

  // Desprender un grano cada ~22px de recorrido del cursor
  const spawnThreshold = 22
  if (distanceAccumulator >= spawnThreshold) {
    const spawns = Math.min(Math.floor(distanceAccumulator / spawnThreshold), 3)
    distanceAccumulator %= spawnThreshold

    for (let i = 0; i < spawns; i++) {
      const t = (i + 1) / (spawns + 1)
      const interpX = lastMouseX + dx * t
      const interpY = lastMouseY + dy * t
      spawnBean(interpX, interpY, dx * 0.2, dy * 0.2)
    }
  }

  lastMouseX = currentX
  lastMouseY = currentY
}

function render() {
  if (!ctx || !canvasRef.value) {
    animationFrameId = null
    return
  }

  const w = window.innerWidth
  const h = window.innerHeight
  ctx.clearRect(0, 0, w, h)

  for (let i = beans.length - 1; i >= 0; i--) {
    const b = beans[i]
    b.life++

    if (b.life >= b.maxLife) {
      beans.splice(i, 1)
      continue
    }

    const progress = b.life / b.maxLife

    // Física: inercia, suave gravedad y resistencia al aire
    b.vy += 0.045 // Gravedad suave
    b.vx *= 0.985 // Fricción del aire
    b.vy *= 0.985
    b.x += b.vx
    b.y += b.vy

    // Rotaciones
    b.rotation += b.rotationSpeed
    b.rollAngle += b.rollSpeed

    // Curva de opacidad (aparición suave, vuelo visible, fade-out gradual)
    if (progress < 0.15) {
      b.opacity = (progress / 0.15) * b.maxOpacity
    } else if (progress > 0.65) {
      b.opacity = (1 - (progress - 0.65) / 0.35) * b.maxOpacity
    } else {
      b.opacity = b.maxOpacity
    }

    // Dibujar micro-chaffs que acompañan al grano
    if (b.chaffParticles) {
      for (const cp of b.chaffParticles) {
        cp.x += cp.vx
        cp.y += cp.vy
        ctx.fillStyle = `rgba(208, 172, 84, ${cp.alpha * b.opacity * 0.7})`
        ctx.beginPath()
        ctx.arc(b.x + cp.x, b.y + cp.y, cp.size, 0, Math.PI * 2)
        ctx.fill()
      }
    }

    // Dibujo del grano con efecto 3D
    ctx.save()
    ctx.translate(b.x, b.y)
    ctx.rotate(b.rotation)

    // Volteo 3D sobre el eje transversal
    const rollScale = Math.cos(b.rollAngle)
    const absRoll = Math.abs(rollScale)
    ctx.scale(rollScale || 0.05, 1)

    // Sombra sutil del grano
    ctx.shadowColor = 'rgba(0, 0, 0, 0.45)'
    ctx.shadowBlur = 6
    ctx.shadowOffsetY = 3

    // Paletas según el tipo de grano
    let bodyFill: string
    let strokeColor: string
    let cleftColor: string

    if (b.style === 'gold') {
      // Grano dorado de altura Altabruma (#D0AC54)
      bodyFill = `rgba(208, 172, 84, ${b.opacity * 0.95})`
      strokeColor = `rgba(223, 191, 107, ${b.opacity})`
      cleftColor = `rgba(23, 22, 23, ${b.opacity * 0.9})`
    } else if (b.style === 'amber') {
      // Grano miel / tueste medio
      bodyFill = `rgba(185, 145, 80, ${b.opacity * 0.95})`
      strokeColor = `rgba(208, 172, 84, ${b.opacity * 0.8})`
      cleftColor = `rgba(30, 25, 22, ${b.opacity * 0.9})`
    } else {
      // Grano café tostado oscuro con destello dorado
      bodyFill = `rgba(36, 30, 27, ${b.opacity * 0.95})`
      strokeColor = `rgba(208, 172, 84, ${b.opacity * 0.65})`
      cleftColor = `rgba(208, 172, 84, ${b.opacity * 0.85})`
    }

    // 1. Cuerpo ovalado del grano de café con puntas ligeramente ahusadas
    ctx.beginPath()
    ctx.ellipse(0, 0, b.rx, b.ry, 0, 0, Math.PI * 2)
    ctx.fillStyle = bodyFill
    ctx.fill()
    ctx.lineWidth = 1.0
    ctx.strokeStyle = strokeColor
    ctx.stroke()

    // 2. Hendidura característica central en "S" (Cleft del grano)
    if (absRoll > 0.25) {
      ctx.shadowColor = 'transparent' // Quitar sombra al cleft
      ctx.beginPath()
      const cleftLength = b.ry * 0.72
      const curveOffset = b.rx * 0.32 * Math.sign(rollScale)

      ctx.moveTo(0, -cleftLength)
      ctx.bezierCurveTo(
        -curveOffset,
        -cleftLength * 0.35,
        curveOffset,
        cleftLength * 0.35,
        0,
        cleftLength
      )
      ctx.strokeStyle = cleftColor
      ctx.lineWidth = 1.3
      ctx.stroke()
    }

    ctx.restore()
  }

  if (beans.length > 0) {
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
  beans = []
})
</script>

