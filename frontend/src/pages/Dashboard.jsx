import { useEffect, useState } from 'react'
import { Package, Users, TrendingUp, DollarSign } from 'lucide-react'
import api from '../services/api'

function StatCard({ icon: Icon, label, value, color }) {
  return (
    <div className="bg-white rounded-xl p-5 shadow-sm border border-slate-100">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-slate-500">{label}</p>
          <p className="text-2xl font-bold text-slate-900 mt-1">{value}</p>
        </div>
        <div className={`p-3 rounded-xl ${color}`}>
          <Icon size={22} className="text-white" />
        </div>
      </div>
    </div>
  )
}

export default function Dashboard() {
  const [stats, setStats] = useState(null)
  const [topProducts, setTopProducts] = useState([])

  useEffect(() => {
    api.get('/reports/summary').then(r => setStats(r.data))
    api.get('/reports/top-products').then(r => setTopProducts(r.data))
  }, [])

  return (
    <div className="space-y-6">
      <h2 className="text-xl font-bold text-slate-900">Dashboard</h2>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon={DollarSign} label="Ventas hoy" value={stats ? `$${stats.salesToday.toLocaleString()}` : '—'} color="bg-blue-500" />
        <StatCard icon={TrendingUp} label="Ventas este mes" value={stats ? `$${stats.salesMonth.toLocaleString()}` : '—'} color="bg-green-500" />
        <StatCard icon={Package} label="Productos" value={stats?.totalProducts ?? '—'} color="bg-violet-500" />
        <StatCard icon={Users} label="Clientes" value={stats?.totalClients ?? '—'} color="bg-orange-500" />
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-5">
        <h3 className="font-semibold text-slate-900 mb-4">Productos más vendidos</h3>
        {topProducts.length === 0 ? (
          <p className="text-slate-400 text-sm">Sin datos aún</p>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-slate-500 border-b border-slate-100">
                <th className="pb-2">Producto</th>
                <th className="pb-2">Unidades</th>
                <th className="pb-2 text-right">Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {topProducts.map(p => (
                <tr key={p.id}>
                  <td className="py-2.5 text-slate-900">{p.name}</td>
                  <td className="py-2.5 text-slate-600">{p.units}</td>
                  <td className="py-2.5 text-right font-medium">${p.total.toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  )
}
