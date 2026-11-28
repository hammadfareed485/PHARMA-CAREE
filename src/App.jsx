import { useState, useEffect, useMemo } from 'react'
import { Icon, DEPARTMENTS, FALLBACK_IMG, classifyMedicine } from './Icons'

const escapeCsv = (val) => `"${String(val ?? '').replace(/"/g, '""')}"`

const downloadCsv = (filename, headers, rows) => {
  const csvContent =
    '\uFEFF' +
    [headers.map(escapeCsv).join(','), ...rows.map((r) => r.map(escapeCsv).join(','))].join('\n')
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}

export default function AdminDashboard({
  medicines,
  orders,
  appointments,
  loadingOrders,
  onRefreshData,
  onUpdateOrderStatus,
  onSendWhatsApp,
  onSendSMS,
  onAddMedicine,
  onUpdateMedicine,
  onDeleteMedicine,
  onLoadSamples,
  onUpdateAppointmentStatus,
  onViewStore,
  onLogout
}) {
  const [adminTab, setAdminTab] = useState('overview')
  const [orderStatusFilter, setOrderStatusFilter] = useState('All')
  const [orderSearch, setOrderSearch] = useState('')
  const [invSearch, setInvSearch] = useState('')
  const [saving, setSaving] = useState(false)

  const [editingMed, setEditingMed] = useState(null)
  const [newMed, setNewMed] = useState({
    name: '',
    formula: '',
    price: '',
    stock: '',
    expiryDate: '',
    imageUrl: '',
    imageFile: null
  })
  const [filePreviewUrl, setFilePreviewUrl] = useState('')

  useEffect(() => {
    if (!newMed.imageFile) {
      setFilePreviewUrl('')
      return
    }
    const objUrl = URL.createObjectURL(newMed.imageFile)
    setFilePreviewUrl(objUrl)
    return () => URL.revokeObjectURL(objUrl)
  }, [newMed.imageFile])

  const lowStockAlerts = useMemo(() => medicines.filter((m) => Number(m.stock) < 10), [medicines])
  const expiryAlerts = useMemo(
    () =>
      medicines.filter((m) => {
        if (!m.expiryDate) return false
        const daysLeft = (new Date(m.expiryDate) - new Date()) / 86400000
        return daysLeft > 0 && daysLeft <= 60
      }),
    [medicines]
  )

  const analytics = useMemo(() => {
    const totalRevenue = orders.reduce((s, o) => s + (Number(o.totalBill) || 0), 0)
    const pendingCount = orders.filter((o) => o.status === 'Pending').length
    const shippedCount = orders.filter((o) => o.status === 'Shipped').length
    const deliveredCount = orders.filter((o) => o.status === 'Delivered').length
    const totalStockUnits = medicines.reduce((s, m) => s + (Number(m.stock) || 0), 0)
    const inventoryValue = medicines.reduce(
      (s, m) => s + (Number(m.price) || 0) * (Number(m.stock) || 0),
      0
    )
    return { totalRevenue, pendingCount, shippedCount, deliveredCount, totalStockUnits, inventoryValue }
  }, [orders, medicines])

  // Real SVG Bar Chart Data: Top 6 Medicines by Order Revenue (falls back to Inventory Value)
  const chartData = useMemo(() => {
    const salesMap = {}
    orders.forEach((o) => {
      ;(o.items || []).forEach((it) => {
        const key = it.name || 'Item'
        salesMap[key] = (salesMap[key] || 0) + (Number(it.price) || 0) * (Number(it.cartQuantity) || 1)
      })
    })
    const entries = Object.entries(salesMap)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 6)
      .map(([name, value]) => ({ name, value }))

    if (entries.length > 0) {
      return { mode: 'Top Selling Medicines (Revenue Rs)', items: entries }
    }
    const invEntries = [...medicines]
      .map((m) => ({ name: m.name, value: (Number(m.price) || 0) * (Number(m.stock) || 0) }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 6)
    return { mode: 'Top Stock Value by Medicine (Rs)', items: invEntries }
  }, [orders, medicines])

  const deptDistribution = useMemo(() => {
    const map = {}
    DEPARTMENTS.forEach((d) => { map[d.id] = 0 })
    medicines.forEach((m) => {
      const cat = classifyMedicine(m)
      map[cat] = (map[cat] || 0) + 1
    })
    return DEPARTMENTS.map((d) => ({
      ...d,
      count: map[d.id] || 0,
      pct: medicines.length ? Math.round(((map[d.id] || 0) / medicines.length) * 100) : 0
    }))
  }, [medicines])

  const filteredOrders = useMemo(
    () =>
      orders.filter((o) => {
        if (orderStatusFilter !== 'All' && o.status !== orderStatusFilter) return false
        const q = orderSearch.toLowerCase()
        return (
          (o.customerName || '').toLowerCase().includes(q) ||
          (o.phone || '').toLowerCase().includes(q)
        )
      }),
    [orders, orderStatusFilter, orderSearch]
  )

  const filteredInventory = useMemo(() => {
    const q = invSearch.toLowerCase()
    return medicines.filter(
      (m) =>
        (m.name || '').toLowerCase().includes(q) ||
        (m.formula || '').toLowerCase().includes(q) ||
        classifyMedicine(m).toLowerCase().includes(q)
    )
  }, [medicines, invSearch])

  const exportOrdersCsv = () => {
    const dateTag = new Date().toISOString().split('T')[0]
    downloadCsv(
      `pharmacare_orders_${dateTag}.csv`,
      ['Order ID', 'Customer Name', 'Phone', 'Address', 'Items', 'Payment Method', 'TID', 'Total Bill (Rs)', 'Status'],
      orders.map((o) => [
        o._id,
        o.customerName,
        o.phone,
        o.address,
        (o.items || []).map((i) => `${i.name} x${i.cartQuantity}`).join(' | '),
        o.paymentMethod,
        o.transactionId || '',
        o.totalBill,
        o.status
      ])
    )
  }

  const exportInventoryCsv = () => {
    const dateTag = new Date().toISOString().split('T')[0]
    downloadCsv(
      `pharmacare_inventory_${dateTag}.csv`,
      ['Medicine Name', 'Formula', 'Department', 'Price (Rs)', 'Stock Units', 'Stock Value (Rs)', 'Expiry Date'],
      medicines.map((m) => [
        m.name,
        m.formula,
        classifyMedicine(m),
        m.price,
        m.stock,
        (Number(m.price) || 0) * (Number(m.stock) || 0),
        m.expiryDate || ''
      ])
    )
  }

  const submitAdd = async (e) => {
    e.preventDefault()
    setSaving(true)
    const ok = await onAddMedicine(newMed)
    setSaving(false)
    if (ok) {
      setNewMed({ name: '', formula: '', price: '', stock: '', expiryDate: '', imageUrl: '', imageFile: null })
      const el = document.getElementById('adminFileInput')
      if (el) el.value = ''
    }
  }

  const submitEdit = async (e) => {
    e.preventDefault()
    setSaving(true)
    const ok = await onUpdateMedicine(editingMed)
    setSaving(false)
    if (ok) setEditingMed(null)
  }

  const previewSrc = filePreviewUrl || (newMed.imageUrl && newMed.imageUrl.trim()) || FALLBACK_IMG
  const maxChartVal = Math.max(1, ...chartData.items.map((d) => d.value))

  const navItems = [
    { id: 'overview', icon: 'dashboard', label: 'Overview & Analytics' },
    { id: 'orders', icon: 'package', label: `Orders (${loadingOrders ? '...' : orders.length})` },
    { id: 'inventory', icon: 'pill', label: `Inventory (${medicines.length})` },
    { id: 'appointments', icon: 'calendar', label: `Consultations (${appointments.length})` },
    { id: 'add', icon: 'plus', label: 'Add Medicine' }
  ]

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-[#0b1120] text-slate-100">
      {/* Edit Medicine Modal */}
      {editingMed && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm flex justify-center items-center z-[260] p-4">
          <div className="w-full max-w-lg rounded-3xl shadow-2xl p-6 relative border border-slate-700 bg-[#111827] text-white">
            <button
              onClick={() => setEditingMed(null)}
              className="absolute top-4 right-4 text-slate-400 hover:text-rose-400 w-9 h-9 rounded-full bg-slate-800 flex items-center justify-center cursor-pointer"
            >
              <Icon name="close" className="w-4 h-4" />
            </button>
            <h3 className="text-lg font-black mb-4 pb-3 border-b border-slate-800">Edit Medicine Record</h3>
            <form onSubmit={submitEdit} className="space-y-3">
              <div>
                <label className="block text-xs font-bold uppercase mb-1 text-slate-400">Name</label>
                <input type="text" required value={editingMed.name} onChange={(e) => setEditingMed({ ...editingMed, name: e.target.value })} className="w-full border border-slate-700 p-2.5 rounded-xl bg-slate-800 text-white text-sm outline-none focus:ring-2 focus:ring-teal-500" />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase mb-1 text-slate-400">Formula</label>
                <input type="text" required value={editingMed.formula} onChange={(e) => setEditingMed({ ...editingMed, formula: e.target.value })} className="w-full border border-slate-700 p-2.5 rounded-xl bg-slate-800 text-white text-sm outline-none focus:ring-2 focus:ring-teal-500" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold uppercase mb-1 text-slate-400">Price (Rs)</label>
                  <input type="number" required value={editingMed.price} onChange={(e) => setEditingMed({ ...editingMed, price: e.target.value })} className="w-full border border-slate-700 p-2.5 rounded-xl bg-slate-800 text-white text-sm outline-none focus:ring-2 focus:ring-teal-500" />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase mb-1 text-slate-400">Stock</label>
                  <input type="number" required value={editingMed.stock} onChange={(e) => setEditingMed({ ...editingMed, stock: e.target.value })} className="w-full border border-slate-700 p-2.5 rounded-xl bg-slate-800 text-white text-sm outline-none focus:ring-2 focus:ring-teal-500" />
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold uppercase mb-1 text-slate-400">Expiry Date</label>
                <input type="date" required value={editingMed.expiryDate || ''} onChange={(e) => setEditingMed({ ...editingMed, expiryDate: e.target.value })} className="w-full border border-slate-700 p-2.5 rounded-xl bg-slate-800 text-white text-sm outline-none focus:ring-2 focus:ring-teal-500" />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase mb-1 text-slate-400">Image URL</label>
                <input type="text" value={editingMed.imageUrl || ''} onChange={(e) => setEditingMed({ ...editingMed, imageUrl: e.target.value })} className="w-full border border-slate-700 p-2.5 rounded-xl bg-slate-800 text-white text-xs outline-none" />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase mb-1 text-slate-400">Or Upload New Image</label>
                <input type="file" accept="image/*" onChange={(e) => setEditingMed({ ...editingMed, imageFile: e.target.files[0] })} className="w-full text-xs border border-slate-700 p-2 rounded-xl bg-slate-800 text-slate-200" />
              </div>
              <button type="submit" disabled={saving} className="w-full bg-teal-600 hover:bg-teal-700 text-white font-bold py-3 rounded-xl shadow-lg mt-2 cursor-pointer disabled:opacity-50">
                {saving ? 'Updating...' : 'Save Changes'}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Left Sidebar */}
      <aside className="lg:w-64 bg-[#111827] border-b lg:border-b-0 lg:border-r border-slate-800 p-5 flex flex-col justify-between shrink-0">
        <div>
          <div className="flex items-center gap-3 mb-8 px-2">
            <div className="w-10 h-10 rounded-xl bg-teal-600 flex items-center justify-center text-white shadow-lg">
              <Icon name="brand" className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-black tracking-wider text-base text-white leading-none">
                PHARMA<span className="text-teal-400">CARE</span>
              </h2>
              <span className="text-[10px] text-slate-400 uppercase tracking-widest font-bold">
                Executive Console
              </span>
            </div>
          </div>

          <div className="flex lg:flex-col gap-1.5 overflow-x-auto pb-2 lg:pb-0">
            {navItems.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setAdminTab(tab.id)}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl font-bold text-xs whitespace-nowrap transition cursor-pointer ${
                  adminTab === tab.id
                    ? 'bg-teal-600 text-white shadow-md'
                    : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                }`}
              >
                <Icon name={tab.icon} className="w-4 h-4 shrink-0" />
                <span>{tab.label}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="hidden lg:flex flex-col gap-2 pt-6 border-t border-slate-800">
          <button onClick={onViewStore} className="w-full py-2.5 px-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold flex items-center justify-center gap-2 cursor-pointer">
            <Icon name="store" className="w-4 h-4" />
            <span>View Live Store</span>
          </button>
          <button onClick={onLoadSamples} className="w-full py-2.5 px-3 rounded-xl bg-sky-600/20 hover:bg-sky-600/30 text-sky-300 border border-sky-500/30 text-xs font-bold cursor-pointer">
            Load Sample Stock
          </button>
          <button onClick={onLogout} className="w-full py-2.5 px-3 rounded-xl bg-rose-600/20 hover:bg-rose-600/30 text-rose-300 border border-rose-500/30 text-xs font-bold flex items-center justify-center gap-2 cursor-pointer">
            <Icon name="logout" className="w-4 h-4" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-5 md:p-8 overflow-y-auto">
        {/* Header Bar */}
        <div className="flex flex-wrap justify-between items-center gap-4 mb-8">
          <div>
            <h1 className="text-2xl md:text-3xl font-black text-white tracking-tight">
              {adminTab === 'overview' && 'Analytics & Operations Overview'}
              {adminTab === 'orders' && 'Order Fulfillment Desk'}
              {adminTab === 'inventory' && 'Pharmacy Inventory Control'}
              {adminTab === 'appointments' && 'Pharmacist Consultation Bookings'}
              {adminTab === 'add' && 'Register New Medicine'}
            </h1>
            <p className="text-slate-400 text-xs mt-1">
              Live MongoDB synchronization • Automated stock deduction & expiry guard
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button onClick={onRefreshData} className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-bold text-slate-200 cursor-pointer">
              Sync Data
            </button>
            <button onClick={exportOrdersCsv} className="px-3.5 py-2 rounded-xl bg-teal-600/20 hover:bg-teal-600/30 border border-teal-500/30 text-xs font-bold text-teal-300 flex items-center gap-1.5 cursor-pointer">
              <Icon name="download" className="w-3.5 h-3.5" />
              <span>Export Orders CSV</span>
            </button>
            <button onClick={exportInventoryCsv} className="px-3.5 py-2 rounded-xl bg-sky-600/20 hover:bg-sky-600/30 border border-sky-500/30 text-xs font-bold text-sky-300 flex items-center gap-1.5 cursor-pointer">
              <Icon name="download" className="w-3.5 h-3.5" />
              <span>Export Stock CSV</span>
            </button>
            <button onClick={onViewStore} className="lg:hidden px-3 py-2 rounded-xl bg-slate-800 text-xs font-bold">Store</button>
            <button onClick={onLogout} className="lg:hidden px-3 py-2 rounded-xl bg-rose-600 text-xs font-bold">Logout</button>
          </div>
        </div>

        {/* TAB 1: OVERVIEW */}
        {adminTab === 'overview' && (
          <div className="space-y-6">
            {/* 4 KPI Cards (with Skeletons while Orders load) */}
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
              <div className="p-6 rounded-2xl bg-[#111827] border border-slate-800">
                <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Total Revenue</p>
                {loadingOrders ? (
                  <div className="h-9 w-36 bg-slate-800 rounded-lg animate-pulse mt-2" />
                ) : (
                  <h3 className="text-3xl font-black text-emerald-400 mt-2">
                    Rs {analytics.totalRevenue.toLocaleString()}
                  </h3>
                )}
                <p className="text-xs text-slate-400 mt-2">
                  {loadingOrders ? 'Loading orders...' : `Across ${orders.length} customer orders`}
                </p>
              </div>

              <div className="p-6 rounded-2xl bg-[#111827] border border-slate-800">
                <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Order Pipeline</p>
                {loadingOrders ? (
                  <div className="h-9 w-24 bg-slate-800 rounded-lg animate-pulse mt-2" />
                ) : (
                  <h3 className="text-3xl font-black text-sky-400 mt-2">{orders.length}</h3>
                )}
                <p className="text-xs text-slate-400 mt-2">
                  {analytics.pendingCount} Pending • {analytics.shippedCount} Shipped • {analytics.deliveredCount} Delivered
                </p>
              </div>

              <div className="p-6 rounded-2xl bg-[#111827] border border-slate-800">
                <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Inventory Valuation</p>
                <h3 className="text-3xl font-black text-teal-400 mt-2">
                  Rs {analytics.inventoryValue.toLocaleString()}
                </h3>
                <p className="text-xs text-slate-400 mt-2">
                  {medicines.length} Products • {analytics.totalStockUnits} Units
                </p>
              </div>

              <div className="p-6 rounded-2xl bg-[#111827] border border-slate-800">
                <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Alerts & Consults</p>
                <h3 className="text-3xl font-black text-rose-400 mt-2">
                  {lowStockAlerts.length + expiryAlerts.length}
                </h3>
                <p className="text-xs text-slate-400 mt-2">
                  {lowStockAlerts.length} Low Stock • {expiryAlerts.length} Expiring • {appointments.length} Bookings
                </p>
              </div>
            </div>

            {/* Real SVG Bar Chart + Department Distribution */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-7 p-6 rounded-2xl bg-[#111827] border border-slate-800">
                <div className="flex justify-between items-center mb-4">
                  <div>
                    <h3 className="font-black text-base text-white">{chartData.mode}</h3>
                    <p className="text-xs text-slate-400">Real-time financial performance bar visualization</p>
                  </div>
                  <Icon name="activity" className="w-5 h-5 text-teal-400" />
                </div>

                {chartData.items.length === 0 ? (
                  <div className="h-56 flex items-center justify-center text-xs text-slate-500">No chart data available yet.</div>
                ) : (
                  <div className="w-full overflow-x-auto">
                    <svg viewBox="0 0 560 220" className="w-full h-56 min-w-[420px]">
                      {[0.25, 0.5, 0.75, 1].map((line) => (
                        <line
                          key={line}
                          x1="20"
                          x2="540"
                          y1={175 - line * 140}
                          y2={175 - line * 140}
                          stroke="#1e293b"
                          strokeDasharray="4 4"
                        />
                      ))}
                      {chartData.items.map((item, idx) => {
                        const barW = 54
                        const gap = 30
                        const x = 35 + idx * (barW + gap)
                        const h = Math.max(8, (item.value / maxChartVal) * 135)
                        const y = 175 - h
                        const label = item.name.length > 10 ? `${item.name.slice(0, 9)}..` : item.name
                        return (
                          <g key={item.name + idx}>
                            <rect x={x} y={y} width={barW} height={h} rx="8" fill={idx % 2 === 0 ? '#14b8a6' : '#0ea5e9'} />
                            <text x={x + barW / 2} y={y - 7} textAnchor="middle" fill="#e2e8f0" fontSize="10" fontWeight="700">
                              Rs {item.value >= 1000 ? `${(item.value / 1000).toFixed(1)}k` : item.value}
                            </text>
                            <text x={x + barW / 2} y="196" textAnchor="middle" fill="#94a3b8" fontSize="10" fontWeight="600">
                              {label}
                            </text>
                          </g>
                        )
                      })}
                    </svg>
                  </div>
                )}
              </div>

              <div className="lg:col-span-5 p-6 rounded-2xl bg-[#111827] border border-slate-800">
                <h3 className="font-black text-base text-white mb-1">Inventory by Clinical Department</h3>
                <p className="text-xs text-slate-400 mb-5">Auto-classified product distribution</p>
                <div className="space-y-4">
                  {deptDistribution.map((d) => (
                    <div key={d.id}>
                      <div className="flex justify-between text-xs font-bold mb-1.5">
                        <span className="text-slate-300">{d.id}</span>
                        <span className="text-white">{d.count} items ({d.pct}%)</span>
                      </div>
                      <div className="w-full h-2.5 bg-slate-800 rounded-full overflow-hidden">
                        <div className="h-full rounded-full transition-all duration-700" style={{ width: `${d.pct}%`, backgroundColor: d.accent }} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Fulfillment Breakdown + Live Alerts */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="p-6 rounded-2xl bg-[#111827] border border-slate-800">
                <h3 className="font-black text-base mb-5">Order Fulfillment Breakdown</h3>
                <div className="space-y-4">
                  {[
                    { l: 'Pending Orders', c: analytics.pendingCount, bg: 'bg-amber-500' },
                    { l: 'Shipped Orders', c: analytics.shippedCount, bg: 'bg-sky-500' },
                    { l: 'Delivered Orders', c: analytics.deliveredCount, bg: 'bg-emerald-500' }
                  ].map((b) => {
                    const pct = orders.length ? Math.round((b.c / orders.length) * 100) : 0
                    return (
                      <div key={b.l}>
                        <div className="flex justify-between text-xs font-bold mb-1.5">
                          <span className="text-slate-300">{b.l}</span>
                          <span>{b.c} ({pct}%)</span>
                        </div>
                        <div className="w-full h-2.5 bg-slate-800 rounded-full overflow-hidden">
                          <div className={`h-full rounded-full ${b.bg}`} style={{ width: `${pct}%` }} />
                        </div>
                      </div>
                    )
                  })}
                </div>
              </div>

              <div className="p-6 rounded-2xl bg-[#111827] border border-slate-800">
                <div className="flex items-center gap-2 mb-4">
                  <Icon name="alert" className="w-4 h-4 text-amber-400" />
                  <h3 className="font-black text-base">Live Stock & Expiry Alerts</h3>
                </div>
                {!lowStockAlerts.length && !expiryAlerts.length ? (
                  <div className="text-center py-8 text-emerald-400 font-bold text-xs">
                    All inventory levels and batch expiry dates are healthy.
                  </div>
                ) : (
                  <div className="space-y-2.5 max-h-48 overflow-y-auto pr-1">
                    {lowStockAlerts.map((m) => (
                      <div key={m._id} className="flex justify-between items-center p-3 rounded-xl bg-rose-950/60 border border-rose-500/35 text-xs">
                        <span className="font-bold text-rose-200">Low Stock: {m.name}</span>
                        <span className="px-2.5 py-1 rounded-lg bg-rose-600 font-black text-white">{m.stock} left</span>
                      </div>
                    ))}
                    {expiryAlerts.map((m) => (
                      <div key={m._id} className="flex justify-between items-center p-3 rounded-xl bg-amber-950/60 border border-amber-500/35 text-xs">
                        <span className="font-bold text-amber-200">Expiring Soon: {m.name}</span>
                        <span className="px-2.5 py-1 rounded-lg bg-amber-600 font-black text-white">
                          {new Date(m.expiryDate).toLocaleDateString()}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Recent Orders */}
            <div className="p-6 rounded-2xl bg-[#111827] border border-slate-800">
              <div className="flex justify-between items-center mb-4">
                <h3 className="font-black text-base">Recent Orders</h3>
                <button onClick={() => setAdminTab('orders')} className="text-xs font-bold text-teal-400 hover:underline cursor-pointer">
                  Manage All Orders
                </button>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="text-slate-400 text-xs uppercase border-b border-slate-800">
                      <th className="py-3">Customer</th>
                      <th className="py-3">Items</th>
                      <th className="py-3">Bill</th>
                      <th className="py-3">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800">
                    {loadingOrders ? (
                      <tr><td colSpan="4" className="py-6 text-center text-xs text-slate-400">Syncing live order records...</td></tr>
                    ) : orders.slice(0, 5).map((o) => (
                      <tr key={o._id} className="hover:bg-slate-800/40">
                        <td className="py-3 font-bold text-white">{o.customerName}</td>
                        <td className="py-3 text-slate-300 text-xs">{(o.items || []).length} item(s)</td>
                        <td className="py-3 font-black text-emerald-400">Rs {o.totalBill}</td>
                        <td className="py-3">
                          <span className={`px-2.5 py-1 rounded-full text-xs font-bold ${
                            o.status === 'Delivered' ? 'bg-emerald-600/25 text-emerald-300'
                              : o.status === 'Shipped' ? 'bg-sky-600/25 text-sky-300'
                              : 'bg-amber-600/25 text-amber-300'
                          }`}>
                            {o.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: ORDERS */}
        {adminTab === 'orders' && (
          <div className="p-6 rounded-2xl bg-[#111827] border border-slate-800">
            <div className="flex flex-wrap gap-3 justify-between items-center mb-6">
              <div className="relative w-full sm:w-72">
                <Icon name="search" className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={orderSearch}
                  onChange={(e) => setOrderSearch(e.target.value)}
                  placeholder="Search customer or phone..."
                  className="pl-10 pr-4 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-sm w-full outline-none focus:ring-2 focus:ring-teal-500"
                />
              </div>
              <div className="flex flex-wrap gap-2">
                {['All', 'Pending', 'Shipped', 'Delivered'].map((st) => (
                  <button
                    key={st}
                    onClick={() => setOrderStatusFilter(st)}
                    className={`px-3.5 py-2 rounded-xl text-xs font-bold cursor-pointer ${
                      orderStatusFilter === st ? 'bg-teal-600 text-white' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                    }`}
                  >
                    {st}
                  </button>
                ))}
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left min-w-[780px]">
                <thead>
                  <tr className="text-slate-400 text-xs uppercase border-b border-slate-800">
                    <th className="p-3">Customer</th>
                    <th className="p-3">Items</th>
                    <th className="p-3">Prescription</th>
                    <th className="p-3">Bill & Payment</th>
                    <th className="p-3 text-center">Status & Notify</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800 text-sm">
                  {filteredOrders.map((order) => (
                    <tr key={order._id} className="hover:bg-slate-800/40">
                      <td className="p-3">
                        <p className="font-bold text-white">{order.customerName}</p>
                        <p className="text-xs text-slate-400">{order.phone}<br />{order.address}</p>
                      </td>
                      <td className="p-3 text-xs text-slate-300">
                        {(order.items || []).map((i, idx) => (
                          <div key={i._id || idx}>• {i.name} (x{i.cartQuantity})</div>
                        ))}
                      </td>
                      <td className="p-3">
                        {order.prescriptionUrl ? (
                          <a href={order.prescriptionUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 bg-teal-600/20 text-teal-300 font-bold px-3 py-1.5 rounded-xl text-xs border border-teal-500/40">
                            <Icon name="fileText" className="w-3.5 h-3.5" />
                            <span>View Parchi</span>
                          </a>
                        ) : (
                          <span className="text-xs text-slate-500 italic">No Upload</span>
                        )}
                      </td>
                      <td className="p-3">
                        <p className="font-black text-emerald-400">Rs {order.totalBill}</p>
                        <span className="text-[11px] text-slate-400">{order.paymentMethod}</span>
                        {order.transactionId && <div className="text-[10px] font-mono text-amber-300">TID: {order.transactionId}</div>}
                      </td>
                      <td className="p-3 text-center">
                        <select value={order.status} onChange={(e) => onUpdateOrderStatus(order._id, e.target.value)} className="w-full mb-2 bg-slate-800 border border-slate-700 p-2 rounded-xl font-bold text-xs cursor-pointer">
                          <option value="Pending">Pending</option>
                          <option value="Shipped">Shipped</option>
                          <option value="Delivered">Delivered</option>
                        </select>
                        <div className="flex gap-2">
                          <button onClick={() => onSendWhatsApp(order)} className="flex-1 bg-emerald-600 hover:bg-emerald-700 py-1.5 rounded-xl text-xs font-bold cursor-pointer">WhatsApp</button>
                          <button onClick={() => onSendSMS(order)} className="flex-1 bg-sky-600 hover:bg-sky-700 py-1.5 rounded-xl text-xs font-bold cursor-pointer">SMS</button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 3: INVENTORY */}
        {adminTab === 'inventory' && (
          <div className="p-6 rounded-2xl bg-[#111827] border border-slate-800">
            <div className="flex flex-wrap justify-between items-center gap-3 mb-6">
              <div className="relative w-full sm:w-72">
                <Icon name="search" className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={invSearch}
                  onChange={(e) => setInvSearch(e.target.value)}
                  placeholder="Search medicine, formula or dept..."
                  className="pl-10 pr-4 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-sm w-full outline-none focus:ring-2 focus:ring-teal-500"
                />
              </div>
              <button onClick={() => setAdminTab('add')} className="px-4 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 font-bold text-xs flex items-center gap-1.5 cursor-pointer">
                <Icon name="plus" className="w-4 h-4" />
                <span>Add Medicine</span>
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left min-w-[700px]">
                <thead>
                  <tr className="text-slate-400 text-xs uppercase border-b border-slate-800">
                    <th className="p-3">Medicine</th>
                    <th className="p-3">Department</th>
                    <th className="p-3">Price</th>
                    <th className="p-3">Stock</th>
                    <th className="p-3">Expiry</th>
                    <th className="p-3">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800 text-sm">
                  {filteredInventory.map((med) => (
                    <tr key={med._id} className="hover:bg-slate-800/40">
                      <td className="p-3 flex items-center gap-3">
                        <img
                          src={med.imageUrl || FALLBACK_IMG}
                          onError={(e) => { e.currentTarget.src = FALLBACK_IMG }}
                          alt={med.name}
                          className="w-11 h-11 object-contain bg-white rounded-xl p-1 shrink-0"
                        />
                        <div>
                          <p className="font-bold text-white">{med.name}</p>
                          <p className="text-xs text-slate-400">{med.formula}</p>
                        </div>
                      </td>
                      <td className="p-3 text-xs text-slate-300">{classifyMedicine(med)}</td>
                      <td className="p-3 font-black text-emerald-400">Rs {med.price}</td>
                      <td className="p-3">
                        <span className={`px-2.5 py-1 rounded-lg text-xs font-black ${Number(med.stock) < 10 ? 'bg-rose-600/25 text-rose-300' : 'bg-emerald-600/25 text-emerald-300'}`}>
                          {med.stock} units
                        </span>
                      </td>
                      <td className="p-3 text-xs text-slate-400">{med.expiryDate || '—'}</td>
                      <td className="p-3">
                        <div className="flex gap-2">
                          <button onClick={() => setEditingMed(med)} className="bg-amber-500 hover:bg-amber-600 px-3 py-1.5 rounded-xl text-xs font-bold text-white cursor-pointer">Edit</button>
                          <button onClick={() => onDeleteMedicine(med._id)} className="bg-rose-600 hover:bg-rose-700 px-3 py-1.5 rounded-xl text-xs font-bold text-white cursor-pointer">Delete</button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 4: PHARMACIST CONSULTATIONS */}
        {adminTab === 'appointments' && (
          <div className="p-6 rounded-2xl bg-[#111827] border border-slate-800">
            <h3 className="font-black text-base mb-5">Scheduled Pharmacist Consultations ({appointments.length})</h3>
            {appointments.length === 0 ? (
              <div className="text-center py-12 text-slate-400 text-sm">
                No consultation appointments booked yet. Bookings from the "Book Pharmacist" portal appear here live.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left min-w-[680px]">
                  <thead>
                    <tr className="text-slate-400 text-xs uppercase border-b border-slate-800">
                      <th className="p-3">Booking ID</th>
                      <th className="p-3">Patient</th>
                      <th className="p-3">Service & Notes</th>
                      <th className="p-3">Date & Slot</th>
                      <th className="p-3">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800 text-sm">
                    {appointments.map((apt) => (
                      <tr key={apt.id} className="hover:bg-slate-800/40">
                        <td className="p-3 font-mono text-xs text-teal-400 font-bold">{apt.id}</td>
                        <td className="p-3">
                          <p className="font-bold text-white">{apt.patientName}</p>
                          <p className="text-xs text-slate-400">{apt.phone}</p>
                        </td>
                        <td className="p-3">
                          <p className="font-semibold text-xs text-white">{apt.serviceType}</p>
                          <p className="text-xs text-slate-400 mt-0.5">{apt.notes || 'No extra notes'}</p>
                        </td>
                        <td className="p-3 text-xs text-slate-300">
                          {apt.date}<br /><span className="text-teal-400 font-bold">{apt.slot}</span>
                        </td>
                        <td className="p-3">
                          <select
                            value={apt.status}
                            onChange={(e) => onUpdateAppointmentStatus(apt.id, e.target.value)}
                            className="bg-slate-800 border border-slate-700 p-2 rounded-xl text-xs font-bold cursor-pointer"
                          >
                            <option value="Scheduled">Scheduled</option>
                            <option value="Completed">Completed</option>
                            <option value="Cancelled">Cancelled</option>
                          </select>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* TAB 5: ADD MEDICINE WITH BUG-FREE LIVE PREVIEW */}
        {adminTab === 'add' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 p-6 md:p-8 rounded-2xl bg-[#111827] border border-slate-800">
              <form onSubmit={submitAdd} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold uppercase mb-1 text-slate-400">Medicine Name</label>
                    <input type="text" required value={newMed.name} onChange={(e) => setNewMed({ ...newMed, name: e.target.value })} placeholder="e.g. Panadol Extra" className="w-full border border-slate-700 p-3 rounded-xl bg-slate-800 text-sm outline-none focus:ring-2 focus:ring-teal-500" />
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase mb-1 text-slate-400">Formula / Composition</label>
                    <input type="text" required value={newMed.formula} onChange={(e) => setNewMed({ ...newMed, formula: e.target.value })} placeholder="e.g. Paracetamol 500mg" className="w-full border border-slate-700 p-3 rounded-xl bg-slate-800 text-sm outline-none focus:ring-2 focus:ring-teal-500" />
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-bold uppercase mb-1 text-slate-400">Price (Rs)</label>
                    <input type="number" required value={newMed.price} onChange={(e) => setNewMed({ ...newMed, price: e.target.value })} className="w-full border border-slate-700 p-3 rounded-xl bg-slate-800 text-sm outline-none focus:ring-2 focus:ring-teal-500" />
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase mb-1 text-slate-400">Stock Units</label>
                    <input type="number" required value={newMed.stock} onChange={(e) => setNewMed({ ...newMed, stock: e.target.value })} className="w-full border border-slate-700 p-3 rounded-xl bg-slate-800 text-sm outline-none focus:ring-2 focus:ring-teal-500" />
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase mb-1 text-slate-400">Expiry Date</label>
                    <input type="date" required value={newMed.expiryDate} onChange={(e) => setNewMed({ ...newMed, expiryDate: e.target.value })} className="w-full border border-slate-700 p-3 rounded-xl bg-slate-800 text-sm outline-none focus:ring-2 focus:ring-teal-500" />
                  </div>
                </div>
                <div className="p-4 rounded-2xl bg-slate-800/80 border border-slate-700 space-y-2.5">
                  <label className="block text-xs font-black text-teal-400 uppercase">Product Image</label>
                  <input type="text" placeholder="Paste Image URL (optional)" value={newMed.imageUrl} onChange={(e) => setNewMed({ ...newMed, imageUrl: e.target.value })} className="w-full border border-slate-700 p-2.5 rounded-xl bg-slate-900 text-xs outline-none" />
                  <div className="text-center text-[10px] font-bold text-slate-400">OR UPLOAD FILE TO CLOUDINARY</div>
                  <input type="file" id="adminFileInput" accept="image/*" onChange={(e) => setNewMed({ ...newMed, imageFile: e.target.files[0] })} className="w-full text-xs bg-slate-900 p-2 rounded-xl border border-slate-700" />
                </div>
                <button type="submit" disabled={saving} className="w-full bg-teal-600 hover:bg-teal-700 text-white font-bold py-4 rounded-2xl shadow-xl cursor-pointer disabled:opacity-50">
                  {saving ? 'Saving to MongoDB...' : 'Save to Inventory'}
                </button>
              </form>
            </div>

            {/* Live Store Card Preview (Always renders valid fallback image) */}
            <div className="p-6 rounded-2xl bg-[#111827] border border-slate-800 h-fit">
              <p className="text-xs font-bold uppercase text-teal-400 tracking-wider mb-4">Live Storefront Preview</p>
              <div className="rounded-2xl bg-slate-900 border border-slate-700 overflow-hidden">
                <div className="h-44 bg-white p-4 flex justify-center items-center">
                  <img
                    src={previewSrc}
                    onError={(e) => { e.currentTarget.src = FALLBACK_IMG }}
                    alt="Medicine Preview"
                    className="max-h-full object-contain"
                  />
                </div>
                <div className="p-4">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-teal-400">
                    {classifyMedicine(newMed)}
                  </span>
                  <h4 className="font-black text-base text-white mt-0.5">{newMed.name || 'Medicine Name'}</h4>
                  <p className="text-xs text-slate-400">{newMed.formula || 'Formula / Composition'}</p>
                  <div className="mt-4 flex justify-between items-center">
                    <span className="font-black text-emerald-400 text-lg">Rs {newMed.price || '0'}</span>
                    <span className="text-xs bg-emerald-600/25 text-emerald-300 px-2.5 py-0.5 rounded-full font-bold">
                      {newMed.stock || '0'} In Stock
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  )
}
