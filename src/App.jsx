import { useState, useEffect, useMemo } from 'react'

const API_BASE = 'https://pharma-backend-pgj5.onrender.com/api'
const FALLBACK_IMG = 'https://images.unsplash.com/photo-1584308666744-24d5e4b6c310?auto=format&fit=crop&w=500&q=80'

const HERO_THEMES = [
  {
    bg: 'bg-[#063230]',
    accent: 'text-emerald-300',
    pill: 'bg-emerald-500/20 text-emerald-200 border-emerald-400/30',
    glow: 'bg-emerald-400/25',
    tag: 'Fast Pain & Fever Relief'
  },
  {
    bg: 'bg-[#0f2557]',
    accent: 'text-cyan-300',
    pill: 'bg-cyan-500/20 text-cyan-200 border-cyan-400/30',
    glow: 'bg-cyan-400/25',
    tag: '100% Authentic Healthcare'
  },
  {
    bg: 'bg-[#2e1065]',
    accent: 'text-violet-300',
    pill: 'bg-violet-500/20 text-violet-200 border-violet-400/30',
    glow: 'bg-violet-400/25',
    tag: 'Doctor Verified Stock'
  },
  {
    bg: 'bg-[#4c0519]',
    accent: 'text-rose-300',
    pill: 'bg-rose-500/20 text-rose-200 border-rose-400/30',
    glow: 'bg-rose-400/25',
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
    }, 5000)
    return () => clearInterval(timer)
  }, [currentView, featuredMeds.length])

  const activeHeroMed = featuredMeds[heroIndex % featuredMeds.length] || featuredMeds[0]
  const nextHeroMed = featuredMeds[(heroIndex + 1) % featuredMeds.length] || featuredMeds[0]
  const activeTheme = HERO_THEMES[heroIndex % HERO_THEMES.length]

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
                <input type="text" required value={editingMed.name} onChange={(e) => setEditingMed({ ...editingMed, name: e.target.value })} className="w-full border border-slate-700 p-2.5
