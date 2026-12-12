<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { api } from '../api.js'
import { auth } from '../store/auth.js'
import { library, loadLibrary, addToLibrary, updateStatus, statusOf, STATUSES }
  from '../store/library.js'

const route = useRoute()
const router = useRouter()

const book = ref(null)
const loading = ref(true)
const error = ref('')

const myStatus = computed(() => book.value ? statusOf(book.value.id) : null)

async function ajouter() {
  if (!auth.isLoggedIn) {
    router.push({ name: 'login', query: { redirect: route.fullPath } })
    return
  }
  await addToLibrary(book.value.id, 'to_read')
}

onMounted(async () => {
  try {
    book.value = await api('/books/' + route.params.id)
    if (auth.isLoggedIn) await loadLibrary()
  } catch (e) { error.value = e.message } finally { loading.value = false }
})
</script>

<template>
  <p v-if="loading" class="loading">Loading…</p>
  <p v-else-if="error" class="loading">{{ error }}</p>

  <template v-else>
    <div class="detail-hero">
      <div class="banner" :style="{ backgroundImage: 'url(' + book.cover + ')' }"></div>
      <div class="container content">
        <img class="cover-big" :src="book.cover" :alt="book.title" />
        <div class="detail-info">
          <h1>{{ book.title.toUpperCase() }}</h1>
          <p class="author">{{ book.author }}</p>
          <div class="genre-tags">
            <span v-for="g in book.genres" :key="g">{{ g }}</span>
            <span>● {{ book.status }}</span>
          </div>
          <div class="detail-actions">
            <button v-if="!myStatus" class="btn btn-primary" @click="ajouter">Add To Library</button>
            <select v-else class="status-select" :value="myStatus"
                    @change="updateStatus(book.id, $event.target.value)">
              <option v-for="(label, key) in STATUSES" :key="key" :value="key">{{ label }} ✓</option>
            </select>
            <router-link class="icon-btn active" :to="'/read/' + book.id" title="Read">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M4 3h13a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V3Zm2 2v13h11V5H6Zm2 2h7v2H8V7Zm0 4h7v2H8v-2Z"/></svg>
            </router-link>
            <button class="icon-btn" title="Save">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M6 3h12a1 1 0 0 1 1 1v17l-7-4-7 4V4a1 1 0 0 1 1-1Z"/></svg>
            </button>
            <button class="icon-btn" title="Share">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M18 16a3 3 0 0 0-2 .8l-7-4.1a3.4 3.4 0 0 0 0-1.4l7-4.1A3 3 0 1 0 15 4a3 3 0 0 0 .1.7L8.1 8.8a3 3 0 1 0 0 4.4l7 4.1a3 3 0 1 0 2.9-1.3Z"/></svg>
            </button>
          </div>
          <div class="detail-stats">
            <span class="stars">★ {{ book.rating }}</span>
            <span>📖 {{ book.year }}</span>
            <span v-if="myStatus">In your library: {{ STATUSES[myStatus] }}</span>
          </div>
        </div>
      </div>
    </div>
    <div class="container detail-body">
      <h3>Synopsis</h3>
      <p>{{ book.synopsis }}</p>
    </div>
  </template>
</template>