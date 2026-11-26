import { useState, useEffect, useMemo } from 'react'

const API_BASE = 'https://pharma-backend-pgj5.onrender.com/api'
const FALLBACK_IMG = 'https://images.unsplash.com/photo-1584308666744-24d5e4b6c310?auto=format&fit=crop&w=500&q=80'

const HERO_THEMES = [
  {
    bg: 'from-[#062c2b] via-[#0d4f4b] to-[#083344]',
    accent: 'text-emerald-300',
    pill: 'bg-emerald-400/20 text-emerald-200 border-emerald-300/30',
    glow: 'bg-emerald-400/30',
    tag: 'Fast Pain & Fever Relief'
  },
  {
    bg: 'from-[#0f172a] via-[#1e3a8a] to-[#0c4a6e]',
    accent: 'text-cyan-300',
    pill: 'bg-cyan-400/20 text-cyan-200 border-cyan-300/30',
    glow: 'bg-cyan-400/30',
    tag: '100% Authentic Healthcare'
  },
  {
    bg: 'from-[#2e1065] via-[#4c1d95] to-[#1e1b4b]',
    accent: 'text-violet-300',
    pill: 'bg-violet-400/20 text-violet-200 border-violet-300/30',
    glow: 'bg-violet-400/30',
    tag: 'Doctor Verified Stock'
  },
  {
    bg: 'from-[#450a0a] via-[#881337] to-[#3b0764]',
    accent: 'text-rose-300',
    pill: 'bg-rose-400/20 text-rose-200 border-rose-300/30',
    glow: 'bg-rose-400/30',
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
  const [currentView, setCurrentView] = useState('store') // 'store' | 'cart' | 'adminLogin' | 'adminDashboard'
  const [adminTab, setAdminTab] = useState('overview') // 'overview' | 'orders' | 'inventory' | 'add'
  const [darkMode, setDarkMode] = useState(false)

  const [medicines, setMedicines] = useState([])
  const [cart, setCart] = useState([])
  const [orders, setOrders] = useState([])

  // 3D Hero Carousel & FAQ States
  const [heroIndex, setHeroIndex] = useState(0)
  const [openFaq, setOpenFaq] = useState(0)

  // Storefront Search & Filters
  const [searchQuery, setSearchQuery] = useState('')
  const [storeFilter, setStoreFilter] = useState('all')

  // Admin Filters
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

  // Featured medicines for 3D Hero Carousel
  const featuredMeds = useMemo(() => {
    if (medicines.length > 0) return medicines.slice(0, 4)
    return [
      { _id: 'demo1', name: 'PharmaCare Relief', formula: 'Paracetamol 500mg', price: 120, stock: 50, imageUrl: FALLBACK_IMG },
      { _id: 'demo2', name: 'ImmunoBoost Plus', formula: 'Vitamin C + Zinc', price: 450, stock: 30, imageUrl: FALLBACK_IMG }
    ]
  }, [medicines])

  // Auto-rotate 3D Hero Showcase every 5 seconds
  useEffect(() => {
    if (currentView !== 'store' || featuredMeds.length <= 1) return
    const timer = setInterval(() => {
      setHeroIndex(prev => (prev + 1) % featuredMeds.length)
    }, 5000)
    return () => clearInterval(timer)
  }, [currentView, featuredMeds.length])

  const activeHeroMed = featuredMeds[heroIndex % featuredMeds.length] || featuredMeds[0]
  const nextHeroMed = featuredMeds[(heroIndex + 1) % featuredMeds.length] || featuredMeds[0]
  const activeTheme = HERO_THEMES[heroIndex % HERO_THEMES.length]

  // Cart Logic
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

  // Computed Analytics & Filtered Lists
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
  const cardBg = darkMode ? 'bg-slate-900/90 border-slate-800 text-slate-100' : 'bg-white border-slate-100 text-slate-900'

  return (
    <div className={`min-h-screen font-sans transition-colors duration-500 overflow-x-hidden ${themeBg}`}>
      {/* Custom 3D Keyframes & Perspective Utilities */}
      <style>{`
        @keyframes float3d {
          0%, 100% { transform: translateY(0px) rotate(-2deg) scale(1); }
          50% { transform: translateY(-18px) rotate(2deg) scale(1.03); }
        }
        @keyframes floatSlow {
          0%, 100% { transform: translateY(0px) rotate(0deg); }
          50% { transform: translateY(-12px) rotate(6deg); }
        }
        @keyframes spinOrbit {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
        @keyframes popIn {
          0% { opacity: 0; transform: scale(0.85) translateY(20px) rotateY(-12deg); }
          100% { opacity: 1; transform: scale(1) translateY(0) rotateY(0deg); }
        }
        .animate-float3d { animation: float3d 5s ease-in-out infinite; }
        .animate-floatSlow { animation: floatSlow 7s ease-in-out infinite; }
        .animate-spinOrbit { animation: spinOrbit 22s linear infinite; }
        .animate-popIn { animation: popIn 0.6s cubic-bezier(0.16, 1, 0.3, 1) forwards; }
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
        <div className={`fixed top-5 right-5 z-[300] px-6 py-3.5 rounded-2xl shadow-2xl text-white font-bold flex items-center gap-2 backdrop-blur-md border border-white/20 ${toast.type === 'success' ? 'bg-emerald-600/95' : 'bg-rose-600/95'}`}>
          <span>{toast.type === 'success' ? '✨' : '⚠️'}</span>
          <span>{toast.msg}</span>
        </div>
      )}

      {/* Edit Medicine Modal */}
      {editingMed && (
        <div className="fixed inset-0 bg-slate-950/75 backdrop-blur-md flex justify-center items-center z-[250] p-4">
          <div className={`w-full max-w-lg rounded-3xl shadow-2xl p-6 relative border ${cardBg}`}>
            <button onClick={() => setEditingMed(null)} className="absolute top-4 right-4 text-slate-400 hover:text-rose-500 text-2xl font-bold w-10 h-10 rounded-full flex justify-center items-center bg-slate-500/10">×</button>
            <h3 className="text-xl font-black mb-4 pb-2 border-b border-slate-500/20">✏️ Edit Medicine</h3>
            <form onSubmit={handleUpdateMedicine} className="space-y-3">
              <div>
                <label className="block text-xs font-bold uppercase mb-1 opacity-70">Name</label>
                <input type="text" required value={editingMed.name} onChange={(e) => setEditingMed({ ...editingMed, name: e.target.value })} className="w-full border border-slate-500/20 p-2.5 rounded-xl bg-slate-500/5 font-medium outline-none focus:ring-2 focus:ring-cyan-500" />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase mb-1 opacity-70">Formula</label>
                <input type="text" required value={editingMed.formula} onChange={(e) => setEditingMed({ ...editingMed, formula: e.target.value })} className="w-full border border-slate-500/20 p-2.5 rounded-xl bg-slate-500/5 font-medium outline-none focus:ring-2 focus:ring-cyan-500" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold uppercase mb-1 opacity-70">Price (Rs)</label>
                  <input type="number" required value={editingMed.price} onChange={(e) => setEditingMed({ ...editingMed, price: e.target.value })} className="w-full border border-slate-500/20 p-2.5 rounded-xl bg-slate-500/5 font-medium outline-none focus:ring-2 focus:ring-cyan-500" />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase mb-1 opacity-70">Stock</label>
                  <input type="number" required value={editingMed.stock} onChange={(e) => setEditingMed({ ...editingMed, stock: e.target.value })} className="w-full border border-slate-500/20 p-2.5 rounded-xl bg-slate-500/5 font-medium outline-none focus:ring-2 focus:ring-cyan-500" />
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold uppercase mb-1 opacity-70">Expiry Date</label>
                <input type="date" required value={editingMed.expiryDate} onChange={(e) => setEditingMed({ ...editingMed, expiryDate: e.target.value })} className="w-full border border-slate-500/20 p-2.5 rounded-xl bg-slate-500/5 font-medium outline-none focus:ring-2 focus:ring-cyan-500" />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase mb-1 opacity-70">Image URL</label>
                <input type="text" value={editingMed.imageUrl || ''} onChange={(e) => setEditingMed({ ...editingMed, imageUrl: e.target.value })} className="w-full border border-slate-500/20 p-2.5 rounded-xl bg-slate-500/5 font-medium text-xs outline-none" />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase mb-1 opacity-70">Or Upload New Image</label>
                <input type="file" accept="image/*" onChange={(e) => setEditingMed({ ...editingMed, imageFile: e.target.files[0] })} className="w-full text-xs border border-slate-500/20 p-1.5 rounded-xl bg-slate-500/5" />
              </div>
              <button type="submit" className="w-full bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-600 hover:to-blue-700 text-white font-black py-3 rounded-xl shadow-lg mt-2 transition">Save Changes</button>
            </form>
          </div>
        </div>
      )}

      {/* Quick View 3D Modal */}
      {selectedMed && (
        <div className="fixed inset-0 bg-slate-950/75 backdrop-blur-md flex justify-center items-center z-[250] p-4" onClick={() => setSelectedMed(null)}>
          <div className={`w-full max-w-3xl rounded-[2rem] shadow-2xl overflow-hidden flex flex-col md:flex-row relative border animate-popIn ${cardBg}`} onClick={e => e.stopPropagation()}>
            <button onClick={() => setSelectedMed(null)} className="absolute top-4 right-4 z-10 text-slate-400 hover:text-rose-500 text-2xl font-bold bg-slate-500/10 rounded-full w-10 h-10 flex justify-center items-center transition">×</button>
            <div className="md:w-1/2 bg-gradient-to-br from-emerald-500/15 via-cyan-500/10 to-blue-500/15 p-8 flex justify-center items-center relative">
              <div className="w-44 h-44 bg-cyan-400/20 rounded-full blur-3xl absolute"></div>
              <img src={selectedMed.imageUrl || FALLBACK_IMG} alt={selectedMed.name} className="max-h-64 object-contain rounded-2xl drop-shadow-2xl animate-float3d relative z-10" />
            </div>
            <div className="md:w-1/2 p-8 flex flex-col justify-center">
              <span className="text-emerald-500 font-extrabold text-xs uppercase tracking-widest mb-1">PharmaCare Certified</span>
              <h2 className="text-3xl font-black mb-2">{selectedMed.name}</h2>
              <p className="opacity-70 text-sm mb-4">Formula: <span className="font-semibold">{selectedMed.formula}</span></p>
              <div className="bg-gradient-to-r from-emerald-500/10 to-cyan-500/10 border border-emerald-500/20 p-4 rounded-2xl mb-6">
                <span className="text-4xl font-black text-emerald-500">Rs {selectedMed.price}</span>
                <p className="text-xs opacity-75 mt-1 font-medium">✓ 100% Genuine Medicine Guaranteed</p>
              </div>
              <div className="flex items-center gap-3 mb-6">
                <span className="font-semibold text-sm opacity-75">Availability:</span>
                <span className={`px-3 py-1 rounded-full text-xs font-bold ${selectedMed.stock > 0 ? 'bg-emerald-500/15 text-emerald-500' : 'bg-rose-500/15 text-rose-500'}`}>
                  {selectedMed.stock > 0 ? `${selectedMed.stock} Units in Stock` : 'Out of Stock'}
                </span>
              </div>
              <div className="flex gap-3 mt-auto">
                <button onClick={() => addToCart(selectedMed)} disabled={selectedMed.stock <= 0} className="flex-1 bg-amber-500 hover:bg-amber-600 text-white font-bold py-3.5 rounded-xl shadow-lg transition disabled:opacity-40">Add to Cart</button>
                <button onClick={() => buyNow(selectedMed)} disabled={selectedMed.stock <= 0} className="flex-1 bg-gradient-to-r from-emerald-500 to-cyan-600 hover:from-emerald-600 hover:to-cyan-700 text-white font-bold py-3.5 rounded-xl shadow-lg transition disabled:opacity-40">Buy Now</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Floating Glass Navbar (Hidden inside Admin Dashboard) */}
      {currentView !== 'adminDashboard' && (
        <header className="sticky top-0 z-50 px-4 pt-3 pb-2">
          <nav className="max-w-7xl mx-auto bg-slate-900/85 text-white px-5 py-3 rounded-2xl shadow-2xl backdrop-blur-xl border border-white/15 flex justify-between items-center gap-3">
            <h1 onClick={() => setCurrentView('store')} className="text-lg md:text-xl font-black tracking-wider cursor-pointer flex items-center gap-2.5">
              <span className="w-9 h-9 rounded-xl bg-gradient-to-br from-emerald-400 to-cyan-500 flex items-center justify-center shadow-lg shadow-emerald-500/30 text-lg">🏥</span>
              <span>PHARMA<span className="text-emerald-400">CARE</span></span>
            </h1>

            <div className="hidden md:flex items-center gap-1 bg-white/10 p-1 rounded-full border border-white/10">
              <button onClick={() => setCurrentView('store')} className={`px-4 py-1.5 rounded-full text-xs font-bold transition ${currentView === 'store' ? 'bg-white text-slate-950 shadow' : 'text-slate-200 hover:text-white'}`}>Home</button>
              <a href="#catalog" onClick={() => setCurrentView('store')} className="px-4 py-1.5 rounded-full text-xs font-bold text-slate-200 hover:text-white transition">Medicines</a>
              <a href="#tech" onClick={() => setCurrentView('store')} className="px-4 py-1.5 rounded-full text-xs font-bold text-slate-200 hover:text-white transition">Technology</a>
              <a href="#faq" onClick={() => setCurrentView('store')} className="px-4 py-1.5 rounded-full text-xs font-bold text-slate-200 hover:text-white transition">FAQ</a>
            </div>

            <div className="flex items-center gap-2 md:gap-3">
              <button onClick={() => setDarkMode(!darkMode)} className="w-9 h-9 rounded-xl bg-white/10 hover:bg-white/20 flex items-center justify-center transition text-base" title="Toggle Dark Mode">
                {darkMode ? '☀️' : '🌙'}
              </button>
              <button onClick={() => setCurrentView('cart')} className="bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 px-3.5 py-2 rounded-xl font-bold shadow-lg shadow-amber-500/20 transition flex items-center gap-2 text-xs md:text-sm">
                🛒 <span className="hidden sm:inline">Cart</span>
                <span className="bg-white text-orange-600 px-2 py-0.5 rounded-full text-xs font-black">{cart.reduce((s, i) => s + i.cartQuantity, 0)}</span>
              </button>
              <button onClick={() => isAdmin ? setCurrentView('adminDashboard') : setCurrentView('adminLogin')} className="bg-white/10 hover:bg-white/20 border border-white/15 px-3.5 py-2 rounded-xl font-bold text-xs md:text-sm transition">
                Admin
              </button>
            </div>
          </nav>
        </header>
      )}

      {/* ==================== 3D ANIMATED STOREFRONT VIEW ==================== */}
      {currentView === 'store' && (
        <div>
          {/* 1. DYNAMIC COLOR-MORPHING 3D HERO SHOWCASE */}
          <section className={`relative mx-3 md:mx-6 mt-2 rounded-[2.5rem] overflow-hidden text-white shadow-2xl bg-gradient-to-br transition-all duration-700 ${activeTheme.bg}`}>
            {/* Ambient 3D Glowing Orbs */}
            <div className={`absolute -top-24 -left-24 w-96 h-96 rounded-full blur-3xl transition-colors duration-700 ${activeTheme.glow}`}></div>
            <div className="absolute -bottom-24 -right-24 w-96 h-96 bg-white/10 rounded-full blur-3xl"></div>

            {/* Floating Decorative Capsules */}
            <div className="absolute top-12 right-1/3 text-3xl opacity-30 animate-floatSlow pointer-events-none">💊</div>
            <div className="absolute bottom-24 left-1/3 text-2xl opacity-25 animate-float3d pointer-events-none">🧬</div>

            <div className="max-w-7xl mx-auto px-6 md:px-12 pt-12 pb-24 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center relative z-10">
              {/* Left Copy */}
              <div className="lg:col-span-6 space-y-5">
                <span className={`inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-extrabold uppercase tracking-widest border backdrop-blur-md transition-all duration-500 ${activeTheme.pill}`}>
                  ✨ {activeTheme.tag}
                </span>
                <h2 className="text-4xl md:text-6xl font-black tracking-tight leading-[1.08]">
                  Smart Care in <br />
                  <span className={`${activeTheme.accent} transition-colors duration-500`}>Every Dose.</span>
                </h2>
                <p className="text-white/80 text-sm md:text-base max-w-lg leading-relaxed">
                  Experience next-generation digital healthcare. Browse genuine medicines, upload doctor prescriptions securely, and get express doorstep delivery.
                </p>

                <div className="flex flex-wrap gap-3 pt-2">
                  <a href="#catalog" className="px-7 py-3.5 rounded-full bg-white text-slate-950 font-black text-sm shadow-xl hover:scale-105 transition">
                    Explore Store →
                  </a>
                  <button
                    onClick={() => activeHeroMed && activeHeroMed._id && !String(activeHeroMed._id).startsWith('demo') ? setSelectedMed(activeHeroMed) : setCurrentView('cart')}
                    className="px-7 py-3.5 rounded-full bg-white/15 hover:bg-white/25 backdrop-blur-md border border-white/25 font-bold text-sm transition"
                  >
                    Quick Order • Rs {activeHeroMed?.price || 150}
                  </button>
                </div>

                {/* Floating Glass Trust Pill */}
                <div className="pt-4 flex items-center gap-4">
                  <div className="flex -space-x-2">
                    <span className="w-9 h-9 rounded-full bg-emerald-400 text-slate-950 font-black text-xs flex items-center justify-center border-2 border-slate-900">AK</span>
                    <span className="w-9 h-9 rounded-full bg-cyan-400 text-slate-950 font-black text-xs flex items-center justify-center border-2 border-slate-900">UT</span>
                    <span className="w-9 h-9 rounded-full bg-amber-400 text-slate-950 font-black text-xs flex items-center justify-center border-2 border-slate-900">DR</span>
                  </div>
                  <div className="text-xs">
                    <p className="font-black text-white">10K+ Happy Patients</p>
                    <p className="text-white/70">⭐ 4.9 Rating • Free Delivery &gt; Rs 1500</p>
                  </div>
                </div>
              </div>

              {/* Right 3D Floating Product Stage */}
              <div className="lg:col-span-6 relative flex flex-col items-center justify-center min-h-[340px]">
                {/* Rotating Holographic Ring */}
                <div className="w-72 h-72 md:w-80 md:h-80 rounded-full border border-dashed border-white/25 absolute animate-spinOrbit pointer-events-none"></div>
                <div className="w-56 h-56 rounded-full bg-white/10 blur-2xl absolute pointer-events-none"></div>

                {/* Secondary Depth Product (Right side, like Video 1) */}
                {featuredMeds.length > 1 && (
                  <div
                    onClick={() => setHeroIndex((heroIndex + 1) % featuredMeds.length)}
                    className="hidden sm:flex absolute right-0 top-1/2 -translate-y-1/2 w-28 h-36 rounded-3xl bg-white/10 backdrop-blur-md border border-white/20 p-3 flex-col items-center justify-center opacity-60 hover:opacity-100 scale-90 hover:scale-100 transition cursor-pointer z-10"
                    title="Next Medicine"
                  >
                    <img src={nextHeroMed?.imageUrl || FALLBACK_IMG} alt="Next" className="max-h-20 object-contain drop-shadow-lg" />
                    <span className="text-[10px] font-bold mt-2 line-clamp-1">{nextHeroMed?.name}</span>
                  </div>
                )}

                {/* Main Floating 3D Featured Product */}
                <div key={heroIndex} className="relative z-20 flex flex-col items-center animate-popIn">
                  <div className="w-56 h-56 md:w-64 md:h-64 rounded-[2.5rem] bg-white/15 backdrop-blur-xl border border-white/30 p-6 flex items-center justify-center shadow-2xl animate-float3d">
                    <img
                      src={activeHeroMed?.imageUrl || FALLBACK_IMG}
                      alt={activeHeroMed?.name}
                      className="max-h-full object-contain drop-shadow-[0_25px_25px_rgba(0,0,0,0.45)]"
                    />
                  </div>
                  {/* Floating Glass Spec Badge */}
                  <div className="mt-5 px-5 py-2.5 rounded-2xl bg-slate-950/50 backdrop-blur-xl border border-white/20 flex items-center gap-4 shadow-xl">
                    <div>
                      <p className="font-black text-sm leading-tight">{activeHeroMed?.name}</p>
                      <p className="text-[11px] text-white/70">{activeHeroMed?.formula}</p>
                    </div>
                    <span className="px-3 py-1 rounded-xl bg-white text-slate-950 font-black text-xs">Rs {activeHeroMed?.price}</span>
                  </div>
                </div>

                {/* Carousel Controls */}
                <div className="flex items-center gap-3 mt-6 relative z-20">
                  <button
                    onClick={() => setHeroIndex(prev => (prev - 1 + featuredMeds.length) % featuredMeds.length)}
                    className="w-9 h-9 rounded-full bg-white/15 hover:bg-white/30 border border-white/20 flex items-center justify-center font-bold transition"
                  >←</button>
                  <div className="flex gap-1.5">
                    {featuredMeds.map((m, idx) => (
                      <button
                        key={m._id || idx}
                        onClick={() => setHeroIndex(idx)}
                        className={`h-2 rounded-full transition-all ${idx === heroIndex ? 'w-7 bg-white' : 'w-2 bg-white/40'}`}
                      />
                    ))}
                  </div>
                  <button
                    onClick={() => setHeroIndex(prev => (prev + 1) % featuredMeds.length)}
                    className="w-9 h-9 rounded-full bg-white/15 hover:bg-white/30 border border-white/20 flex items-center justify-center font-bold transition"
                  >→</button>
                </div>
              </div>
            </div>

            {/* Organic Wave Divider */}
            <svg viewBox="0 0 1440 100" className="w-full h-12 md:h-20 block -mb-1" preserveAspectRatio="none">
              <path
                fill={darkMode ? '#020617' : '#f8fafc'}
                d="M0,48 C240,110 480,-10 720,48 C960,106 1200,10 1440,56 L1440,100 L0,100 Z"
              />
            </svg>
          </section>

          {/* 2. SEARCH + 3D INTERACTIVE MEDICINE CATALOG */}
          <section id="catalog" className="max-w-7xl mx-auto px-4 md:px-6 py-14">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6 mb-10">
              <div>
                <span className="text-emerald-500 font-extrabold text-xs uppercase tracking-widest">Live Inventory</span>
                <h3 className="text-3xl md:text-4xl font-black mt-1">Explore Our Medicines</h3>
              </div>

              <div className="w-full md:w-auto flex flex-col sm:flex-row gap-3">
                <div className="relative">
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search name or formula..."
                    className={`w-full sm:w-72 pl-10 pr-4 py-3 rounded-2xl border outline-none focus:ring-2 focus:ring-emerald-500 text-sm font-medium ${cardBg}`}
                  />
                  <span className="absolute left-3.5 top-1/2 -translate-y-1/2">🔍</span>
                </div>
                <div className="flex gap-1.5">
                  {[
                    { id: 'all', label: 'All' },
                    { id: 'inStock', label: 'In Stock' },
                    { id: 'budget', label: '< Rs 500' }
                  ].map(f => (
                    <button
                      key={f.id}
                      onClick={() => setStoreFilter(f.id)}
                      className={`px-4 py-2.5 rounded-2xl text-xs font-bold transition ${storeFilter === f.id ? 'bg-emerald-500 text-white shadow-lg shadow-emerald-500/25' : `${cardBg} border hover:border-emerald-500/50`}`}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {filteredStoreMeds.length === 0 ? (
              <div className={`text-center py-16 rounded-3xl border ${cardBg}`}>
                <p className="text-4xl mb-2">💊</p>
                <p className="font-bold opacity-70">No medicines matched your search.</p>
              </div>
            ) : (
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-5 md:gap-6" style={{ perspective: '1200px' }}>
                {filteredStoreMeds.map((med) => (
                  <div
                    key={med._id}
                    onClick={() => setSelectedMed(med)}
                    className={`card-3d rounded-[1.75rem] border overflow-hidden flex flex-col cursor-pointer group hover:shadow-2xl hover:shadow-emerald-500/15 ${cardBg}`}
                  >
                    <div className="h-44 w-full bg-gradient-to-br from-emerald-500/10 via-cyan-500/5 to-transparent p-4 overflow-hidden relative flex justify-center items-center">
                      <span className={`absolute top-3 left-3 text-[10px] font-extrabold px-2.5 py-1 rounded-full z-10 ${med.stock > 0 ? 'bg-emerald-500/15 text-emerald-500' : 'bg-rose-500/15 text-rose-500'}`}>
                        {med.stock > 0 ? `${med.stock} Left` : 'Out'}
                      </span>
                      <img
                        src={med.imageUrl || FALLBACK_IMG}
                        alt={med.name}
                        className="img-pop max-h-full object-contain transition-transform duration-500 drop-shadow-md"
                      />
                    </div>
                    <div className="p-4 flex flex-col flex-1">
                      <h4 className="font-extrabold text-base line-clamp-1">{med.name}</h4>
                      <p className="text-xs opacity-60 mt-0.5 line-clamp-1">{med.formula}</p>
                      <div className="mt-3 mb-4 flex justify-between items-center">
                        <span className="font-black text-emerald-500 text-lg">Rs {med.price}</span>
                        <span className="text-[10px] font-bold opacity-50">Quick View →</span>
                      </div>
                      <div className="flex gap-2 mt-auto" onClick={(e) => e.stopPropagation()}>
                        <button onClick={() => addToCart(med)} disabled={med.stock <= 0} className="flex-1 py-2 rounded-xl font-bold text-xs bg-amber-500 hover:bg-amber-600 text-white shadow-sm transition disabled:opacity-30">Cart</button>
                        <button onClick={() => buyNow(med)} disabled={med.stock <= 0} className="flex-1 py-2 rounded-xl font-bold text-xs bg-gradient-to-r from-emerald-500 to-cyan-600 hover:from-emerald-600 hover:to-cyan-700 text-white shadow-sm transition disabled:opacity-30">Buy</button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* 3. PRECISION MEDICAL TECHNOLOGY SECTION (INSPIRED BY VIDEO 3) */}
          <section id="tech" className="mx-3 md:mx-6 my-8 rounded-[2.5rem] bg-gradient-to-br from-slate-950 via-slate-900 to-emerald-950 text-white p-8 md:p-14 shadow-2xl relative overflow-hidden border border-white/10">
            <div className="absolute top-0 right-0 w-96 h-96 bg-emerald-500/15 rounded-full blur-3xl pointer-events-none"></div>
            <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 items-center relative z-10">
              <div className="lg:col-span-6 space-y-5">
                <span className="text-emerald-400 font-extrabold text-xs uppercase tracking-widest">Precision Healthcare Tech</span>
                <h3 className="text-3xl md:text-5xl font-black leading-tight">
                  Smart Inventory & <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-300 to-cyan-300">Cloud Verification</span>
                </h3>
                <p className="text-slate-300 text-sm md:text-base leading-relaxed">
                  Powered by MERN Stack & Cloudinary AI-ready storage. Every order automatically deducts live stock, verifies doctor prescriptions, and notifies customers instantly.
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-3">
                  {[
                    { icon: '⚡', title: 'Auto Stock', desc: 'Real-time MongoDB sync' },
                    { icon: '📄', title: 'Cloud Parchi', desc: 'Safe prescription vault' },
                    { icon: '🔔', title: 'Expiry Guard', desc: '60-day smart alerts' }
                  ].map(item => (
                    <div key={item.title} className="p-4 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-md">
                      <span className="text-2xl">{item.icon}</span>
                      <h4 className="font-bold text-sm mt-2">{item.title}</h4>
                      <p className="text-xs text-slate-400 mt-0.5">{item.desc}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* 3D Animated Holographic Scanner Visual */}
              <div className="lg:col-span-6 flex justify-center items-center py-6">
                <div className="relative w-72 h-72 flex items-center justify-center">
                  <div className="absolute inset-0 rounded-full border-2 border-emerald-400/30 animate-spinOrbit"></div>
                  <div className="absolute inset-6 rounded-full border border-dashed border-cyan-400/40 animate-spinOrbit" style={{ animationDirection: 'reverse' }}></div>
                  <div className="w-40 h-40 rounded-3xl bg-gradient-to-br from-emerald-400/20 to-cyan-500/20 backdrop-blur-xl border border-emerald-300/40 flex flex-col items-center justify-center shadow-[0_0_60px_rgba(16,185,129,0.35)] animate-float3d">
                    <span className="text-6xl">💊</span>
                    <span className="text-[11px] font-black tracking-widest text-emerald-300 uppercase mt-2">99.9% Verified</span>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* 4. INTERACTIVE FAQ ACCORDION (INSPIRED BY VIDEO 1) */}
          <section id="faq" className="max-w-7xl mx-auto px-4 md:px-6 py-12">
            <div className="rounded-[2.5rem] bg-gradient-to-br from-emerald-700 to-teal-900 text-white p-8 md:p-12 shadow-2xl grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              <div className="lg:col-span-4 space-y-3">
                <span className="inline-block px-3 py-1 rounded-full bg-white/15 text-xs font-bold uppercase tracking-wider">Help Center</span>
                <h3 className="text-3xl md:text-4xl font-black">FAQ’s</h3>
                <p className="text-emerald-100/80 text-sm">Everything you need to know about ordering genuine medicines, prescriptions, and doorstep delivery.</p>
              </div>
              <div className="lg:col-span-8 space-y-3">
                {FAQS.map((item, idx) => (
                  <div key={idx} className="rounded-2xl bg-white text-slate-900 overflow-hidden shadow-lg transition-all">
                    <button
                      onClick={() => setOpenFaq(openFaq === idx ? -1 : idx)}
                      className="w-full px-6 py-4 text-left font-extrabold text-sm md:text-base flex justify-between items-center gap-4"
                    >
                      <span>{item.q}</span>
                      <span className={`w-7 h-7 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center font-black transition-transform ${openFaq === idx ? 'rotate-45' : ''}`}>+</span>
                    </button>
                    {openFaq === idx && (
                      <div className="px-6 pb-4 text-sm text-slate-600 leading-relaxed border-t border-slate-100 pt-3">
                        {item.a}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* 5. TILTED 3D PATIENT REVIEWS + FOOTER */}
          <section className="max-w-7xl mx-auto px-4 md:px-6 py-12">
            <div className="text-center mb-10">
              <span className="text-emerald-500 font-extrabold text-xs uppercase tracking-widest">Trusted Care</span>
              <h3 className="text-3xl font-black mt-1">What Our Patients Say</h3>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {REVIEWS.map((r, i) => (
                <div
                  key={r.name}
                  className={`p-6 rounded-3xl border shadow-xl transition-all duration-300 hover:rotate-0 hover:-translate-y-2 ${cardBg} ${i === 0 ? 'md:-rotate-2' : i === 2 ? 'md:rotate-2' : ''}`}
                >
                  <p className="text-emerald-500 text-3xl font-black leading-none mb-3">“</p>
                  <p className="text-sm opacity-80 leading-relaxed mb-5">{r.text}</p>
                  <div className="border-t border-slate-500/15 pt-3">
                    <p className="font-black text-sm">{r.name}</p>
                    <p className="text-xs opacity-60">{r.role}</p>
                  </div>
                </div>
              ))}
            </div>
          </section>

          <footer className="mt-10 bg-slate-950 text-slate-300 py-10 px-6 border-t border-white/10">
            <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-4 text-center md:text-left">
              <div>
                <h4 className="text-xl font-black text-white">🏥 PHARMA<span className="text-emerald-400">CARE</span></h4>
                <p className="text-xs text-slate-400 mt-1">Online Pharmacy & Healthcare Store • Built with MERN Stack</p>
              </div>
              <p className="text-xs text-slate-500">© {new Date().getFullYear()} PharmaCare. All Rights Reserved.</p>
            </div>
          </footer>
        </div>
      )}

      {/* ==================== CART & CHECKOUT VIEW ==================== */}
      {currentView === 'cart' && (
        <div className="max-w-7xl mx-auto p-4 md:p-6 pb-16">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className={`lg:col-span-2 rounded-3xl shadow-xl p-6 md:p-8 border h-fit ${cardBg}`}>
              <h2 className="text-2xl font-black border-b border-slate-500/20 pb-4 mb-6">🛒 Shopping Cart ({cart.length})</h2>
              {cart.length === 0 ? (
                <div className="text-center py-12">
                  <p className="opacity-60 font-medium mb-4">Your cart is empty.</p>
                  <button onClick={() => setCurrentView('store')} className="bg-emerald-500 text-white px-6 py-2.5 rounded-xl font-bold text-sm">Browse Medicines</button>
                </div>
              ) : (
                <div className="space-y-4">
                  {cart.map((item) => (
                    <div key={item._id} className="flex items-center justify-between border-b border-slate-500/15 pb-4 gap-3">
                      <div className="flex items-center gap-4">
                        <img src={item.imageUrl || FALLBACK_IMG} alt={item.name} className="w-16 h-16 object-contain bg-slate-500/10 rounded-2xl p-1" />
                        <div>
                          <h4 className="font-bold">{item.name}</h4>
                          <p className="text-xs opacity-60">Rs {item.price} each</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <div className="flex items-center gap-2 bg-slate-500/10 rounded-xl px-2 py-1">
                          <button onClick={() => updateCartQty(item._id, -1)} className="w-6 h-6 font-black">-</button>
                          <span className="text-sm font-bold w-5 text-center">{item.cartQuantity}</span>
                          <button onClick={() => updateCartQty(item._id, 1)} className="w-6 h-6 font-black">+</button>
                        </div>
                        <span className="font-black text-emerald-500 min-w-[70px] text-right">Rs {item.price * item.cartQuantity}</span>
                        <button onClick={() => removeFromCart(item._id)} className="bg-rose-500/15 text-rose-500 w-8 h-8 rounded-full font-bold hover:bg-rose-500/25 transition">×</button>
                      </div>
                    </div>
                  ))}

                  <div className="bg-slate-500/5 p-6 rounded-2xl mt-6 space-y-3">
                    <div className="flex justify-between opacity-75 font-medium"><span>Subtotal:</span> <span>Rs {cartSubTotal}</span></div>
                    <div className="flex justify-between opacity-75 font-medium">
                      <span>Delivery Charges <span className="text-xs text-emerald-500 font-semibold">(Free &gt; Rs 1500)</span>:</span>
                      <span>Rs {deliveryCharges}</span>
                    </div>
                    <div className="flex justify-between text-2xl font-black border-t border-slate-500/20 pt-3">
                      <span>Total:</span> <span className="text-emerald-500">Rs {cartTotal}</span>
                    </div>
                  </div>
                </div>
              )}
            </div>

            <div className={`rounded-3xl shadow-xl p-6 md:p-8 h-fit border-t-8 border-t-emerald-500 border ${cardBg}`}>
              <h2 className="text-xl font-black border-b border-slate-500/20 pb-4 mb-6">Checkout & Prescription</h2>
              <form onSubmit={handleCheckout} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold uppercase mb-1 opacity-70">Full Name</label>
                  <input type="text" required value={checkoutData.customerName} onChange={(e) => setCheckoutData({ ...checkoutData, customerName: e.target.value })} className="w-full border border-slate-500/20 p-3 rounded-xl outline-none focus:ring-2 focus:ring-emerald-500 bg-slate-500/5 font-medium" />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase mb-1 opacity-70">WhatsApp / Phone</label>
                  <input type="text" placeholder="03xxxxxxxxx" required value={checkoutData.phone} onChange={(e) => setCheckoutData({ ...checkoutData, phone: e.target.value })} className="w-full border border-slate-500/20 p-3 rounded-xl outline-none focus:ring-2 focus:ring-emerald-500 bg-slate-500/5 font-medium" />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase mb-1 opacity-70">Delivery Address</label>
                  <textarea required rows="2" value={checkoutData.address} onChange={(e) => setCheckoutData({ ...checkoutData, address: e.target.value })} className="w-full border border-slate-500/20 p-3 rounded-xl outline-none focus:ring-2 focus:ring-emerald-500 bg-slate-500/5 font-medium"></textarea>
                </div>

                <div className="bg-emerald-500/10 border border-emerald-500/20 p-4 rounded-2xl">
                  <label className="block text-xs font-black text-emerald-500 uppercase mb-1">Upload Doctor Prescription (Optional)</label>
                  <input type="file" accept="image/*" onChange={(e) => setCheckoutData({ ...checkoutData, prescriptionFile: e.target.files[0] })} className="w-full text-xs opacity-80 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-bold file:bg-emerald-500 file:text-white cursor-pointer" />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase mb-1 opacity-70">Payment Method</label>
                  <select value={checkoutData.paymentMethod} onChange={(e) => setCheckoutData({ ...checkoutData, paymentMethod: e.target.value, transactionId: '' })} className="w-full border border-slate-500/20 p-3 rounded-xl outline-none font-bold bg-slate-500/5">
                    <option value="COD" className="text-slate-900">Cash on Delivery (COD)</option>
                    <option value="JazzCash" className="text-slate-900">JazzCash Online Payment</option>
                  </select>

                  {checkoutData.paymentMethod === 'JazzCash' && (
                    <div className="mt-3 p-4 bg-rose-500/10 border border-rose-500/25 rounded-2xl">
                      <h4 className="font-black text-rose-500 mb-1 text-sm">📱 JazzCash Gateway</h4>
                      <p className="text-xs opacity-75 mb-2">Send <b>Rs {cartTotal}</b> to Account:</p>
                      <div className="bg-white text-slate-900 p-2.5 rounded-xl text-center mb-3 font-black tracking-widest text-lg">03095518882</div>
                      <label className="block text-[11px] font-bold uppercase mb-1 opacity-75">12-Digit TID Number *</label>
                      <input type="text" required placeholder="e.g. 012345678912" value={checkoutData.transactionId} onChange={(e) => setCheckoutData({ ...checkoutData, transactionId: e.target.value })} className="w-full border border-rose-500/30 p-2.5 rounded-xl outline-none bg-slate-500/5 text-center font-mono tracking-widest text-sm" />
                    </div>
                  )}
                </div>

                <button type="submit" disabled={cart.length === 0} className="w-full bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white font-black py-4 rounded-2xl shadow-xl transition disabled:opacity-40 uppercase tracking-wider text-sm">
                  Confirm & Place Order
                </button>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* ==================== ADMIN LOGIN VIEW ==================== */}
      {currentView === 'adminLogin' && (
        <div className="max-w-md mx-auto p-6 mt-12">
          <div className={`p-8 md:p-10 rounded-3xl shadow-2xl border ${cardBg}`}>
            <div className="w-14 h-14 mx-auto mb-4 rounded-2xl bg-gradient-to-br from-emerald-400 to-cyan-600 flex items-center justify-center text-2xl shadow-lg shadow-emerald-500/30">🔐</div>
            <h2 className="text-2xl font-black text-center mb-1">Admin Secure Login</h2>
            <p className="text-xs opacity-60 text-center mb-6">Access PharmaCare Analytics & Records</p>
            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase mb-1 opacity-70">Admin Email</label>
                <input type="email" value={loginData.email} onChange={(e) => setLoginData({ ...loginData, email: e.target.value })} required className="w-full border border-slate-500/20 p-3.5 rounded-xl outline-none focus:ring-2 focus:ring-emerald-500 bg-slate-500/5 font-medium" />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase mb-1 opacity-70">Password</label>
                <input type="password" value={loginData.password} onChange={(e) => setLoginData({ ...loginData, password: e.target.value })} required className="w-full border border-slate-500/20 p-3.5 rounded-xl outline-none focus:ring-2 focus:ring-emerald-500 bg-slate-500/5 font-medium" />
              </div>
              <button type="submit" className="w-full bg-gradient-to-r from-emerald-500 to-cyan-600 hover:from-emerald-600 hover:to-cyan-700 text-white font-black py-4 rounded-2xl shadow-xl transition mt-2">
                Access Dashboard
              </button>
            </form>
          </div>
        </div>
      )}

      {/* ==================== PRO ADMIN DASHBOARD (GLASS SIDEBAR) ==================== */}
      {currentView === 'adminDashboard' && isAdmin && (
        <div className="min-h-screen flex flex-col lg:flex-row bg-gradient-to-br from-slate-950 via-slate-900 to-emerald-950 text-white">
          <aside className="lg:w-64 bg-white/5 backdrop-blur-2xl border-b lg:border-b-0 lg:border-r border-white/10 p-5 flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-3 mb-8 px-2">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-400 to-cyan-600 flex items-center justify-center text-xl shadow-lg shadow-emerald-500/30">🏥</div>
                <div>
                  <h2 className="font-black tracking-wider text-lg leading-none">PHARMA<span className="text-emerald-400">CARE</span></h2>
                  <span className="text-[10px] text-emerald-300/70 uppercase tracking-widest font-bold">Admin Console</span>
                </div>
              </div>

              <div className="flex lg:flex-col gap-2 overflow-x-auto pb-2 lg:pb-0">
                {[
                  { id: 'overview', icon: '📊', label: 'Overview & Records' },
                  { id: 'orders', icon: '📦', label: `Orders (${orders.length})` },
                  { id: 'inventory', icon: '💊', label: `Inventory (${medicines.length})` },
                  { id: 'add', icon: '➕', label: 'Add Medicine' }
                ].map(tab => (
                  <button
                    key={tab.id}
                    onClick={() => setAdminTab(tab.id)}
                    className={`flex items-center gap-3 px-4 py-3 rounded-2xl font-bold text-sm whitespace-nowrap transition-all ${
                      adminTab === tab.id
                        ? 'bg-gradient-to-r from-emerald-500 to-cyan-600 text-white shadow-lg shadow-emerald-500/25'
                        : 'text-slate-300 hover:bg-white/10'
                    }`}
                  >
                    <span>{tab.icon}</span>
                    <span>{tab.label}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="hidden lg:flex flex-col gap-2 pt-6 border-t border-white/10">
              <button onClick={() => setCurrentView('store')} className="w-full py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-bold transition">🏪 View Live Store</button>
              <button onClick={fixPictures} className="w-full py-2.5 rounded-xl bg-cyan-500/20 hover:bg-cyan-500/30 text-cyan-300 text-xs font-bold transition">⚡ Load Samples</button>
              <button onClick={() => { setIsAdmin(false); setCurrentView('store') }} className="w-full py-2.5 rounded-xl bg-rose-500/20 hover:bg-rose-500/30 text-rose-300 text-xs font-bold transition">🚪 Logout</button>
            </div>
          </aside>

          <main className="flex-1 p-5 md:p-8 overflow-y-auto">
            <div className="flex flex-wrap justify-between items-center gap-4 mb-8">
              <div>
                <h1 className="text-2xl md:text-3xl font-black">
                  {adminTab === 'overview' && 'Dashboard Overview'}
                  {adminTab === 'orders' && 'Customer Orders'}
                  {adminTab === 'inventory' && 'Medicine Inventory'}
                  {adminTab === 'add' && 'Add New Medicine'}
                </h1>
                <p className="text-slate-400 text-xs mt-1">Real-time pharmacy analytics, stock tracking & order records</p>
              </div>
              <div className="flex lg:hidden gap-2">
                <button onClick={() => setCurrentView('store')} className="px-3 py-2 rounded-xl bg-white/10 text-xs font-bold">Store</button>
                <button onClick={() => { setIsAdmin(false); setCurrentView('store') }} className="px-3 py-2 rounded-xl bg-rose-500/20 text-rose-300 text-xs font-bold">Logout</button>
              </div>
            </div>

            {adminTab === 'overview' && (
              <div className="space-y-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
                  <div className="p-6 rounded-3xl bg-white/5 backdrop-blur-xl border border-white/10 relative overflow-hidden">
                    <div className="absolute -right-6 -top-6 w-24 h-24 bg-emerald-500/20 rounded-full blur-2xl"></div>
                    <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Total Revenue</p>
                    <h3 className="text-3xl font-black text-emerald-400 mt-2">Rs {analytics.totalRevenue.toLocaleString()}</h3>
                    <p className="text-xs text-slate-400 mt-2">From {orders.length} total orders</p>
                  </div>
                  <div className="p-6 rounded-3xl bg-white/5 backdrop-blur-xl border border-white/10 relative overflow-hidden">
                    <div className="absolute -right-6 -top-6 w-24 h-24 bg-cyan-500/20 rounded-full blur-2xl"></div>
                    <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Order Status</p>
                    <h3 className="text-3xl font-black text-cyan-400 mt-2">{orders.length}</h3>
                    <p className="text-xs text-slate-400 mt-2">{analytics.pendingCount} Pending • {analytics.deliveredCount} Delivered</p>
                  </div>
                  <div className="p-6 rounded-3xl bg-white/5 backdrop-blur-xl border border-white/10 relative overflow-hidden">
                    <div className="absolute -right-6 -top-6 w-24 h-24 bg-blue-500/20 rounded-full blur-2xl"></div>
                    <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Inventory Value</p>
                    <h3 className="text-3xl font-black text-blue-400 mt-2">Rs {analytics.inventoryValue.toLocaleString()}</h3>
                    <p className="text-xs text-slate-400 mt-2">{medicines.length} Products • {analytics.totalStockUnits} Units</p>
                  </div>
                  <div className="p-6 rounded-3xl bg-white/5 backdrop-blur-xl border border-white/10 relative overflow-hidden">
                    <div className="absolute -right-6 -top-6 w-24 h-24 bg-rose-500/20 rounded-full blur-2xl"></div>
                    <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Stock & Expiry Alerts</p>
                    <h3 className="text-3xl font-black text-rose-400 mt-2">{lowStockAlerts.length + expiryAlerts.length}</h3>
                    <p className="text-xs text-slate-400 mt-2">{lowStockAlerts.length} Low Stock • {expiryAlerts.length} Expiring</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <div className="p-6 rounded-3xl bg-white/5 backdrop-blur-xl border border-white/10">
                    <h3 className="font-black text-lg mb-5">📈 Order Fulfillment Breakdown</h3>
                    <div className="space-y-4">
                      {[
                        { label: 'Pending Orders', count: analytics.pendingCount, color: 'from-amber-400 to-orange-500' },
                        { label: 'Shipped Orders', count: analytics.shippedCount, color: 'from-cyan-400 to-blue-500' },
                        { label: 'Delivered Orders', count: analytics.deliveredCount, color: 'from-emerald-400 to-teal-500' }
                      ].map(bar => {
                        const pct = orders.length ? Math.round((bar.count / orders.length) * 100) : 0
                        return (
                          <div key={bar.label}>
                            <div className="flex justify-between text-xs font-bold mb-1.5">
                              <span className="text-slate-300">{bar.label}</span>
                              <span className="text-white">{bar.count} ({pct}%)</span>
                            </div>
                            <div className="w-full h-3 bg-white/10 rounded-full overflow-hidden">
                              <div className={`h-full rounded-full bg-gradient-to-r ${bar.color} transition-all duration-700`} style={{ width: `${pct}%` }}></div>
                            </div>
                          </div>
                        )
                      })}
                    </div>
                  </div>

                  <div className="p-6 rounded-3xl bg-white/5 backdrop-blur-xl border border-white/10">
                    <h3 className="font-black text-lg mb-4">⚠️ Live Alerts & Attention Needed</h3>
                    {lowStockAlerts.length === 0 && expiryAlerts.length === 0 ? (
                      <div className="text-center py-8 text-emerald-400 font-bold text-sm">✅ All stock levels and expiry dates are healthy!</div>
                    ) : (
                      <div className="space-y-3 max-h-48 overflow-y-auto pr-1">
                        {lowStockAlerts.map(m => (
                          <div key={m._id} className="flex justify-between items-center p-3 rounded-2xl bg-rose-500/15 border border-rose-500/25 text-xs">
                            <span className="font-bold text-rose-200">🔻 Low Stock: {m.name}</span>
                            <span className="px-2.5 py-1 rounded-lg bg-rose-500/30 font-black text-rose-200">{m.stock} left</span>
                          </div>
                        ))}
                        {expiryAlerts.map(m => (
                          <div key={m._id} className="flex justify-between items-center p-3 rounded-2xl bg-amber-500/15 border border-amber-500/25 text-xs">
                            <span className="font-bold text-amber-200">⏳ Expiring Soon: {m.name}</span>
                            <span className="px-2.5 py-1 rounded-lg bg-amber-500/30 font-black text-amber-200">{new Date(m.expiryDate).toLocaleDateString()}</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                <div className="p-6 rounded-3xl bg-white/5 backdrop-blur-xl border border-white/10">
                  <div className="flex justify-between items-center mb-4">
                    <h3 className="font-black text-lg">🕒 Recent Orders</h3>
                    <button onClick={() => setAdminTab('orders')} className="text-xs font-bold text-emerald-400 hover:underline">View All →</button>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                      <thead>
                        <tr className="text-slate-400 text-xs uppercase border-b border-white/10">
                          <th className="py-3">Customer</th>
                          <th className="py-3">Items</th>
                          <th className="py-3">Bill</th>
                          <th className="py-3">Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-white/5">
                        {orders.slice(0, 5).map(o => (
                          <tr key={o._id}>
                            <td className="py-3 font-bold">{o.customerName}</td>
                            <td className="py-3 text-slate-300 text-xs">{(o.items || []).length} item(s)</td>
                            <td className="py-3 font-black text-emerald-400">Rs {o.totalBill}</td>
                            <td className="py-3">
                              <span className={`px-2.5 py-1 rounded-full text-xs font-bold ${o.status === 'Delivered' ? 'bg-emerald-500/20 text-emerald-300' : o.status === 'Shipped' ? 'bg-cyan-500/20 text-cyan-300' : 'bg-amber-500/20 text-amber-300'}`}>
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

            {adminTab === 'orders' && (
              <div className="p-6 rounded-3xl bg-white/5 backdrop-blur-xl border border-white/10">
                <div className="flex flex-wrap gap-3 justify-between items-center mb-6">
                  <input
                    type="text"
                    value={orderSearch}
                    onChange={e => setOrderSearch(e.target.value)}
                    placeholder="Search customer name or phone..."
                    className="px-4 py-2.5 rounded-xl bg-white/10 border border-white/15 text-sm outline-none focus:ring-2 focus:ring-emerald-400 w-full sm:w-72"
                  />
                  <div className="flex gap-2">
                    {['All', 'Pending', 'Shipped', 'Delivered'].map(st => (
                      <button
                        key={st}
                        onClick={() => setOrderStatusFilter(st)}
                        className={`px-3.5 py-2 rounded-xl text-xs font-bold transition ${orderStatusFilter === st ? 'bg-emerald-500 text-slate-950' : 'bg-white/10 hover:bg-white/20 text-slate-300'}`}
                      >
                        {st}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse min-w-[750px]">
                    <thead>
                      <tr className="text-slate-400 text-xs uppercase border-b border-white/10">
                        <th className="p-3">Customer</th>
                        <th className="p-3">Items</th>
                        <th className="p-3">Prescription</th>
                        <th className="p-3">Bill & Payment</th>
                        <th className="p-3 text-center">Status & Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/10 text-sm">
                      {filteredOrders.map(order => (
                        <tr key={order._id} className="hover:bg-white/5 transition">
                          <td className="p-3">
                            <p className="font-bold">{order.customerName}</p>
                            <p className="text-xs text-slate-400">{order.phone}<br />{order.address}</p>
                          </td>
                          <td className="p-3 text-xs text-slate-300">
                            {(order.items || []).map(i => <div key={i._id}>• {i.name} (x{i.cartQuantity})</div>)}
                          </td>
                          <td className="p-3">
                            {order.prescriptionUrl ? (
                              <a href={order.prescriptionUrl} target="_blank" rel="noopener noreferrer" className="inline-block bg-emerald-500/20 text-emerald-300 hover:bg-emerald-500/30 font-bold px-3 py-1.5 rounded-xl text-xs border border-emerald-500/30">
                                📄 View Parchi
                              </a>
                            ) : (
                              <span className="text-xs text-slate-500 italic">No Parchi</span>
                            )}
                          </td>
                          <td className="p-3">
                            <p className="font-black text-emerald-400">Rs {order.totalBill}</p>
                            <span className="text-[11px] text-slate-400">{order.paymentMethod}</span>
                            {order.transactionId && <div className="text-[10px] font-mono text-amber-300">TID: {order.transactionId}</div>}
                          </td>
                          <td className="p-3 text-center">
                            <select value={order.status} onChange={(e) => updateOrderStatus(order._id, e.target.value)} className="w-full mb-2 bg-slate-800 border border-white/15 p-2 rounded-xl font-bold text-xs outline-none cursor-pointer">
                              <option value="Pending">Pending</option>
                              <option value="Shipped">Shipped</option>
                              <option value="Delivered">Delivered</option>
                            </select>
                            <div className="flex gap-2">
                              <button onClick={() => sendWhatsApp(order)} className="flex-1 bg-emerald-500/80 hover:bg-emerald-500 text-white py-1.5 rounded-xl text-xs font-bold">WhatsApp</button>
                              <button onClick={() => sendSMS(order)} className="flex-1 bg-blue-500/80 hover:bg-blue-500 text-white py-1.5 rounded-xl text-xs font-bold">SMS</button>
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
              <div className="p-6 rounded-3xl bg-white/5 backdrop-blur-xl border border-white/10">
                <div className="flex flex-wrap justify-between items-center gap-3 mb-6">
                  <input
                    type="text"
                    value={invSearch}
                    onChange={e => setInvSearch(e.target.value)}
                    placeholder="Search inventory..."
                    className="px-4 py-2.5 rounded-xl bg-white/10 border border-white/15 text-sm outline-none focus:ring-2 focus:ring-emerald-400 w-full sm:w-72"
                  />
                  <button onClick={() => setAdminTab('add')} className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-cyan-600 font-bold text-xs shadow-lg">+ Add Medicine</button>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="text-slate-400 text-xs uppercase border-b border-white/10">
                        <th className="p-3">Medicine</th>
                        <th className="p-3">Price</th>
                        <th className="p-3">Stock</th>
                        <th className="p-3">Expiry</th>
                        <th className="p-3">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/10 text-sm">
                      {filteredInventory.map(med => (
                        <tr key={med._id} className="hover:bg-white/5 transition">
                          <td className="p-3 flex items-center gap-3">
                            <img src={med.imageUrl || FALLBACK_IMG} alt={med.name} className="w-11 h-11 object-contain bg-white/10 rounded-xl p-1" />
                            <div>
                              <p className="font-bold">{med.name}</p>
                              <p className="text-xs text-slate-400">{med.formula}</p>
                            </div>
                          </td>
                          <td className="p-3 font-black text-emerald-400">Rs {med.price}</td>
                          <td className="p-3">
                            <span className={`px-2.5 py-1 rounded-lg text-xs font-black ${med.stock < 10 ? 'bg-rose-500/20 text-rose-300' : 'bg-emerald-500/20 text-emerald-300'}`}>
                              {med.stock} units
                            </span>
                          </td>
                          <td className="p-3 text-xs text-slate-400">{med.expiryDate || '—'}</td>
                          <td className="p-3 flex gap-2">
                            <button onClick={() => setEditingMed(med)} className="bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 px-3 py-1.5 rounded-xl text-xs font-bold">Edit</button>
                            <button onClick={() => handleDeleteMedicine(med._id)} className="bg-rose-500/20 hover:bg-rose-500/30 text-rose-300 px-3 py-1.5 rounded-xl text-xs font-bold">Delete</button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {adminTab === 'add' && (
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2 p-6 md:p-8 rounded-3xl bg-white/5 backdrop-blur-xl border border-white/10">
                  <form onSubmit={handleAddMedicine} className="space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-bold uppercase mb-1 text-slate-400">Medicine Name</label>
                        <input type="text" required value={newMed.name} onChange={(e) => setNewMed({ ...newMed, name: e.target.value })} className="w-full border border-white/15 p-3 rounded-xl bg-white/5 outline-none focus:ring-2 focus:ring-emerald-400" />
                      </div>
                      <div>
                        <label className="block text-xs font-bold uppercase mb-1 text-slate-400">Formula</label>
                        <input type="text" required value={newMed.formula} onChange={(e) => setNewMed({ ...newMed, formula: e.target.value })} className="w-full border border-white/15 p-3 rounded-xl bg-white/5 outline-none focus:ring-2 focus:ring-emerald-400" />
                      </div>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      <div>
                        <label className="block text-xs font-bold uppercase mb-1 text-slate-400">Price (Rs)</label>
                        <input type="number" required value={newMed.price} onChange={(e) => setNewMed({ ...newMed, price: e.target.value })} className="w-full border border-white/15 p-3 rounded-xl bg-white/5 outline-none focus:ring-2 focus:ring-emerald-400" />
                      </div>
                      <div>
                        <label className="block text-xs font-bold uppercase mb-1 text-slate-400">Stock</label>
                        <input type="number" required value={newMed.stock} onChange={(e) => setNewMed({ ...newMed, stock: e.target.value })} className="w-full border border-white/15 p-3 rounded-xl bg-white/5 outline-none focus:ring-2 focus:ring-emerald-400" />
                      </div>
                      <div>
                        <label className="block text-xs font-bold uppercase mb-1 text-slate-400">Expiry Date</label>
                        <input type="date" required value={newMed.expiryDate} onChange={(e) => setNewMed({ ...newMed, expiryDate: e.target.value })} className="w-full border border-white/15 p-3 rounded-xl bg-white/5 outline-none focus:ring-2 focus:ring-emerald-400" />
                      </div>
                    </div>
                    <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 space-y-2">
                      <label className="block text-xs font-black text-emerald-300 uppercase">Product Image</label>
                      <input type="text" placeholder="Image URL (optional)" value={newMed.imageUrl} onChange={(e) => setNewMed({ ...newMed, imageUrl: e.target.value })} className="w-full border border-white/15 p-2.5 rounded-xl bg-white/5 text-xs outline-none" />
                      <div className="text-center text-[10px] font-bold text-emerald-300/70">OR UPLOAD FILE (CLOUDINARY)</div>
                      <input type="file" id="fileInput" accept="image/*" onChange={(e) => setNewMed({ ...newMed, imageFile: e.target.files[0] })} className="w-full text-xs bg-white/5 p-2 rounded-xl border border-white/15" />
                    </div>
                    <button type="submit" className="w-full bg-gradient-to-r from-emerald-500 to-cyan-600 hover:from-emerald-600 hover:to-cyan-700 text-white font-black py-4 rounded-2xl shadow-xl transition">
                      Save to Inventory
                    </button>
                  </form>
                </div>

                <div className="p-6 rounded-3xl bg-white/5 backdrop-blur-xl border border-white/10 h-fit">
                  <p className="text-xs font-bold uppercase text-emerald-400 tracking-wider mb-4">✨ Live Store Preview</p>
                  <div className="rounded-2xl bg-slate-900 border border-white/10 overflow-hidden">
                    <div className="h-40 bg-white/5 p-4 flex justify-center items-center">
                      <img src={newMed.imageUrl || FALLBACK_IMG} alt="Preview" className="max-h-full object-contain" />
                    </div>
                    <div className="p-4">
                      <h4 className="font-extrabold text-base">{newMed.name || 'Medicine Name'}</h4>
                      <p className="text-xs text-slate-400">{newMed.formula || 'Formula / Composition'}</p>
                      <div className="mt-3 flex justify-between items-center">
                        <span className="font-black text-emerald-400 text-lg">Rs {newMed.price || '0'}</span>
                        <span className="text-xs bg-emerald-500/20 text-emerald-300 px-2 py-0.5 rounded-full font-bold">{newMed.stock || '0'} Left</span>
                      </div>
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
