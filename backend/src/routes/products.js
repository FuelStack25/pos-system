const router = require('express').Router()
const db = require('../db/database')

router.get('/', (req, res) => {
  const { search = '' } = req.query
  const products = db.prepare(`
    SELECT * FROM products
    WHERE name LIKE ? OR category LIKE ?
    ORDER BY name ASC
  `).all(`%${search}%`, `%${search}%`)
  res.json(products)
})

router.get('/:id', (req, res) => {
  const product = db.prepare('SELECT * FROM products WHERE id = ?').get(req.params.id)
  if (!product) return res.status(404).json({ error: 'Producto no encontrado' })
  res.json(product)
})

router.post('/', (req, res) => {
  const { name, category, price, stock } = req.body
  if (!name || !category || price == null || stock == null)
    return res.status(400).json({ error: 'Todos los campos son requeridos' })

  const result = db.prepare(
    'INSERT INTO products (name, category, price, stock) VALUES (?, ?, ?, ?)'
  ).run(name, category, Number(price), Number(stock))

  res.status(201).json({ id: result.lastInsertRowid, name, category, price: Number(price), stock: Number(stock) })
})

router.put('/:id', (req, res) => {
  const { name, category, price, stock } = req.body
  const result = db.prepare(
    'UPDATE products SET name = ?, category = ?, price = ?, stock = ? WHERE id = ?'
  ).run(name, category, Number(price), Number(stock), req.params.id)

  if (!result.changes) return res.status(404).json({ error: 'Producto no encontrado' })
  res.json({ id: Number(req.params.id), name, category, price: Number(price), stock: Number(stock) })
})

router.delete('/:id', (req, res) => {
  const result = db.prepare('DELETE FROM products WHERE id = ?').run(req.params.id)
  if (!result.changes) return res.status(404).json({ error: 'Producto no encontrado' })
  res.status(204).end()
})

module.exports = router
