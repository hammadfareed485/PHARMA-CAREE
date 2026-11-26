import { useState, useEffect, useMemo } from 'react'

const API_BASE = 'https://pharma-backend-pgj5.onrender.com/api'
const FALLBACK_IMG = 'https://images.unsplash.com/photo-1584308666744-24d5e4b6c310?auto=format&fit=crop&w=500&q=80'

const HERO_THEMES = [
  {
    bgStyle: 'radial-gradient(circle at 20% 20%, #0d9488 0%, #064e3b 45%, #022c22 100%)',
    ringColor: 'rgba(52, 211, 153, 0.55)',
    glowColor: 'rgba(16, 185, 129, 0.45)',
    accent: '#6ee7b7',
    tag: 'Fast Pain & Fever Relief'
  },
  {
    bgStyle: 'radial-gradient(circle at 20% 20%, #2563eb 0%, #1e3a8a 45%, #0f172a 100%)',
    ringColor: 'rgba(56, 189, 248, 0.55)',
    glowColor: 'rgba(14, 165, 233, 0.45)',
    accent: '#7dd3fc',
    tag: '100% Authentic Healthcare'
  },
  {
    bgStyle: 'radial-gradient(circle at 20% 20%, #7c3aed 0%, #4c1d95 45%, #1e1b4b 100%)',
    ringColor: 'rgba(167, 139, 250, 0.55)',
    glowColor: 'rgba(139, 92, 246, 0.45)',
    accent: '#c4b5fd',
    tag: 'Doctor Verified Stock'
  },
  {
    bgStyle: 'radial-gradient(circle at 20% 20%, #e11d48 0%, #881337 45%, #2e0517 100%)',
    ringColor: 'rgba(251, 113, 133, 0.55)',
    glowColor: 'rgba(244, 63, 94, 0.45)',
    accent: '#fda4af',
    tag: '24/7 Express Delivery'
  }
]

const FAQS = [
  {
    q: 'Are all medicines on PharmaCare 100% original and verified?',
    a: 'Yes! Every medicine is sourced directly from licensed distributors, batch-checked for expiry, and stored under temperature-controlled pharmacy conditions.'
  },
  {
    q: 'How do I upload a doctor’s prescription?',
    a: 'Simply add your medicines to the cart, go to Checkout, and upload a clear photo of your prescription. It is securely stored on Cloudinary for pharmacist verification.'
  },
  {
    q: 'Do you offer free home delivery?',
    a: 'Yes! Orders above Rs 1,500 qualify for 100% Free Express Delivery. For orders under Rs 1,500, a flat Rs 250 delivery charge applies.'
  },
  {
    q: 'What payment methods are supported?',
    a: 'You can pay via Cash on Delivery (COD) at your doorstep or send instant online payment through our verified JazzCash gateway.'
  }
]

const REVIEWS = [
  { name: 'Ayesha Khan', role: 'Verified Patient', text: 'Ordered urgent medicines at night with a prescription upload. Super smooth interface and got delivered right on time!' },
  { name: 'Usman Tariq', role: 'Regular Customer', text: 'Love how clearly stock and formulas are shown. The 3D quick view and instant WhatsApp updates make it feel like a world-class pharmacy.' },
  { name: 'Dr. Bilal Ahmed', role: 'Healthcare Advisor', text: 'Digital prescription handling and live expiry tracking make PharmaCare far more reliable than traditional manual medical stores.' }
]

