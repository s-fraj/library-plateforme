// Authentication state shared by the whole app (token + user), persisted in localStorage.
import { reactive } from 'vue'
import { api } from '../api.js'
import { library } from './library.js'

const TOKEN_KEY = 'ml_token'
const USER_KEY = 'ml_user'

function lireUser() {
  try { return JSON.parse(localStorage.getItem(USER_KEY)) } catch { return null }
}

export const auth = reactive({
  token: localStorage.getItem(TOKEN_KEY) || '',
  user: lireUser(),
  get isLoggedIn() { return !!this.token },
})

function setSession(data) {
  auth.token = data.token
  auth.user = data.user
  localStorage.setItem(TOKEN_KEY, data.token)
  localStorage.setItem(USER_KEY, JSON.stringify(data.user))
}

export async function login(email, password) {
  setSession(await api('/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) }))
}

export async function register(name, email, password) {
  setSession(await api('/auth/register', { method: 'POST', body: JSON.stringify({ name, email, password }) }))
}

// re-reads the user from the server (after a name change, or at app start)
export async function refreshUser() {
  try {
    const data = await api('/auth/me')
    auth.user = data.user
    localStorage.setItem(USER_KEY, JSON.stringify(data.user))
  } catch {
    logout() // token invalid or expired
  }
}

export function logout() {
  auth.token = ''
  auth.user = null
  library.value = []
  localStorage.removeItem(TOKEN_KEY)
  localStorage.removeItem(USER_KEY)
}
