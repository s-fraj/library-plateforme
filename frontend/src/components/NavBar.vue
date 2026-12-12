<script setup>
// TP3 : props (App -> NavBar) + inject (theme fourni par App.vue)
// TP2 : v-if/v-else selon connexion, v-show pour le menu déroulant
import { ref, inject } from 'vue'
import SearchBar from './SearchBar.vue'
import { searchQuery } from '../store/search.js'

defineProps({ user: Object, loggedIn: Boolean })
const emit = defineEmits(['logout'])

// TP3 : provide/inject (comme ThemeSelector/ThemeDisplay du TP3)
const theme = inject('theme')
const choisirClair = inject('choisirClair')
const choisirSombre = inject('choisirSombre')

// TP2 : v-show -> le menu reste dans le DOM (bascule fréquente)
const menuOuvert = ref(false)
</script>

<template>
  <nav class="navbar">
    <router-link to="/" class="logo">MINI<span>LIBRARY</span></router-link>

    <div class="nav-links">
      <router-link to="/">Home</router-link>
      <router-link to="/books">Books</router-link>
      <router-link to="/about">About Us</router-link>
      <router-link v-if="user?.role === 'admin'" to="/admin">Admin</router-link>
    </div>

    <div class="spacer"></div>

    <!-- TP3 : v-model:query = prop + emit combinés -->
    <SearchBar v-model:query="searchQuery" />

    <button class="icon-btn" @click="theme === 'sombre' ? choisirClair() : choisirSombre()">
      <span v-if="theme === 'sombre'">☀️</span><span v-else>🌙</span>
    </button>

    <!-- TP2 : v-if / v-else -->
    <router-link v-if="!loggedIn" to="/login">
      <button class="btn btn-primary">Log In</button>
    </router-link>

    <div v-else style="position:relative">
      <button class="avatar-btn" @click="menuOuvert = !menuOuvert">
        <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor"><path d="M12 12a5 5 0 1 0-5-5 5 5 0 0 0 5 5Zm0 2c-4 0-8 2-8 5v1h16v-1c0-3-4-5-8-5Z"/></svg>
      </button>
      <div v-show="menuOuvert" class="avatar-menu" @mouseleave="menuOuvert = false">
        <router-link to="/profile">{{ user?.name || 'Profile' }}</router-link>
        <router-link v-if="user?.role === 'admin'" to="/admin">Admin panel</router-link>
        <button @click="emit('logout')">Log out</button>
      </div>
    </div>
  </nav>
</template>