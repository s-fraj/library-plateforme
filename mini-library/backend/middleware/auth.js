const jwt = require('jsonwebtoken')
const db = require('../db')

const SECRET = process.env.JWT_SECRET || 'mini-library-dev-secret-change-me'

const sign = (user) => jwt.sign({ id: user.id }, SECRET, { expiresIn: '7d' })

// Protects a route: expects the header  Authorization: Bearer <token>
function requireAuth(req, res, next) {
  const header = req.headers.authorization || ''
  const token = header.startsWith('Bearer ') ? header.slice(7) : null
  if (!token) return res.status(401).json({ message: 'Please log in first.' })
  try {
    req.userId = jwt.verify(token, SECRET).id
    next()
  } catch {
    res.status(401).json({ message: 'Session expired, please log in again.' })
  }
}

// Admin only: valid JWT + the user in the database must have role "admin"
// (the role is read from the database, never trusted from the browser)
function requireAdmin(req, res, next) {
  requireAuth(req, res, () => {
    const user = db.read('users').find((u) => u.id === req.userId)
    if (!user || user.role !== 'admin') return res.status(403).json({ message: 'Admins only.' })
    next()
  })
}

module.exports = { sign, requireAuth, requireAdmin }
