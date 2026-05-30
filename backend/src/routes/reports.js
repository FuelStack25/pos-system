const router = require('express').Router()
const db = require('../db/database')

function getDateFilter(period) {
  switch (period) {
    case 'today': return "date(created_at) = date('now')"
    case 'week': return "created_at >= date('now', '-7 days')"
    case 'year': return "strftime('%Y', created_at) = strftime('%Y', 'now')"
    default: return "strftime('%Y-%m', created_at) = strftime('%Y-%m', 'now')"
  }
}

router.get('/summary', (req, res) => {
  const { period = 'month' } = req.query
  const filter = getDateFilter(period)

  const salesToday = db.prepare(`SELECT COALESCE(SUM(total), 0) as total FROM sales WHERE ${getDateFilter('today')}`).get().total
  const salesMonth = db.prepare(`SELECT COALESCE(SUM(total), 0) as total FROM sales WHERE ${filter}`).get().total
  const totalProducts = db.prepare('SELECT COUNT(*) as count FROM products').get().count
  const totalClients = db.prepare('SELECT COUNT(*) as count FROM clients').get().count

  res.json({ salesToday, salesMonth, totalProducts, totalClients })
})

router.get('/top-products', (req, res) => {
  const { period = 'month', limit = 5 } = req.query
  const filter = getDateFilter(period)

  const products = db.prepare(`
    SELECT
      p.id,
      p.name,
      SUM(si.quantity) as units,
      SUM(si.quantity * si.unit_price) as total
    FROM sale_items si
    JOIN products p ON p.id = si.product_id
    JOIN sales s ON s.id = si.sale_id
    WHERE ${filter.replace('created_at', 's.created_at')}
    GROUP BY p.id
    ORDER BY units DESC
    LIMIT ?
  `).all(Number(limit))

  res.json(products)
})

module.exports = router
