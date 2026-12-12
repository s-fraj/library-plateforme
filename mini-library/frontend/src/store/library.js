// The logged-in user's personal library: [{ bookId, status, book }]
import { ref } from 'vue'
import { api } from '../api.js'

export const STATUSES = {
  to_read: 'To Read',
  reading: 'Reading Now',
  finished: 'Finished',
}

export const library = ref([])

export async function loadLibrary() {
  if (!localStorage.getItem('ml_token')) { library.value = []; return }
  try { library.value = await api('/library') } catch { library.value = [] }
}

// returns 'to_read' | 'reading' | 'finished' | null
export function statusOf(bookId) {
  const entry = library.value.find((e) => e.bookId === Number(bookId))
  return entry ? entry.status : null
}

export async function addToLibrary(bookId, status = 'to_read') {
  await api('/library', { method: 'POST', body: JSON.stringify({ bookId, status }) })
  await loadLibrary()
}

export async function updateStatus(bookId, status) {
  await api('/library/' + bookId, { method: 'PUT', body: JSON.stringify({ status }) })
  await loadLibrary()
}

export async function removeFromLibrary(bookId) {
  await api('/library/' + bookId, { method: 'DELETE' })
  await loadLibrary()
}
