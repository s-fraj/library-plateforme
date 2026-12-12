<script setup>
// TP4 : reactive pour regrouper les champs (comme formulaire du TP4)
// TP2 : v-if / v-else pour basculer login / register
import { reactive, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { auth, login, register } from '../store/auth.js'
import { loadLibrary } from '../store/library.js'

const vFocus = { mounted(el) { el.focus() } } // TP4 : directive locale

const route = useRoute()
const router = useRouter()
const mode = ref('login')
const form = reactive({ name: '', email: '', password: '' })
const error = ref('')
const loading = ref(false)

async function soumettre() {
  error.value = ''; loading.value = true
  try {
    if (mode.value === 'login') await login(form.email, form.password)
    else await register(form.name, form.email, form.password)
    await loadLibrary()
    router.push(route.query.redirect || (auth.user?.role === 'admin' ? '/admin' : '/'))
  } catch (e) { error.value = e.message } finally { loading.value = false }
}
</script>

<template>
  <div class="auth-page">
    <div class="auth-card">
      <h1>{{ mode === 'login' ? 'Welcome back' : 'Create your account' }}</h1>
      <p class="subtitle">{{ mode === 'login' ? 'Log in to manage your library.' : 'Join Mini Library in seconds.' }}</p>

      <p v-if="error" class="alert alert-error">{{ error }}</p>

      <form @submit.prevent="soumettre">
        <div v-if="mode === 'register'" class="field">
          <label>Name</label>
          <input v-model="form.name" type="text" placeholder="Your name" />
        </div>
        <div class="field">
          <label>Email</label>
          <input v-model="form.email" v-focus type="email" required placeholder="you@example.com" />
        </div>
        <div class="field">
          <label>Password</label>
          <input v-model="form.password" type="password" required placeholder="••••••••" />
        </div>
        <button class="btn btn-primary btn-block" :disabled="loading">
          {{ loading ? 'Please wait…' : (mode === 'login' ? 'Log In' : 'Sign Up') }}
        </button>
      </form>

      <p v-if="mode === 'login'" class="form-switch">
        No account yet? <button type="button" @click="mode = 'register'">Sign up</button>
      </p>
      <p v-else class="form-switch">
        Already a member? <button type="button" @click="mode = 'login'">Log in</button>
      </p>
    </div>
  </div>
</template>