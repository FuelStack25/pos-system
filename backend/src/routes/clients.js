const router = require('express').Router()
const db = require('../db/database')

router.get('/', (req, res) => {
  const { search = '' } = req.query
  const clients = db.prepare(`
    SELECT * FROM clients
    WHERE name LIKE ? OR email LIKE ?
    ORDER BY name ASC
  `).all(`%${search}%`, `%${search}%`)
  res.json(clients)
})

router.get('/:id', (req, res) => {
  const client = db.prepare('SELECT * FROM clients WHERE id = ?').get(req.params.id)
  if (!client) return res.status(404).json({ error: 'Cliente no encontrado' })
  res.json(client)
})

router.post('/', (req, res) => {
  const { name, email, phone = '' } = req.body
  if (!name || !email) return res.status(400).json({ error: 'Nombre y email requeridos' })

  try {
    const result = db.prepare(
      'INSERT INTO clients (name, email, phone) VALUES (?, ?, ?)'
    ).run(name, email, phone)
    res.status(201).json({ id: result.lastInsertRowid, name, email, phone })
  } catch {
    res.status(409).json({ error: 'El email ya está registrado' })
  }
})

router.put('/:id', (req, res) => {
  const { name, email, phone = '' } = req.body
  try {
    const result = db.prepare(
      'UPDATE clients SET name = ?, email = ?, phone = ? WHERE id = ?'
    ).run(name, email, phone, req.params.id)
    if (!result.changes) return res.status(404).json({ error: 'Cliente no encontrado' })
    res.json({ id: Number(req.params.id), name, email, phone })
  } catch {
    res.status(409).json({ error: 'El email ya está en uso' })
  }
})

router.delete('/:id', (req, res) => {
  const result = db.prepare('DELETE FROM clients WHERE id = ?').run(req.params.id)
  if (!result.changes) return res.status(404).json({ error: 'Cliente no encontrado' })
  res.status(204).end()
})

module.exports = router
