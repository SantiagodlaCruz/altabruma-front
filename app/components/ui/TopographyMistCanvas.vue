<template>
  <canvas
    ref="canvasRef"
    class="pointer-events-none fixed inset-0 z-0 h-full w-full"
    aria-hidden="true"
  />
</template>

<script setup lang="ts">
interface ContourPoint {
  baseX: number
  baseY: number
  currentX: number
  currentY: number
  vx: number
  vy: number
}

interface ContourLine {
  altitude: number
  color: string
  points: ContourPoint[]
  wavePhase: number
  waveSpeed: number
  waveFreq: number
  waveAmp: number
  highlight: number
}

interface DewParticle {
  x: number
  y: number
  vx: number
  vy: number
  size: number
  alpha: number
  maxAlpha: number
  pulseSpeed: number
  pulsePhase: number
}

const canvasRef = ref<HTMLCanvasElement | null>(null)
let ctx: CanvasRenderingContext2D | null = null
let animationFrameId: number | null = null

// Mouse state
let mouseX = -9999
let mouseY = -9999
let targetMouseX = -9999
let targetMouseY = -9999
let mouseVelocity = 0
let lastMouseX = -9999
let lastMouseY = -9999
let lastMouseMoveTime = 0

// Contour data
let contourLines: ContourLine[] = []
let dewParticles: DewParticle[] = []
let time = 0

const TOTAL_LINES = 16
const POINTS_PER_LINE = 42

function initContourLines(width: number, height: number) {
  contourLines = []
  const spacing = height / (TOTAL_LINES + 1)

  for (let i = 0; i < TOTAL_LINES; i++) {
    const baseY = spacing * (i + 1)
    const altitude = 1200 + Math.round((i / (TOTAL_LINES - 1)) * 300) // 1,200m a 1,500m
    const points: ContourPoint[] = []

    const stepX = width / (POINTS_PER_LINE - 1)
    for (let j = 0; j < POINTS_PER_LINE; j++) {
      const baseX = j * stepX
      points.push({
        baseX,
        baseY,
        currentX: baseX,
        currentY: baseY,
        vx: 0,
        vy: 0,
      })
    }

    // Alternar sutilmente entre Oro Altabruma (#D0AC54) y Plata (#C8C6C5)
    const isGold = i % 3 !== 0
    const color = isGold ? '208, 172, 84' : '200, 198, 197'

    contourLines.push({
      altitude,
      color,
      points,
      wavePhase: Math.random() * Math.PI * 2,
      waveSpeed: 0.008 + Math.random() * 0.006,
      waveFreq: 0.0025 + (i % 4) * 0.0008,
      waveAmp: 12 + (i % 5) * 4,
      highlight: 0,
    })
  }

  // Inicializar micro-partículas de bruma de altura
  dewParticles = []
  const count = Math.min(Math.floor((width * height) / 35000), 40)
  for (let k = 0; k < count; k++) {
    dewParticles.push({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.25,
      vy: -0.15 - Math.random() * 0.25, // Ascendiendo suavemente
      size: 1 + Math.random() * 2,
      alpha: 0,
      maxAlpha: 0.2 + Math.random() * 0.35,
      pulseSpeed: 0.02 + Math.random() * 0.03,
      pulsePhase: Math.random() * Math.PI * 2,
    })
  }
}

function handleMouseMove(e: MouseEvent) {
  targetMouseX = e.clientX
  targetMouseY = e.clientY

  const now = performance.now()
  if (lastMouseMoveTime > 0) {
    const dt = Math.max(now - lastMouseMoveTime, 1)
    const dist = Math.hypot(targetMouseX - lastMouseX, targetMouseY - lastMouseY)
    mouseVelocity = Math.min(dist / dt, 5)
  }

  lastMouseX = targetMouseX
  lastMouseY = targetMouseY
  lastMouseMoveTime = now

  if (mouseX < -1000) {
    mouseX = targetMouseX
    mouseY = targetMouseY
  }
}

function handleMouseLeave() {
  targetMouseX = -9999
  targetMouseY = -9999
}

