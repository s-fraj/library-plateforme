const express = require('express')
const cors = require('cors')
const { seedIfEmpty } = require('./seed')

seedIfEmpty()

const app = express()
app.use(cors())
app.use(express.json())

app.get('/api/health', (req, res) => res.json({ ok: true }))
app.use('/api/auth', require('./routes/auth'))
app.use('/api/books', require('./routes/books'))
app.use('/api/library', require('./routes/library'))
app.use('/api/admin', require('./routes/admin'))

// unknown API route
app.use('/api', (req, res) => res.status(404).json({ message: 'Route not found.' }))

// last-resort error handler
app.use((err, req, res, next) => {
  console.error(err)
  res.status(500).json({ message: 'Server error.' })
})

const PORT = process.env.PORT || 4000
app.listen(PORT, () => console.log(`Mini Library API running on http://localhost:${PORT}`))
