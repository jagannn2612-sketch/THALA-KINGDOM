import { useEffect, useState } from 'react'
import { Link, Navigate } from 'react-router-dom'
import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { Bell, CheckCircle2, Crown, FileText, Package, Plus, Users } from 'lucide-react'
import api from '../api/client'
import { useAuth } from '../context/AuthContext'
import { formatINR } from '../utils/currency'

export default function Dashboard({ forcedRole }) {
  const { user, setUser } = useAuth()
  const [analytics, setAnalytics] = useState(null)
  const [orders, setOrders] = useState([])
  const [products, setProducts] = useState([])
  const [employees, setEmployees] = useState([])
  const [tasks, setTasks] = useState([])
  const [reports, setReports] = useState([])
  const [notifications, setNotifications] = useState([])
  const [wishlist, setWishlist] = useState([])
  const [tab, setTab] = useState('overview')

  // Forms
  const [newTask, setNewTask] = useState({ title: '', department: 'Operations', assigned_to: '', priority: 'HIGH' })
  const [newReport, setNewReport] = useState({ department: 'Cricket & Footwear', title: '', summary: '' })
  const [newEmp, setNewEmp] = useState({ username: '', email: '', first_name: '', role: 'STAFF', department: 'Operations', salary_inr: 30000 })

  const loadData = () => {
    if (!user) return
    api.get('/orders/').then((r) => setOrders(r.data)).catch(() => {})
    api.get('/operations/notifications/').then((r) => setNotifications(r.data)).catch(() => {})

    if (user.role === 'CUSTOMER') {
      api.get('/catalog/wishlist/').then((r) => setWishlist(r.data)).catch(() => {})
    } else {
      api.get('/analytics/summary/').then((r) => setAnalytics(r.data)).catch(() => {})
      api.get('/catalog/products/').then((r) => setProducts(r.data)).catch(() => {})
      api.get('/auth/employees/').then((r) => setEmployees(r.data)).catch(() => {})
      api.get('/operations/tasks/').then((r) => setTasks(r.data)).catch(() => {})
      if (['CEO', 'MANAGER', 'ASSISTANT_MANAGER', 'HEAD'].includes(user.role)) {
        api.get('/operations/reports/').then((r) => setReports(r.data)).catch(() => {})
      }
    }
  }

  useEffect(() => {
    loadData()
  }, [user])

  if (!user) return <Navigate to="/auth" replace />
  if (forcedRole && user.role !== forcedRole) {
    const roleRoutes = {
      CEO: '/ceo-panel',
      MANAGER: '/manager-panel',
      ASSISTANT_MANAGER: '/assistant-manager-panel',
      HEAD: '/head-panel',
      STAFF: '/staff-panel',
      CUSTOMER: '/customer-dashboard',
    }
    return <Navigate to={roleRoutes[user.role] || '/dashboard'} replace />
  }

  const updateOrderStatus = async (orderId, status) => {
    await api.patch(`/orders/${orderId}/status/`, { status })
    loadData()
  }

  const updateStock = async (productId, stock) => {
    await api.patch(`/catalog/products/${productId}/stock/`, { stock: Number(stock) })
    loadData()
  }

  const updateTaskStatus = async (taskId, status) => {
    await api.patch(`/operations/tasks/${taskId}/`, { status })
    loadData()
  }

  const createTask = async (e) => {
    e.preventDefault()
    await api.post('/operations/tasks/', newTask)
    setNewTask({ title: '', department: 'Operations', assigned_to: '', priority: 'HIGH' })
    loadData()
  }

  const submitReport = async (e) => {
    e.preventDefault()
    await api.post('/operations/reports/', newReport)
    setNewReport({ department: 'Cricket & Footwear', title: '', summary: '' })
    loadData()
  }

  const createEmployee = async (e) => {
    e.preventDefault()
    await api.post('/auth/employees/', newEmp)
    setNewEmp({ username: '', email: '', first_name: '', role: 'STAFF', department: 'Operations', salary_inr: 30000 })
    loadData()
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      {/* Header */}
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-gold-500/20 bg-charcoal p-6">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gold-500 text-black">
            <Crown className="h-6 w-6" />
          </div>
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-gold-400">
              {user.role.replace('_', ' ')} PANEL
            </span>
            <h1 className="font-display text-2xl font-bold text-white">
              Welcome, {user.first_name || user.username}
            </h1>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          {['overview', 'orders', ...(user.role === 'CUSTOMER' ? ['wishlist'] : ['inventory', 'tasks', 'team'])].map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`rounded-xl px-4 py-2 text-xs font-bold uppercase tracking-wider ${
                tab === t ? 'bg-gold-500 text-black' : 'border border-zinc-800 bg-obsidian text-zinc-300'
              }`}
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      {/* OVERVIEW TAB */}
      {tab === 'overview' && (
        <div className="space-y-8">
          {user.role !== 'CUSTOMER' && analytics && (
            <>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {['CEO', 'MANAGER'].includes(user.role) && (
                  <>
                    <div className="rounded-2xl border border-zinc-800 bg-charcoal p-5">
                      <p className="text-xs text-zinc-400">Total Revenue</p>
                      <p className="mt-1 text-2xl font-bold text-gold-400">{formatINR(analytics.total_revenue_inr)}</p>
                    </div>
                    <div className="rounded-2xl border border-zinc-800 bg-charcoal p-5">
                      <p className="text-xs text-zinc-400">Estimated Profit</p>
                      <p className="mt-1 text-2xl font-bold text-emerald-400">{formatINR(analytics.estimated_profit_inr)}</p>
                    </div>
                  </>
                )}
                <div className="rounded-2xl border border-zinc-800 bg-charcoal p-5">
                  <p className="text-xs text-zinc-400">Total Orders</p>
                  <p className="mt-1 text-2xl font-bold text-white">{analytics.total_orders}</p>
                </div>
                <div className="rounded-2xl border border-zinc-800 bg-charcoal p-5">
                  <p className="text-xs text-zinc-400">Low Stock Alerts</p>
                  <p className="mt-1 text-2xl font-bold text-red-400">{analytics.low_stock_count}</p>
                </div>
              </div>

              {['CEO', 'MANAGER'].includes(user.role) && analytics.category_sales?.length > 0 && (
                <div className="rounded-2xl border border-zinc-800 bg-charcoal p-6">
                  <h2 className="mb-4 font-display text-lg font-bold text-white">REVENUE BY SPORT (₹)</h2>
                  <div className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={analytics.category_sales}>
                        <XAxis dataKey="name" stroke="#a1a1aa" fontSize={12} />
                        <YAxis stroke="#a1a1aa" fontSize={12} />
                        <Tooltip contentStyle={{ backgroundColor: '#141414', borderColor: '#D4AF37' }} />
                        <Bar dataKey="revenue" fill="#D4AF37" radius={[6, 6, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              )}
            </>
          )}

          {/* Notifications */}
          <div className="rounded-2xl border border-zinc-800 bg-charcoal p-6">
            <h2 className="mb-4 flex items-center gap-2 font-display text-lg font-bold text-white">
              <Bell className="h-5 w-5 text-gold-500" /> NOTIFICATIONS
            </h2>
            {notifications.length === 0 ? (
              <p className="text-sm text-zinc-400">No new notifications.</p>
            ) : (
              <div className="space-y-2">
                {notifications.map((n) => (
                  <div key={n.id} className="rounded-xl border border-zinc-800 bg-obsidian p-3 text-sm">
                    <p className="font-semibold text-gold-400">{n.title}</p>
                    <p className="text-zinc-300">{n.message}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* ORDERS TAB */}
      {tab === 'orders' && (
        <div className="space-y-4">
          {orders.map((ord) => (
            <div key={ord.id} className="rounded-2xl border border-zinc-800 bg-charcoal p-5">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <span className="font-display text-lg font-bold text-gold-400">{ord.order_number}</span>
                  <p className="text-xs text-zinc-400">
                    {ord.shipping_name} • {ord.payment_method} ({ord.payment_status}) • {formatINR(ord.total_inr)}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  {user.role !== 'CUSTOMER' ? (
                    <select
                      value={ord.status}
                      onChange={(e) => updateOrderStatus(ord.id, e.target.value)}
                      className="rounded-xl border border-zinc-700 bg-obsidian px-3 py-1.5 text-xs font-bold text-white"
                    >
                      {['PENDING', 'CONFIRMED', 'PACKED', 'SHIPPED', 'OUT_FOR_DELIVERY', 'DELIVERED', 'CANCELLED'].map((s) => (
                        <option key={s} value={s}>{s}</option>
                      ))}
                    </select>
                  ) : (
                    <span className="rounded-full bg-gold-500/15 px-3 py-1 text-xs font-bold text-gold-400">
                      {ord.status}
                    </span>
                  )}
                  <Link
                    to={`/invoice/${ord.id}`}
                    className="flex items-center gap-1 rounded-xl border border-zinc-700 px-3 py-1.5 text-xs font-bold text-white hover:border-gold-500"
                  >
                    <FileText className="h-3.5 w-3.5" /> Invoice
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* INVENTORY TAB (Staff+) */}
      {tab === 'inventory' && user.role !== 'CUSTOMER' && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {products.map((p) => (
            <div key={p.id} className="flex items-center justify-between rounded-2xl border border-zinc-800 bg-charcoal p-4">
              <div>
                <p className="font-semibold text-white">{p.name}</p>
                <p className="text-xs text-zinc-400">{p.sku} • {formatINR(p.effective_price_inr)}</p>
              </div>
              <input
                type="number"
                defaultValue={p.stock}
                onBlur={(e) => updateStock(p.id, e.target.value)}
                className="w-20 rounded-xl border border-zinc-700 bg-obsidian px-2 py-1.5 text-center text-sm text-white"
              />
            </div>
          ))}
        </div>
      )}

      {/* TASKS & REPORTS TAB (Staff+) */}
      {tab === 'tasks' && user.role !== 'CUSTOMER' && (
        <div className="grid gap-8 md:grid-cols-2">
          <div className="space-y-4">
            <h2 className="font-display text-xl font-bold text-white">TASKS</h2>
            {tasks.map((t) => (
              <div key={t.id} className="rounded-2xl border border-zinc-800 bg-charcoal p-4">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-white">{t.title}</span>
                  <select
                    value={t.status}
                    onChange={(e) => updateTaskStatus(t.id, e.target.value)}
                    className="rounded-lg border border-zinc-700 bg-obsidian px-2 py-1 text-xs text-gold-400"
                  >
                    <option value="PENDING">PENDING</option>
                    <option value="IN_PROGRESS">IN_PROGRESS</option>
                    <option value="COMPLETED">COMPLETED</option>
                  </select>
                </div>
                <p className="mt-1 text-xs text-zinc-400">
                  Assigned to: {t.assigned_to_name} • Priority: {t.priority}
                </p>
              </div>
            ))}
          </div>

          {['CEO', 'MANAGER', 'ASSISTANT_MANAGER', 'HEAD'].includes(user.role) && (
            <div className="space-y-6">
              <form onSubmit={createTask} className="rounded-2xl border border-zinc-800 bg-charcoal p-5 space-y-3">
                <h3 className="font-bold text-white">Assign New Task</h3>
                <input
                  required
                  placeholder="Task Title"
                  value={newTask.title}
                  onChange={(e) => setNewTask({ ...newTask, title: e.target.value })}
                  className="w-full rounded-xl border border-zinc-800 bg-obsidian px-3 py-2 text-sm text-white"
                />
                <select
                  required
                  value={newTask.assigned_to}
                  onChange={(e) => setNewTask({ ...newTask, assigned_to: e.target.value })}
                  className="w-full rounded-xl border border-zinc-800 bg-obsidian px-3 py-2 text-sm text-white"
                >
                  <option value="">Select Employee</option>
                  {employees.map((emp) => (
                    <option key={emp.id} value={emp.id}>{emp.username} ({emp.role})</option>
                  ))}
                </select>
                <button type="submit" className="gpu-btn rounded-xl bg-gold-500 px-4 py-2 text-xs font-bold text-black">
                  Assign Task
                </button>
              </form>

              <form onSubmit={submitReport} className="rounded-2xl border border-zinc-800 bg-charcoal p-5 space-y-3">
                <h3 className="font-bold text-white">Submit Department Report</h3>
                <input
                  required
                  placeholder="Report Title"
                  value={newReport.title}
                  onChange={(e) => setNewReport({ ...newReport, title: e.target.value })}
                  className="w-full rounded-xl border border-zinc-800 bg-obsidian px-3 py-2 text-sm text-white"
                />
                <textarea
                  required
                  placeholder="Summary"
                  value={newReport.summary}
                  onChange={(e) => setNewReport({ ...newReport, summary: e.target.value })}
                  className="w-full rounded-xl border border-zinc-800 bg-obsidian px-3 py-2 text-sm text-white"
                />
                <button type="submit" className="gpu-btn rounded-xl bg-gold-500 px-4 py-2 text-xs font-bold text-black">
                  Submit Report
                </button>
              </form>
            </div>
          )}
        </div>
      )}

      {/* TEAM TAB (Staff+) */}
      {tab === 'team' && user.role !== 'CUSTOMER' && (
        <div className="grid gap-8 md:grid-cols-2">
          <div className="space-y-3">
            <h2 className="font-display text-xl font-bold text-white">EMPLOYEES</h2>
            {employees.map((emp) => (
              <div key={emp.id} className="flex items-center justify-between rounded-2xl border border-zinc-800 bg-charcoal p-4">
                <div>
                  <p className="font-semibold text-white">{emp.first_name || emp.username}</p>
                  <p className="text-xs text-gold-400">{emp.role} • {emp.department}</p>
                </div>
                {user.role === 'CEO' && <span className="text-xs text-zinc-400">{formatINR(emp.salary_inr)}/mo</span>}
              </div>
            ))}
          </div>

          {['CEO', 'MANAGER'].includes(user.role) && (
            <form onSubmit={createEmployee} className="h-fit rounded-2xl border border-zinc-800 bg-charcoal p-5 space-y-3">
              <h3 className="font-bold text-white">Add Employee</h3>
              <input
                required
                placeholder="Username"
                value={newEmp.username}
                onChange={(e) => setNewEmp({ ...newEmp, username: e.target.value })}
                className="w-full rounded-xl border border-zinc-800 bg-obsidian px-3 py-2 text-sm text-white"
              />
              <input
                required
                type="email"
                placeholder="Email"
                value={newEmp.email}
                onChange={(e) => setNewEmp({ ...newEmp, email: e.target.value })}
                className="w-full rounded-xl border border-zinc-800 bg-obsidian px-3 py-2 text-sm text-white"
              />
              <select
                value={newEmp.role}
                onChange={(e) => setNewEmp({ ...newEmp, role: e.target.value })}
                className="w-full rounded-xl border border-zinc-800 bg-obsidian px-3 py-2 text-sm text-white"
              >
                <option value="STAFF">STAFF</option>
                <option value="HEAD">HEAD</option>
                <option value="ASSISTANT_MANAGER">ASSISTANT_MANAGER</option>
                <option value="MANAGER">MANAGER</option>
              </select>
              <button type="submit" className="gpu-btn rounded-xl bg-gold-500 px-4 py-2 text-xs font-bold text-black">
                Create Employee
              </button>
            </form>
          )}
        </div>
      )}

      {/* WISHLIST TAB (Customer) */}
      {tab === 'wishlist' && user.role === 'CUSTOMER' && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {wishlist.map((w) => (
            <Link
              key={w.id}
              to={`/product/${w.product_detail.slug}`}
              className="gpu-card rounded-2xl border border-zinc-800 bg-charcoal p-4"
            >
              <img src={w.product_detail.image_url} alt={w.product_detail.name} className="h-40 w-full rounded-xl object-cover" />
              <p className="mt-3 font-semibold text-white">{w.product_detail.name}</p>
              <p className="text-sm font-bold text-gold-400">{formatINR(w.product_detail.effective_price_inr)}</p>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
