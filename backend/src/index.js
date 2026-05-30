require('dotenv').config()
const express = require('express')
const cors = require('cors')
const helmet = require('helmet')
const auth = require('./middleware/auth')

const app = express()
const PORT = process.env.PORT || 3000

app.use(helmet())
app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:5173' }))
app.use(express.json())

app.use('/api/auth', require('./routes/auth'))
app.use('/api/products', auth, require('./routes/products'))
app.use('/api/clients', auth, require('./routes/clients'))
app.use('/api/reports', auth, require('./routes/reports'))
app.use('/api/sales', auth, require('./routes/sales'))

app.get('/api/health', (_, res) => res.json({ status: 'ok' }))

app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`))
