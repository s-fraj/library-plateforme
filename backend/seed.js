// Default catalog = backend/default-books.json (30 public-domain classics).
// Created automatically at server start if data/books.json is empty.
// Run manually to RESET catalog + users' libraries to the defaults:  npm run seed
const bcrypt = require('bcryptjs')
const db = require('./db')

const BOOKS = require('./default-books.json')

// Default admin account (override with ADMIN_EMAIL / ADMIN_PASSWORD env variables)
const ADMIN_EMAIL = (process.env.ADMIN_EMAIL || 'admin@minilibrary.com').toLowerCase()
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'admin123'

function ensureAdmin() {
  const users = db.read('users', [])
  if (users.some((u) => u.role === 'admin')) return
  users.push({
    id: db.nextId(users),
    name: 'Admin',
    email: ADMIN_EMAIL,
    passwordHash: bcrypt.hashSync(ADMIN_PASSWORD, 10),
    role: 'admin',
  })
  db.write('users', users)
  console.log(`[seed] admin account created: ${ADMIN_EMAIL} / ${ADMIN_PASSWORD}`)
}

function seedIfEmpty() {
  const books = db.read('books', [])
  if (books.length === 0) {
    db.write('books', BOOKS)
    console.log(`[seed] data/books.json created with ${BOOKS.length} books`)
  }
  if (db.read('users', null) === null) db.write('users', [])
  if (db.read('library', null) === null) db.write('library', [])
  ensureAdmin()
}

module.exports = { seedIfEmpty, BOOKS }

if (require.main === module) {
  db.write('books', BOOKS)
  db.write('library', []) // old entries point to book ids that no longer match
  ensureAdmin()
  console.log(`[seed] catalog reset: ${BOOKS.length} books (users' libraries cleared)`)
}
