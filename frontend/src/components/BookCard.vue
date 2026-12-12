<script setup>
// TP3 : props parent -> enfant (comme StudentCard du TP3)
defineProps({ book: Object })
</script>

<template>
  <article class="book-card">
    <router-link :to="'/books/' + book.id">
      <img class="cover" :src="book.cover" :alt="book.title" />
    </router-link>

    <!-- Survol : résumé + Read + flèche (capture 2) -->
    <div class="book-hover">
      <p class="resume">{{ book.synopsis }}</p>
      <div class="actions">
        <router-link class="read-btn" :to="'/read/' + book.id">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M4 3h13a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V3Zm2 2v13h11V5H6Zm2 2h7v2H8V7Zm0 4h7v2H8v-2Z"/></svg>
          Read
        </router-link>
        <router-link class="arrow-btn" :to="'/books/' + book.id" title="More details">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M5 12h14m-6-6 6 6-6 6"/></svg>
        </router-link>
      </div>
    </div>

    <p class="book-title">{{ book.title }}</p>
    <p class="book-author">{{ book.author }}</p>
  </article>
</template>