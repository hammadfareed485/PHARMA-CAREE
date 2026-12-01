import { useState, useEffect, useMemo } from 'react'

const API_BASE = 'https://pharmacare-api-seven.vercel.app/api'
const FALLBACK_IMG = 'https://cdn-icons-png.flaticon.com/512/883/883407.png'

const CATEGORIES = ['All', 'Pain & Fever', 'Antibiotics', 'Allergy & Cold', 'Skin & Care', 'General']

const classifyMedicine = (med) => {
  const text = `${med.name || ''} ${med.formula || ''}`.toLowerCase()
  if (/panadol|paracetamol|brufen|ibuprofen|diclofenac|voltral|disprin|ponstan/.test(text)) return 'Pain & Fever'
  if (/augmentin|amoxicillin|azomax|azithromycin|cefixime|cipro|flagyl|antibiotic/.test(text)) return 'Antibiotics'
  if (/rigix|cetirizine|arinac|loratadine|syrup|cough|allergy|cold/.test(text)) return 'Allergy & Cold'
  if (/dermovate|cream|lotion|gel|skin|ointment|sunblock/.test(text)) return 'Skin & Care'
  return 'General'
}

const readSaved = (key, fallback) => {
  try {
    const raw = localStorage.getItem(key)
    return raw ? JSON.parse(raw) : fallback
  } catch {
    return fallback
  }
}

