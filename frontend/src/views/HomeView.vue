<script setup>
import { ref, computed, onMounted } from 'vue'
import { api } from '../api.js'
import { searchQuery } from '../store/search.js'
import BookCard from '../components/BookCard.vue'

const books = ref([])

const trending = computed(() =>
  [...books.value].sort((a, b) => b.rating - a.rating).slice(0, 5)
)

// TP4 : computed - filtrage par lettres (titre ou auteur)
const filteredBooks = computed(() => {
  const q = searchQuery.value.trim().toLowerCase()
  if (!q) return books.value
  return books.value.filter(b =>
    b.title.toLowerCase().includes(q) || b.author.toLowerCase().includes(q))
})

onMounted(async () => { books.value = await api('/books') })
</script>

<template>
  <div class="container">
    <div class="section-title" style="margin-top:34px">
      <h2>Trending &amp; Popular Series</h2>
      <router-link class="view-all" to="/books">View all ›</router-link>
    </div>

    <div class="trending-row">
      <div v-for="(book, i) in trending" :key="book.id" class="trending-item">
        <span class="rank">{{ i + 1 }}</span>
        <BookCard :book="book" />
      </div>
    </div>

    <div class="section-title">
      <h2>All Books</h2>
      <router-link class="view-all" to="/books">View all ›</router-link>
    </div>

    <!-- TP2 : v-for + :key -->
    <div class="books-grid">
      <BookCard v-for="book in filteredBooks" :key="book.id" :book="book" />
    </div>

    <p v-if="filteredBooks.length === 0" class="empty-state">
      No books found for “{{ searchQuery }}”.
    </p>
  </div>
</template>