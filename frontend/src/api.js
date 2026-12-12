// Small fetch wrapper: adds the JWT, parses JSON, throws Error(message) on failure.
// The Vite proxy forwards /api/... to the Express backend (port 4000).
export async function api(path, options = {}) {
  const token = localStorage.getItem('ml_token')
  const headers = { 'Content-Type': 'application/json', ...(options.headers || {}) }
  if (token) headers.Authorization = 'Bearer ' + token

  let res
  try {
    res = await fetch('/api' + path, { ...options, headers })
  } catch {
    throw new Error('Cannot reach the server. Is the backend running on port 4000?')
  }

  let data = null
  try { data = await res.json() } catch { /* empty body */ }

  if (!res.ok) throw new Error(data?.message || 'Request failed (' + res.status + ')')
  return data
}
