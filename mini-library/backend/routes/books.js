const express = require('express')
const path = require('path')
const fs = require('fs')
const db = require('../db')

const BOOKS_DIR = path.join(__dirname, '..', 'books')

const router = express.Router()

// GET /api/books            -> all books
// GET /api/books?q=solo     -> filter by title or author
router.get('/', (req, res) => {
  const q = String(req.query.q || '').trim().toLowerCase()
  let books = db.read('books')
  if (q) books = books.filter((b) => b.title.toLowerCase().includes(q) || b.author.toLowerCase().includes(q))
  res.json(books)
})

// GET /api/books/:id
router.get('/:id', (req, res) => {
  const book = db.read('books').find((b) => b.id === Number(req.params.id))
  if (!book) return res.status(404).json({ message: 'Book not found.' })
  res.json(book)
})

// GET /api/books/:id/file -> the book's PDF (backend/books/<file>), shown inline in the reader
router.get('/:id/file', (req, res) => {
  const book = db.read('books').find((b) => b.id === Number(req.params.id))
  const name = book && book.file
  // only a plain "something.pdf" name, never a path (no ../)
  if (!name || path.basename(name) !== name || !name.toLowerCase().endsWith('.pdf') || !fs.existsSync(path.join(BOOKS_DIR, name))) {
    return res.status(404).json({ message: 'No PDF available for this book.' })
  }
  res.type('application/pdf').sendFile(name, { root: BOOKS_DIR })
})

module.exports = router
