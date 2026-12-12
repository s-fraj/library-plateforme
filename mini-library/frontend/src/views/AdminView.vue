<script setup>
// Admin panel: consult users, consult / add / modify / remove books.
// TP2: v-if / v-else (tabs, form, empty states), v-for  ·  TP4: reactive, computed, onMounted, local directive
import { ref, reactive, computed, onMounted } from 'vue'
import { api } from '../api.js'
import Panel from '../components/Panel.vue'

const vFocus = { mounted(el) { el.focus() } }

const onglet = ref('books')
const books = ref([])
const users = ref([])
const loading = ref(true)
const message = ref('')
const erreur = ref('')
const filtre = ref('')

// ---------- derived lists ----------
const livres = computed(() => {
  const q = filtre.value.trim().toLowerCase()
  if (!q) return books.value
  return books.value.filter((b) => b.title.toLowerCase().includes(q) || b.author.toLowerCase().includes(q))
})

// ---------- loading ----------
async function charger() {
  try {
    ;[books.value, users.value] = await Promise.all([api('/books'), api('/admin/users')])
  } catch (e) { erreur.value = e.message } finally { loading.value = false }
}
onMounted(charger)

// ---------- add / modify form ----------
const VIDE = { title: '', author: '', genres: '', status: 'Completed', rating: 4, year: new Date().getFullYear(),
               synopsis: '', cover: '', file: '', source_url: '' }
const form = reactive({ ...VIDE })
const editId = ref(null)        // null = adding, number = modifying that book
const formOuvert = ref(false)

function nouveau() {
  Object.assign(form, VIDE)
  editId.value = null
  formOuvert.value = true
  message.value = ''; erreur.value = ''
}

function modifier(book) {
  Object.assign(form, { ...VIDE, ...book, genres: book.genres.join('; ') })
  editId.value = book.id
  formOuvert.value = true
  message.value = ''; erreur.value = ''
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

function annuler() { formOuvert.value = false; editId.value = null }

async function enregistrer() {
  message.value = ''; erreur.value = ''
  const body = JSON.stringify({ ...form, genres: form.genres })
  try {
    if (editId.value) {
      const maj = await api('/admin/books/' + editId.value, { method: 'PUT', body })
      books.value = books.value.map((b) => (b.id === maj.id ? maj : b))
      message.value = 'Book updated.'
    } else {
      books.value.push(await api('/admin/books', { method: 'POST', body }))
      message.value = 'Book added.'
    }
    annuler()
  } catch (e) { erreur.value = e.message }
}

async function supprimer(book) {
  if (!confirm('Remove "' + book.title + '" from the catalog?\nIt will also disappear from users\' libraries.')) return
  message.value = ''; erreur.value = ''
  try {
    await api('/admin/books/' + book.id, { method: 'DELETE' })
    books.value = books.value.filter((b) => b.id !== book.id)
    message.value = 'Book removed.'
  } catch (e) { erreur.value = e.message }
}
</script>

<template>
  <div class="container admin-page">
    <h1>Admin panel</h1>

    <div class="tabs">
      <button :class="{ active: onglet === 'books' }" @click="onglet = 'books'">Books ({{ books.length }})</button>
      <button :class="{ active: onglet === 'users' }" @click="onglet = 'users'">Users ({{ users.length }})</button>
    </div>

    <p v-if="message" class="alert alert-success">{{ message }}</p>
    <p v-if="erreur" class="alert alert-error">{{ erreur }}</p>
    <p v-if="loading" class="loading">Loading…</p>

    <!-- ================= BOOKS ================= -->
    <template v-else-if="onglet === 'books'">
      <Panel v-if="formOuvert">
        <template #titre>{{ editId ? 'Modify book #' + editId : 'Add a book' }}</template>
        <form class="admin-form" @submit.prevent="enregistrer">
          <div class="field"><label>Title *</label><input v-model="form.title" v-focus required /></div>
          <div class="field"><label>Author *</label><input v-model="form.author" required /></div>
          <div class="field"><label>Genres (separated by ;)</label><input v-model="form.genres" placeholder="Romance; Classic" /></div>
          <div class="field"><label>Status</label><input v-model="form.status" /></div>
          <div class="field"><label>Rating (0–5)</label><input v-model.number="form.rating" type="number" min="0" max="5" step="0.1" /></div>
          <div class="field"><label>Year *</label><input v-model.number="form.year" type="number" required /></div>
          <div class="field wide"><label>Cover image URL</label><input v-model="form.cover" placeholder="https://…" /></div>
          <div class="field wide"><label>Source URL</label><input v-model="form.source_url" placeholder="https://…" /></div>
          <div class="field wide"><label>File name</label><input v-model="form.file" placeholder="my-book.pdf" /></div>
          <div class="field wide"><label>Synopsis</label><textarea v-model="form.synopsis" rows="4"></textarea></div>
          <div class="form-actions wide">
            <button class="btn btn-primary">{{ editId ? 'Save changes' : 'Add book' }}</button>
            <button type="button" class="btn btn-outline" @click="annuler">Cancel</button>
          </div>
        </form>
      </Panel>

      <div class="admin-toolbar">
        <input v-model="filtre" class="admin-search" placeholder="Filter by title or author…" />
        <button class="btn btn-primary" @click="nouveau">+ Add a book</button>
      </div>

      <div v-if="livres.length" class="table-wrap">
        <table class="admin-table">
          <thead><tr><th></th><th>Title</th><th>Author</th><th>Genres</th><th>Rating</th><th>Year</th><th></th></tr></thead>
          <tbody>
            <tr v-for="b in livres" :key="b.id">
              <td><img v-if="b.cover" class="thumb" :src="b.cover" :alt="b.title" /></td>
              <td><router-link :to="'/books/' + b.id">{{ b.title }}</router-link></td>
              <td>{{ b.author }}</td>
              <td>{{ b.genres.join(', ') }}</td>
              <td>★ {{ b.rating }}</td>
              <td>{{ b.year }}</td>
              <td class="row-actions">
                <button class="btn btn-outline btn-sm" @click="modifier(b)">Modify</button>
                <button class="btn btn-outline btn-sm danger" @click="supprimer(b)">Remove</button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
      <p v-else class="empty-state">No books found.</p>
    </template>

    <!-- ================= USERS ================= -->
    <template v-else>
      <div v-if="users.length" class="table-wrap">
        <table class="admin-table">
          <thead><tr><th>#</th><th>Name</th><th>Email</th><th>Role</th><th>Books in library</th></tr></thead>
          <tbody>
            <tr v-for="u in users" :key="u.id">
              <td>{{ u.id }}</td>
              <td>{{ u.name }}</td>
              <td>{{ u.email }}</td>
              <td><span class="role-badge" :class="u.role">{{ u.role }}</span></td>
              <td>{{ u.libraryCount }}</td>
            </tr>
          </tbody>
        </table>
      </div>
      <p v-else class="empty-state">No users yet.</p>
    </template>
  </div>
</template>
