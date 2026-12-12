<script setup>
// TP3 : provide() du thème (ThemeSelector/ThemeDisplay du TP3 -> ici NavBar)
// TP4 : watch (persistance du thème), watchEffect (document.title),
//       onMounted / onUnmounted (online/offline + raccourci Ctrl+K)
import { ref, provide, watch, watchEffect, onMounted, onUnmounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import NavBar from './components/NavBar.vue'
import { auth, logout, refreshUser } from './store/auth.js'
import { library, loadLibrary } from './store/library.js'

const route = useRoute()
const router = useRouter()

// ---------- Thème (TP3 : provide / inject) ----------
const theme = ref(localStorage.getItem('theme') === 'clair' ? 'clair' : 'sombre')
const choisirClair = () => { theme.value = 'clair' }
const choisirSombre = () => { theme.value = 'sombre' }
provide('theme', theme)
provide('choisirClair', choisirClair)
provide('choisirSombre', choisirSombre)

// ---------- TP4 : watch -> sauvegarde + application du thème ----------
watch(theme, (valeur) => {
  localStorage.setItem('theme', valeur)
  document.documentElement.dataset.theme = valeur
}, { immediate: true })

// ---------- TP4 : watchEffect -> titre de l'onglet ----------
watchEffect(() => {
  const page = route.meta.title ? route.meta.title + ' · ' : ''
  const nb = auth.isLoggedIn && library.value.length ? ' (' + library.value.length + ')' : ''
  document.title = page + 'Mini Library' + nb
})

// ---------- TP4 : hooks de cycle de vie ----------
const enLigne = ref(navigator.onLine)
const actualiserReseau = () => { enLigne.value = navigator.onLine }

function raccourciRecherche(e) {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
    e.preventDefault()
    document.querySelector('.search-wrap input')?.focus()
  }
}

onMounted(() => {
  window.addEventListener('online', actualiserReseau)
  window.addEventListener('offline', actualiserReseau)
  window.addEventListener('keydown', raccourciRecherche)
  if (auth.isLoggedIn) { refreshUser(); loadLibrary() }
})

onUnmounted(() => {
  window.removeEventListener('online', actualiserReseau)
  window.removeEventListener('offline', actualiserReseau)
  window.removeEventListener('keydown', raccourciRecherche)
})

// TP3 : l'enfant (NavBar) émet "logout", le parent traite
function deconnexion() {
  logout()
  router.push('/')
}
</script>

<template>
  <!-- TP3 : props (user, loggedIn) + emit (logout) -->
  <NavBar :user="auth.user" :loggedIn="auth.isLoggedIn" @logout="deconnexion" />

  <!-- TP2 : v-if -->
  <div v-if="!enLigne" class="offline-banner">You are offline — some features may not work.</div>

  <main>
    <router-view :key="route.fullPath" />
  </main>

  <footer class="footer">© Mini Library · Vue.js 3 student project · ISI Médenine · LSI3</footer>
</template>
