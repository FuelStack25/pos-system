const router = require('express').Router()
const db = require('../db/database')

router.get('/', (req, res) => {
  const sales = db.prepare(`
    SELECT s.id, s.total, s.created_at,
           c.name as client_name
    FROM sales s
    LEFT JOIN clients c ON c.id = s.client_id
    ORDER BY s.created_at DESC
    LIMIT 50
  `).all()
  res.json(sales)
})

router.get('/:id', (req, res) => {
  const sale = db.prepare(`
    SELECT s.id, s.total, s.created_at,
           c.name as client_name, c.email as client_email
    FROM sales s
    LEFT JOIN clients c ON c.id = s.client_id
    WHERE s.id = ?
  `).get(req.params.id)

  if (!sale) return res.status(404).json({ error: 'Venta no encontrada' })

  const items = db.prepare(`
    SELECT si.quantity, si.unit_price,
           p.name as product_name
    FROM sale_items si
    JOIN products p ON p.id = si.product_id
    WHERE si.sale_id = ?
  `).all(req.params.id)

  res.json({ ...sale, items })
})

router.post('/', (req, res) => {
  const { client_id, items } = req.body

  if (!items?.length) return res.status(400).json({ error: 'La venta debe tener al menos un producto' })

  const createSale = db.transaction(() => {
    for (const item of items) {
      const product = db.prepare('SELECT stock FROM products WHERE id = ?').get(item.product_id)
      if (!product) throw new Error(`Producto ${item.product_id} no encontrado`)
      if (product.stock < item.quantity) throw new Error(`Stock insuficiente para producto ${item.product_id}`)
    }

    const total = items.reduce((sum, item) => sum + item.unit_price * item.quantity, 0)

    const sale = db.prepare(
      'INSERT INTO sales (client_id, total) VALUES (?, ?)'
    ).run(client_id || null, total)

    for (const item of items) {
      db.prepare(
        'INSERT INTO sale_items (sale_id, product_id, quantity, unit_price) VALUES (?, ?, ?, ?)'
      ).run(sale.lastInsertRowid, item.product_id, item.quantity, item.unit_price)

      db.prepare(
        'UPDATE products SET stock = stock - ? WHERE id = ?'
      ).run(item.quantity, item.product_id)
    }

    return sale.lastInsertRowid
  })

  try {
    const saleId = createSale()
    const created = db.prepare(`
      SELECT s.id, s.total, s.created_at, c.name as client_name
      FROM sales s LEFT JOIN clients c ON c.id = s.client_id
      WHERE s.id = ?
    `).get(saleId)
    res.status(201).json(created)
  } catch (err) {
    res.status(400).json({ error: err.message })
  }
})

module.exports = router