function App() {
  const [view, setView] = useState('store') // 'store' | 'track' | 'userLogin' | 'cart' | 'success' | 'adminLogin' | 'admin'
  const [darkMode, setDarkMode] = useState(false)

  const [medicines, setMedicines] = useState([])
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)

  const [searchQuery, setSearchQuery] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('All')
  const [selectedMed, setSelectedMed] = useState(null)

  // Order / ID Tracker state
  const [trackInput, setTrackInput] = useState('')
  const [trackSearched, setTrackSearched] = useState(false)

  // User Login state
  const [user, setUser] = useState(() => readSaved('pc_user', null))
  const [userForm, setUserForm] = useState({ name: '', phone: '', address: '' })

  const [cart, setCart] = useState([])
  const [checkoutData, setCheckoutData] = useState(() => ({
    customerName: readSaved('pc_user', null)?.name || '',
    phone: readSaved('pc_user', null)?.phone || '',
    address: readSaved('pc_user', null)?.address || '',
    paymentMethod: 'COD',
    transactionId: '',
    prescriptionFile: null
  }))
  const [lastOrder, setLastOrder] = useState(null)

  const [isAdmin, setIsAdmin] = useState(false)
  const [loginData, setLoginData] = useState({ email: '', password: '' })
  const [adminTab, setAdminTab] = useState('orders') // 'orders' | 'inventory'
  const [newMed, setNewMed] = useState({
    name: '',
    formula: '',
    price: '',
    stock: '',
    expiryDate: '',
    imageUrl: '',
    imageFile: null
  })

  const [toast, setToast] = useState(null)
  const showToast = (msg, type = 'success') => {
    setToast({ msg, type })
    setTimeout(() => setToast(null), 3000)
  }

  useEffect(() => {
    if (user) {
      localStorage.setItem('pc_user', JSON.stringify(user))
      setCheckoutData((prev) => ({
        ...prev,
        customerName: prev.customerName || user.name,
        phone: prev.phone || user.phone,
        address: prev.address || user.address
      }))
    } else {
      localStorage.removeItem('pc_user')
    }
  }, [user])

  const fetchMedicines = async () => {
    setLoading(true)
    try {
      const res = await fetch(`${API_BASE}/medicines`)
      const data = await res.json()
      if (Array.isArray(data)) setMedicines(data)
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const fetchOrders = async () => {
    try {
      const res = await fetch(`${API_BASE}/orders`)
      const data = await res.json()
      if (Array.isArray(data)) setOrders(data)
    } catch (err) {
      console.error(err)
    }
  }

  useEffect(() => {
    fetchMedicines()
    fetchOrders()
  }, [])

  const uniqueMedicines = useMemo(() => {
    const map = new Map()
    medicines.forEach((m) => {
      const key = `${(m.name || '').trim().toLowerCase()}|${(m.formula || '').trim().toLowerCase()}`
      const existing = map.get(key)
      if (!existing || Number(m.stock) > Number(existing.stock)) {
        map.set(key, m)
      }
    })
    return Array.from(map.values())
  }, [medicines])

  const filteredMedicines = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    return uniqueMedicines.filter((m) => {
      const matchesSearch =
        !q ||
        (m.name || '').toLowerCase().includes(q) ||
        (m.formula || '').toLowerCase().includes(q)
      const matchesCat = selectedCategory === 'All' || classifyMedicine(m) === selectedCategory
      return matchesSearch && matchesCat
    })
  }, [uniqueMedicines, searchQuery, selectedCategory])

  // Track orders by Order ID / MongoDB ID / Phone / Name
  const trackedOrders = useMemo(() => {
    const q = trackInput.trim().toLowerCase()
    if (!q) return []
    const digits = q.replace(/\D/g, '')
    return orders.filter((o) => {
      const oid = String(o._id || '').toLowerCase()
      const shortId = oid.slice(-6)
      const cname = String(o.customerName || '').toLowerCase()
      const phoneDigits = String(o.phone || '').replace(/\D/g, '')
      const idMatch = oid.includes(q) || shortId.includes(q)
      const nameMatch = cname.includes(q)
      const phoneMatch = digits.length >= 4 && phoneDigits.includes(digits)
      return idMatch || nameMatch || phoneMatch
    })
  }, [orders, trackInput])

  // Orders belonging to logged-in user
  const myUserOrders = useMemo(() => {
    if (!user) return []
    const uPhone = (user.phone || '').replace(/\D/g, '')
    const uName = (user.name || '').trim().toLowerCase()
    return orders.filter((o) => {
      const oPhone = (o.phone || '').replace(/\D/g, '')
      const oName = (o.customerName || '').trim().toLowerCase()
      return (uPhone.length >= 6 && oPhone.includes(uPhone)) || (uName && oName === uName)
    })
  }, [orders, user])

  const handleUserLogin = (e) => {
    e.preventDefault()
    const profile = {
      name: userForm.name.trim(),
      phone: userForm.phone.trim(),
      address: userForm.address.trim()
    }
    setUser(profile)
    setCheckoutData((prev) => ({
      ...prev,
      customerName: profile.name,
      phone: profile.phone,
      address: profile.address
    }))
    fetchOrders()
    showToast(`Welcome, ${profile.name}!`)
  }

  const handleUserLogout = () => {
    setUser(null)
    setUserForm({ name: '', phone: '', address: '' })
    showToast('Logged out')
  }

  const addToCart = (med) => {
    if (Number(med.stock) <= 0) return showToast('Out of stock', 'error')
    const found = cart.find((i) => i._id === med._id)
    if (found) {
      if (found.cartQuantity < Number(med.stock)) {
        setCart(cart.map((i) => (i._id === med._id ? { ...i, cartQuantity: i.cartQuantity + 1 } : i)))
        showToast(`${med.name} quantity updated`)
      } else {
        showToast('Maximum stock reached', 'error')
      }
    } else {
      setCart([...cart, { ...med, cartQuantity: 1 }])
      showToast(`${med.name} added to cart`)
    }
  }

  const updateQty = (id, delta) => {
    setCart((prev) =>
      prev
        .map((item) => {
          if (item._id !== id) return item
          const next = item.cartQuantity + delta
          if (next <= 0) return null
          if (next > Number(item.stock)) {
            showToast('Maximum stock reached', 'error')
            return item
          }
          return { ...item, cartQuantity: next }
        })
        .filter(Boolean)
    )
  }

  const subTotal = cart.reduce((sum, i) => sum + Number(i.price) * i.cartQuantity, 0)
  const deliveryFee = subTotal > 0 && subTotal < 1500 ? 250 : 0
  const grandTotal = subTotal + deliveryFee
  const totalCartItems = cart.reduce((sum, i) => sum + i.cartQuantity, 0)

  const handlePlaceOrder = async (e) => {
    e.preventDefault()
    if (!cart.length) return showToast('Your cart is empty', 'error')
    if (checkoutData.paymentMethod === 'JazzCash' && checkoutData.transactionId.trim().length < 11) {
      return showToast('Enter valid 11-12 digit JazzCash TID', 'error')
    }

    const summary = {
      orderCode: `PC-${Math.floor(100000 + Math.random() * 900000)}`,
      ...checkoutData,
      items: [...cart],
      subTotal,
      deliveryFee,
      totalBill: grandTotal,
      date: new Date().toLocaleString()
    }

    const fd = new FormData()
    fd.append('customerName', checkoutData.customerName)
    fd.append('phone', checkoutData.phone)
    fd.append('address', checkoutData.address)
    fd.append('paymentMethod', checkoutData.paymentMethod)
    fd.append('transactionId', checkoutData.transactionId)
    fd.append('totalBill', grandTotal)
    fd.append('items', JSON.stringify(cart))
    if (checkoutData.prescriptionFile) {
      fd.append('prescription', checkoutData.prescriptionFile)
    }

    try {
      const res = await fetch(`${API_BASE}/orders`, { method: 'POST', body: fd })
      if (res.ok) {
        const created = await res.json().catch(() => null)
        setLastOrder({
          ...summary,
          dbId: created?._id || created?.order?._id || ''
        })
        setCart([])
        setCheckoutData({
          customerName: user?.name || '',
          phone: user?.phone || '',
          address: user?.address || '',
          paymentMethod: 'COD',
          transactionId: '',
          prescriptionFile: null
        })
        setView('success')
        fetchMedicines()
        fetchOrders()
        showToast('Order placed successfully!')
      } else {
        showToast('Failed to place order', 'error')
      }
    } catch {
      showToast('Server connection error', 'error')
    }
  }

  const handleAdminLogin = async (e) => {
    e.preventDefault()
    try {
      const res = await fetch(`${API_BASE}/admin/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(loginData)
      })
      if (res.ok) {
        setIsAdmin(true)
        setView('admin')
        fetchOrders()
        showToast('Admin login successful')
      } else {
        showToast('Invalid email or password', 'error')
      }
    } catch {
      showToast('Cannot connect to backend', 'error')
    }
  }

  const updateOrderStatus = async (id, status) => {
    await fetch(`${API_BASE}/orders/status/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status })
    })
    fetchOrders()
    showToast(`Order marked ${status}`)
  }

  const handleAddMedicine = async (e) => {
    e.preventDefault()
    const fd = new FormData()
    fd.append('name', newMed.name)
    fd.append('formula', newMed.formula)
    fd.append('price', newMed.price)
    fd.append('stock', newMed.stock)
    fd.append('expiryDate', newMed.expiryDate)
    fd.append('imageUrl', newMed.imageUrl)
    if (newMed.imageFile) fd.append('image', newMed.imageFile)

    const res = await fetch(`${API_BASE}/medicines`, { method: 'POST', body: fd })
    if (res.ok) {
      setNewMed({ name: '', formula: '', price: '', stock: '', expiryDate: '', imageUrl: '', imageFile: null })
      fetchMedicines()
      showToast('Medicine added to inventory')
    } else {
      showToast('Failed to add medicine', 'error')
    }
  }

  const handleDeleteMedicine = async (id) => {
    if (!window.confirm('Delete this medicine?')) return
    await fetch(`${API_BASE}/medicines/${id}`, { method: 'DELETE' })
    fetchMedicines()
    showToast('Medicine deleted')
  }

  const handleSeedSamples = async () => {
    await fetch(`${API_BASE}/seed-medicines`)
    fetchMedicines()
    showToast('Sample medicines loaded')
  }

  const sendWhatsAppUpdate = (order) => {
    const list = (order.items || []).map((i) => `- ${i.name} (x${i.cartQuantity})`).join('\n')
    const msg = `PHARMACARE ORDER UPDATE\n\nAssalam o Alaikum ${order.customerName},\nYour order status is: *${order.status}*\n\nItems:\n${list}\nTotal Bill: Rs ${order.totalBill}\n\nThank you for choosing PharmaCare.`
    let phone = (order.phone || '').replace(/\D/g, '')
    if (phone.startsWith('0')) phone = '92' + phone.slice(1)
    window.open(`https://wa.me/${phone}?text=${encodeURIComponent(msg)}`, '_blank')
  }

  const totalRevenue = orders.reduce((s, o) => s + (Number(o.totalBill) || 0), 0)
  const bg = darkMode ? 'bg-slate-950 text-slate-100' : 'bg-slate-50 text-slate-900'
  const card = darkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'
  const inputCls = darkMode
    ? 'bg-slate-950 border-slate-700 text-white'
    : 'bg-slate-50 border-slate-300 text-slate-900'

  return (
    <div className={`min-h-screen transition-colors ${bg}`}>
      {toast && (
        <div
          className={`fixed top-5 right-5 z-50 px-5 py-3 rounded-xl text-white text-xs font-bold shadow-lg ${
            toast.type === 'success' ? 'bg-teal-600' : 'bg-rose-600'
          }`}
        >
          {toast.msg}
        </div>
      )}

      {/* Quick View Modal */}
      {selectedMed && (
        <div
          className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4"
          onClick={() => setSelectedMed(null)}
        >
          <div
            className={`w-full max-w-xl rounded-2xl border p-6 shadow-2xl ${card}`}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex justify-between items-start mb-4">
              <div>
                <span className="text-xs font-bold text-teal-600 uppercase">{classifyMedicine(selectedMed)}</span>
                <h2 className="text-2xl font-black">{selectedMed.name}</h2>
                <p className="text-xs opacity-70">Formula: {selectedMed.formula}</p>
              </div>
              <button
                onClick={() => setSelectedMed(null)}
                className="px-3 py-1 rounded-lg bg-slate-500/15 text-xs font-bold cursor-pointer"
              >
                ✕
              </button>
            </div>
            <div className="h-48 bg-slate-100 rounded-xl p-4 flex items-center justify-center mb-4">
              <img
                src={selectedMed.imageUrl || FALLBACK_IMG}
                onError={(e) => { e.currentTarget.src = FALLBACK_IMG }}
                alt={selectedMed.name}
                className="max-h-full object-contain"
              />
            </div>
            <div className="flex items-center justify-between mb-5">
              <span className="text-2xl font-black text-teal-600">Rs {selectedMed.price}</span>
              <span className="text-xs font-bold">
                {selectedMed.stock > 0 ? `${selectedMed.stock} Units Available` : 'Out of Stock'}
              </span>
            </div>
            <div className="flex gap-3">
              <button
                onClick={() => { addToCart(selectedMed); setSelectedMed(null) }}
                disabled={selectedMed.stock <= 0}
                className="flex-1 py-3 rounded-xl bg-teal-700 hover:bg-teal-800 text-white text-xs font-bold disabled:opacity-40 cursor-pointer"
              >
                Add to Cart
              </button>
              <button
                onClick={() => { addToCart(selectedMed); setSelectedMed(null); setView('cart') }}
                disabled={selectedMed.stock <= 0}
                className="flex-1 py-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold disabled:opacity-40 cursor-pointer"
              >
                Buy Now
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Top Navigation Bar */}
      <header className={`sticky top-0 z-40 border-b ${card}`}>
        <div className="max-w-7xl mx-auto px-4 md:px-6 h-16 flex items-center justify-between gap-3">
          <button onClick={() => setView('store')} className="flex items-center gap-2 cursor-pointer shrink-0">
            <span className="w-9 h-9 rounded-xl bg-teal-700 text-white font-black flex items-center justify-center">
              +
            </span>
            <span className="font-black text-lg tracking-tight">
              PHARMA<span className="text-teal-600">CARE</span>
            </span>
          </button>

          <div className="flex items-center gap-2 overflow-x-auto">
            <button
              onClick={() => setView('store')}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap cursor-pointer ${
                view === 'store' ? 'bg-teal-700 text-white' : 'hover:bg-slate-500/10'
              }`}
            >
              Store
            </button>

            <button
              onClick={() => setView('track')}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap cursor-pointer ${
                view === 'track' ? 'bg-teal-700 text-white' : 'hover:bg-slate-500/10'
              }`}
            >
              Track Order
            </button>

            <button
              onClick={() => setView('userLogin')}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap cursor-pointer ${
                view === 'userLogin' ? 'bg-teal-700 text-white' : 'hover:bg-slate-500/10'
              }`}
            >
              {user ? `Hi, ${user.name.split(' ')[0]}` : 'User Login'}
            </button>

            <button
              onClick={() => setDarkMode(!darkMode)}
              className="px-3 py-2 rounded-xl border border-slate-500/25 text-xs font-bold whitespace-nowrap cursor-pointer"
            >
              {darkMode ? 'Light' : 'Dark'}
            </button>

            <button
              onClick={() => setView('cart')}
              className="px-3.5 py-2 rounded-xl bg-teal-700 hover:bg-teal-800 text-white text-xs font-bold whitespace-nowrap cursor-pointer"
            >
              Cart ({totalCartItems})
            </button>

            <button
              onClick={() => setView(isAdmin ? 'admin' : 'adminLogin')}
              className="px-3.5 py-2 rounded-xl border border-slate-500/25 text-xs font-bold whitespace-nowrap cursor-pointer"
            >
              {isAdmin ? 'Admin Panel' : 'Admin'}
            </button>
          </div>
        </div>
      </header>

      {/* ==================== STOREFRONT VIEW ==================== */}
      {view === 'store' && (
        <main className="max-w-7xl mx-auto px-4 md:px-6 py-10">
          {/* Clean Hero Banner */}
          <section className={`rounded-3xl border p-8 md:p-12 mb-10 ${card}`}>
            <div className="max-w-2xl">
              <span className="inline-block px-3 py-1 rounded-full bg-teal-600/15 text-teal-600 text-xs font-bold mb-3">
                Verified Online Pharmacy
              </span>
              <h1 className="text-3xl md:text-5xl font-black tracking-tight leading-tight">
                Authentic Medicines Delivered to Your Doorstep.
              </h1>
              <p className="text-sm opacity-75 mt-3 leading-relaxed">
                Search genuine medicines by brand or formula, upload doctor prescriptions securely via Cloudinary, track your order ID, and pay with COD or JazzCash.
              </p>
              <div className="flex flex-wrap gap-3 mt-6">
                <a
                  href="#medicines-grid"
                  className="px-6 py-3 rounded-xl bg-teal-700 hover:bg-teal-800 text-white text-xs font-bold"
                >
                  Browse Medicines
                </a>
                <button
                  onClick={() => setView('track')}
                  className="px-6 py-3 rounded-xl border border-slate-500/25 text-xs font-bold cursor-pointer"
                >
                  Track Order ID
                </button>
              </div>
            </div>
          </section>

          {/* Search & Category Filter */}
          <section id="medicines-grid">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
              <h2 className="text-2xl font-black">Available Medicines ({filteredMedicines.length})</h2>
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by medicine name or formula..."
                className={`w-full md:w-80 px-4 py-2.5 rounded-xl border text-xs outline-none focus:ring-2 focus:ring-teal-600 ${inputCls}`}
              />
            </div>

            <div className="flex gap-2 overflow-x-auto pb-4 mb-6">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-4 py-2 rounded-full text-xs font-bold whitespace-nowrap border cursor-pointer ${
                    selectedCategory === cat
                      ? 'bg-teal-700 text-white border-teal-700'
                      : `${card} hover:border-teal-600`
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            {loading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {[1, 2, 3, 4, 5, 6].map((n) => (
                  <div key={n} className={`h-48 rounded-2xl border animate-pulse ${card}`} />
                ))}
              </div>
            ) : filteredMedicines.length === 0 ? (
              <div className={`rounded-2xl border p-10 text-center ${card}`}>
                <p className="font-bold text-sm">No medicines found.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredMedicines.map((med) => (
                  <div
                    key={med._id}
                    onClick={() => setSelectedMed(med)}
                    className={`rounded-2xl border p-5 flex gap-4 hover:shadow-lg hover:border-teal-600 transition cursor-pointer ${card}`}
                  >
                    <div className="w-24 h-28 shrink-0 rounded-xl bg-slate-100 p-2 flex items-center justify-center">
                      <img
                        src={med.imageUrl || FALLBACK_IMG}
                        onError={(e) => { e.currentTarget.src = FALLBACK_IMG }}
                        alt={med.name}
                        className="max-h-full object-contain"
                      />
                    </div>
                    <div className="flex-1 min-w-0 flex flex-col justify-between">
                      <div>
                        <span
                          className={`inline-block text-[10px] font-bold px-2 py-0.5 rounded-full mb-1 ${
                            med.stock > 0 ? 'bg-emerald-500/15 text-emerald-600' : 'bg-rose-500/15 text-rose-600'
                          }`}
                        >
                          {med.stock > 0 ? `${med.stock} In Stock` : 'Out of Stock'}
                        </span>
                        <h3 className="font-black text-base truncate">{med.name}</h3>
                        <p className="text-xs opacity-70 truncate">{med.formula}</p>
                      </div>

                      <div className="mt-3">
                        <p className="text-lg font-black text-teal-600 mb-2">Rs {med.price}</p>
                        <div className="flex gap-2" onClick={(e) => e.stopPropagation()}>
                          <button
                            onClick={() => addToCart(med)}
                            disabled={med.stock <= 0}
                            className="flex-1 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold disabled:opacity-40 cursor-pointer"
                          >
                            Add Cart
                          </button>
                          <button
                            onClick={() => { addToCart(med); setView('cart') }}
                            disabled={med.stock <= 0}
                            className="flex-1 py-2 rounded-lg bg-teal-700 hover:bg-teal-800 text-white text-xs font-bold disabled:opacity-40 cursor-pointer"
                          >
                            Buy Now
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </main>
      )}

      {/* ==================== ORDER / ID TRACKER VIEW ==================== */}
      {view === 'track' && (
        <div className="max-w-4xl mx-auto px-4 md:px-6 py-12">
          <div className={`rounded-2xl border p-6 md:p-8 mb-6 ${card}`}>
            <span className="text-xs font-bold uppercase text-teal-600">Live Order Status</span>
            <h1 className="text-2xl md:text-3xl font-black mt-1">Track Order by ID or Phone</h1>
            <p className="text-xs opacity-70 mt-1">
              Enter Order ID (last 6 chars or full ID), customer phone number, or name.
            </p>

            <form
              onSubmit={(e) => {
                e.preventDefault()
                fetchOrders()
                setTrackSearched(true)
              }}
              className="mt-5 flex flex-col sm:flex-row gap-3"
            >
              <input
                type="text"
                required
                value={trackInput}
                onChange={(e) => setTrackInput(e.target.value)}
                placeholder="e.g. 03045518658 or Order ID..."
                className={`flex-1 px-4 py-3 rounded-xl border text-sm outline-none focus:ring-2 focus:ring-teal-600 ${inputCls}`}
              />
              <button
                type="submit"
                className="px-6 py-3 rounded-xl bg-teal-700 hover:bg-teal-800 text-white text-xs font-bold cursor-pointer"
              >
                Track Now
              </button>
            </form>
          </div>

          {trackSearched && trackedOrders.length === 0 && (
            <div className={`rounded-2xl border p-8 text-center text-sm opacity-75 ${card}`}>
              No matching order found for "{trackInput}".
            </div>
          )}

          <div className="space-y-4">
            {trackedOrders.map((o) => {
              const code = String(o._id || '').slice(-6).toUpperCase()
              return (
                <div key={o._id} className={`rounded-2xl border p-6 ${card}`}>
                  <div className="flex flex-wrap justify-between items-start gap-4 pb-4 border-b border-slate-500/15">
                    <div>
                      <p className="text-xs font-mono opacity-65">Order ID: #{code}</p>
                      <h3 className="text-lg font-black">{o.customerName}</h3>
                      <p className="text-xs opacity-70">{o.phone} • {o.address}</p>
                    </div>
                    <div className="text-right">
                      <span
                        className={`inline-block px-3 py-1 rounded-full text-xs font-bold ${
                          o.status === 'Delivered'
                            ? 'bg-emerald-500/15 text-emerald-600'
                            : o.status === 'Shipped'
                            ? 'bg-sky-500/15 text-sky-600'
                            : 'bg-amber-500/15 text-amber-600'
                        }`}
                      >
                        {o.status || 'Pending'}
                      </span>
                      <p className="text-lg font-black text-teal-600 mt-1">Rs {o.totalBill}</p>
                    </div>
                  </div>
                  <div className="pt-4 flex flex-wrap justify-between items-center gap-2 text-xs">
                    <div>
                      {(o.items || []).map((it, idx) => (
                        <span key={idx} className="mr-3 font-semibold">
                          {it.name} × {it.cartQuantity}
                        </span>
                      ))}
                    </div>
                    <span className="opacity-70">Payment: {o.paymentMethod}</span>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      )}

      {/* ==================== USER LOGIN / PROFILE VIEW ==================== */}
      {view === 'userLogin' && (
        <div className="max-w-5xl mx-auto px-4 md:px-6 py-12">
          {!user ? (
            <div className={`max-w-md mx-auto rounded-2xl border p-8 ${card}`}>
              <h1 className="text-2xl font-black mb-1">User Login</h1>
              <p className="text-xs opacity-70 mb-6">
                Sign in with your details to auto-fill checkout and view your orders.
              </p>
              <form onSubmit={handleUserLogin} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold mb-1">Full Name</label>
                  <input
                    type="text"
                    required
                    value={userForm.name}
                    onChange={(e) => setUserForm({ ...userForm, name: e.target.value })}
                    placeholder="Your Full Name"
                    className={`w-full p-3 rounded-xl border text-sm ${inputCls}`}
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold mb-1">Phone / WhatsApp</label>
                  <input
                    type="text"
                    required
                    value={userForm.phone}
                    onChange={(e) => setUserForm({ ...userForm, phone: e.target.value })}
                    placeholder="03xxxxxxxxx"
                    className={`w-full p-3 rounded-xl border text-sm ${inputCls}`}
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold mb-1">Delivery Address</label>
                  <textarea
                    rows="2"
                    required
                    value={userForm.address}
                    onChange={(e) => setUserForm({ ...userForm, address: e.target.value })}
                    placeholder="House, street, city..."
                    className={`w-full p-3 rounded-xl border text-sm ${inputCls}`}
                  />
                </div>
                <button
                  type="submit"
                  className="w-full py-3 rounded-xl bg-teal-700 hover:bg-teal-800 text-white text-xs font-bold cursor-pointer"
                >
                  Login & Save Profile
                </button>
              </form>
            </div>
          ) : (
            <div className="space-y-6">
              <div className={`rounded-2xl border p-6 flex flex-wrap justify-between items-center gap-4 ${card}`}>
                <div>
                  <span className="text-xs font-bold text-teal-600 uppercase">Logged In User</span>
                  <h1 className="text-2xl font-black">{user.name}</h1>
                  <p className="text-xs opacity-75">{user.phone} • {user.address}</p>
                </div>
                <button
                  onClick={handleUserLogout}
                  className="px-4 py-2 rounded-xl bg-rose-600 text-white text-xs font-bold cursor-pointer"
                >
                  Logout
                </button>
              </div>

              <div className={`rounded-2xl border p-6 ${card}`}>
                <h2 className="text-lg font-black mb-4">My Orders ({myUserOrders.length})</h2>
                {myUserOrders.length === 0 ? (
                  <p className="text-xs opacity-70">No orders found for this account yet.</p>
                ) : (
                  <div className="space-y-3">
                    {myUserOrders.map((o) => (
                      <div key={o._id} className="p-4 rounded-xl border border-slate-500/15 flex flex-wrap justify-between items-center gap-3 text-xs">
                        <div>
                          <p className="font-mono opacity-65">#{String(o._id).slice(-6).toUpperCase()} • {o.status}</p>
                          <p className="font-bold text-sm mt-0.5">
                            {(o.items || []).map((i) => `${i.name} ×${i.cartQuantity}`).join(', ')}
                          </p>
                        </div>
                        <p className="font-black text-teal-600 text-sm">Rs {o.totalBill}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      )}

      {/* ==================== CART & CHECKOUT VIEW ==================== */}
      {view === 'cart' && (
        <div className="max-w-6xl mx-auto px-4 md:px-6 py-10 grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className={`lg:col-span-7 rounded-2xl border p-6 h-fit ${card}`}>
            <h1 className="text-xl font-black pb-4 mb-4 border-b border-slate-500/15">
              Shopping Cart ({totalCartItems})
            </h1>
            {cart.length === 0 ? (
              <div className="text-center py-10">
                <p className="text-sm opacity-70 mb-4">Your cart is empty.</p>
                <button
                  onClick={() => setView('store')}
                  className="px-5 py-2.5 rounded-xl bg-teal-700 text-white text-xs font-bold cursor-pointer"
                >
                  Go to Store
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                {cart.map((item) => (
                  <div key={item._id} className="flex items-center justify-between gap-3 pb-3 border-b border-slate-500/15">
                    <div>
                      <h4 className="font-bold text-sm">{item.name}</h4>
                      <p className="text-xs opacity-70">Rs {item.price} each</p>
                    </div>
                    <div className="flex items-center gap-3">
                      <button onClick={() => updateQty(item._id, -1)} className="w-7 h-7 rounded-lg bg-slate-500/15 font-bold cursor-pointer">−</button>
                      <span className="text-xs font-bold">{item.cartQuantity}</span>
                      <button onClick={() => updateQty(item._id, 1)} className="w-7 h-7 rounded-lg bg-slate-500/15 font-bold cursor-pointer">+</button>
                      <span className="font-black text-sm text-teal-600 min-w-[65px] text-right">
                        Rs {item.price * item.cartQuantity}
                      </span>
                    </div>
                  </div>
                ))}
                <div className="pt-3 space-y-1.5 text-sm">
                  <div className="flex justify-between"><span>Subtotal</span><span>Rs {subTotal}</span></div>
                  <div className="flex justify-between"><span>Delivery (Free &gt; Rs 1500)</span><span>Rs {deliveryFee}</span></div>
                  <div className="flex justify-between text-lg font-black pt-2 border-t border-slate-500/15">
                    <span>Grand Total</span><span className="text-teal-600">Rs {grandTotal}</span>
                  </div>
                </div>
              </div>
            )}
          </div>

          <div className={`lg:col-span-5 rounded-2xl border p-6 h-fit ${card}`}>
            <h2 className="text-xl font-black pb-4 mb-4 border-b border-slate-500/15">Customer Details</h2>
            <form onSubmit={handlePlaceOrder} className="space-y-4">
              <div>
                <label className="block text-xs font-bold mb-1">Full Name</label>
                <input type="text" required value={checkoutData.customerName} onChange={(e) => setCheckoutData({ ...checkoutData, customerName: e.target.value })} className={`w-full p-3 rounded-xl border text-sm ${inputCls}`} />
              </div>
              <div>
                <label className="block text-xs font-bold mb-1">Phone / WhatsApp</label>
                <input type="text" required placeholder="03xxxxxxxxx" value={checkoutData.phone} onChange={(e) => setCheckoutData({ ...checkoutData, phone: e.target.value })} className={`w-full p-3 rounded-xl border text-sm ${inputCls}`} />
              </div>
              <div>
                <label className="block text-xs font-bold mb-1">Delivery Address</label>
                <textarea rows="2" required value={checkoutData.address} onChange={(e) => setCheckoutData({ ...checkoutData, address: e.target.value })} className={`w-full p-3 rounded-xl border text-sm ${inputCls}`} />
              </div>
              <div>
                <label className="block text-xs font-bold mb-1">Doctor Prescription (Optional)</label>
                <input type="file" accept="image/*" onChange={(e) => setCheckoutData({ ...checkoutData, prescriptionFile: e.target.files[0] })} className="w-full text-xs" />
              </div>
              <div>
                <label className="block text-xs font-bold mb-1">Payment Method</label>
                <select value={checkoutData.paymentMethod} onChange={(e) => setCheckoutData({ ...checkoutData, paymentMethod: e.target.value, transactionId: '' })} className={`w-full p-3 rounded-xl border text-sm font-bold ${inputCls}`}>
                  <option value="COD">Cash on Delivery (COD)</option>
                  <option value="JazzCash">JazzCash Online Payment</option>
                </select>
                {checkoutData.paymentMethod === 'JazzCash' && (
                  <div className="mt-3 p-3 rounded-xl bg-rose-50 border border-rose-200 text-slate-900">
                    <p className="text-xs font-bold text-rose-700 mb-1">JazzCash Number: 03095518882</p>
                    <input type="text" required placeholder="Enter 11-12 Digit TID" value={checkoutData.transactionId} onChange={(e) => setCheckoutData({ ...checkoutData, transactionId: e.target.value })} className="w-full p-2 rounded-lg border border-rose-300 bg-white text-xs font-mono" />
                  </div>
                )}
              </div>
              <button type="submit" disabled={!cart.length} className="w-full py-3.5 rounded-xl bg-teal-700 hover:bg-teal-800 text-white font-bold text-sm disabled:opacity-40 cursor-pointer">
                Place Order
              </button>
            </form>
          </div>
        </div>
      )}

      {/* ==================== ORDER SUCCESS VIEW ==================== */}
      {view === 'success' && lastOrder && (
        <div className="max-w-xl mx-auto px-4 py-12">
          <div className={`rounded-2xl border p-8 shadow-lg ${card}`}>
            <span className="inline-block px-3 py-1 rounded-full bg-emerald-500/15 text-emerald-600 text-xs font-bold mb-2">
              Order Confirmed • #{lastOrder.orderCode}
            </span>
            <h1 className="text-2xl font-black">Thank you, {lastOrder.customerName}!</h1>
            <p className="text-xs opacity-75 mt-1">
              Delivery to: {lastOrder.address} ({lastOrder.phone})
            </p>
            <div className="my-5 border-y border-slate-500/15 py-4 space-y-2 text-xs">
              {lastOrder.items.map((it) => (
                <div key={it._id} className="flex justify-between">
                  <span>{it.name} × {it.cartQuantity}</span>
                  <span className="font-bold">Rs {it.price * it.cartQuantity}</span>
                </div>
              ))}
              <div className="flex justify-between font-black text-base pt-2 border-t border-slate-500/15">
                <span>Total Paid ({lastOrder.paymentMethod})</span>
                <span className="text-teal-600">Rs {lastOrder.totalBill}</span>
              </div>
            </div>
            <div className="flex flex-wrap gap-3">
              <button
                onClick={() => {
                  setTrackInput(lastOrder.dbId || lastOrder.phone)
                  setTrackSearched(true)
                  setView('track')
                }}
                className="flex-1 py-3 rounded-xl bg-teal-700 text-white text-xs font-bold cursor-pointer"
              >
                Track This Order
              </button>
              <button onClick={() => window.print()} className="flex-1 py-3 rounded-xl bg-slate-900 text-white text-xs font-bold cursor-pointer">
                Print Receipt
              </button>
              <button onClick={() => setView('store')} className="flex-1 py-3 rounded-xl border border-slate-500/25 text-xs font-bold cursor-pointer">
                Store
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ==================== ADMIN LOGIN VIEW ==================== */}
      {view === 'adminLogin' && (
        <div className="max-w-md mx-auto px-4 py-16">
          <div className={`rounded-2xl border p-8 ${card}`}>
            <h1 className="text-2xl font-black mb-1">Admin Login</h1>
            <p className="text-xs opacity-70 mb-6">Sign in to manage pharmacy orders & stock.</p>
            <form onSubmit={handleAdminLogin} className="space-y-4">
              <div>
                <label className="block text-xs font-bold mb-1">Admin Email</label>
                <input type="email" required value={loginData.email} onChange={(e) => setLoginData({ ...loginData, email: e.target.value })} className={`w-full p-3 rounded-xl border text-sm ${inputCls}`} />
              </div>
              <div>
                <label className="block text-xs font-bold mb-1">Password</label>
                <input type="password" required value={loginData.password} onChange={(e) => setLoginData({ ...loginData, password: e.target.value })} className={`w-full p-3 rounded-xl border text-sm ${inputCls}`} />
              </div>
              <button type="submit" className="w-full py-3 rounded-xl bg-teal-700 hover:bg-teal-800 text-white font-bold text-sm cursor-pointer">
                Login
              </button>
            </form>
          </div>
        </div>
      )}

      {/* ==================== ADMIN DASHBOARD VIEW ==================== */}
      {view === 'admin' && isAdmin && (
        <div className="max-w-7xl mx-auto px-4 md:px-6 py-10">
          <div className="flex flex-wrap justify-between items-center gap-4 mb-8">
            <div>
              <h1 className="text-2xl font-black">Admin Dashboard</h1>
              <p className="text-xs opacity-70">Live MongoDB Orders & Medicine Inventory</p>
            </div>
            <div className="flex gap-2">
              <button onClick={() => setAdminTab('orders')} className={`px-4 py-2 rounded-xl text-xs font-bold cursor-pointer ${adminTab === 'orders' ? 'bg-teal-700 text-white' : card}`}>
                Orders ({orders.length})
              </button>
              <button onClick={() => setAdminTab('inventory')} className={`px-4 py-2 rounded-xl text-xs font-bold cursor-pointer ${adminTab === 'inventory' ? 'bg-teal-700 text-white' : card}`}>
                Inventory ({medicines.length})
              </button>
              <button onClick={() => { setIsAdmin(false); setView('store') }} className="px-4 py-2 rounded-xl bg-rose-600 text-white text-xs font-bold cursor-pointer">
                Logout
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
            <div className={`p-5 rounded-2xl border ${card}`}>
              <p className="text-xs opacity-60 font-bold">Total Revenue</p>
              <p className="text-2xl font-black text-teal-600 mt-1">Rs {totalRevenue}</p>
            </div>
            <div className={`p-5 rounded-2xl border ${card}`}>
              <p className="text-xs opacity-60 font-bold">Total Orders</p>
              <p className="text-2xl font-black mt-1">{orders.length}</p>
            </div>
            <div className={`p-5 rounded-2xl border ${card}`}>
              <p className="text-xs opacity-60 font-bold">Medicines Listed</p>
              <p className="text-2xl font-black mt-1">{medicines.length}</p>
            </div>
          </div>

          {adminTab === 'orders' && (
            <div className={`rounded-2xl border overflow-x-auto ${card}`}>
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-500/15 uppercase opacity-70">
                    <th className="p-4">Customer</th>
                    <th className="p-4">Items</th>
                    <th className="p-4">Payment</th>
                    <th className="p-4">Prescription</th>
                    <th className="p-4">Status</th>
                    <th className="p-4">Notify</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-500/15">
                  {orders.map((o) => (
                    <tr key={o._id}>
                      <td className="p-4">
                        <p className="font-mono text-[10px] opacity-60">#{String(o._id).slice(-6).toUpperCase()}</p>
                        <p className="font-bold">{o.customerName}</p>
                        <p className="opacity-70">{o.phone}</p>
                        <p className="opacity-60">{o.address}</p>
                      </td>
                      <td className="p-4">
                        {(o.items || []).map((it, idx) => (
                          <div key={idx}>{it.name} × {it.cartQuantity}</div>
                        ))}
                        <p className="font-black text-teal-600 mt-1">Rs {o.totalBill}</p>
                      </td>
                      <td className="p-4">
                        <p className="font-bold">{o.paymentMethod}</p>
                        {o.transactionId && <p className="font-mono opacity-75">TID: {o.transactionId}</p>}
                      </td>
                      <td className="p-4">
                        {o.prescriptionUrl ? (
                          <a href={o.prescriptionUrl} target="_blank" rel="noreferrer" className="text-teal-600 font-bold underline">
                            View Rx
                          </a>
                        ) : (
                          <span className="opacity-50">None</span>
                        )}
                      </td>
                      <td className="p-4">
                        <select
                          value={o.status || 'Pending'}
                          onChange={(e) => updateOrderStatus(o._id, e.target.value)}
                          className={`p-2 rounded-lg border font-bold ${inputCls}`}
                        >
                          <option value="Pending">Pending</option>
                          <option value="Shipped">Shipped</option>
                          <option value="Delivered">Delivered</option>
                        </select>
                      </td>
                      <td className="p-4">
                        <button
                          onClick={() => sendWhatsAppUpdate(o)}
                          className="px-3 py-1.5 rounded-lg bg-emerald-600 text-white font-bold cursor-pointer"
                        >
                          WhatsApp
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {adminTab === 'inventory' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              <div className={`lg:col-span-4 rounded-2xl border p-6 h-fit ${card}`}>
                <div className="flex justify-between items-center mb-4">
                  <h3 className="font-black">Add Medicine</h3>
                  <button onClick={handleSeedSamples} className="text-xs font-bold text-teal-600 underline cursor-pointer">
                    Load Samples
                  </button>
                </div>
                <form onSubmit={handleAddMedicine} className="space-y-3">
                  <input type="text" required placeholder="Medicine Name" value={newMed.name} onChange={(e) => setNewMed({ ...newMed, name: e.target.value })} className={`w-full p-2.5 rounded-xl border text-xs ${inputCls}`} />
                  <input type="text" required placeholder="Formula / Salt" value={newMed.formula} onChange={(e) => setNewMed({ ...newMed, formula: e.target.value })} className={`w-full p-2.5 rounded-xl border text-xs ${inputCls}`} />
                  <div className="grid grid-cols-2 gap-2">
                    <input type="number" required placeholder="Price (Rs)" value={newMed.price} onChange={(e) => setNewMed({ ...newMed, price: e.target.value })} className={`w-full p-2.5 rounded-xl border text-xs ${inputCls}`} />
                    <input type="number" required placeholder="Stock Qty" value={newMed.stock} onChange={(e) => setNewMed({ ...newMed, stock: e.target.value })} className={`w-full p-2.5 rounded-xl border text-xs ${inputCls}`} />
                  </div>
                  <input type="date" value={newMed.expiryDate} onChange={(e) => setNewMed({ ...newMed, expiryDate: e.target.value })} className={`w-full p-2.5 rounded-xl border text-xs ${inputCls}`} />
                  <input type="text" placeholder="Image URL (Optional)" value={newMed.imageUrl} onChange={(e) => setNewMed({ ...newMed, imageUrl: e.target.value })} className={`w-full p-2.5 rounded-xl border text-xs ${inputCls}`} />
                  <input type="file" accept="image/*" onChange={(e) => setNewMed({ ...newMed, imageFile: e.target.files[0] })} className="w-full text-xs" />
                  <button type="submit" className="w-full py-3 rounded-xl bg-teal-700 hover:bg-teal-800 text-white text-xs font-bold cursor-pointer">
                    Save Medicine
                  </button>
                </form>
              </div>

              <div className={`lg:col-span-8 rounded-2xl border overflow-x-auto ${card}`}>
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-slate-500/15 uppercase opacity-70">
                      <th className="p-4">Medicine</th>
                      <th className="p-4">Price</th>
                      <th className="p-4">Stock</th>
                      <th className="p-4">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-500/15">
                    {medicines.map((m) => (
                      <tr key={m._id}>
                        <td className="p-4">
                          <p className="font-bold">{m.name}</p>
                          <p className="opacity-65">{m.formula}</p>
                        </td>
                        <td className="p-4 font-bold text-teal-600">Rs {m.price}</td>
                        <td className="p-4 font-bold">{m.stock}</td>
                        <td className="p-4">
                          <button onClick={() => handleDeleteMedicine(m._id)} className="px-3 py-1 rounded-lg bg-rose-600/15 text-rose-600 font-bold cursor-pointer">
                            Delete
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Footer */}
      <footer className="border-t border-slate-500/15 py-8 px-6 mt-16 text-center text-xs opacity-70">
        © {new Date().getFullYear()} PharmaCare Online Pharmacy • MERN Stack Project
      </footer>
    </div>
  )
}

export default App