function App() {
  const [currentView, setCurrentView] = useState('store')
  const [adminTab, setAdminTab] = useState('overview')
  const [darkMode, setDarkMode] = useState(false)

  const [medicines, setMedicines] = useState([])
  const [cart, setCart] = useState([])
  const [orders, setOrders] = useState([])

  const [heroIndex, setHeroIndex] = useState(0)
  const [heroTilt, setHeroTilt] = useState({ x: 0, y: 0 })
  const [openFaq, setOpenFaq] = useState(0)

  const [searchQuery, setSearchQuery] = useState('')
  const [storeFilter, setStoreFilter] = useState('all')

  const [orderStatusFilter, setOrderStatusFilter] = useState('All')
  const [orderSearch, setOrderSearch] = useState('')
  const [invSearch, setInvSearch] = useState('')

  const [selectedMed, setSelectedMed] = useState(null)
  const [editingMed, setEditingMed] = useState(null)

  const [loginData, setLoginData] = useState({ email: '', password: '' })
  const [isAdmin, setIsAdmin] = useState(false)
  const [checkoutData, setCheckoutData] = useState({
    customerName: '',
    phone: '',
    address: '',
    paymentMethod: 'COD',
    transactionId: '',
    prescriptionFile: null
  })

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
  const showNotification = (msg, type = 'success') => {
    setToast({ msg, type })
    setTimeout(() => setToast(null), 3200)
  }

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
      interval = setInterval(() => { loadOrders() }, 5000)
    }
    return () => clearInterval(interval)
  }, [isAdmin, currentView])

  const featuredMeds = useMemo(() => {
    if (medicines.length > 0) return medicines.slice(0, 4)
    return [
      { _id: 'demo1', name: 'PharmaCare Relief', formula: 'Paracetamol 500mg', price: 120, stock: 50, imageUrl: FALLBACK_IMG },
      { _id: 'demo2', name: 'ImmunoBoost Plus', formula: 'Vitamin C + Zinc', price: 450, stock: 30, imageUrl: FALLBACK_IMG }
    ]
  }, [medicines])

  useEffect(() => {
    if (currentView !== 'store' || featuredMeds.length <= 1) return
    const timer = setInterval(() => {
      setHeroIndex(prev => (prev + 1) % featuredMeds.length)
    }, 5500)
    return () => clearInterval(timer)
  }, [currentView, featuredMeds.length])

  const activeHeroMed = featuredMeds[heroIndex % featuredMeds.length] || featuredMeds[0]
  const nextHeroMed = featuredMeds[(heroIndex + 1) % featuredMeds.length] || featuredMeds[0]
  const activeTheme = HERO_THEMES[heroIndex % HERO_THEMES.length]

  const handleHeroMouseMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect()
    const x = ((e.clientX - rect.left) / rect.width - 0.5) * 26
    const y = ((e.clientY - rect.top) / rect.height - 0.5) * -22
    setHeroTilt({ x, y })
  }

  const addToCart = (med) => {
    const existing = cart.find(item => item._id === med._id)
    if (existing) {
      if (existing.cartQuantity < med.stock) {
        setCart(cart.map(item => item._id === med._id ? { ...item, cartQuantity: item.cartQuantity + 1 } : item))
        showNotification(`${med.name} added to cart!`, 'success')
      } else {
        showNotification('Out of stock!', 'error')
      }
    } else {
      setCart([...cart, { ...med, cartQuantity: 1 }])
      showNotification(`${med.name} added to cart!`, 'success')
    }
  }

  const updateCartQty = (id, delta) => {
    setCart(prev => prev.map(item => {
      if (item._id !== id) return item
      const nextQty = item.cartQuantity + delta
      if (nextQty <= 0) return null
      if (nextQty > item.stock) {
        showNotification('Maximum available stock reached', 'error')
        return item
      }
      return { ...item, cartQuantity: nextQty }
    }).filter(Boolean))
  }

  const buyNow = (med) => {
    const existing = cart.find(item => item._id === med._id)
    if (!existing) setCart([...cart, { ...med, cartQuantity: 1 }])
    setSelectedMed(null)
    setCurrentView('cart')
  }

  const removeFromCart = (id) => setCart(cart.filter(item => item._id !== id))

  const cartSubTotal = cart.reduce((total, item) => total + (item.price * item.cartQuantity), 0)
  const deliveryCharges = (cartSubTotal > 0 && cartSubTotal < 1500) ? 250 : 0
  const cartTotal = cartSubTotal + deliveryCharges

  const handleCheckout = async (e) => {
    e.preventDefault()
    if (cart.length === 0) return showNotification('Cart is empty', 'error')
    if (checkoutData.paymentMethod === 'JazzCash' && checkoutData.transactionId.length < 11) {
      return showNotification('Sahi JazzCash TID darj karein!', 'error')
    }

    const formData = new FormData()
    formData.append('customerName', checkoutData.customerName)
    formData.append('phone', checkoutData.phone)
    formData.append('address', checkoutData.address)
    formData.append('paymentMethod', checkoutData.paymentMethod)
    formData.append('transactionId', checkoutData.transactionId)
    formData.append('totalBill', cartTotal)
    formData.append('items', JSON.stringify(cart))
    if (checkoutData.prescriptionFile) {
      formData.append('prescription', checkoutData.prescriptionFile)
    }

    const res = await fetch(`${API_BASE}/orders`, { method: 'POST', body: formData })

    if (res.ok) {
      showNotification('Order Successfully Placed!', 'success')
      setCart([])
      setCheckoutData({ customerName: '', phone: '', address: '', paymentMethod: 'COD', transactionId: '', prescriptionFile: null })
      setCurrentView('store')
      loadMedicines()
    } else {
      showNotification('Order place karne mein masla aya.', 'error')
    }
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
    } else {
      showNotification('Invalid Email or Password!', 'error')
    }
  }

  const updateOrderStatus = async (id, newStatus) => {
    await fetch(`${API_BASE}/orders/status/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: newStatus })
    })
    loadOrders()
    showNotification(`Order marked as ${newStatus}`, 'success')
  }

  const sendWhatsApp = (order) => {
    const itemNames = (order.items || []).map(i => `${i.name} (x${i.cartQuantity})`).join(', ')
    const msg = `Assalam o Alaikum ${order.customerName}!\n\nPharmaCare Order Details:\n📦 Status: *${order.status}*\n💊 Medicines: ${itemNames}\n💰 Total Bill: Rs ${order.totalBill}\n\nThank you for choosing PharmaCare!`
    let phone = (order.phone || '').replace(/\D/g, '')
    if (phone.startsWith('0')) phone = '92' + phone.substring(1)
    window.location.href = `whatsapp://send?phone=${phone}&text=${encodeURIComponent(msg)}`
  }

  const sendSMS = (order) => {
    const msg = `Assalam o Alaikum ${order.customerName}! PharmaCare: Order ab ${order.status} hai. Bill: Rs ${order.totalBill}`
    window.location.href = `sms:${order.phone}?body=${encodeURIComponent(msg)}`
  }

  const handleAddMedicine = async (e) => {
    e.preventDefault()
    const formData = new FormData()
    formData.append('name', newMed.name)
    formData.append('formula', newMed.formula)
    formData.append('price', newMed.price)
    formData.append('stock', newMed.stock)
    formData.append('expiryDate', newMed.expiryDate)
    formData.append('imageUrl', newMed.imageUrl)
    if (newMed.imageFile) formData.append('image', newMed.imageFile)

    await fetch(`${API_BASE}/medicines`, { method: 'POST', body: formData })
    setNewMed({ name: '', formula: '', price: '', stock: '', expiryDate: '', imageUrl: '', imageFile: null })
    if (document.getElementById('fileInput')) document.getElementById('fileInput').value = ''
    loadMedicines()
    showNotification('Medicine added to inventory!', 'success')
  }

  const handleUpdateMedicine = async (e) => {
    e.preventDefault()
    const formData = new FormData()
    formData.append('name', editingMed.name)
    formData.append('formula', editingMed.formula)
    formData.append('price', editingMed.price)
    formData.append('stock', editingMed.stock)
    formData.append('expiryDate', editingMed.expiryDate)
    formData.append('imageUrl', editingMed.imageUrl || '')
    if (editingMed.imageFile) formData.append('image', editingMed.imageFile)

    await fetch(`${API_BASE}/medicines/${editingMed._id}`, { method: 'PUT', body: formData })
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

  const filteredStoreMeds = useMemo(() => {
    return medicines.filter(m => {
      const q = searchQuery.toLowerCase()
      const matchesQuery = (m.name || '').toLowerCase().includes(q) || (m.formula || '').toLowerCase().includes(q)
      if (!matchesQuery) return false
      if (storeFilter === 'inStock') return m.stock > 0
      if (storeFilter === 'budget') return Number(m.price) <= 500
      return true
    })
  }, [medicines, searchQuery, storeFilter])

  const lowStockAlerts = useMemo(() => medicines.filter(m => m.stock < 10), [medicines])
  const expiryAlerts = useMemo(() => medicines.filter(m => {
    const daysLeft = (new Date(m.expiryDate) - new Date()) / (1000 * 60 * 60 * 24)
    return daysLeft > 0 && daysLeft <= 60
  }), [medicines])

  const analytics = useMemo(() => {
    const totalRevenue = orders.reduce((sum, o) => sum + (Number(o.totalBill) || 0), 0)
    const pendingCount = orders.filter(o => o.status === 'Pending').length
    const shippedCount = orders.filter(o => o.status === 'Shipped').length
    const deliveredCount = orders.filter(o => o.status === 'Delivered').length
    const totalStockUnits = medicines.reduce((sum, m) => sum + (Number(m.stock) || 0), 0)
    const inventoryValue = medicines.reduce((sum, m) => sum + ((Number(m.price) || 0) * (Number(m.stock) || 0)), 0)
    return { totalRevenue, pendingCount, shippedCount, deliveredCount, totalStockUnits, inventoryValue }
  }, [orders, medicines])

  const filteredOrders = useMemo(() => {
    return orders.filter(o => {
      if (orderStatusFilter !== 'All' && o.status !== orderStatusFilter) return false
      const q = orderSearch.toLowerCase()
      return (o.customerName || '').toLowerCase().includes(q) || (o.phone || '').toLowerCase().includes(q)
    })
  }, [orders, orderStatusFilter, orderSearch])

  const filteredInventory = useMemo(() => {
    const q = invSearch.toLowerCase()
    return medicines.filter(m => (m.name || '').toLowerCase().includes(q) || (m.formula || '').toLowerCase().includes(q))
  }, [medicines, invSearch])

  const themeBg = darkMode ? 'bg-slate-950 text-slate-100' : 'bg-[#f8fafc] text-slate-900'
  const cardBg = darkMode ? 'bg-slate-900 border-slate-800 text-slate-100' : 'bg-white border-slate-200 text-slate-900'

  return (
    <div className={`min-h-screen font-sans transition-colors duration-500 overflow-x-hidden ${themeBg}`}>
      <style>{`
        @keyframes float3d {
          0%, 100% { transform: translateY(0px) rotateZ(-2deg); }
          50% { transform: translateY(-20px) rotateZ(2deg); }
        }
        @keyframes floatBadge1 {
          0%, 100% { transform: translateZ(70px) translateY(0px); }
          50% { transform: translateZ(70px) translateY(-14px); }
        }
        @keyframes floatBadge2 {
          0%, 100% { transform: translateZ(55px) translateY(0px); }
          50% { transform: translateZ(55px) translateY(14px); }
        }
        @keyframes spinOrbit3D {
          0% { transform: rotateX(72deg) rotateZ(0deg); }
          100% { transform: rotateX(72deg) rotateZ(360deg); }
        }
        @keyframes spinOrbitReverse {
          0% { transform: rotateX(68deg) rotateY(20deg) rotateZ(360deg); }
          100% { transform: rotateX(68deg) rotateY(20deg) rotateZ(0deg); }
        }
        @keyframes riseParticle {
          0% { transform: translateY(100px) scale(0.6); opacity: 0; }
          30% { opacity: 0.65; }
          100% { transform: translateY(-420px) scale(1.2); opacity: 0; }
        }
        @keyframes shineSweep {
          0% { left: -120%; }
          50%, 100% { left: 160%; }
        }
        @keyframes popIn3D {
          0% { opacity: 0; transform: scale(0.8) translateY(25px) rotateY(-18deg); }
          100% { opacity: 1; transform: scale(1) translateY(0) rotateY(0deg); }
        }
        .animate-float3d { animation: float3d 4.5s ease-in-out infinite; }
        .animate-badge1 { animation: floatBadge1 4s ease-in-out infinite; }
        .animate-badge2 { animation: floatBadge2 5s ease-in-out infinite; }
        .orbit-3d-1 { animation: spinOrbit3D 14s linear infinite; }
        .orbit-3d-2 { animation: spinOrbitReverse 18s linear infinite; }
        .animate-popIn3D { animation: popIn3D 0.65s cubic-bezier(0.16, 1, 0.3, 1) forwards; }
        .hero-grid {
          background-image: linear-gradient(rgba(255,255,255,0.06) 1px, transparent 1px),
                            linear-gradient(90deg, rgba(255,255,255,0.06) 1px, transparent 1px);
          background-size: 46px 46px;
          transform: perspective(600px) rotateX(60deg);
          transform-origin: bottom;
        }
        .shine-card::after {
          content: '';
          position: absolute;
          top: 0;
          left: -120%;
          width: 60%;
          height: 100%;
          background: linear-gradient(120deg, transparent, rgba(255,255,255,0.35), transparent);
          transform: skewX(-25deg);
          animation: shineSweep 4.5s ease-in-out infinite;
          pointer-events: none;
        }
        .card-3d {
          transform-style: preserve-3d;
          transition: transform 0.4s cubic-bezier(0.16, 1, 0.3, 1), box-shadow 0.4s ease;
        }
        .card-3d:hover {
          transform: translateY(-10px) rotateX(4deg) rotateY(-4deg);
        }
        .card-3d:hover .img-pop {
          transform: translateZ(35px) scale(1.14) rotate(-3deg);
        }
      `}</style>

      {/* Toast Notification */}
      {toast && (
        <div className={`fixed top-5 right-5 z-[300] px-6 py-3.5 rounded-2xl shadow-2xl text-white font-bold flex items-center gap-2 border border-white/20 ${toast.type === 'success' ? 'bg-emerald-600' : 'bg-rose-600'}`}>
          <span>{toast.type === 'success' ? '✨' : '⚠️'}</span>
          <span>{toast.msg}</span>
        </div>
      )}

      {/* Edit Medicine Modal */}
      {editingMed && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm flex justify-center items-center z-[250] p-4">
          <div className="w-full max-w-lg rounded-3xl shadow-2xl p-6 relative border border-slate-700 bg-[#111827] text-white">
            <button onClick={() => setEditingMed(null)} className="absolute top-4 right-4 text-slate-400 hover:text-rose-400 text-2xl font-bold w-10 h-10 rounded-full flex justify-center items-center bg-slate-800">×</button>
            <h3 className="text-xl font-black mb-4 pb-2 border-b border-slate-700">✏️ Edit Medicine</h3>
            <form onSubmit={handleUpdateMedicine} className="space-y-3">
              <div>
                <label className="block text-xs font-bold uppercase mb-1 text-slate-300">Name</label>
                <input type="text" required value={editingMed.name} onChange={(e) => setEditingMed({ ...editingMed, name: e.target.value })} className="w-full border border-slate-700 p-2.5 rounded-xl bg-slate-800 text-white font-medium outline-none focus:ring-2 focus:ring-emerald-500" />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase mb-1 text-slate-300">Formula</label>
                <input type="text" required value={editingMed.formula} onChange={(e) => setEditingMed({ ...editingMed, formula: e.target.value })} className="w-full border border-slate-700 p-2.5 rounded-xl bg-slate-800 text-white font-medium outline-none focus:ring-2 focus:ring-emerald-500" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold uppercase mb-1 text-slate-300">Price (Rs)</label>
                  <input type="number" required value={editingMed.price} onChange={(e) => setEditingMed({ ...editingMed, price: e.target.value })} className="w-full border border-slate-700 p-2.5 rounded-xl bg-slate-800 text-white font-medium outline-none focus:ring-2 focus:ring-emerald-500" />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase mb-1 text-slate-300">Stock</label>
                  <input type="number" required value={editingMed.stock} onChange={(e) => setEditingMed({ ...editingMed, stock: e.target.value })} className="w-full border border-slate-700 p-2.5 rounded-xl bg-slate-800 text-white font-medium outline-none focus:ring-2 focus:ring-emerald-500" />
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold uppercase mb-1 text-slate-300">Expiry Date</label>
                <input type="date" required value={editingMed.expiryDate} onChange={(e) => setEditingMed({ ...editingMed, expiryDate: e.target.value })} className="w-full border border-slate-700 p-2.5 rounded-xl bg-slate-800 text-white font-medium outline-none focus:ring-2 focus:ring-emerald-500" />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase mb-1 text-slate-300">Image URL</label>
                <input type="text" value={editingMed.imageUrl || ''} onChange={(e) => setEditingMed({ ...editingMed, imageUrl: e.target.value })} className="w-full border border-slate-700 p-2.5 rounded-xl bg-slate-800 text-white font-medium text-xs outline-none" />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase mb-1 text-slate-300">Or Upload New Image</label>
                <input type="file" accept="image/*" onChange={(e) => setEditingMed({ ...editingMed, imageFile: e.target.files[0] })} className="w-full text-xs border border-slate-700 p-1.5 rounded-xl bg-slate-800 text-slate-200" />
              </div>
              <button type="submit" className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-black py-3 rounded-xl shadow-lg mt-2 transition">Save Changes</button>
            </form>
          </div>
        </div>
      )}

      {/* Quick View 3D Modal */}
      {selectedMed && (
        <div className="fixed inset-0 bg-slate-950/75 backdrop-blur-md flex justify-center items-center z-[250] p-4" onClick={() => setSelectedMed(null)}>
          <div className={`w-full max-w-3xl rounded-[2rem] shadow-2xl overflow-hidden flex flex-col md:flex-row relative border animate-popIn3D ${cardBg}`} onClick={e => e.stopPropagation()}>
            <button onClick={() => setSelectedMed(null)} className="absolute top-4 right-4 z-10 text-slate-500 hover:text-rose-500 text-2xl font-bold bg-slate-200/80 rounded-full w-10 h-10 flex justify-center items-center transition">×</button>
            <div className="md:w-1/2 bg-emerald-50 p-8 flex justify-center items-center relative">
              <img src={selectedMed.imageUrl || FALLBACK_IMG} alt={selectedMed.name} className="max-h-64 object-contain rounded-2xl drop-shadow-2xl animate-float3d relative z-10" />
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
                <button onClick={() => addToCart(selectedMed)} disabled={selectedMed.stock <= 0} className="flex-1 bg-amber-500 hover:bg-amber-600 text-white font-bold py-3.5 rounded-xl shadow-lg transition disabled:opacity-40 cursor-pointer">
                  Add to Cart
                </button>
                <button onClick={() => buyNow(selectedMed)} disabled={selectedMed.stock <= 0} className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3.5 rounded-xl shadow-lg transition disabled:opacity-40 cursor-pointer">
                  Buy Now
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Floating Glass Navbar */}
      {currentView !== 'adminDashboard' && (
        <header className="sticky top-0 z-50 px-4 pt-3 pb-2">
          <nav className="max-w-7xl mx-auto bg-slate-900/95 backdrop-blur-xl text-white px-5 py-3 rounded-2xl shadow-2xl border border-slate-700 flex justify-between items-center gap-3">
            <h1 onClick={() => setCurrentView('store')} className="text-lg md:text-xl font-black tracking-wider cursor-pointer flex items-center gap-2.5">
              <span className="w-9 h-9 rounded-xl bg-emerald-500 flex items-center justify-center shadow-lg text-lg">🏥</span>
              <span>PHARMA<span className="text-emerald-400">CARE</span></span>
            </h1>

            <div className="hidden md:flex items-center gap-1 bg-slate-800 p-1 rounded-full border border-slate-700">
              <button onClick={() => setCurrentView('store')} className={`px-4 py-1.5 rounded-full text-xs font-bold transition ${currentView === 'store' ? 'bg-white text-slate-950 shadow' : 'text-slate-200 hover:text-white'}`}>Home</button>
              <a href="#catalog" onClick={() => setCurrentView('store')} className="px-4 py-1.5 rounded-full text-xs font-bold text-slate-200 hover:text-white transition">Medicines</a>
              <a href="#tech" onClick={() => setCurrentView('store')} className="px-4 py-1.5 rounded-full text-xs font-bold text-slate-200 hover:text-white transition">Technology</a>
              <a href="#faq" onClick={() => setCurrentView('store')} className="px-4 py-1.5 rounded-full text-xs font-bold text-slate-200 hover:text-white transition">FAQ</a>
            </div>

            <div className="flex items-center gap-2 md:gap-3">
              <button onClick={() => setDarkMode(!darkMode)} className="w-9 h-9 rounded-xl bg-slate-800 hover:bg-slate-700 flex items-center justify-center transition text-base" title="Toggle Dark Mode">
                {darkMode ? '☀️' : '🌙'}
              </button>
              <button onClick={() => setCurrentView('cart')} className="bg-amber-500 hover:bg-amber-600 px-3.5 py-2 rounded-xl font-bold shadow-lg transition flex items-center gap-2 text-xs md:text-sm text-white">
                🛒 <span className="hidden sm:inline">Cart</span>
                <span className="bg-white text-amber-700 px
