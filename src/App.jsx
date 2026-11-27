import { useState, useEffect, useMemo, useRef } from 'react'

const API_BASE = 'https://pharma-backend-pgj5.onrender.com/api'
const FALLBACK_IMG = 'https://images.unsplash.com/photo-1584308666744-24d5e4b6c310?auto=format&fit=crop&w=500&q=80'

const HERO_THEMES = [
  { bg: 'radial-gradient(circle at 25% 25%, #0f766e 0%, #064e3b 50%, #022c22 100%)', orb: '#34d399', accent: '#6ee7b7', tag: 'Fast Pain & Fever Relief' },
  { bg: 'radial-gradient(circle at 25% 25%, #1d4ed8 0%, #1e3a8a 50%, #0f172a 100%)', orb: '#38bdf8', accent: '#7dd3fc', tag: '100% Authentic Healthcare' },
  { bg: 'radial-gradient(circle at 25% 25%, #be123c 0%, #881337 50%, #3b0764 100%)', orb: '#fb7185', accent: '#fda4af', tag: '24/7 Express Delivery' },
  { bg: 'radial-gradient(circle at 25% 25%, #9a3412 0%, #7c2d12 50%, #29150e 100%)', orb: '#fbbf24', accent: '#fde68a', tag: 'Doctor Verified Stock' }
]

const NAV_TABS = [
  { id: 'home', label: 'Home', icon: '🏠', href: '#hero' },
  { id: 'catalog', label: 'Medicines', icon: '💊', href: '#catalog' },
  { id: 'tech', label: 'Tech', icon: '🧬', href: '#tech' },
  { id: 'faq', label: 'FAQ', icon: '💬', href: '#faq' }
]

const CAPSULE_GRANULES = [
  { tx: '-56px', ty: '-48px', c: '#34d399', s: 10, d: '0s' },
  { tx: '52px', ty: '-44px', c: '#38bdf8', s: 11, d: '0.08s' },
  { tx: '-62px', ty: '16px', c: '#fbbf24', s: 9, d: '0.14s' },
  { tx: '64px', ty: '14px', c: '#fb7185', s: 10, d: '0.05s' },
  { tx: '-24px', ty: '-66px', c: '#a78bfa', s: 8, d: '0.12s' },
  { tx: '26px', ty: '60px', c: '#2dd4bf', s: 11, d: '0.1s' },
  { tx: '-38px', ty: '52px', c: '#f472b6', s: 9, d: '0.16s' },
  { tx: '46px', ty: '-12px', c: '#fde047', s: 8, d: '0.04s' }
]

const FAQS = [
  { q: 'Are all medicines on PharmaCare 100% original?', a: 'Yes! Every medicine is sourced from licensed distributors, batch-checked for expiry, and stored under safe pharmacy conditions.' },
  { q: 'How do I upload a doctor’s prescription?', a: 'Add medicines to your cart, go to Checkout, and upload a photo of your prescription. It is securely stored on Cloudinary.' },
  { q: 'Do you offer free home delivery?', a: 'Yes! Orders above Rs 1,500 qualify for Free Express Delivery. Orders under Rs 1,500 have a flat Rs 250 charge.' },
  { q: 'What payment methods are supported?', a: 'You can pay via Cash on Delivery (COD) or instant online payment through our verified JazzCash gateway.' }
]

const REVIEWS = [
  { name: 'Ayesha Khan', role: 'Verified Patient', text: 'Ordered urgent medicines at night with a prescription upload. Super smooth interface and delivered right on time!' },
  { name: 'Usman Tariq', role: 'Regular Customer', text: 'Stock and formulas are crystal clear. The 3D showcase and instant WhatsApp updates feel world-class.' },
  { name: 'Dr. Bilal Ahmed', role: 'Healthcare Advisor', text: 'Digital prescription handling and live expiry tracking make PharmaCare far better than manual medical stores.' }
]

