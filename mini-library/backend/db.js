// Tiny JSON "database": one file per collection inside backend/data/
const fs = require('fs')
const path = require('path')

const DIR = path.join(__dirname, 'data')
const fileOf = (name) => path.join(DIR, name + '.json')

function read(name, fallback = []) {
  try {
    return JSON.parse(fs.readFileSync(fileOf(name), 'utf8'))
  } catch {
    return fallback
  }
}

function write(name, data) {
  fs.mkdirSync(DIR, { recursive: true })
  const tmp = fileOf(name) + '.tmp'
  fs.writeFileSync(tmp, JSON.stringify(data, null, 2))
  fs.renameSync(tmp, fileOf(name)) // atomic replace
}

const nextId = (list) => list.reduce((max, x) => Math.max(max, x.id || 0), 0) + 1

module.exports = { read, write, nextId }
