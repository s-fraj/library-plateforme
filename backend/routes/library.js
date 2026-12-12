const express = require('express')
const db = require('../db')
const { requireAuth } = require('../middleware/auth')

const router = express.Router()
router.use(requireAuth) // every route below needs a valid JWT

const STATUSES = ['to_read', 'reading', 'finished']

// join a library entry with its book
function withBook(entry) {
  const book = db.read('books').find((b) => b.id === entry.bookId)
  return { bookId: entry.bookId, status: entry.status, addedAt: entry.addedAt, book }
}

// GET /api/library -> [{ bookId, status, book }]
router.get('/', (req, res) => {
  const mine = db.read('library').filter((e) => e.userId === req.userId)
  res.json(mine.map(withBook).filter((e) => e.book))
})

// POST /api/library  { bookId, status }   (adds or updates)
router.post('/', (req, res) => {
  const bookId = Number(req.body?.bookId)
  const status = req.body?.status || 'to_read'
  if (!STATUSES.includes(status)) return res.status(400).json({ message: 'Invalid status.' })
  if (!db.read('books').some((b) => b.id === bookId)) return res.status(404).json({ message: 'Book not found.' })

  const lib = db.read('library')
  let entry = lib.find((e) => e.userId === req.userId && e.bookId === bookId)
  if (entry) entry.status = status
  else {
    entry = { userId: req.userId, bookId, status, addedAt: new Date().toISOString() }
    lib.push(entry)
  }
  db.write('library', lib)
  res.status(201).json(withBook(entry))
})

// PUT /api/library/:bookId  { status }
router.put('/:bookId', (req, res) => {
  const status = req.body?.status
  if (!STATUSES.includes(status)) return res.status(400).json({ message: 'Invalid status.' })
  const lib = db.read('library')
  const entry = lib.find((e) => e.userId === req.userId && e.bookId === Number(req.params.bookId))
  if (!entry) return res.status(404).json({ message: 'This book is not in your library.' })
  entry.status = status
  db.write('library', lib)
  res.json(withBook(entry))
})

// DELETE /api/library/:bookId
router.delete('/:bookId', (req, res) => {
  const lib = db.read('library')
  const next = lib.filter((e) => !(e.userId === req.userId && e.bookId === Number(req.params.bookId)))
  if (next.length === lib.length) return res.status(404).json({ message: 'This book is not in your library.' })
  db.write('library', next)
  res.json({ message: 'Removed.' })
})

module.exports = router
