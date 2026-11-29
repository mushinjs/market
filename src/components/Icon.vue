<script setup lang="ts">
import { ICONS, type IconName } from '../icons'

/** A Lucide icon, sized by the font. */
defineProps<{ name: IconName; size?: number }>()
</script>

<template>
  <!-- eslint-disable-next-line vue/no-v-html -- the icon bodies are fixed strings from icons.ts. -->
  <svg class="lucide" :width="size ?? '1em'" :height="size ?? '1em'" viewBox="0 0 24 24" aria-hidden="true" v-html="ICONS[name]" />
</template>

<style scoped>
.lucide {
  flex: none;
  vertical-align: -0.125em;
}
</style>
