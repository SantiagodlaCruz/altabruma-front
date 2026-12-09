<template>
  <div class="flex flex-col items-center select-none">
    <!-- SVG Vector Symbol: Altabruma 19 Bars Bean -->
    <svg
      :class="['text-primary', iconSizeClass]"
      viewBox="0 0 200 260"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <defs>
        <mask :id="maskId" maskUnits="userSpaceOnUse" x="0" y="0" width="200" height="260">
          <rect width="200" height="260" fill="black" />
          <ellipse cx="100" cy="130" rx="76" ry="106" fill="white" />
          <path
            d="M 101 42
               C 75 76, 76 108, 95 134
               C 114 160, 111 190, 96 218
               C 125 188, 126 154, 106 126
               C 87 99, 88 73, 101 42 Z"
            fill="black"
          />
        </mask>
      </defs>

      <g :mask="`url(#${maskId})`" fill="currentColor">
        <rect x="20" y="24" width="160" height="5.5" />
        <rect x="20" y="35.2" width="160" height="5.5" />
        <rect x="20" y="46.4" width="160" height="5.5" />
        <rect x="20" y="57.6" width="160" height="5.5" />
        <rect x="20" y="68.8" width="160" height="5.5" />
        <rect x="20" y="80.0" width="160" height="5.5" />
        <rect x="20" y="91.2" width="160" height="5.5" />
        <rect x="20" y="102.4" width="160" height="5.5" />
        <rect x="20" y="113.6" width="160" height="5.5" />
        <rect x="20" y="124.8" width="160" height="5.5" />
        <rect x="20" y="136.0" width="160" height="5.5" />
        <rect x="20" y="147.2" width="160" height="5.5" />
        <rect x="20" y="158.4" width="160" height="5.5" />
        <rect x="20" y="169.6" width="160" height="5.5" />
        <rect x="20" y="180.8" width="160" height="5.5" />
        <rect x="20" y="192.0" width="160" height="5.5" />
        <rect x="20" y="203.2" width="160" height="5.5" />
        <rect x="20" y="214.4" width="160" height="5.5" />
        <rect x="20" y="225.6" width="160" height="5.5" />
      </g>
    </svg>

    <!-- Typography -->
    <span
      v-if="showText"
      class="font-cinzel text-silver tracking-brand font-medium leading-tight mt-3 text-center"
      :class="textSizeClass"
    >
      ALTABRUMA
    </span>
    <span
      v-if="showSubtitle"
      class="font-montserrat text-silver-muted tracking-slogan uppercase text-center mt-1"
      :class="subtitleSizeClass"
    >
      CAFÉ DE ESTRICTA ALTURA
    </span>
  </div>
</template>

<script setup lang="ts">
const maskId = `altabruma-bean-mask-${useId()}`

const props = withDefaults(
  defineProps<{
    size?: 'sm' | 'md' | 'lg'
    showText?: boolean
    showSubtitle?: boolean
  }>(),
  {
    size: 'md',
    showText: true,
    showSubtitle: true,
  }
)

const iconSizeClass = computed(() => {
  switch (props.size) {
    case 'sm':
      return 'w-7 h-9'
    case 'lg':
      return 'w-16 h-20'
    case 'md':
    default:
      return 'w-11 h-14'
  }
})

const textSizeClass = computed(() => {
  switch (props.size) {
    case 'sm':
      return 'text-sm sm:text-base'
    case 'lg':
      return 'text-2xl sm:text-3xl'
    case 'md':
    default:
      return 'text-lg sm:text-xl'
  }
})

const subtitleSizeClass = computed(() => {
  switch (props.size) {
    case 'sm':
      return 'text-[7px]'
    case 'lg':
      return 'text-[10px]'
    case 'md':
    default:
      return 'text-[8px] sm:text-[9px]'
  }
})
</script>