function render() {
  if (!ctx || !canvasRef.value) {
    animationFrameId = null
    return
  }

  const w = window.innerWidth
  const h = window.innerHeight
  ctx.clearRect(0, 0, w, h)

  time += 1

  // Suavizado del cursor (lerp)
  mouseX += (targetMouseX - mouseX) * 0.12
  mouseY += (targetMouseY - mouseY) * 0.12

  const cursorRadius = 160 + mouseVelocity * 20
  const cursorActive = mouseX > -500 && mouseY > -500

  // 1. Renderizar partículas de bruma de montaña
  ctx.save()
  for (const p of dewParticles) {
    p.pulsePhase += p.pulseSpeed
    p.alpha = (Math.sin(p.pulsePhase) * 0.5 + 0.5) * p.maxAlpha

    p.x += p.vx
    p.y += p.vy

    if (p.y < -10) {
      p.y = h + 10
      p.x = Math.random() * w
    }
    if (p.x < -10) p.x = w + 10
    if (p.x > w + 10) p.x = -10

    // Reacción al cursor (ligera repulsión)
    if (cursorActive) {
      const dx = p.x - mouseX
      const dy = p.y - mouseY
      const d = Math.hypot(dx, dy)
      if (d < 100 && d > 1) {
        const force = (1 - d / 100) * 0.8
        p.x += (dx / d) * force * 3
        p.y += (dy / d) * force * 3
      }
    }

    ctx.fillStyle = `rgba(208, 172, 84, ${p.alpha})`
    ctx.beginPath()
    ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2)
    ctx.fill()
  }
  ctx.restore()

  // 2. Renderizar Curvas Topográficas de Nivel
  for (let l = 0; l < contourLines.length; l++) {
    const line = contourLines[l]
    line.wavePhase += line.waveSpeed

    let lineDistToMouse = 9999

    for (let pIdx = 0; pIdx < line.points.length; pIdx++) {
      const pt = line.points[pIdx]

      // Ondulación natural de relieve montañoso (doble armónico seno)
      const mountainWave =
        Math.sin(pt.baseX * line.waveFreq + line.wavePhase + time * 0.015) *
          line.waveAmp +
        Math.cos(pt.baseX * 0.005 + line.wavePhase * 0.5) * 6

      const targetY = pt.baseY + mountainWave

      // Interacción física con el cursor: las curvas se apartan suavemente como neblina
      if (cursorActive) {
        const dx = pt.currentX - mouseX
        const dy = pt.currentY - mouseY
        const dist = Math.hypot(dx, dy)

        if (dist < lineDistToMouse) {
          lineDistToMouse = dist
        }

        if (dist < cursorRadius && dist > 0) {
          const proximity = 1 - dist / cursorRadius
          // Deformación gaussiana suave
          const pushForce = Math.pow(proximity, 2) * 55

          const normalX = dx / dist
          const normalY = dy / dist

          pt.vx += normalX * pushForce * 0.08
          pt.vy += normalY * pushForce * 0.08
        }
      }

      // Amortiguación elástica hacia el relieve base (muelle con fricción)
      const springK = 0.035
      const damping = 0.86

      const diffY = targetY - pt.currentY
      const diffX = pt.baseX - pt.currentX

      pt.vy += diffY * springK
      pt.vx += diffX * springK

      pt.vx *= damping
      pt.vy *= damping

      pt.currentX += pt.vx
      pt.currentY += pt.vy
    }

    // Iluminación reactiva de la curva cerca del mouse
    if (cursorActive && lineDistToMouse < cursorRadius * 1.2) {
      const targetHighlight = (1 - lineDistToMouse / (cursorRadius * 1.2)) * 0.5
      line.highlight += (targetHighlight - line.highlight) * 0.15
    } else {
      line.highlight *= 0.92
    }

    // Dibujo de curva suave (Catmull-Rom / Bézier spline)
    const baseAlpha = 0.08 + (l % 4 === 0 ? 0.06 : 0) // Cada 4 líneas es una cota maestra más marcada
    const currentAlpha = Math.min(baseAlpha + line.highlight * 0.65, 0.75)
    const lineWidth = (l % 4 === 0 ? 1.5 : 1.0) + line.highlight * 0.8

    ctx.save()
    ctx.strokeStyle = `rgba(${line.color}, ${currentAlpha})`
    ctx.lineWidth = lineWidth
    ctx.beginPath()

    const pts = line.points
    ctx.moveTo(pts[0].currentX, pts[0].currentY)

    for (let j = 0; j < pts.length - 1; j++) {
      const xc = (pts[j].currentX + pts[j + 1].currentX) / 2
      const yc = (pts[j].currentY + pts[j + 1].currentY) / 2
      ctx.quadraticCurveTo(pts[j].currentX, pts[j].currentY, xc, yc)
    }

    ctx.lineTo(pts[pts.length - 1].currentX, pts[pts.length - 1].currentY)
    ctx.stroke()

    // Cota de altitud sutil (ej. "1,450 m") dibujada sobre líneas maestras cuando hay interacción
    if (line.highlight > 0.18 && l % 3 === 0) {
      const midPoint = pts[Math.floor(pts.length / 2)]
      ctx.font = '9px "Montserrat", sans-serif'
      ctx.fillStyle = `rgba(${line.color}, ${line.highlight * 0.9})`
      ctx.fillText(`${line.altitude} MSNM`, midPoint.currentX - 25, midPoint.currentY - 6)
    }

    ctx.restore()
  }

  // 3. Resplandor radial áurico sutil bajo el cursor
  if (cursorActive) {
    const glowRadius = cursorRadius * 0.75
    const glow = ctx.createRadialGradient(mouseX, mouseY, 0, mouseX, mouseY, glowRadius)
    glow.addColorStop(0, 'rgba(208, 172, 84, 0.09)')
    glow.addColorStop(0.5, 'rgba(208, 172, 84, 0.03)')
    glow.addColorStop(1, 'rgba(208, 172, 84, 0)')

    ctx.fillStyle = glow
    ctx.beginPath()
    ctx.arc(mouseX, mouseY, glowRadius, 0, Math.PI * 2)
    ctx.fill()
  }

  animationFrameId = requestAnimationFrame(render)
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

  initContourLines(w, h)
}

onMounted(() => {
  if (!canvasRef.value) return
  ctx = canvasRef.value.getContext('2d')
  updateCanvasResolution()

  window.addEventListener('resize', updateCanvasResolution, { passive: true })
  window.addEventListener('mousemove', handleMouseMove, { passive: true })
  window.addEventListener('mouseleave', handleMouseLeave, { passive: true })

  animationFrameId = requestAnimationFrame(render)
})

onUnmounted(() => {
  if (animationFrameId) {
    cancelAnimationFrame(animationFrameId)
    animationFrameId = null
  }
  window.removeEventListener('resize', updateCanvasResolution)
  window.removeEventListener('mousemove', handleMouseMove)
  window.removeEventListener('mouseleave', handleMouseLeave)
})
</script>

