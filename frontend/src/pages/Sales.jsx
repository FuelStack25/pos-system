import { useEffect, useState, useRef } from 'react'
import { Search, Plus, Minus, Trash2, ShoppingCart, CheckCircle, X, User } from 'lucide-react'
import api from '../services/api'

function Receipt({ sale, onClose }) {
  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-sm p-6">
        <div className="flex flex-col items-center mb-6">
          <div className="bg-green-100 p-3 rounded-full mb-3">
            <CheckCircle size={28} className="text-green-600" />
          </div>
          <h3 className="text-lg font-bold text-slate-900">Venta completada</h3>
          <p className="text-sm text-slate-500">#{String(sale.id).padStart(6, '0')}</p>
        </div>

        <div className="border-t border-dashed border-slate-200 pt-4 mb-4 space-y-2">
          {sale.items.map((item, i) => (
            <div key={i} className="flex justify-between text-sm">
              <span className="text-slate-700">{item.product_name} <span className="text-slate-400">x{item.quantity}</span></span>
              <span className="font-medium">${(item.unit_price * item.quantity).toLocaleString()}</span>
            </div>
          ))}
        </div>

        <div className="border-t border-slate-200 pt-3 flex justify-between font-bold text-slate-900">
          <span>Total</span>
          <span>${sale.total.toLocaleString()}</span>
        </div>

        {sale.client_name && (
          <p className="text-center text-xs text-slate-400 mt-3">Cliente: {sale.client_name}</p>
        )}

        <p className="text-center text-xs text-slate-400 mt-1">
          {new Date(sale.created_at).toLocaleString('es')}
        </p>

        <button
          onClick={onClose}
          className="w-full mt-6 bg-slate-900 hover:bg-slate-700 text-white py-2.5 rounded-xl font-medium transition-colors"
        >
          Nueva venta
        </button>
      </div>
    </div>
  )
}

