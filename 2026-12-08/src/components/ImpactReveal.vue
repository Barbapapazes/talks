<script setup lang="ts">
import { useIsSlideActive, useNav } from '@slidev/client'

const props = defineProps<{ visible: boolean }>()

const slideActive = useIsSlideActive()
const { next } = useNav()

function reveal() {
  if (!props.visible && slideActive.value)
    next()
}

// Fixed trajectories keep the effect identical when replaying or exporting.
const particles = Array.from({ length: 48 }, (_, index) => {
  const direction = index % 2 === 0
    ? -1
    : 1
  const distance = 90 + (index * 37) % 340
  return {
    '--travel-x': `${direction * distance}px`,
    '--travel-y': `${-12 - (index * 19) % 72}px`,
    '--origin-x': `${direction * (20 + (index * 29) % 350)}px`,
    '--particle-size': `${2 + index % 4}px`,
    '--particle-delay': `${540 + index % 5 * 12}ms`,
  }
})
</script>

<template>
  <div
    class="impact-stage"
    :class="{ 'is-active': slideActive }"
    :role="!visible ? 'button' : undefined"
    :tabindex="!visible ? 0 : undefined"
    :aria-label="!visible ? 'Reveal content' : undefined"
    @click="reveal"
    @keydown.enter.prevent.stop="reveal"
    @keydown.space.prevent.stop="reveal"
  >
    <div v-if="visible && slideActive" class="impact-scene">
      <div class="impact-word">
        <slot />
      </div>
      <div class="impact-dust" aria-hidden="true">
        <span class="dust-cloud dust-cloud-left" />
        <span class="dust-cloud dust-cloud-right" />
        <span v-for="(style, index) in particles" :key="index" class="dust-particle" :style="style" />
      </div>
    </div>
  </div>
</template>

<style scoped>
/* This slide starts blank, including the theme's persistent footer. */
:global(#slide-content:has(.impact-stage.is-active) > .mix-blend-difference) { display: none; }
.impact-stage {
  position: absolute;
  inset: 0;
  display: grid;
  place-items: center;
  overflow: hidden;
  color: #171717;
}
:global(.dark) .impact-stage { color: #f5f5f5; }
.impact-scene {
  position: relative;
  animation: impact-shake 240ms 550ms both;
}
.impact-word {
  position: relative;
  z-index: 1;
  transform-origin: center bottom;
  animation: word-drop 780ms both;
}
.impact-dust {
  position: absolute;
  left: 50%;
  bottom: 14%;
  pointer-events: none;
}
.dust-particle {
  position: absolute;
  left: var(--origin-x);
  width: var(--particle-size);
  height: var(--particle-size);
  border-radius: 50%;
  background: currentColor;
  opacity: 0;
  animation: dust-fly 1000ms var(--particle-delay) ease-out both;
}
.dust-cloud {
  position: absolute;
  bottom: -12px;
  width: 360px;
  height: 60px;
  border-radius: 50%;
  background: radial-gradient(ellipse, currentColor, transparent 70%);
  filter: blur(9px);
  opacity: 0;
}
.dust-cloud-left { right: 0; animation: cloud-left 1200ms 540ms ease-out both; }
.dust-cloud-right { left: 0; animation: cloud-right 1200ms 540ms ease-out both; }

@keyframes word-drop {
  0% { transform: translateY(-650px); }
  35% { transform: translateY(-530px); }
  55% { transform: translateY(-285px); }
  70% { transform: translateY(3px) scale(1.015, 0.92); }
  79% { transform: translateY(-12px) scale(0.995, 1.025); }
  90% { transform: translateY(2px) scale(1.005, 0.99); }
  100% { transform: translateY(0); }
}
@keyframes impact-shake {
  0%, 100% { transform: translate(0, 0); }
  20% { transform: translate(-2px, 3px); }
  40% { transform: translate(2px, -2px); }
  60% { transform: translate(-1px, 1px); }
  80% { transform: translate(1px, 0); }
}
@keyframes dust-fly {
  0% { opacity: 0; transform: translate(0, 0); }
  10% { opacity: 0.3; }
  65% { opacity: 0.12; }
  100% { opacity: 0; transform: translate(var(--travel-x), var(--travel-y)) scale(0.3); }
}
@keyframes cloud-left {
  0% { opacity: 0; transform: scale(0.35); }
  12% { opacity: 0.15; }
  100% { opacity: 0; transform: translate(-200px, -15px) scale(1.7, 1.5); }
}
@keyframes cloud-right {
  0% { opacity: 0; transform: scale(0.35); }
  12% { opacity: 0.15; }
  100% { opacity: 0; transform: translate(200px, -15px) scale(1.7, 1.5); }
}
@media (prefers-reduced-motion: reduce) {
  .impact-scene, .impact-word { animation: none; }
  .impact-dust { display: none; }
}
</style>
