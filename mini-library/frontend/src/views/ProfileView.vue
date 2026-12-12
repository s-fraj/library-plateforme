<script setup>
// TP4 : computed pour les listes dérivées + reactive pour les formulaires
// TP2 : v-if / v-else pour les onglets et les états vides
import { ref, reactive, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { api } from '../api.js'
import { auth, refreshUser, logout } from '../store/auth.js'
import { library, loadLibrary, updateStatus, removeFromLibrary, STATUSES } from '../store/library.js'
import Panel from '../components/Panel.vue'

const vFocus = { mounted(el) { el.focus() } } // TP4 : directive locale

const router = useRouter()
const onglet = ref('library')

// TP4 : valeurs dérivées (comme "restantes" du TP4)
const aLire   = computed(() => library.value.filter(e => e.status === 'to_read'))
const enCours = computed(() => library.value.filter(e => e.status === 'reading'))
const termines = computed(() => library.value.filter(e => e.status === 'finished'))

const nomForm = reactive({ name: auth.user?.name || '' })
const mdpForm = reactive({ currentPassword: '', newPassword: '' })
const message = ref('')
const erreur = ref('')

async function changerNom() {
  message.value = ''; erreur.value = ''
  try {
    const data = await api('/auth/profile', { method: 'PUT', body: JSON.stringify({ name: nomForm.name }) })
    await refreshUser()
    message.value = data.message
  } catch (e) { erreur.value = e.message }
}

async function changerMotDePasse() {
  message.value = ''; erreur.value = ''
  try {
    const data = await api('/auth/profile', { method: 'PUT',
      body: JSON.stringify({ currentPassword: mdpForm.currentPassword, newPassword: mdpForm.newPassword }) })
    message.value = data.message
    mdpForm.currentPassword = ''; mdpForm.newPassword = ''
  } catch (e) { erreur.value = e.message }
}

function deconnexion() { logout(); router.push('/') }
onMounted(loadLibrary)
</script>

<template>
  <div class="container">
    <div class="profile-header">
      <div class="big-avatar">{{ (auth.user?.name || '?')[0].toUpperCase() }}</div>
      <div>
        <h1 style="margin:0">{{ auth.user?.name }}</h1>
        <p style="margin:4px 0 0; color:var(--text-soft)">{{ auth.user?.email }}</p>
      </div>
      <div style="flex:1"></div>
      <button class="btn btn-outline" @click="deconnexion">Log out</button>
    </div>

    <div class="tabs">
      <button :class="{ active: onglet === 'library' }" @click="onglet = 'library'">My Library</button>
      <button :class="{ active: onglet === 'settings' }" @click="onglet = 'settings'">Settings</button>
    </div>

    <!-- ===================== MY LIBRARY ===================== -->
    <div v-if="onglet === 'library'">
      <section v-for="section in [
          { titre: 'Reading Now', liste: enCours },
          { titre: 'To Read', liste: aLire },
          { titre: 'Finished', liste: termines }
        ]" :key="section.titre" class="lib-section">
        <h3>{{ section.titre }} <span class="count-badge">{{ section.liste.length }}</span></h3>
        <p v-if="section.liste.length === 0" class="empty-state">Nothing here yet — add books from the catalog.</p>
        <div v-else class="lib-list">
          <div v-for="entry in section.liste" :key="entry.bookId" class="lib-item">
            <router-link :to="'/books/' + entry.bookId">
              <img :src="entry.book.cover" :alt="entry.book.title" />
            </router-link>
            <div class="grow">
              <div class="t">{{ entry.book.title }}</div>
              <div class="a">{{ entry.book.author }}</div>
            </div>
            <select class="status-select" :value="entry.status"
                    @change="updateStatus(entry.bookId, $event.target.value)">
              <option v-for="(label, key) in STATUSES" :key="key" :value="key">{{ label }}</option>
            </select>
            <button class="remove-btn" @click="removeFromLibrary(entry.bookId)">Remove</button>
          </div>
        </div>
      </section>
    </div>

    <!-- ===================== SETTINGS ===================== -->
    <div v-else>
      <p v-if="message" class="alert alert-success">{{ message }}</p>
      <p v-if="erreur" class="alert alert-error">{{ erreur }}</p>

      <!-- TP4 : slots -->
      <Panel>
        <template #titre>Change name</template>
        <form @submit.prevent="changerNom">
          <div class="field">
            <label>Display name</label>
            <input v-model="nomForm.name" v-focus required />
          </div>
          <button class="btn btn-primary">Save name</button>
        </form>
      </Panel>

      <Panel>
        <template #titre>Change password</template>
        <form @submit.prevent="changerMotDePasse">
          <div class="field">
            <label>Current password</label>
            <input v-model="mdpForm.currentPassword" type="password" required />
          </div>
          <div class="field">
            <label>New password</label>
            <input v-model="mdpForm.newPassword" type="password" required minlength="6" />
          </div>
          <button class="btn btn-primary">Update password</button>
        </form>
      </Panel>
    </div>
  </div>
</template>