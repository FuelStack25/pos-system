import { useEffect, useState } from 'react'
import { TrendingUp, DollarSign, Package, Users } from 'lucide-react'
import api from '../services/api'

function Card({ icon: Icon, label, value, sub, color }) {
  return (
    <div className="bg-white rounded-xl p-5 shadow-sm border border-slate-100">
      <div className="flex items-center gap-3 mb-3">
        <div className={`p-2 rounded-lg ${color}`}>
          <Icon size={18} className="text-white" />
        </div>
        <p className="text-sm text-slate-500">{label}</p>
      </div>
      <p className="text-2xl font-bold text-slate-900">{value}</p>
      {sub && <p className="text-xs text-slate-400 mt-1">{sub}</p>}
    </div>
  )
}

export default function Reports() {
  const [summary, setSummary] = useState(null)
  const [topProducts, setTopProducts] = useState([])
  const [period, setPeriod] = useState('month')

  useEffect(() => {
    api.get('/reports/summary', { params: { period } }).then(r => setSummary(r.data))
    api.get('/reports/top-products', { params: { period } }).then(r => setTopProducts(r.data))
  }, [period])

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold text-slate-900">Reportes</h2>
        <select value={period} onChange={e => setPeriod(e.target.value)}
          className="border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
          <option value="today">Hoy</option>
          <option value="week">Esta semana</option>
          <option value="month">Este mes</option>
          <option value="year">Este año</option>
        </select>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card icon={DollarSign} label="Ingresos" value={summary ? `$${summary.salesToday.toLocaleString()}` : '—'} color="bg-blue-500" />
        <Card icon={TrendingUp} label="Ventas mes" value={summary ? `$${summary.salesMonth.toLocaleString()}` : '—'} color="bg-green-500" />
        <Card icon={Package} label="Productos" value={summary?.totalProducts ?? '—'} color="bg-violet-500" />
        <Card icon={Users} label="Clientes" value={summary?.totalClients ?? '—'} color="bg-orange-500" />
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-5">
        <h3 className="font-semibold text-slate-900 mb-4">Top productos vendidos</h3>
        {topProducts.length === 0 ? (
          <p className="text-slate-400 text-sm py-4">Sin datos para este período</p>
        ) : (
          <div className="space-y-3">
            {topProducts.map((p, i) => (
              <div key={p.id} className="flex items-center gap-3">
                <span className="text-sm font-bold text-slate-300 w-5">#{i + 1}</span>
                <div className="flex-1">
                  <div className="flex justify-between text-sm mb-1">
                    <span className="font-medium text-slate-900">{p.name}</span>
                    <span className="text-slate-500">{p.units} uds · ${p.total.toLocaleString()}</span>
                  </div>
                  <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-blue-500 rounded-full"
                      style={{ width: `${(p.units / topProducts[0].units) * 100}%` }}
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
