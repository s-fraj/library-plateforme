<script setup>
import { ref, computed, onMounted } from 'vue'
import { api } from '../api.js'
import { searchQuery } from '../store/search.js'
import BookCard from '../components/BookCard.vue'

const books = ref([])
const filtered = computed(() => {
  const q = searchQuery.value.trim().toLowerCase()
  if (!q) return books.value
  return books.value.filter(b =>
    b.title.toLowerCase().includes(q) || b.author.toLowerCase().includes(q))
})
onMounted(async () => { books.value = await api('/books') })
</script>

<template>
  <div class="container">
    <div class="section-title" style="margin-top:34px"><h2>All Books</h2></div>
    <div class="books-grid">
      <BookCard v-for="b in filtered" :key="b.id" :book="b" />
    </div>
    <p v-if="filtered.length === 0" class="empty-state">No books found for “{{ searchQuery }}”.</p>
  </div>
</template>