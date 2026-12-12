<script setup>
// Reader: shows the book's PDF inside the page (browser's built-in PDF viewer in an <iframe>).
// If the PDF is missing on the server, we offer the online version (source_url) instead.
import { ref, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { api } from '../api.js'

const route = useRoute()
const book = ref(null)
const hasPdf = ref(false)
const loading = ref(true)
const error = ref('')
const pdfUrl = '/api/books/' + route.params.id + '/file'

onMounted(async () => {
  try {
    book.value = await api('/books/' + route.params.id)
    // HEAD request: does the server have the PDF?
    hasPdf.value = (await fetch(pdfUrl, { method: 'HEAD' })).ok
  } catch (e) { error.value = e.message } finally { loading.value = false }
})
</script>

<template>
  <p v-if="loading" class="loading">Loading…</p>
  <p v-else-if="error" class="loading">{{ error }}</p>

  <div v-else class="reader">
    <div class="reader-bar">
      <router-link class="btn btn-outline btn-sm" :to="'/books/' + book.id">← Back</router-link>
      <div class="reader-title"><strong>{{ book.title }}</strong> <span>{{ book.author }}</span></div>
      <template v-if="hasPdf">
        <a class="btn btn-outline btn-sm" :href="pdfUrl" target="_blank">Open in new tab</a>
        <a class="btn btn-primary btn-sm" :href="pdfUrl" :download="book.file">Download</a>
      </template>
    </div>

    <iframe v-if="hasPdf" class="reader-frame" :src="pdfUrl" :title="book.title"></iframe>

    <div v-else class="reader-missing">
      <h2>The PDF is not available here yet</h2>
      <p>You can read “{{ book.title }}” online instead.</p>
      <a v-if="book.source_url" class="btn btn-primary" :href="book.source_url" target="_blank" rel="noopener">Read online ↗</a>
    </div>
  </div>
</template>
