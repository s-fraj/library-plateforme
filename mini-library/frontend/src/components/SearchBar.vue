<script setup>
// TP3 : enfant -> parent avec emit (utilisé via v-model:query dans NavBar)
// TP4 : directive locale vFocus, comme dans le TaskForm du TP4
import { ref } from 'vue'

defineProps({ query: String })
const emit = defineEmits(['update:query'])

// TP4 - directive locale
const vFocus = { mounted(el) { el.focus() } }
</script>

<template>
  <div class="search-wrap">
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
      <circle cx="11" cy="11" r="7" /><path d="m21 21-4.3-4.3" />
    </svg>
    <input :value="query" placeholder="Search" v-focus
           @input="emit('update:query', $event.target.value)" />
    <span class="kbd">Ctrl K</span>
  </div>
</template>