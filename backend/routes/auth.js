const express = require('express')
const bcrypt = require('bcryptjs')
const db = require('../db')
const { sign, requireAuth } = require('../middleware/auth')

const router = express.Router()
const publicUser = (u) => ({ id: u.id, name: u.name, email: u.email, role: u.role || 'user' })
const emailOk = (e) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e)

// POST /api/auth/register  { name, email, password }
router.post('/register', (req, res) => {
  const { name, email, password } = req.body || {}
  if (!email || !emailOk(email)) return res.status(400).json({ message: 'Please enter a valid email.' })
  if (!password || password.length < 6) return res.status(400).json({ message: 'Password must be at least 6 characters.' })

  const users = db.read('users')
  const mail = email.trim().toLowerCase()
  if (users.some((u) => u.email === mail)) return res.status(409).json({ message: 'This email is already registered.' })

  const user = {
    id: db.nextId(users),
    name: (name || '').trim() || mail.split('@')[0],
    email: mail,
    passwordHash: bcrypt.hashSync(password, 10),
    role: 'user', // admins are never created from the public form
  }
  users.push(user)
  db.write('users', users)
  res.status(201).json({ token: sign(user), user: publicUser(user) })
})

// POST /api/auth/login  { email, password }
router.post('/login', (req, res) => {
  const { email, password } = req.body || {}
  const user = db.read('users').find((u) => u.email === String(email || '').trim().toLowerCase())
  if (!user || !bcrypt.compareSync(String(password || ''), user.passwordHash)) {
    return res.status(401).json({ message: 'Invalid email or password.' })
  }
  res.json({ token: sign(user), user: publicUser(user) })
})

// GET /api/auth/me
router.get('/me', requireAuth, (req, res) => {
  const user = db.read('users').find((u) => u.id === req.userId)
  if (!user) return res.status(401).json({ message: 'Account not found.' })
  res.json({ user: publicUser(user) })
})

// PUT /api/auth/profile  { name }  or  { currentPassword, newPassword }
router.put('/profile', requireAuth, (req, res) => {
  const users = db.read('users')
  const user = users.find((u) => u.id === req.userId)
  if (!user) return res.status(401).json({ message: 'Account not found.' })

  const { name, currentPassword, newPassword } = req.body || {}

  if (newPassword !== undefined) {
    if (!bcrypt.compareSync(String(currentPassword || ''), user.passwordHash)) {
      return res.status(400).json({ message: 'Current password is incorrect.' })
    }
    if (String(newPassword).length < 6) return res.status(400).json({ message: 'New password must be at least 6 characters.' })
    user.passwordHash = bcrypt.hashSync(newPassword, 10)
    db.write('users', users)
    return res.json({ message: 'Password updated.', user: publicUser(user) })
  }

  if (name !== undefined) {
    if (!String(name).trim()) return res.status(400).json({ message: 'Name cannot be empty.' })
    user.name = String(name).trim()
    db.write('users', users)
    return res.json({ message: 'Name updated.', user: publicUser(user) })
  }

  res.status(400).json({ message: 'Nothing to update.' })
})

module.exports = router
