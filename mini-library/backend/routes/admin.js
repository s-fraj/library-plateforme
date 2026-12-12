// Admin panel API (all routes need an admin account)
//   GET    /api/admin/users        list users (+ how many books each has in their library)
//   POST   /api/admin/books        add a book
//   PUT    /api/admin/books/:id    modify a book
//   DELETE /api/admin/books/:id    remove a book (also removed from users' libraries)
const express = require('express')
const db = require('../db')
const { requireAdmin } = require('../middleware/auth')

const router = express.Router()
router.use(requireAdmin)

// ---------- users (read only) ----------
router.get('/users', (req, res) => {
  const lib = db.read('library')
  const users = db.read('users').map((u) => ({
    id: u.id,
    name: u.name,
    email: u.email,
    role: u.role || 'user',
    libraryCount: lib.filter((e) => e.userId === u.id).length,
  }))
  res.json(users)
})

// ---------- books ----------
// Validates + cleans the body. Returns { error } or { book }.
function cleanBook(body = {}) {
  const title = String(body.title || '').trim()
  const author = String(body.author || '').trim()
  if (!title) return { error: 'Title is required.' }
  if (!author) return { error: 'Author is required.' }

  const rating = Number(body.rating ?? 0)
  if (Number.isNaN(rating) || rating < 0 || rating > 5) return { error: 'Rating must be between 0 and 5.' }

  const year = Number(body.year)
  if (!Number.isInteger(year) || year < 0 || year > new Date().getFullYear() + 1) return { error: 'Please enter a valid year.' }

  const genres = (Array.isArray(body.genres) ? body.genres : String(body.genres || '').split(/[;,]/))
    .map((g) => String(g).trim())
    .filter(Boolean)

  return {
    book: {
      title,
      author,
      genres,
      status: String(body.status || 'Completed').trim() || 'Completed',
      rating: Math.round(rating * 10) / 10,
      year,
      synopsis: String(body.synopsis || '').trim(),
      cover: String(body.cover || '').trim(),
      file: String(body.file || '').trim(),
      source_url: String(body.source_url || '').trim(),
    },
  }
}

router.post('/books', (req, res) => {
  const { error, book } = cleanBook(req.body)
  if (error) return res.status(400).json({ message: error })
  const books = db.read('books')
  const created = { id: db.nextId(books), ...book }
  books.push(created)
  db.write('books', books)
  res.status(201).json(created)
})

router.put('/books/:id', (req, res) => {
  const books = db.read('books')
  const i = books.findIndex((b) => b.id === Number(req.params.id))
  if (i === -1) return res.status(404).json({ message: 'Book not found.' })
  const { error, book } = cleanBook(req.body)
  if (error) return res.status(400).json({ message: error })
  books[i] = { id: books[i].id, ...book }
  db.write('books', books)
  res.json(books[i])
})

router.delete('/books/:id', (req, res) => {
  const id = Number(req.params.id)
  const books = db.read('books')
  if (!books.some((b) => b.id === id)) return res.status(404).json({ message: 'Book not found.' })
  db.write('books', books.filter((b) => b.id !== id))
  db.write('library', db.read('library').filter((e) => e.bookId !== id))
  res.json({ message: 'Book removed.' })
})

module.exports = router