function App() {
  const [currentView, setCurrentView] = useState('store')
  const [adminTab, setAdminTab] = useState('overview')
  const [darkMode, setDarkMode] = useState(false)

  const [activeNav, setActiveNav] = useState('home')
  const navTabRefs = useRef({})
  const [pillStyle, setPillStyle] = useState({ left: 6, width: 84 })

  const [medicines, setMedicines] = useState([])
  const [cart, setCart] = useState([])
  const [orders, setOrders] = useState([])

  const [heroIndex, setHeroIndex] = useState(0)
  const [openFaq, setOpenFaq] = useState(0)
  const [orderConfirmation, setOrderConfirmation] = useState(null)
  const [pushNotif, setPushNotif] = useState(null)

  const [searchQuery, setSearchQuery] = useState('')
  const [storeFilter, setStoreFilter] = useState('all')
  const [orderStatusFilter, setOrderStatusFilter] = useState('All')
  const [orderSearch, setOrderSearch] = useState('')
  const [invSearch, setInvSearch] = useState('')

  const [selectedMed, setSelectedMed] = useState(null)
  const [editingMed, setEditingMed] = useState(null)
  const [loginData, setLoginData] = useState({ email: '', password: '' })
  const [isAdmin, setIsAdmin] = useState(false)
  const [checkoutData, setCheckoutData] = useState({ customerName: '', phone: '', address: '', paymentMethod: 'COD', transactionId: '', prescriptionFile: null })
  const [newMed, setNewMed] = useState({ name: '', formula: '', price: '', stock: '', expiryDate: '', imageUrl: '', imageFile: null })
  const [toast, setToast] = useState(null)

  const showNotification = (msg, type = 'success') => {
    setToast({ msg, type })
    setTimeout(() => setToast(null), 3200)
  }

  const triggerPushNotification = (title, body) => {
    setPushNotif({ title, body, time: 'Just now' })
    setTimeout(() => setPushNotif(null), 7000)
  }

  useEffect(() => {
    const syncPill = () => {
      const el = navTabRefs.current[activeNav]
      if (el) setPillStyle({ left: el.offsetLeft, width: el.offsetWidth })
    }
    syncPill()
    window.addEventListener('resize', syncPill)
    return () => window.removeEventListener('resize', syncPill)
  }, [activeNav, currentView])

  const loadMedicines = async () => {
    try {
      const res = await fetch(`${API_BASE}/medicines`)
      const data = await res.json()
      if (Array.isArray(data)) setMedicines(data)
    } catch (e) { console.error(e) }
  }

  const loadOrders = async () => {
    try {
      const res = await fetch(`${API_BASE}/orders`)
      const data = await res.json()
      if (Array.isArray(data)) setOrders(data)
    } catch (e) { console.error(e) }
  }

  useEffect(() => { loadMedicines() }, [])

  useEffect(() => {
    let interval
    if (isAdmin && currentView === 'adminDashboard') {
      interval = setInterval(loadOrders, 5000)
    }
    return () => clearInterval(interval)
  }, [isAdmin, currentView])

  const featuredMeds = useMemo(() => {
    const fallback = [
      { _id: 'demo1', name: 'Panadol 500mg', formula: 'Paracetamol', price: 40, stock: 50, imageUrl: FALLBACK_IMG },
      { _id: 'demo2', name: 'Augmentin 625mg', formula: 'Co-Amoxiclav', price: 320, stock: 30, imageUrl: FALLBACK_IMG },
      { _id: 'demo3', name: 'Risek 40mg', formula: 'Omeprazole', price: 290, stock: 40, imageUrl: FALLBACK_IMG },
      { _id: 'demo4', name: 'Arinac Forte', formula: 'Ibuprofen + Pseudoephedrine', price: 185, stock: 25, imageUrl: FALLBACK_IMG }
    ]
    if (medicines.length >= 4) return medicines.slice(0, 5)
    if (medicines.length > 0) {
      const arr = [...medicines]
      let i = 0
      while (arr.length < 4) { arr.push({ ...medicines[i % medicines.length], _qKey: `dup-${i}` }); i++ }
      return arr
    }
    return fallback
  }, [medicines])

  useEffect(() => {
    if (currentView !== 'store' || featuredMeds.length <= 1) return
    const timer = setInterval(() => setHeroIndex(p => (p + 1) % featuredMeds.length), 4200)
    return () => clearInterval(timer)
  }, [currentView, featuredMeds.length])

  const activeHeroMed = featuredMeds[heroIndex % featuredMeds.length] || featuredMeds[0]
  const activeTheme = HERO_THEMES[heroIndex % HERO_THEMES.length]

  const handleNavClick = (tab) => {
    setActiveNav(tab.id)
    setCurrentView('store')
    setTimeout(() => {
      if (tab.id === 'home') window.scrollTo({ top: 0, behavior: 'smooth' })
      else document.querySelector(tab.href)?.scrollIntoView({ behavior: 'smooth' })
    }, 60)
  }

  const addToCart = (med) => {
    const existing = cart.find(i => i._id === med._id)
    if (existing) {
      if (existing.cartQuantity < med.stock) {
        setCart(cart.map(i => i._id === med._id ? { ...i, cartQuantity: i.cartQuantity + 1 } : i))
        showNotification(`${med.name} added to cart!`, 'success')
      } else showNotification('Out of stock!', 'error')
    } else {
      setCart([...cart, { ...med, cartQuantity: 1 }])
      showNotification(`${med.name} added to cart!`, 'success')
    }
  }

  const updateCartQty = (id, delta) => {
    setCart(prev => prev.map(item => {
      if (item._id !== id) return item
      const next = item.cartQuantity + delta
      if (next <= 0) return null
      if (next > item.stock) { showNotification('Max stock reached', 'error'); return item }
      return { ...item, cartQuantity: next }
    }).filter(Boolean))
  }

  const buyNow = (med) => {
    if (!cart.find(i => i._id === med._id)) setCart([...cart, { ...med, cartQuantity: 1 }])
    setSelectedMed(null)
    setCurrentView('cart')
  }

  const removeFromCart = (id) => setCart(cart.filter(i => i._id !== id))
  const cartSubTotal = cart.reduce((t, i) => t + i.price * i.cartQuantity, 0)
  const deliveryCharges = cartSubTotal > 0 && cartSubTotal < 1500 ? 250 : 0
  const cartTotal = cartSubTotal + deliveryCharges

  const handleCheckout = async (e) => {
    e.preventDefault()
    if (!cart.length) return showNotification('Cart is empty', 'error')
    if (checkoutData.paymentMethod === 'JazzCash' && checkoutData.transactionId.length < 11) {
      return showNotification('Sahi JazzCash TID darj karein!', 'error')
    }

    const snap = {
      orderId: `PC-${Math.floor(100000 + Math.random() * 900000)}`,
      customerName: checkoutData.customerName,
      phone: checkoutData.phone,
      address: checkoutData.address,
      paymentMethod: checkoutData.paymentMethod,
      totalBill: cartTotal,
      items: [...cart],
      date: new Date().toLocaleString()
    }

    const fd = new FormData()
    fd.append('customerName', checkoutData.customerName)
    fd.append('phone', checkoutData.phone)
    fd.append('address', checkoutData.address)
    fd.append('paymentMethod', checkoutData.paymentMethod)
    fd.append('transactionId', checkoutData.transactionId)
    fd.append('totalBill', cartTotal)
    fd.append('items', JSON.stringify(cart))
    if (checkoutData.prescriptionFile) fd.append('prescription', checkoutData.prescriptionFile)

    const res = await fetch(`${API_BASE}/orders`, { method: 'POST', body: fd })
    if (res.ok) {
      setOrderConfirmation(snap)
      triggerPushNotification(
        'Order Confirmed • PharmaCare',
        `Assalam o Alaikum ${snap.customerName}! Aapka order #${snap.orderId} (Rs ${snap.totalBill}) confirm ho gaya hai. Thank you for choosing PharmaCare!`
      )
      setCart([])
      setCheckoutData({ customerName: '', phone: '', address: '', paymentMethod: 'COD', transactionId: '', prescriptionFile: null })
      setCurrentView('orderSuccess')
      loadMedicines()
    } else showNotification('Order place karne mein masla aya.', 'error')
  }

  const handleLogin = async (e) => {
    e.preventDefault()
    const res = await fetch(`${API_BASE}/admin/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(loginData)
    })
    if (res.ok) {
      setIsAdmin(true)
      setCurrentView('adminDashboard')
      setAdminTab('overview')
      loadOrders()
      showNotification('Welcome back, Admin!', 'success')
    } else showNotification('Invalid Email or Password!', 'error')
  }

  const updateOrderStatus = async (id, status) => {
    await fetch(`${API_BASE}/orders/status/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status })
    })
    loadOrders()
    showNotification(`Order marked as ${status}`, 'success')
  }

  const sendWhatsApp = (order) => {
    const items = (order.items || []).map(i => `• ${i.name} (x${i.cartQuantity})`).join('\n')
    const msg = `🔔 *PHARMACARE ORDER NOTIFICATION*\n\nAssalam o Alaikum *${order.customerName}*!\nAapka order confirm aur update ho gaya hai.\n\n📦 *Status:* ${order.status}\n💊 *Medicines:*\n${items}\n💰 *Total Bill:* Rs ${order.totalBill}\n\nThank you for choosing PharmaCare! 💚`
    let phone = (order.phone || '').replace(/\D/g, '')
    if (phone.startsWith('0')) phone = '92' + phone.substring(1)
    window.location.href = `whatsapp://send?phone=${phone}&text=${encodeURIComponent(msg)}`
  }

  const sendSMS = (order) => {
    const msg = `[PharmaCare Notification] Assalam o Alaikum ${order.customerName}! Aapka order ab ${order.status} hai. Bill: Rs ${order.totalBill}. Thank you for choosing PharmaCare!`
    window.location.href = `sms:${order.phone}?body=${encodeURIComponent(msg)}`
  }

  const handleAddMedicine = async (e) => {
    e.preventDefault()
    const fd = new FormData()
    Object.entries({ name: newMed.name, formula: newMed.formula, price: newMed.price, stock: newMed.stock, expiryDate: newMed.expiryDate, imageUrl: newMed.imageUrl }).forEach(([k, v]) => fd.append(k, v))
    if (newMed.imageFile) fd.append('image', newMed.imageFile)
    await fetch(`${API_BASE}/medicines`, { method: 'POST', body: fd })
    setNewMed({ name: '', formula: '', price: '', stock: '', expiryDate: '', imageUrl: '', imageFile: null })
    if (document.getElementById('fileInput')) document.getElementById('fileInput').value = ''
    loadMedicines()
    showNotification('Medicine added!', 'success')
  }

  const handleUpdateMedicine = async (e) => {
    e.preventDefault()
    const fd = new FormData()
    Object.entries({ name: editingMed.name, formula: editingMed.formula, price: editingMed.price, stock: editingMed.stock, expiryDate: editingMed.expiryDate, imageUrl: editingMed.imageUrl || '' }).forEach(([k, v]) => fd.append(k, v))
    if (editingMed.imageFile) fd.append('image', editingMed.imageFile)
    await fetch(`${API_BASE}/medicines/${editingMed._id}`, { method: 'PUT', body: fd })
    setEditingMed(null)
    loadMedicines()
    showNotification('Medicine updated!', 'success')
  }

  const handleDeleteMedicine = async (id) => {
    if (window.confirm('Delete this medicine?')) {
      await fetch(`${API_BASE}/medicines/${id}`, { method: 'DELETE' })
      loadMedicines()
      showNotification('Medicine deleted!', 'success')
    }
  }

  const fixPictures = async () => {
    if (window.confirm('Sample medicines load ki jayen?')) {
      await fetch(`${API_BASE}/seed-medicines`)
      loadMedicines()
      showNotification('Sample medicines loaded!', 'success')
    }
  }

  const filteredStoreMeds = useMemo(() => medicines.filter(m => {
    const q = searchQuery.toLowerCase()
    if (!((m.name || '').toLowerCase().includes(q) || (m.formula || '').toLowerCase().includes(q))) return false
    if (storeFilter === 'inStock') return m.stock > 0
    if (storeFilter === 'budget') return Number(m.price) <= 500
    return true
  }), [medicines, searchQuery, storeFilter])

  const lowStockAlerts = useMemo(() => medicines.filter(m => m.stock < 10), [medicines])
  const expiryAlerts = useMemo(() => medicines.filter(m => {
    const d = (new Date(m.expiryDate) - new Date()) / 86400000
    return d > 0 && d <= 60
  }), [medicines])

  const analytics = useMemo(() => ({
    totalRevenue: orders.reduce((s, o) => s + (Number(o.totalBill) || 0), 0),
    pendingCount: orders.filter(o => o.status === 'Pending').length,
    shippedCount: orders.filter(o => o.status === 'Shipped').length,
    deliveredCount: orders.filter(o => o.status === 'Delivered').length,
    totalStockUnits: medicines.reduce((s, m) => s + (Number(m.stock) || 0), 0),
    inventoryValue: medicines.reduce((s, m) => s + (Number(m.price) || 0) * (Number(m.stock) || 0), 0)
  }), [orders, medicines])

  const filteredOrders = useMemo(() => orders.filter(o => {
    if (orderStatusFilter !== 'All' && o.status !== orderStatusFilter) return false
    const q = orderSearch.toLowerCase()
    return (o.customerName || '').toLowerCase().includes(q) || (o.phone || '').toLowerCase().includes(q)
  }), [orders, orderStatusFilter, orderSearch])

  const filteredInventory = useMemo(() => {
    const q = invSearch.toLowerCase()
    return medicines.filter(m => (m.name || '').toLowerCase().includes(q) || (m.formula || '').toLowerCase().includes(q))
  }, [medicines, invSearch])

  const themeBg = darkMode ? 'bg-slate-950 text-slate-100' : 'bg-[#f8fafc] text-slate-900'
  const cardBg = darkMode ? 'bg-slate-900 border-slate-800 text-slate-100' : 'bg-white border-slate-200 text-slate-900'

  const getQueueCardStyle = (idx) => {
    const len = featuredMeds.length
    const offset = (idx - heroIndex + len) % len
    if (offset === 0) return { transform: 'translate3d(0px, 0px, 60px) scale(1.06) rotate(0deg)', opacity: 1, zIndex: 30 }
    if (offset === 1) return { transform: 'translate3d(165px, -18px, 10px) scale(0.76) rotate(8deg)', opacity: 0.8, zIndex: 20 }
    if (offset === 2) return { transform: 'translate3d(275px, -36px, -40px) scale(0.54) rotate(14deg)', opacity: 0.42, zIndex: 10 }
    if (offset === len - 1) return { transform: 'translate3d(-210px, 26px, 90px) scale(1.2) rotate(-14deg)', opacity: 0, zIndex: 35, pointerEvents: 'none' }
    return { transform: 'translate3d(320px, -45px, -80px) scale(0.4) rotate(18deg)', opacity: 0, zIndex: 5, pointerEvents: 'none' }
  }

  return (
    <div className={`min-h-screen font-sans transition-colors duration-500 overflow-x-hidden ${themeBg}`}>
      <style>{`
        @keyframes gentleFloat { 0%, 100% { transform: translateY(0px); } 50% { transform: translateY(-12px); } }
        @keyframes orbitSlow { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }
        @keyframes popIn { 0% { opacity: 0; transform: scale(0.88) translateY(18px); } 100% { opacity: 1; transform: scale(1) translateY(0); } }
        @keyframes slideDownNotif { 0% { opacity: 0; transform: translate(-50%, -120%); } 100% { opacity: 1; transform: translate(-50%, 0); } }
        @keyframes capDrift { 0%, 100% { transform: translateY(0px) rotate(-32deg); } 50% { transform: translateY(-10px) rotate(-25deg); } }
        @keyframes capTopOpen { 0%, 16% { transform: translateY(0) rotate(0deg); } 36%, 64% { transform: translateY(-32px) rotate(-8deg); } 82%, 100% { transform: translateY(0) rotate(0deg); } }
        @keyframes capBotOpen { 0%, 16% { transform: translateY(0) rotate(0deg); } 36%, 64% { transform: translateY(32px) rotate(8deg); } 82%, 100% { transform: translateY(0) rotate(0deg); } }
        @keyframes granulePop {
          0%, 22% { transform: translate(0, 0) scale(0); opacity: 0; }
          40% { opacity: 1; }
          56% { transform: translate(var(--tx), var(--ty)) scale(1.15); opacity: 1; }
          72% { transform: translate(calc(var(--tx) * 1.18), calc(var(--ty) * 1.18)) scale(0.75); opacity: 0.65; }
          84%, 100% { transform: translate(0, 0) scale(0); opacity: 0; }
        }
        @keyframes coreGlow { 0%, 18%, 84%, 100% { opacity: 0.2; transform: scale(0.75); } 48%, 60% { opacity: 0.95; transform: scale(1.35); } }
        .anim-float { animation: gentleFloat 4.5s ease-in-out infinite; }
        .anim-orbit { animation: orbitSlow 18s linear infinite; }
        .anim-pop { animation: popIn 0.5s cubic-bezier(0.16, 1, 0.3, 1) forwards; }
        .anim-notif { animation: slideDownNotif 0.5s cubic-bezier(0.16, 1, 0.3, 1) forwards; }
        .cap-stage { animation: capDrift 5.4s ease-in-out infinite; }
        .cap-top { animation: capTopOpen 5.2s cubic-bezier(0.34, 1.56, 0.64, 1) infinite; }
        .cap-bot { animation: capBotOpen 5.2s cubic-bezier(0.34, 1.56, 0.64, 1) infinite; }
        .cap-dot { animation: granulePop 5.2s cubic-bezier(0.22, 1, 0.36, 1) infinite; }
        .cap-glow { animation: coreGlow 5.2s ease-in-out infinite; }
      `}</style>

      {/* Push Notification Banner */}
      {pushNotif && (
        <div className="fixed top-5 left-1/2 z-[350] w-[92%] max-w-md bg-slate-900/95 text-white p-4 rounded-3xl shadow-2xl border border-emerald-400/40 backdrop-blur-xl flex items-start gap-3.5 anim-notif">
          <div className="w-11 h-11 rounded-2xl bg-emerald-500 flex items-center justify-center text-xl shrink-0 shadow-lg">🔔</div>
          <div className="flex-1 min-w-0">
            <div className="flex justify-between items-center gap-2">
              <p className="font-black text-xs text-emerald-400 uppercase tracking-wider truncate">{pushNotif.title}</p>
              <span className="text-[10px] text-slate-400">{pushNotif.time}</span>
            </div>
            <p className="text-xs text-slate-200 mt-1 leading-relaxed">{pushNotif.body}</p>
          </div>
          <button onClick={() => setPushNotif(null)} className="text-slate-400 hover:text-white font-bold text-lg cursor-pointer">×</button>
        </div>
      )}

      {/* Toast */}
      {toast && (
        <div className={`fixed top-5 right-5 z-[300] px-6 py-3.5 rounded-2xl shadow-2xl text-white font-bold flex items-center gap-2 border border-white/20 ${toast.type === 'success' ? 'bg-emerald-600' : 'bg-rose-600'}`}>
          <span>{toast.type === 'success' ? '✨' : '⚠️'}</span>
          <span>{toast.msg}</span>
        </div>
      )}

      {/* Edit Modal */}
      {editingMed && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm flex justify-center items-center z-[250] p-4">
          <div className="w-full max-w-lg rounded-3xl shadow-2xl p-6 relative border border-slate-700 bg-[#111827] text-white">
            <button onClick={() => setEditingMed(null)} className="absolute top-4 right-4 text-slate-400 hover:text-rose-400 text-2xl font-bold w-10 h-10 rounded-full bg-slate-800 cursor-pointer">×</button>
            <h3 className="text-xl font-black mb-4 pb-2 border-b border-slate-700">✏️ Edit Medicine</h3>
            <form onSubmit={handleUpdateMedicine} className="space-y-3">
              <div><label className="block text-xs font-bold uppercase mb-1 text-slate-300">Name</label><input type="text" required value={editingMed.name} onChange={e => setEditingMed({ ...editingMed, name: e.target.value })} className="w-full border border-slate-700 p-2.5 rounded-xl bg-slate-800 text-white outline-none" /></div>
              <div><label className="block text-xs font-bold uppercase mb-1 text-slate-300">Formula</label><input type="text" required value={editingMed.formula} onChange={e => setEditingMed({ ...editingMed, formula: e.target.value })} className="w-full border border-slate-700 p-2.5 rounded-xl bg-slate-800 text-white outline-none" /></div>
              <div className="grid grid-cols-2 gap-3">
                <div><label className="block text-xs font-bold uppercase mb-1 text-slate-300">Price</label><input type="number" required value={editingMed.price} onChange={e => setEditingMed({ ...editingMed, price: e.target.value })} className="w-full border border-slate-700 p-2.5 rounded-xl bg-slate-800 text-white outline-none" /></div>
                <div><label className="block text-xs font-bold uppercase mb-1 text-slate-300">Stock</label><input type="number" required value={editingMed.stock} onChange={e => setEditingMed({ ...editingMed, stock: e.target.value })} className="w-full border border-slate-700 p-2.5 rounded-xl bg-slate-800 text-white outline-none" /></div>
              </div>
              <div><label className="block text-xs font-bold uppercase mb-1 text-slate-300">Expiry Date</label><input type="date" required value={editingMed.expiryDate} onChange={e => setEditingMed({ ...editingMed, expiryDate: e.target.value })} className="w-full border border-slate-700 p-2.5 rounded-xl bg-slate-800 text-white outline-none" /></div>
              <div><label className="block text-xs font-bold uppercase mb-1 text-slate-300">Image URL</label><input type="text" value={editingMed.imageUrl || ''} onChange={e => setEditingMed({ ...editingMed, imageUrl: e.target.value })} className="w-full border border-slate-700 p-2.5 rounded-xl bg-slate-800 text-white text-xs outline-none" /></div>
              <div><label className="block text-xs font-bold uppercase mb-1 text-slate-300">Or Upload Image</label><input type="file" accept="image/*" onChange={e => setEditingMed({ ...editingMed, imageFile: e.target.files[0] })} className="w-full text-xs border border-slate-700 p-1.5 rounded-xl bg-slate-800 text-slate-200" /></div>
              <button type="submit" className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-black py-3 rounded-xl shadow-lg mt-2 cursor-pointer">Save Changes</button>
            </form>
          </div>
        </div>
      )}

      {/* Quick View Modal */}
      {selectedMed && (
        <div className="fixed inset-0 bg-slate-950/75 backdrop-blur-md flex justify-center items-center z-[250] p-4" onClick={() => setSelectedMed(null)}>
          <div className={`w-full max-w-3xl rounded-[2rem] shadow-2xl overflow-hidden flex flex-col md:flex-row relative border anim-pop ${cardBg}`} onClick={e => e.stopPropagation()}>
            <button onClick={() => setSelectedMed(null)} className="absolute top-4 right-4 z-10 text-slate-500 hover:text-rose-500 text-2xl font-bold bg-slate-200 rounded-full w-10 h-10 cursor-pointer">×</button>
            <div className="md:w-1/2 bg-emerald-50 p-8 flex justify-center items-center">
              <img src={selectedMed.imageUrl || FALLBACK_IMG} alt={selectedMed.name} className="max-h-64 object-contain rounded-2xl drop-shadow-2xl anim-float" />
            </div>
            <div className="md:w-1/2 p-8 flex flex-col justify-center">
              <span className="text-emerald-600 font-extrabold text-xs uppercase tracking-widest mb-1">PharmaCare Certified</span>
              <h2 className="text-3xl font-black mb-2">{selectedMed.name}</h2>
              <p className="opacity-70 text-sm mb-4">Formula: <span className="font-semibold">{selectedMed.formula}</span></p>
              <div className="bg-emerald-50 border border-emerald-200 p-4 rounded-2xl mb-6">
                <span className="text-4xl font-black text-emerald-600">Rs {selectedMed.price}</span>
                <p className="text-xs text-emerald-800 mt-1 font-medium">✓ 100% Genuine Medicine Guaranteed</p>
              </div>
              <div className="flex items-center gap-3 mb-6">
                <span className="font-semibold text-sm opacity-75">Availability:</span>
                <span className={`px-3 py-1 rounded-full text-xs font-bold ${selectedMed.stock > 0 ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'}`}>
                  {selectedMed.stock > 0 ? `${selectedMed.stock} Units in Stock` : 'Out of Stock'}
                </span>
              </div>
              <div className="flex gap-3 mt-auto">
                <button onClick={() => addToCart(selectedMed)} disabled={selectedMed.stock <= 0} className="flex-1 bg-amber-500 hover:bg-amber-600 text-white font-bold py-3.5 rounded-xl shadow-lg disabled:opacity-40 cursor-pointer">Add to Cart</button>
                <button onClick={() => buyNow(selectedMed)} disabled={selectedMed.stock <= 0} className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3.5 rounded-xl shadow-lg disabled:opacity-40 cursor-pointer">Buy Now</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* LIQUID GLASS SLIDING NAVIGATION BAR */}
      {currentView !== 'adminDashboard' && (
        <header className="sticky top-0 z-50 px-4 pt-3 pb-2">
          <nav
            className="max-w-7xl mx-auto px-4 md:px-5 py-2.5 rounded-full flex justify-between items-center gap-3 text-white shadow-[0_14px_40px_rgba(0,0,0,0.28)]"
            style={{
              background: 'rgba(15, 23, 42, 0.72)',
              backdropFilter: 'blur(22px) saturate(180%)',
              WebkitBackdropFilter: 'blur(22px) saturate(180%)',
              border: '1px solid rgba(255, 255, 255, 0.18)',
              boxShadow: 'inset 0 1px 1px rgba(255,255,255,0.28), 0 14px 36px rgba(0,0,0,0.25)'
            }}
          >
            <h1 onClick={() => handleNavClick(NAV_TABS[0])} className="text-lg md:text-xl font-black tracking-wider cursor-pointer flex items-center gap-2 shrink-0">
              <span className="w-9 h-9 rounded-full bg-emerald-500 flex items-center justify-center shadow-lg text-base">🏥</span>
              <span>PHARMA<span className="text-emerald-400">CARE</span></span>
            </h1>

            {/* Sliding Liquid Glass Pill Tabs */}
            <div className="hidden md:flex items-center relative p-1.5 rounded-full bg-white/10 border border-white/15">
              <div
                className="absolute top-1.5 bottom-1.5 rounded-full pointer-events-none"
                style={{
                  left: `${pillStyle.left}px`,
                  width: `${pillStyle.width}px`,
                  background: 'linear-gradient(135deg, rgba(255,255,255,0.34), rgba(255,255,255,0.12))',
                  border: '1px solid rgba(255,255,255,0.45)',
                  boxShadow: 'inset 0 2px 6px rgba(255,255,255,0.45), 0 6px 18px rgba(0,0,0,0.25)',
                  transition: 'left 0.45s cubic-bezier(0.34, 1.56, 0.64, 1), width 0.45s cubic-bezier(0.34, 1.56, 0.64, 1)'
                }}
              />
              {NAV_TABS.map(tab => (
                <button
                  key={tab.id}
                  ref={el => { navTabRefs.current[tab.id] = el }}
                  onClick={() => handleNavClick(tab)}
                  className={`relative z-10 px-4 py-1.5 rounded-full text-xs font-extrabold flex items-center gap-1.5 transition-colors cursor-pointer ${activeNav === tab.id ? 'text-white' : 'text-slate-300 hover:text-white'}`}
                >
                  <span>{tab.icon}</span>
                  <span>{tab.label}</span>
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2">
              <button onClick={() => setDarkMode(!darkMode)} className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 border border-white/15 flex items-center justify-center transition cursor-pointer">
                {darkMode ? '☀️' : '🌙'}
              </button>
              <button onClick={() => setCurrentView('cart')} className="bg-amber-500 hover:bg-amber-600 px-3.5 py-2 rounded-full font-bold shadow-lg flex items-center gap-2 text-xs md:text-sm text-white cursor-pointer">
                🛒 <span className="hidden sm:inline">Cart</span>
                <span className="bg-white text-amber-700 px-2 py-0.5 rounded-full text-xs font-black">{cart.reduce((s, i) => s + i.cartQuantity, 0)}</span>
              </button>
              <button onClick={() => isAdmin ? setCurrentView('adminDashboard') : setCurrentView('adminLogin')} className="bg-white/15 hover:bg-white/25 border border-white/20 px-3.5 py-2 rounded-full font-bold text-xs md:text-sm cursor-pointer">
                Admin
              </button>
            </div>
          </nav>
        </header>
      )}

      {/* ==================== ORDER SUCCESS CONFIRMATION PAGE ==================== */}
      {currentView === 'orderSuccess' && orderConfirmation && (
        <div className="max-w-2xl mx-auto px-4 py-12 anim-pop">
          <div className={`rounded-[2.5rem] shadow-2xl border overflow-hidden ${cardBg}`}>
            <div className="bg-[#064e3b] text-white p-8 md:p-10 text-center">
              <div className="w-20 h-20 mx-auto rounded-full bg-emerald-500 flex items-center justify-center text-4xl shadow-[0_0_40px_rgba(16,185,129,0.75)] mb-4">✓</div>
              <span className="inline-block px-4 py-1 rounded-full bg-white/15 text-emerald-200 text-xs font-black uppercase tracking-widest mb-2">Order #{orderConfirmation.orderId}</span>
              <h2 className="text-3xl md:text-4xl font-black">Your Order Placed Successfully!</h2>
              <p className="text-emerald-100 text-sm md:text-base mt-2">Thank you for choosing <span className="font-black text-white">PharmaCare</span>, {orderConfirmation.customerName}! 💚</p>
            </div>
            <div className="p-6 md:p-8 space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                <div className="p-4 rounded-2xl bg-slate-500/5 border border-slate-500/15">
                  <p className="text-[11px] font-bold uppercase opacity-60">Customer Details</p>
                  <p className="font-black mt-1">{orderConfirmation.customerName}</p>
                  <p className="text-xs opacity-75">{orderConfirmation.phone}</p>
                  <p className="text-xs opacity-75">{orderConfirmation.address}</p>
                </div>
                <div className="p-4 rounded-2xl bg-slate-500/5 border border-slate-500/15">
                  <p className="text-[11px] font-bold uppercase opacity-60">Order Info</p>
                  <p className="font-black mt-1 text-emerald-600">Status: Confirmed</p>
                  <p className="text-xs opacity-75">Payment: {orderConfirmation.paymentMethod}</p>
                  <p className="text-xs opacity-75">{orderConfirmation.date}</p>
                </div>
              </div>
              <div className="rounded-2xl border border-slate-500/15 overflow-hidden">
                <div className="px-4 py-2.5 bg-slate-500/5 text-xs font-black uppercase opacity-70">Order Summary</div>
                <div className="divide-y divide-slate-500/15">
                  {orderConfirmation.items.map(item => (
                    <div key={item._id} className="px-4 py-3 flex justify-between items-center text-sm">
                      <div className="flex items-center gap-3">
                        <img src={item.imageUrl || FALLBACK_IMG} alt={item.name} className="w-10 h-10 object-contain rounded-lg bg-slate-100 p-1" />
                        <div><p className="font-bold">{item.name}</p><p className="text-xs opacity-60">Qty: {item.cartQuantity} × Rs {item.price}</p></div>
                      </div>
                      <span className="font-black text-emerald-600">Rs {item.price * item.cartQuantity}</span>
                    </div>
                  ))}
                </div>
                <div className="px-4 py-4 bg-emerald-500/10 flex justify-between items-center border-t border-emerald-500/20">
                  <span className="font-black text-base">Total Payable</span>
                  <span className="font-black text-2xl text-emerald-600">Rs {orderConfirmation.totalBill}</span>
                </div>
              </div>
              <button onClick={() => setCurrentView('store')} className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-black py-4 rounded-2xl shadow-lg cursor-pointer">Continue Shopping →</button>
            </div>
          </div>
        </div>
      )}

      {/* ==================== STOREFRONT VIEW ==================== */}
      {currentView === 'store' && (
        <div>
          {/* 1. ICE-CREAM STYLE 3D MOVING QUEUE HERO SECTION */}
          <section id="hero" style={{ background: activeTheme.bg }} className="relative mx-3 md:mx-6 mt-2 rounded-[2.5rem] overflow-hidden text-white shadow-2xl transition-all duration-700">
            <div className="absolute -top-24 -left-24 w-[420px] h-[420px] rounded-full blur-[110px] opacity-40 pointer-events-none transition-colors duration-700" style={{ backgroundColor: activeTheme.orb }} />
            <div className="absolute -bottom-24 -right-24 w-[420px] h-[420px] rounded-full blur-[110px] opacity-30 pointer-events-none transition-colors duration-700" style={{ backgroundColor: activeTheme.accent }} />

            <div className="max-w-7xl mx-auto px-6 md:px-12 pt-12 pb-24 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center relative z-10">
              <div className="lg:col-span-6 space-y-5">
                <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-extrabold uppercase tracking-widest border border-white/25 bg-white/10 backdrop-blur-md" style={{ color: activeTheme.accent }}>
                  <span className="w-2 h-2 rounded-full animate-ping" style={{ backgroundColor: activeTheme.accent }} />
                  {activeTheme.tag}
                </span>
                <h2 className="text-4xl md:text-6xl font-black tracking-tight leading-[1.06]">
                  Smart Care in <br />
                  <span style={{ color: activeTheme.accent }} className="transition-colors duration-500">Every Dose.</span>
                </h2>
                <p className="text-white/85 text-sm md:text-base max-w-lg leading-relaxed">
                  Watch verified medicines glide into focus. Browse genuine stock, upload prescriptions securely, and enjoy express doorstep delivery.
                </p>
                <div className="flex flex-wrap gap-3 pt-2">
                  <a href="#catalog" onClick={() => setActiveNav('catalog')} className="px-7 py-3.5 rounded-full bg-white text-slate-950 font-black text-sm shadow-xl hover:scale-105 transition">Explore Store →</a>
                  <button
                    onClick={() => activeHeroMed && !String(activeHeroMed._id).startsWith('demo') ? setSelectedMed(activeHeroMed) : setCurrentView('cart')}
                    className="px-7 py-3.5 rounded-full bg-white/15 hover:bg-white/25 border border-white/30 backdrop-blur-md font-bold text-sm transition cursor-pointer"
                  >
                    Quick Order • Rs {activeHeroMed?.price || 150}
                  </button>
                </div>
                <div className="pt-4 flex items-center gap-4">
                  <div className="flex -space-x-2">
                    <span className="w-9 h-9 rounded-full bg-emerald-400 text-slate-950 font-black text-xs flex items-center justify-center border-2 border-slate-900">AK</span>
                    <span className="w-9 h-9 rounded-full bg-cyan-400 text-slate-950 font-black text-xs flex items-center justify-center border-2 border-slate-900">UT</span>
                    <span className="w-9 h-9 rounded-full bg-amber-400 text-slate-950 font-black text-xs flex items-center justify-center border-2 border-slate-900">DR</span>
                  </div>
                  <div className="text-xs">
                    <p className="font-black text-white">10K+ Happy Patients</p>
                    <p className="text-white/75">⭐ 4.9 Rating • Free Delivery &gt; Rs 1500</p>
                  </div>
                </div>
              </div>

              {/* 3D Depth Moving Queue Stage (Products Move Out From Back to Front) */}
              <div className="lg:col-span-6 relative flex flex-col items-center justify-center">
                <div className="relative w-full h-[360px] flex items-center justify-center" style={{ perspective: '1100px', transformStyle: 'preserve-3d' }}>
                  {featuredMeds.map((med, idx) => {
                    const isFront = idx === heroIndex
                    return (
                      <div
                        key={med._qKey || med._id || idx}
                        onClick={() => isFront ? (!String(med._id).startsWith('demo') && setSelectedMed(med)) : setHeroIndex(idx)}
                        style={{
                          ...getQueueCardStyle(idx),
                          transition: 'all 0.85s cubic-bezier(0.22, 1, 0.36, 1)'
                        }}
                        className="absolute w-64 sm:w-72 rounded-[2.2rem] bg-white/15 backdrop-blur-xl border border-white/30 p-5 shadow-[0_30px_70px_rgba(0,0,0,0.45)] cursor-pointer select-none"
                      >
                        <div className="h-44 flex items-center justify-center relative">
                          <div className="w-36 h-36 rounded-full blur-2xl opacity-50 absolute" style={{ backgroundColor: activeTheme.orb }} />
                          <img
                            src={med.imageUrl || FALLBACK_IMG}
                            alt={med.name}
                            className={`max-h-40 object-contain rounded-2xl drop-shadow-[0_22px_22px_rgba(0,0,0,0.5)] relative z-10 ${isFront ? 'anim-float' : ''}`}
                          />
                        </div>
                        <div className="mt-4 px-3.5 py-2.5 rounded-2xl bg-slate-950/75 border border-white/20 flex items-center justify-between gap-2">
                          <div className="truncate">
                            <p className="font-black text-sm text-white truncate">{med.name}</p>
                            <p className="text-[11px] text-slate-300 truncate">{med.formula}</p>
                          </div>
                          <span className="px-3 py-1 rounded-xl bg-white text-slate-950 font-black text-xs shrink-0">Rs {med.price}</span>
                        </div>
                      </div>
                    )
                  })}
                </div>

                {/* Controls */}
                <div className="flex items-center gap-3 mt-4 relative z-40">
                  <button onClick={() => setHeroIndex(p => (p - 1 + featuredMeds.length) % featuredMeds.length)} className="w-10 h-10 rounded-full bg-white/15 hover:bg-white/30 border border-white/25 font-black cursor-pointer">←</button>
                  <div className="flex gap-1.5">
                    {featuredMeds.map((m, i) => (
                      <button key={m._qKey || m._id || i} onClick={() => setHeroIndex(i)} className={`h-2 rounded-full transition-all cursor-pointer ${i === heroIndex ? 'w-8 bg-white' : 'w-2 bg-white/40'}`} />
                    ))}
                  </div>
                  <button onClick={() => setHeroIndex(p => (p + 1) % featuredMeds.length)} className="w-10 h-10 rounded-full bg-white/15 hover:bg-white/30 border border-white/25 font-black cursor-pointer">→</button>
                </div>
              </div>
            </div>

            <svg viewBox="0 0 1440 100" className="w-full h-12 md:h-20 block -mb-1 relative z-10" preserveAspectRatio="none">
              <path fill={darkMode ? '#020617' : '#f8fafc'} d="M0,48 C240,110 480,-10 720,48 C960,106 1200,10 1440,56 L1440,100 L0,100 Z" />
            </svg>
          </section>

          {/* 2. LUXURY SPACIOUS MEDICINE CATALOG */}
          <section id="catalog" className="max-w-7xl mx-auto px-4 md:px-6 py-16">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6 mb-10">
              <div>
                <span className="text-emerald-600 font-extrabold text-xs uppercase tracking-widest">Curated Pharmacy Collection</span>
                <h3 className="text-3xl md:text-4xl font-black mt-1">Explore Our Medicines</h3>
              </div>
              <div className="w-full md:w-auto flex flex-col sm:flex-row gap-3">
                <div className="relative">
                  <input type="text" value={searchQuery} onChange={e => setSearchQuery(e.target.value)} placeholder="Search name or formula..." className={`w-full sm:w-72 pl-10 pr-4 py-3 rounded-2xl border outline-none focus:ring-2 focus:ring-emerald-500 text-sm font-medium ${cardBg}`} />
                  <span className="absolute left-3.5 top-1/2 -translate-y-1/2">🔍</span>
                </div>
                <div className="flex gap-1.5">
                  {[{ id: 'all', label: 'All' }, { id: 'inStock', label: 'In Stock' }, { id: 'budget', label: '< Rs 500' }].map(f => (
                    <button key={f.id} onClick={() => setStoreFilter(f.id)} className={`px-4 py-2.5 rounded-2xl text-xs font-bold transition cursor-pointer ${storeFilter === f.id ? 'bg-emerald-600 text-white shadow-lg' : `${cardBg} border hover:border-emerald-500`}`}>{f.label}</button>
                  ))}
                </div>
              </div>
            </div>

            {filteredStoreMeds.length === 0 ? (
              <div className={`text-center py-16 rounded-3xl border ${cardBg}`}><p className="text-4xl mb-2">💊</p><p className="font-bold opacity-70">No medicines matched your search.</p></div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                {filteredStoreMeds.map(med => (
                  <div key={med._id} onClick={() => setSelectedMed(med)} className={`group rounded-[2rem] border p-5 flex items-center gap-5 cursor-pointer transition-all duration-300 hover:-translate-y-1.5 hover:shadow-2xl hover:border-emerald-500/40 ${cardBg}`}>
                    <div className="w-32 h-36 sm:w-36 sm:h-40 shrink-0 rounded-3xl bg-emerald-500/10 border border-emerald-500/15 p-3 flex items-center justify-center overflow-hidden">
                      <img src={med.imageUrl || FALLBACK_IMG} alt={med.name} className="max-h-full object-contain drop-shadow-md transition-transform duration-500 group-hover:scale-110 group-hover:-rotate-3" />
                    </div>
                    <div className="flex-1 min-w-0 flex flex-col justify-between h-full">
                      <div>
                        <div className="flex items-center justify-between gap-2 mb-1.5">
                          <span className={`text-[10px] font-extrabold px-2.5 py-0.5 rounded-full ${med.stock > 0 ? 'bg-emerald-500/15 text-emerald-600' : 'bg-rose-500/15 text-rose-600'}`}>{med.stock > 0 ? `${med.stock} In Stock` : 'Out'}</span>
                          <span className="text-[11px] font-bold opacity-50 group-hover:text-emerald-500">Details →</span>
                        </div>
                        <h4 className="font-black text-lg truncate">{med.name}</h4>
                        <p className="text-xs opacity-65 mt-0.5 line-clamp-1">{med.formula}</p>
                      </div>
                      <div className="mt-4">
                        <span className="text-2xl font-black text-emerald-600 block mb-3">Rs {med.price}</span>
                        <div className="flex gap-2" onClick={e => e.stopPropagation()}>
                          <button onClick={() => addToCart(med)} disabled={med.stock <= 0} className="flex-1 py-2.5 rounded-full font-bold text-xs bg-amber-500 hover:bg-amber-600 text-white disabled:opacity-30 cursor-pointer">+ Cart</button>
                          <button onClick={() => buyNow(med)} disabled={med.stock <= 0} className="flex-1 py-2.5 rounded-full font-bold text-xs bg-emerald-600 hover:bg-emerald-700 text-white disabled:opacity-30 cursor-pointer">Buy Now</button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* 3. PRECISION TECH SECTION WITH 3D OPENING/CLOSING MEDICINE CAPSULE */}
          <section id="tech" className="mx-3 md:mx-6 my-8 rounded-[2.5rem] bg-[#0b1120] text-white p-8 md:p-14 shadow-2xl relative overflow-hidden border border-slate-800">
            <div className="absolute top-0 right-0 w-96 h-96 bg-emerald-500/15 rounded-full blur-3xl pointer-events-none" />
            <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 items-center relative z-10">
              <div className="lg:col-span-6 space-y-5">
                <span className="text-emerald-400 font-extrabold text-xs uppercase tracking-widest">Precision Healthcare Tech</span>
                <h3 className="text-3xl md:text-5xl font-black leading-tight">Smart Inventory & <span className="text-emerald-400">Cloud Verification</span></h3>
                <p className="text-slate-300 text-sm md:text-base leading-relaxed">
                  Powered by MERN Stack & Cloudinary storage. Every order automatically deducts live stock, verifies doctor prescriptions, and notifies customers instantly.
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-3">
                  {[{ icon: '⚡', title: 'Auto Stock', desc: 'Real-time MongoDB sync' }, { icon: '📄', title: 'Cloud Parchi', desc: 'Safe prescription vault' }, { icon: '🔔', title: 'Expiry Guard', desc: '60-day smart alerts' }].map(item => (
                    <div key={item.title} className="p-4 rounded-2xl bg-slate-900 border border-slate-700">
                      <span className="text-2xl">{item.icon}</span>
                      <h4 className="font-bold text-sm mt-2">{item.title}</h4>
                      <p className="text-xs text-slate-400 mt-0.5">{item.desc}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* 3D Animated Capsule That Opens, Releases Medicine Granules, and Closes */}
              <div className="lg:col-span-6 flex justify-center items-center py-6">
                <div className="relative w-80 h-80 flex items-center justify-center">
                  <div className="absolute inset-0 rounded-full border border-emerald-400/25 anim-orbit" />
                  <div className="absolute inset-8 rounded-full border border-dashed border-cyan-400/35 anim-orbit" style={{ animationDirection: 'reverse' }} />

                  {/* Inner Core Energy Glow */}
                  <div className="absolute w-28 h-28 rounded-full bg-emerald-400/40 blur-2xl cap-glow pointer-events-none" />

                  {/* Releasing Medicine Granules (Burst out when capsule opens) */}
                  {CAPSULE_GRANULES.map((g, i) => (
                    <span
                      key={i}
                      className="absolute rounded-full cap-dot pointer-events-none z-10"
                      style={{
                        '--tx': g.tx,
                        '--ty': g.ty,
                        width: `${g.s}px`,
                        height: `${g.s}px`,
                        backgroundColor: g.c,
                        animationDelay: g.d,
                        boxShadow: `0 0 14px ${g.c}, inset 0 2px 3px rgba(255,255,255,0.85)`
                      }}
                    />
                  ))}

                  {/* 3D Glossy Two-Half Capsule */}
                  <div className="relative z-20 flex flex-col items-center cap-stage">
                    {/* Top Half (Emerald-Rose Glossy Dome) */}
                    <div
                      className="w-20 h-24 rounded-t-full cap-top relative overflow-hidden"
                      style={{
                        background: 'linear-gradient(115deg, #fb7185 0%, #e11d48 55%, #881337 100%)',
                        boxShadow: 'inset 8px 6px 14px rgba(255,255,255,0.55), inset -8px -4px 12px rgba(0,0,0,0.45), 0 10px 25px rgba(225,29,72,0.4)'
                      }}
                    >
                      <div className="absolute top-3 left-3 w-3.5 h-12 rounded-full bg-white/40 blur-[1px]" />
                    </div>

                    {/* Bottom Half (Amber-Gold Glossy Dome) */}
                    <div
                      className="w-20 h-24 rounded-b-full cap-bot relative overflow-hidden -mt-0.5"
                      style={{
                        background: 'linear-gradient(115deg, #fde047 0%, #f59e0b 55%, #b45309 100%)',
                        boxShadow: 'inset 8px 4px 14px rgba(255,255,255,0.55), inset -8px -8px 14px rgba(0,0,0,0.45), 0 18px 30px rgba(245,158,11,0.35)'
                      }}
                    >
                      <div className="absolute bottom-4 left-3 w-3.5 h-10 rounded-full bg-white/40 blur-[1px]" />
                    </div>
                  </div>

                  <span className="absolute bottom-4 px-4 py-1.5 rounded-full bg-slate-900/90 border border-emerald-400/40 text-[11px] font-black tracking-widest text-emerald-300 uppercase shadow-lg">
                    ✓ 99.9% Verified Formula
                  </span>
                </div>
              </div>
            </div>
          </section>

          {/* 4. FAQ SECTION */}
          <section id="faq" className="max-w-7xl mx-auto px-4 md:px-6 py-12">
            <div className="rounded-[2.5rem] bg-[#064e3b] text-white p-8 md:p-12 shadow-2xl grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              <div className="lg:col-span-4 space-y-3">
                <span className="inline-block px-3 py-1 rounded-full bg-white/15 text-xs font-bold uppercase tracking-wider">Help Center</span>
                <h3 className="text-3xl md:text-4xl font-black">FAQ’s</h3>
                <p className="text-emerald-100/85 text-sm">Everything you need to know about ordering genuine medicines, prescriptions, and delivery.</p>
              </div>
              <div className="lg:col-span-8 space-y-3">
                {FAQS.map((item, idx) => (
                  <div key={idx} className="rounded-2xl bg-white text-slate-900 overflow-hidden shadow-lg">
                    <button onClick={() => setOpenFaq(openFaq === idx ? -1 : idx)} className="w-full px-6 py-4 text-left font-extrabold text-sm md:text-base flex justify-between items-center gap-4 cursor-pointer">
                      <span>{item.q}</span>
                      <span className={`w-7 h-7 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center font-black transition-transform ${openFaq === idx ? 'rotate-45' : ''}`}>+</span>
                    </button>
                    {openFaq === idx && <div className="px-6 pb-4 text-sm text-slate-600 border-t border-slate-100 pt-3">{item.a}</div>}
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* 5. REVIEWS & FOOTER */}
          <section className="max-w-7xl mx-auto px-4 md:px-6 py-12">
            <div className="text-center mb-10">
              <span className="text-emerald-600 font-extrabold text-xs uppercase tracking-widest">Trusted Care</span>
              <h3 className="text-3xl font-black mt-1">What Our Patients Say</h3>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {REVIEWS.map((r, i) => (
                <div key={r.name} className={`p-6 rounded-3xl border shadow-xl transition-all duration-300 hover:rotate-0 hover:-translate-y-2 ${cardBg} ${i === 0 ? 'md:-rotate-2' : i === 2 ? 'md:rotate-2' : ''}`}>
                  <p className="text-emerald-500 text-3xl font-black leading-none mb-3">“</p>
                  <p className="text-sm opacity-80 leading-relaxed mb-5">{r.text}</p>
                  <div className="border-t border-slate-500/15 pt-3"><p className="font-black text-sm">{r.name}</p><p className="text-xs opacity-60">{r.role}</p></div>
                </div>
              ))}
            </div>
          </section>

          <footer className="mt-10 bg-slate-950 text-slate-300 py-10 px-6 border-t border-slate-800">
            <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-4 text-center md:text-left">
              <div><h4 className="text-xl font-black text-white">🏥 PHARMA<span className="text-emerald-400">CARE</span></h4><p className="text-xs text-slate-400 mt-1">Online Pharmacy & Healthcare Store • Built with MERN Stack</p></div>
              <p className="text-xs text-slate-500">© {new Date().getFullYear()} PharmaCare. All Rights Reserved.</p>
            </div>
          </footer>
        </div>
      )}

      {/* ==================== CART & CHECKOUT ==================== */}
      {currentView === 'cart' && (
        <div className="max-w-7xl mx-auto p-4 md:p-6 pb-16">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className={`lg:col-span-2 rounded-3xl shadow-xl p-6 md:p-8 border h-fit ${cardBg}`}>
              <h2 className="text-2xl font-black border-b border-slate-500/20 pb-4 mb-6">🛒 Shopping Cart ({cart.length})</h2>
              {cart.length === 0 ? (
                <div className="text-center py-12"><p className="opacity-60 font-medium mb-4">Your cart is empty.</p><button onClick={() => setCurrentView('store')} className="bg-emerald-600 text-white px-6 py-2.5 rounded-xl font-bold text-sm cursor-pointer">Browse Medicines</button></div>
              ) : (
                <div className="space-y-4">
                  {cart.map(item => (
                    <div key={item._id} className="flex items-center justify-between border-b border-slate-500/15 pb-4 gap-3">
                      <div className="flex items-center gap-4">
                        <img src={item.imageUrl || FALLBACK_IMG} alt={item.name} className="w-16 h-16 object-contain bg-slate-100 rounded-2xl p-1" />
                        <div><h4 className="font-bold">{item.name}</h4><p className="text-xs opacity-60">Rs {item.price} each</p></div>
                      </div>
                      <div className="flex items-center gap-3">
                        <div className="flex items-center gap-2 bg-slate-500/10 rounded-xl px-2 py-1">
                          <button onClick={() => updateCartQty(item._id, -1)} className="w-6 h-6 font-black cursor-pointer">-</button>
                          <span className="text-sm font-bold w-5 text-center">{item.cartQuantity}</span>
                          <button onClick={() => updateCartQty(item._id, 1)} className="w-6 h-6 font-black cursor-pointer">+</button>
                        </div>
                        <span className="font-black text-emerald-600 min-w-[70px] text-right">Rs {item.price * item.cartQuantity}</span>
                        <button onClick={() => removeFromCart(item._id)} className="bg-rose-100 text-rose-600 w-8 h-8 rounded-full font-bold cursor-pointer">×</button>
                      </div>
                    </div>
                  ))}
                  <div className="bg-slate-500/5 p-6 rounded-2xl mt-6 space-y-3">
                    <div className="flex justify-between opacity-75 font-medium"><span>Subtotal:</span><span>Rs {cartSubTotal}</span></div>
                    <div className="flex justify-between opacity-75 font-medium"><span>Delivery <span className="text-xs text-emerald-600">(Free &gt; Rs 1500)</span>:</span><span>Rs {deliveryCharges}</span></div>
                    <div className="flex justify-between text-2xl font-black border-t border-slate-500/20 pt-3"><span>Total:</span><span className="text-emerald-600">Rs {cartTotal}</span></div>
                  </div>
                </div>
              )}
            </div>

            <div className={`rounded-3xl shadow-xl p-6 md:p-8 h-fit border-t-8 border-t-emerald-600 border ${cardBg}`}>
              <h2 className="text-xl font-black border-b border-slate-500/20 pb-4 mb-6">Checkout & Prescription</h2>
              <form onSubmit={handleCheckout} className="space-y-4">
                <div><label className="block text-xs font-bold uppercase mb-1 opacity-70">Full Name</label><input type="text" required value={checkoutData.customerName} onChange={e => setCheckoutData({ ...checkoutData, customerName: e.target.value })} className="w-full border border-slate-300 p-3 rounded-xl bg-slate-500/5 outline-none" /></div>
                <div><label className="block text-xs font-bold uppercase mb-1 opacity-70">WhatsApp / Phone</label><input type="text" placeholder="03xxxxxxxxx" required value={checkoutData.phone} onChange={e => setCheckoutData({ ...checkoutData, phone: e.target.value })} className="w-full border border-slate-300 p-3 rounded-xl bg-slate-500/5 outline-none" /></div>
                <div><label className="block text-xs font-bold uppercase mb-1 opacity-70">Delivery Address</label><textarea required rows="2" value={checkoutData.address} onChange={e => setCheckoutData({ ...checkoutData, address: e.target.value })} className="w-full border border-slate-300 p-3 rounded-xl bg-slate-500/5 outline-none" /></div>
                <div className="bg-emerald-50 border border-emerald-200 p-4 rounded-2xl">
                  <label className="block text-xs font-black text-emerald-700 uppercase mb-1">Upload Doctor Prescription (Optional)</label>
                  <input type="file" accept="image/*" onChange={e => setCheckoutData({ ...checkoutData, prescriptionFile: e.target.files[0] })} className="w-full text-xs text-slate-700 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-bold file:bg-emerald-600 file:text-white cursor-pointer" />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase mb-1 opacity-70">Payment Method</label>
                  <select value={checkoutData.paymentMethod} onChange={e => setCheckoutData({ ...checkoutData, paymentMethod: e.target.value, transactionId: '' })} className="w-full border border-slate-300 p-3 rounded-xl font-bold bg-slate-500/5 outline-none">
                    <option value="COD" className="text-slate-900">Cash on Delivery (COD)</option>
                    <option value="JazzCash" className="text-slate-900">JazzCash Online Payment</option>
                  </select>
                  {checkoutData.paymentMethod === 'JazzCash' && (
                    <div className="mt-3 p-4 bg-rose-50 border border-rose-200 rounded-2xl">
                      <h4 className="font-black text-rose-600 mb-1 text-sm">📱 JazzCash Gateway</h4>
                      <p className="text-xs text-slate-700 mb-2">Send <b>Rs {cartTotal}</b> to Account:</p>
                      <div className="bg-white text-slate-900 p-2.5 rounded-xl text-center mb-3 font-black tracking-widest text-lg border border-rose-200">03095518882</div>
                      <label className="block text-[11px] font-bold uppercase mb-1 text-slate-700">12-Digit TID Number *</label>
                      <input type="text" required placeholder="e.g. 012345678912" value={checkoutData.transactionId} onChange={e => setCheckoutData({ ...checkoutData, transactionId: e.target.value })} className="w-full border border-rose-300 p-2.5 rounded-xl bg-white text-slate-900 text-center font-mono tracking-widest text-sm" />
                    </div>
                  )}
                </div>
                <button type="submit" disabled={!cart.length} className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-black py-4 rounded-2xl shadow-xl disabled:opacity-40 uppercase tracking-wider text-sm cursor-pointer">Confirm & Place Order</button>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* ==================== ADMIN LOGIN ==================== */}
      {currentView === 'adminLogin' && (
        <div className="max-w-md mx-auto p-6 mt-12">
          <div className={`p-8 md:p-10 rounded-3xl shadow-2xl border ${cardBg}`}>
            <div className="w-14 h-14 mx-auto mb-4 rounded-2xl bg-emerald-600 flex items-center justify-center text-2xl text-white shadow-lg">🔐</div>
            <h2 className="text-2xl font-black text-center mb-1">Admin Secure Login</h2>
            <p className="text-xs opacity-60 text-center mb-6">Access PharmaCare Analytics & Records</p>
            <form onSubmit={handleLogin} className="space-y-4">
              <div><label className="block text-xs font-bold uppercase mb-1 opacity-70">Admin Email</label><input type="email" required value={loginData.email} onChange={e => setLoginData({ ...loginData, email: e.target.value })} className="w-full border border-slate-300 p-3.5 rounded-xl bg-slate-500/5 outline-none" /></div>
              <div><label className="block text-xs font-bold uppercase mb-1 opacity-70">Password</label><input type="password" required value={loginData.password} onChange={e => setLoginData({ ...loginData, password: e.target.value })} className="w-full border border-slate-300 p-3.5 rounded-xl bg-slate-500/5 outline-none" /></div>
              <button type="submit" className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-black py-4 rounded-2xl shadow-xl cursor-pointer">Access Dashboard</button>
            </form>
          </div>
        </div>
      )}

      {/* ==================== HIGH-CONTRAST ADMIN DASHBOARD ==================== */}
      {currentView === 'adminDashboard' && isAdmin && (
        <div className="min-h-screen flex flex-col lg:flex-row bg-[#0b1120] text-slate-100">
          <aside className="lg:w-64 bg-[#111827] border-b lg:border-b-0 lg:border-r border-slate-800 p-5 flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-3 mb-8 px-2">
                <div className="w-10 h-10 rounded-xl bg-emerald-600 flex items-center justify-center text-xl shadow-lg">🏥</div>
                <div><h2 className="font-black tracking-wider text-lg text-white leading-none">PHARMA<span className="text-emerald-400">CARE</span></h2><span className="text-[10px] text-emerald-400 uppercase font-bold">Admin Console</span></div>
              </div>
              <div className="flex lg:flex-col gap-2 overflow-x-auto pb-2 lg:pb-0">
                {[{ id: 'overview', icon: '📊', label: 'Overview & Records' }, { id: 'orders', icon: '📦', label: `Orders (${orders.length})` }, { id: 'inventory', icon: '💊', label: `Inventory (${medicines.length})` }, { id: 'add', icon: '➕', label: 'Add Medicine' }].map(tab => (
                  <button key={tab.id} onClick={() => setAdminTab(tab.id)} className={`flex items-center gap-3 px-4 py-3 rounded-xl font-bold text-sm whitespace-nowrap cursor-pointer ${adminTab === tab.id ? 'bg-emerald-600 text-white shadow-lg' : 'text-slate-300 hover:bg-slate-800'}`}>
                    <span>{tab.icon}</span><span>{tab.label}</span>
                  </button>
                ))}
              </div>
            </div>
            <div className="hidden lg:flex flex-col gap-2 pt-6 border-t border-slate-800">
              <button onClick={() => setCurrentView('store')} className="w-full py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-bold cursor-pointer">🏪 View Live Store</button>
              <button onClick={fixPictures} className="w-full py-2.5 rounded-xl bg-blue-600/20 text-blue-300 border border-blue-500/30 text-xs font-bold cursor-pointer">⚡ Load Samples</button>
              <button onClick={() => { setIsAdmin(false); setCurrentView('store') }} className="w-full py-2.5 rounded-xl bg-rose-600/20 text-rose-300 border border-rose-500/30 text-xs font-bold cursor-pointer">🚪 Logout</button>
            </div>
          </aside>

          <main className="flex-1 p-5 md:p-8 overflow-y-auto">
            <div className="flex flex-wrap justify-between items-center gap-4 mb-8">
              <div>
                <h1 className="text-2xl md:text-3xl font-black text-white">
                  {adminTab === 'overview' && 'Dashboard Overview'}
                  {adminTab === 'orders' && 'Customer Orders'}
                  {adminTab === 'inventory' && 'Medicine Inventory'}
                  {adminTab === 'add' && 'Add New Medicine'}
                </h1>
                <p className="text-slate-400 text-xs mt-1">Real-time pharmacy analytics, stock tracking & order records</p>
              </div>
              <div className="flex lg:hidden gap-2">
                <button onClick={() => setCurrentView('store')} className="px-3 py-2 rounded-xl bg-slate-800 text-xs font-bold">Store</button>
                <button onClick={() => { setIsAdmin(false); setCurrentView('store') }} className="px-3 py-2 rounded-xl bg-rose-600 text-xs font-bold">Logout</button>
              </div>
            </div>

            {adminTab === 'overview' && (
              <div className="space-y-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
                  <div className="p-6 rounded-2xl bg-[#111827] border border-slate-800"><p className="text-xs font-bold text-slate-400 uppercase">Total Revenue</p><h3 className="text-3xl font-black text-emerald-400 mt-2">Rs {analytics.totalRevenue.toLocaleString()}</h3><p className="text-xs text-slate-400 mt-2">From {orders.length} orders</p></div>
                  <div className="p-6 rounded-2xl bg-[#111827] border border-slate-800"><p className="text-xs font-bold text-slate-400 uppercase">Order Status</p><h3 className="text-3xl font-black text-cyan-400 mt-2">{orders.length}</h3><p className="text-xs text-slate-400 mt-2">{analytics.pendingCount} Pending • {analytics.deliveredCount} Delivered</p></div>
                  <div className="p-6 rounded-2xl bg-[#111827] border border-slate-800"><p className="text-xs font-bold text-slate-400 uppercase">Inventory Value</p><h3 className="text-3xl font-black text-blue-400 mt-2">Rs {analytics.inventoryValue.toLocaleString()}</h3><p className="text-xs text-slate-400 mt-2">{medicines.length} Products • {analytics.totalStockUnits} Units</p></div>
                  <div className="p-6 rounded-2xl bg-[#111827] border border-slate-800"><p className="text-xs font-bold text-slate-400 uppercase">Alerts</p><h3 className="text-3xl font-black text-rose-400 mt-2">{lowStockAlerts.length + expiryAlerts.length}</h3><p className="text-xs text-slate-400 mt-2">{lowStockAlerts.length} Low Stock • {expiryAlerts.length} Expiring</p></div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <div className="p-6 rounded-2xl bg-[#111827] border border-slate-800">
                    <h3 className="font-black text-lg mb-5">📈 Order Fulfillment Breakdown</h3>
                    <div className="space-y-4">
                      {[{ l: 'Pending Orders', c: analytics.pendingCount, bg: 'bg-amber-500' }, { l: 'Shipped Orders', c: analytics.shippedCount, bg: 'bg-cyan-500' }, { l: 'Delivered Orders', c: analytics.deliveredCount, bg: 'bg-emerald-500' }].map(b => {
                        const pct = orders.length ? Math.round((b.c / orders.length) * 100) : 0
                        return (
                          <div key={b.l}>
                            <div className="flex justify-between text-xs font-bold mb-1.5"><span className="text-slate-300">{b.l}</span><span>{b.c} ({pct}%)</span></div>
                            <div className="w-full h-3 bg-slate-800 rounded-full overflow-hidden"><div className={`h-full rounded-full ${b.bg}`} style={{ width: `${pct}%` }} /></div>
                          </div>
                        )
                      })}
                    </div>
                  </div>

                  <div className="p-6 rounded-2xl bg-[#111827] border border-slate-800">
                    <h3 className="font-black text-lg mb-4">⚠️ Live Alerts</h3>
                    {!lowStockAlerts.length && !expiryAlerts.length ? (
                      <div className="text-center py-8 text-emerald-400 font-bold text-sm">✅ All stock levels and expiry dates are healthy!</div>
                    ) : (
                      <div className="space-y-3 max-h-48 overflow-y-auto">
                        {lowStockAlerts.map(m => <div key={m._id} className="flex justify-between items-center p-3 rounded-xl bg-rose-950/70 border border-rose-500/40 text-xs"><span className="font-bold text-rose-200">🔻 Low Stock: {m.name}</span><span className="px-2.5 py-1 rounded-lg bg-rose-600 font-black">{m.stock} left</span></div>)}
                        {expiryAlerts.map(m => <div key={m._id} className="flex justify-between items-center p-3 rounded-xl bg-amber-950/70 border border-amber-500/40 text-xs"><span className="font-bold text-amber-200">⏳ Expiring: {m.name}</span><span className="px-2.5 py-1 rounded-lg bg-amber-600 font-black">{new Date(m.expiryDate).toLocaleDateString()}</span></div>)}
                      </div>
                    )}
                  </div>
                </div>

                <div className="p-6 rounded-2xl bg-[#111827] border border-slate-800">
                  <div className="flex justify-between items-center mb-4"><h3 className="font-black text-lg">🕒 Recent Orders</h3><button onClick={() => setAdminTab('orders')} className="text-xs font-bold text-emerald-400 hover:underline cursor-pointer">View All →</button></div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                      <thead><tr className="text-slate-400 text-xs uppercase border-b border-slate-800"><th className="py-3">Customer</th><th className="py-3">Items</th><th className="py-3">Bill</th><th className="py-3">Status</th></tr></thead>
                      <tbody className="divide-y divide-slate-800">
                        {orders.slice(0, 5).map(o => (
                          <tr key={o._id}><td className="py-3 font-bold">{o.customerName}</td><td className="py-3 text-slate-300 text-xs">{(o.items || []).length} item(s)</td><td className="py-3 font-black text-emerald-400">Rs {o.totalBill}</td><td className="py-3"><span className={`px-2.5 py-1 rounded-full text-xs font-bold ${o.status === 'Delivered' ? 'bg-emerald-600/25 text-emerald-300' : o.status === 'Shipped' ? 'bg-cyan-600/25 text-cyan-300' : 'bg-amber-600/25 text-amber-300'}`}>{o.status}</span></td></tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {adminTab === 'orders' && (
              <div className="p-6 rounded-2xl bg-[#111827] border border-slate-800">
                <div className="flex flex-wrap gap-3 justify-between items-center mb-6">
                  <input type="text" value={orderSearch} onChange={e => setOrderSearch(e.target.value)} placeholder="Search customer or phone..." className="px-4 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-sm w-full sm:w-72 outline-none" />
                  <div className="flex gap-2">
                    {['All', 'Pending', 'Shipped', 'Delivered'].map(st => <button key={st} onClick={() => setOrderStatusFilter(st)} className={`px-3.5 py-2 rounded-xl text-xs font-bold cursor-pointer ${orderStatusFilter === st ? 'bg-emerald-600 text-white' : 'bg-slate-800 text-slate-300'}`}>{st}</button>)}
                  </div>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left min-w-[750px]">
                    <thead><tr className="text-slate-400 text-xs uppercase border-b border-slate-800"><th className="p-3">Customer</th><th className="p-3">Items</th><th className="p-3">Prescription</th><th className="p-3">Bill & Payment</th><th className="p-3 text-center">Status & Actions</th></tr></thead>
                    <tbody className="divide-y divide-slate-800 text-sm">
                      {filteredOrders.map(order => (
                        <tr key={order._id} className="hover:bg-slate-800/50">
                          <td className="p-3"><p className="font-bold">{order.customerName}</p><p className="text-xs text-slate-400">{order.phone}<br />{order.address}</p></td>
                          <td className="p-3 text-xs text-slate-300">{(order.items || []).map(i => <div key={i._id}>• {i.name} (x{i.cartQuantity})</div>)}</td>
                          <td className="p-3">{order.prescriptionUrl ? <a href={order.prescriptionUrl} target="_blank" rel="noopener noreferrer" className="bg-emerald-600/20 text-emerald-300 font-bold px-3 py-1.5 rounded-xl text-xs border border-emerald-500/40">📄 View Parchi</a> : <span className="text-xs text-slate-500 italic">No Parchi</span>}</td>
                          <td className="p-3"><p className="font-black text-emerald-400">Rs {order.totalBill}</p><span className="text-[11px] text-slate-400">{order.paymentMethod}</span>{order.transactionId && <div className="text-[10px] font-mono text-amber-300">TID: {order.transactionId}</div>}</td>
                          <td className="p-3 text-center">
                            <select value={order.status} onChange={e => updateOrderStatus(order._id, e.target.value)} className="w-full mb-2 bg-slate-800 border border-slate-700 p-2 rounded-xl font-bold text-xs cursor-pointer">
                              <option value="Pending">Pending</option><option value="Shipped">Shipped</option><option value="Delivered">Delivered</option>
                            </select>
                            <div className="flex gap-2">
                              <button onClick={() => sendWhatsApp(order)} className="flex-1 bg-emerald-600 hover:bg-emerald-700 py-1.5 rounded-xl text-xs font-bold cursor-pointer">WhatsApp</button>
                              <button onClick={() => sendSMS(order)} className="flex-1 bg-blue-600 hover:bg-blue-700 py-1.5 rounded-xl text-xs font-bold cursor-pointer">SMS</button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {adminTab === 'inventory' && (
              <div className="p-6 rounded-2xl bg-[#111827] border border-slate-800">
                <div className="flex flex-wrap justify-between items-center gap-3 mb-6">
                  <input type="text" value={invSearch} onChange={e => setInvSearch(e.target.value)} placeholder="Search inventory..." className="px-4 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-sm w-full sm:w-72 outline-none" />
                  <button onClick={() => setAdminTab('add')} className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 font-bold text-xs cursor-pointer">+ Add Medicine</button>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left">
                    <thead><tr className="text-slate-400 text-xs uppercase border-b border-slate-800"><th className="p-3">Medicine</th><th className="p-3">Price</th><th className="p-3">Stock</th><th className="p-3">Expiry</th><th className="p-3">Action</th></tr></thead>
                    <tbody className="divide-y divide-slate-800 text-sm">
                      {filteredInventory.map(med => (
                        <tr key={med._id} className="hover:bg-slate-800/50">
                          <td className="p-3 flex items-center gap-3"><img src={med.imageUrl || FALLBACK_IMG} alt={med.name} className="w-11 h-11 object-contain bg-slate-800 rounded-xl p-1" /><div><p className="font-bold">{med.name}</p><p className="text-xs text-slate-400">{med.formula}</p></div></td>
                          <td className="p-3 font-black text-emerald-400">Rs {med.price}</td>
                          <td className="p-3"><span className={`px-2.5 py-1 rounded-lg text-xs font-black ${med.stock < 10 ? 'bg-rose-600/25 text-rose-300' : 'bg-emerald-600/25 text-emerald-300'}`}>{med.stock} units</span></td>
                          <td className="p-3 text-xs text-slate-400">{med.expiryDate || '—'}</td>
                          <td className="p-3 flex gap-2"><button onClick={() => setEditingMed(med)} className="bg-amber-500 hover:bg-amber-600 px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer">Edit</button><button onClick={() => handleDeleteMedicine(med._id)} className="bg-rose-600 hover:bg-rose-700 px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer">Delete</button></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {adminTab === 'add' && (
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2 p-6 md:p-8 rounded-2xl bg-[#111827] border border-slate-800">
                  <form onSubmit={handleAddMedicine} className="space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div><label className="block text-xs font-bold uppercase mb-1 text-slate-300">Medicine Name</label><input type="text" required value={newMed.name} onChange={e => setNewMed({ ...newMed, name: e.target.value })} className="w-full border border-slate-700 p-3 rounded-xl bg-slate-800 outline-none" /></div>
                      <div><label className="block text-xs font-bold uppercase mb-1 text-slate-300">Formula</label><input type="text" required value={newMed.formula} onChange={e => setNewMed({ ...newMed, formula: e.target.value })} className="w-full border border-slate-700 p-3 rounded-xl bg-slate-800 outline-none" /></div>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      <div><label className="block text-xs font-bold uppercase mb-1 text-slate-300">Price (Rs)</label><input type="number" required value={newMed.price} onChange={e => setNewMed({ ...newMed, price: e.target.value })} className="w-full border border-slate-700 p-3 rounded-xl bg-slate-800 outline-none" /></div>
                      <div><label className="block text-xs font-bold uppercase mb-1 text-slate-300">Stock</label><input type="number" required value={newMed.stock} onChange={e => setNewMed({ ...newMed, stock: e.target.value })} className="w-full border border-slate-700 p-3 rounded-xl bg-slate-800 outline-none" /></div>
                      <div><label className="block text-xs font-bold uppercase mb-1 text-slate-300">Expiry Date</label><input type="date" required value={newMed.expiryDate} onChange={e => setNewMed({ ...newMed, expiryDate: e.target.value })} className="w-full border border-slate-700 p-3 rounded-xl bg-slate-800 outline-none" /></div>
                    </div>
                    <div className="p-4 rounded-2xl bg-slate-800/80 border border-slate-700 space-y-2">
                      <label className="block text-xs font-black text-emerald-400 uppercase">Product Image</label>
                      <input type="text" placeholder="Image URL (optional)" value={newMed.imageUrl} onChange={e => setNewMed({ ...newMed, imageUrl: e.target.value })} className="w-full border border-slate-700 p-2.5 rounded-xl bg-slate-900 text-xs outline-none" />
                      <div className="text-center text-[10px] font-bold text-slate-400">OR UPLOAD FILE (CLOUDINARY)</div>
                      <input type="file" id="fileInput" accept="image/*" onChange={e => setNewMed({ ...newMed, imageFile: e.target.files[0] })} className="w-full text-xs bg-slate-900 p-2 rounded-xl border border-slate-700" />
                    </div>
                    <button type="submit" className="w-full bg-emerald-600 hover:bg-emerald-700 font-black py-4 rounded-2xl shadow-xl cursor-pointer">Save to Inventory</button>
                  </form>
                </div>
                <div className="p-6 rounded-2xl bg-[#111827] border border-slate-800 h-fit">
                  <p className="text-xs font-bold uppercase text-emerald-400 mb-4">✨ Live Store Preview</p>
                  <div className="rounded-2xl bg-slate-900 border border-slate-700 overflow-hidden">
                    <div className="h-40 bg-slate-800 p-4 flex justify-center items-center"><img src={newMed.imageUrl || FALLBACK_IMG} alt="Preview" className="max-h-full object-contain" /></div>
                    <div className="p-4">
                      <h4 className="font-extrabold text-base">{newMed.name || 'Medicine Name'}</h4>
                      <p className="text-xs text-slate-400">{newMed.formula || 'Formula'}</p>
                      <div className="mt-3 flex justify-between items-center"><span className="font-black text-emerald-400 text-lg">Rs {newMed.price || '0'}</span><span className="text-xs bg-emerald-600/25 text-emerald-300 px-2 py-0.5 rounded-full font-bold">{newMed.stock || '0'} Left</span></div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </main>
        </div>
      )}
    </div>
  )
}

export default App