export default function Sales() {
  const [products, setProducts] = useState([])
  const [clients, setClients] = useState([])
  const [search, setSearch] = useState('')
  const [cart, setCart] = useState([])
  const [clientId, setClientId] = useState('')
  const [loading, setLoading] = useState(false)
  const [receipt, setReceipt] = useState(null)
  const searchRef = useRef()

  useEffect(() => {
    api.get('/clients').then(r => setClients(r.data))
  }, [])

  useEffect(() => {
    if (!search.trim()) { setProducts([]); return }
    api.get('/products', { params: { search } }).then(r => setProducts(r.data))
  }, [search])

  const addToCart = (product) => {
    setCart(prev => {
      const exists = prev.find(i => i.product_id === product.id)
      if (exists) {
        if (exists.quantity >= product.stock) return prev
        return prev.map(i => i.product_id === product.id ? { ...i, quantity: i.quantity + 1 } : i)
      }
      if (product.stock === 0) return prev
      return [...prev, { product_id: product.id, name: product.name, unit_price: product.price, quantity: 1, stock: product.stock }]
    })
    setSearch('')
    setProducts([])
    searchRef.current?.focus()
  }

  const updateQty = (product_id, delta) => {
    setCart(prev => prev
      .map(i => i.product_id === product_id ? { ...i, quantity: i.quantity + delta } : i)
      .filter(i => i.quantity > 0)
    )
  }

  const removeFromCart = (product_id) => setCart(prev => prev.filter(i => i.product_id !== product_id))

  const total = cart.reduce((sum, i) => sum + i.unit_price * i.quantity, 0)

  const handleCheckout = async () => {
    if (!cart.length) return
    setLoading(true)
    try {
      const res = await api.post('/sales', {
        client_id: clientId || null,
        items: cart.map(i => ({ product_id: i.product_id, quantity: i.quantity, unit_price: i.unit_price }))
      })
      const detail = await api.get(`/sales/${res.data.id}`)
      setReceipt(detail.data)
      setCart([])
      setClientId('')
    } catch (err) {
      alert(err.response?.data?.error || 'Error al procesar la venta')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex gap-4 h-[calc(100vh-6rem)]">
      {/* Left — product search */}
      <div className="flex-1 flex flex-col gap-4 min-w-0">
        <h2 className="text-xl font-bold text-slate-900">Caja</h2>

        <div className="relative">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            ref={searchRef}
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Buscar producto por nombre..."
            className="w-full pl-9 pr-3 py-2.5 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
            autoFocus
          />
        </div>

        {products.length > 0 && (
          <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
            {products.map(p => (
              <button
                key={p.id}
                onClick={() => addToCart(p)}
                disabled={p.stock === 0}
                className="w-full flex items-center justify-between px-4 py-3 hover:bg-blue-50 transition-colors border-b border-slate-50 last:border-0 disabled:opacity-40 disabled:cursor-not-allowed"
              >
                <div className="text-left">
                  <p className="text-sm font-medium text-slate-900">{p.name}</p>
                  <p className="text-xs text-slate-400">{p.category} · Stock: {p.stock}</p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-bold text-blue-600">${Number(p.price).toLocaleString()}</p>
                  {p.stock === 0 && <p className="text-xs text-red-500">Sin stock</p>}
                </div>
              </button>
            ))}
          </div>
        )}

        {search && products.length === 0 && (
          <div className="bg-white rounded-xl border border-slate-100 px-4 py-8 text-center text-slate-400 text-sm">
            No se encontraron productos
          </div>
        )}
      </div>

      {/* Right — cart */}
      <div className="w-80 flex flex-col bg-white rounded-xl shadow-sm border border-slate-100">
        <div className="px-4 py-4 border-b border-slate-100 flex items-center gap-2">
          <ShoppingCart size={18} className="text-slate-600" />
          <span className="font-semibold text-slate-900">Carrito</span>
          {cart.length > 0 && (
            <span className="ml-auto bg-blue-600 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center font-bold">
              {cart.length}
            </span>
          )}
        </div>

        <div className="flex-1 overflow-auto px-4 py-3 space-y-2">
          {cart.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-slate-300">
              <ShoppingCart size={40} />
              <p className="text-sm mt-2">Carrito vacío</p>
            </div>
          ) : (
            cart.map(item => (
              <div key={item.product_id} className="flex items-center gap-2 bg-slate-50 rounded-lg p-2">
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-medium text-slate-900 truncate">{item.name}</p>
                  <p className="text-xs text-slate-500">${item.unit_price.toLocaleString()} c/u</p>
                </div>
                <div className="flex items-center gap-1">
                  <button onClick={() => updateQty(item.product_id, -1)} className="p-1 hover:bg-slate-200 rounded transition-colors">
                    <Minus size={12} />
                  </button>
                  <span className="text-sm font-bold w-5 text-center">{item.quantity}</span>
                  <button
                    onClick={() => updateQty(item.product_id, 1)}
                    disabled={item.quantity >= item.stock}
                    className="p-1 hover:bg-slate-200 rounded transition-colors disabled:opacity-30"
                  >
                    <Plus size={12} />
                  </button>
                </div>
                <p className="text-xs font-bold text-slate-900 w-16 text-right">
                  ${(item.unit_price * item.quantity).toLocaleString()}
                </p>
                <button onClick={() => removeFromCart(item.product_id)} className="p-1 text-slate-300 hover:text-red-500 transition-colors">
                  <Trash2 size={13} />
                </button>
              </div>
            ))
          )}
        </div>

        <div className="px-4 py-4 border-t border-slate-100 space-y-3">
          <div className="flex items-center gap-2">
            <User size={14} className="text-slate-400" />
            <select
              value={clientId}
              onChange={e => setClientId(e.target.value)}
              className="flex-1 border border-slate-300 rounded-lg px-2 py-1.5 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">Sin cliente</option>
              {clients.map(c => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </div>

          <div className="flex justify-between text-sm font-bold text-slate-900">
            <span>Total</span>
            <span>${total.toLocaleString()}</span>
          </div>

          <button
            onClick={handleCheckout}
            disabled={!cart.length || loading}
            className="w-full bg-blue-600 hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed text-white font-medium py-2.5 rounded-xl transition-colors"
          >
            {loading ? 'Procesando...' : `Cobrar $${total.toLocaleString()}`}
          </button>
        </div>
      </div>

      {receipt && <Receipt sale={receipt} onClose={() => setReceipt(null)} />}
    </div>
  )
}
