import { useState, useEffect, useMemo } from 'react'
import {
  Icon,
  API_BASE,
  FALLBACK_IMG,
  DEPARTMENTS,
  FAQS,
  classifyMedicine
} from './components/Icons'
import {
  OpeningDoorsSection,
  DepartmentsHoverSection,
  WorkflowProcessSection,
  OrderTrackerView,
  ConsultBookingView,
  HealthToolsView,
  CompareModal
} from './components/ExtraModules'
import AdminDashboard from './components/AdminDashboard'

const ROUTE_TO_HASH = {
  store: '#/store',
  track: '#/track',
  consult: '#/consult',
  tools: '#/tools',
  account: '#/account',
  cart: '#/cart',
  orderSuccess: '#/order-success',
  adminLogin: '#/admin-login',
  adminDashboard: '#/admin'
}

const HASH_TO_ROUTE = Object.fromEntries(
  Object.entries(ROUTE_TO_HASH).map(([k, v]) => [v, k])
)

const HERO_ACCENTS = [
  { accent: '#0f766e', bright: '#14b8a6', glow: 'rgba(20, 184, 166, 0.32)', tag: 'Fast Clinical Dispatch' },
  { accent: '#0369a1', bright: '#0ea5e9', glow: 'rgba(14, 165, 233, 0.32)', tag: 'Batch Verified Stock' },
  { accent: '#6d28d9', bright: '#8b5cf6', glow: 'rgba(139, 92, 246, 0.32)', tag: 'Pharmacist Approved' },
  { accent: '#b45309', bright: '#f59e0b', glow: 'rgba(245, 158, 11, 0.32)', tag: '24/7 Express Delivery' }
]

const readStorage = (key, fallback) => {
  try {
    const raw = localStorage.getItem(key)
    return raw ? JSON.parse(raw) : fallback
  } catch {
    return fallback
  }
}

function App() {
  const [currentView, setCurrentView] = useState(() => {
    const mapped = HASH_TO_ROUTE[window.location.hash]
    return mapped && mapped !== 'adminDashboard' ? mapped : 'store'
  })
  const [darkMode, setDarkMode] = useState(false)

  const [medicines, setMedicines] = useState([])
  const [orders, setOrders] = useState([])
  const [loadingMeds, setLoadingMeds] = useState(true)
  const [loadingOrders, setLoadingOrders] = useState(false)

  const [cart, setCart] = useState(() => readStorage('pc_cart', []))
  const [wishlist, setWishlist] = useState(() => readStorage('pc_wishlist', []))
  const [appointments, setAppointments] = useState(() => readStorage('pc_appointments', []))
  const [customerUser, setCustomerUser] = useState(() => readStorage('pc_customer', null))
  const [compareIds, setCompareIds] = useState([])
  const [showCompare, setShowCompare] = useState(false)

  const [heroIndex, setHeroIndex] = useState(0)
  const [heroPaused, setHeroPaused] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('All')
  const [sortBy, setSortBy] = useState('featured')
  const [inStockOnly, setInStockOnly] = useState(false)
  const [openFaq, setOpenFaq] = useState(0)
  const [selectedMed, setSelectedMed] = useState(null)

  const [isAdmin, setIsAdmin] = useState(false)
  const [loginData, setLoginData] = useState({ email: '', password: '' })
  const [accountForm, setAccountForm] = useState({ name: '', phone: '', address: '' })
  const [checkoutData, setCheckoutData] = useState({
    customerName: customerUser?.name || '',
    phone: customerUser?.phone || '',
    address: customerUser?.address || '',
    paymentMethod: 'COD',
    transactionId: '',
    prescriptionFile: null
  })
  const [orderConfirmation, setOrderConfirmation] = useState(null)
  const [toast, setToast] = useState(null)

  const showToast = (msg, type = 'success') => {
    setToast({ msg, type })
    setTimeout(() => setToast(null), 3200)
  }

  useEffect(() => { localStorage.setItem('pc_cart', JSON.stringify(cart)) }, [cart])
  useEffect(() => { localStorage.setItem('pc_wishlist', JSON.stringify(wishlist)) }, [wishlist])
  useEffect(() => { localStorage.setItem('pc_appointments', JSON.stringify(appointments)) }, [appointments])
  useEffect(() => {
    if (customerUser) {
      localStorage.setItem('pc_customer', JSON.stringify(customerUser))
      setCheckoutData((prev) => ({
        ...prev,
        customerName: prev.customerName || customerUser.name,
        phone: prev.phone || customerUser.phone,
        address: prev.address || customerUser.address
      }))
    } else {
      localStorage.removeItem('pc_customer')
    }
  }, [customerUser])

  const navigate = (view, scrollId = null) => {
    const targetView = view === 'catalog' ? 'store' : view
    if (targetView === 'adminDashboard' && !isAdmin) {
      setCurrentView('adminLogin')
      window.location.hash = ROUTE_TO_HASH.adminLogin
      return
    }
    setCurrentView(targetView)
    const nextHash = ROUTE_TO_HASH[targetView] || '#/store'
    if (window.location.hash !== nextHash) window.location.hash = nextHash

    setTimeout(() => {
      if (scrollId || view === 'catalog') {
        const el = document.getElementById(scrollId || 'catalog-section')
        if (el) el.scrollIntoView({ behavior: 'smooth' })
      } else {
        window.scrollTo({ top: 0, behavior: 'smooth' })
      }
    }, 60)
  }

  useEffect(() => {
    const onHashChange = () => {
      const mapped = HASH_TO_ROUTE[window.location.hash]
      if (!mapped) return
      if (mapped === 'adminDashboard' && !isAdmin) setCurrentView('adminLogin')
      else setCurrentView(mapped)
    }
    window.addEventListener('hashchange', onHashChange)
    return () => window.removeEventListener('hashchange', onHashChange)
  }, [isAdmin])

  const loadMedicines = async () => {
    setLoadingMeds(true)
    try {
      const res = await fetch(`${API_BASE}/medicines`)
      const data = await res.json()
      if (Array.isArray(data)) setMedicines(data)
    } catch (e) {
      console.error(e)
    } finally {
      setLoadingMeds(false)
    }
  }

  const loadOrders = async (silent = false) => {
    if (!silent) setLoadingOrders(true)
    try {
      const res = await fetch(`${API_BASE}/orders`)
      const data = await res.json()
      if (Array.isArray(data)) setOrders(data)
    } catch (e) {
      console.error(e)
    } finally {
      if (!silent) setLoadingOrders(false)
    }
  }

  useEffect(() => {
    loadMedicines()
    loadOrders(true)
  }, [])

  useEffect(() => {
    if (!isAdmin || currentView !== 'adminDashboard') return
    const interval = setInterval(() => loadOrders(true), 8000)
    return () => clearInterval(interval)
  }, [isAdmin, currentView])

  const storeMedicines = useMemo(() => {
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

  // Ensure at least 5 items for continuous 3D forward-coming queue
  const featuredMeds = useMemo(() => {
    const fallback = [
      { _id: 'demo1', name: 'Panadol Extra 500mg', formula: 'Paracetamol + Caffeine', price: 45, stock: 50, imageUrl: FALLBACK_IMG },
      { _id: 'demo2', name: 'Augmentin 625mg', formula: 'Co-Amoxiclav', price: 320, stock: 30, imageUrl: FALLBACK_IMG },
      { _id: 'demo3', name: 'Voltral 50mg', formula: 'Diclofenac Sodium', price: 180, stock: 63, imageUrl: FALLBACK_IMG },
      { _id: 'demo4', name: 'Rigix Syrup', formula: 'Cetirizine Dihydrochloride', price: 200, stock: 24, imageUrl: FALLBACK_IMG },
      { _id: 'demo5', name: 'Dermovate Cream', formula: 'Clobetasol Propionate', price: 199, stock: 39, imageUrl: FALLBACK_IMG }
    ]
    if (storeMedicines.length >= 5) return storeMedicines.slice(0, 6)
    if (storeMedicines.length > 0) {
      const arr = [...storeMedicines]
      let i = 0
      while (arr.length < 5) {
        arr.push({ ...storeMedicines[i % storeMedicines.length], _qKey: `q-${i}` })
        i++
      }
      return arr
    }
    return fallback
  }, [storeMedicines])

  // Fast, lively forward-moving queue (2.6s interval, pauses smoothly on hover)
  useEffect(() => {
    if (currentView !== 'store' || heroPaused || featuredMeds.length <= 1) return
    const t = setInterval(() => setHeroIndex((p) => (p + 1) % featuredMeds.length), 2600)
    return () => clearInterval(t)
  }, [currentView, heroPaused, featuredMeds.length])

  const filteredCatalog = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    const list = storeMedicines.filter((m) => {
      const matchesQ =
        !q ||
        (m.name || '').toLowerCase().includes(q) ||
        (m.formula || '').toLowerCase().includes(q) ||
        classifyMedicine(m).toLowerCase().includes(q)
      if (!matchesQ) return false
      if (selectedCategory !== 'All' && classifyMedicine(m) !== selectedCategory) return false
      if (inStockOnly && Number(m.stock) <= 0) return false
      return true
    })
    if (sortBy === 'priceAsc') return [...list].sort((a, b) => Number(a.price) - Number(b.price))
    if (sortBy === 'priceDesc') return [...list].sort((a, b) => Number(b.price) - Number(a.price))
    if (sortBy === 'nameAsc') return [...list].sort((a, b) => (a.name || '').localeCompare(b.name || ''))
    return list
  }, [storeMedicines, searchQuery, selectedCategory, inStockOnly, sortBy])

  const compareItems = useMemo(
    () => storeMedicines.filter((m) => compareIds.includes(m._id)),
    [storeMedicines, compareIds]
  )

  const wishlistedMeds = useMemo(
    () => storeMedicines.filter((m) => wishlist.includes(m._id)),
    [storeMedicines, wishlist]
  )

  const myOrders = useMemo(() => {
    if (!customerUser) return []
    const userPhone = (customerUser.phone || '').replace(/\D/g, '')
    const userName = (customerUser.name || '').trim().toLowerCase()
    return orders.filter((o) => {
      const oPhone = (o.phone || '').replace(/\D/g, '')
      const oName = (o.customerName || '').trim().toLowerCase()
      return (userPhone.length >= 6 && oPhone.includes(userPhone)) || (userName && oName === userName)
    })
  }, [orders, customerUser])

  const addToCart = (med) => {
    if (Number(med.stock) <= 0) return showToast('Out of stock', 'error')
    const existing = cart.find((i) => i._id === med._id)
    if (existing) {
      if (existing.cartQuantity < Number(med.stock)) {
        setCart(cart.map((i) => (i._id === med._id ? { ...i, cartQuantity: i.cartQuantity + 1 } : i)))
        showToast(`${med.name} quantity updated`)
      } else {
        showToast('Maximum available stock reached', 'error')
      }
    } else {
      setCart([...cart, { ...med, cartQuantity: 1 }])
      showToast(`${med.name} added to cart`)
    }
  }

  const updateCartQty = (id, delta) => {
    setCart((prev) =>
      prev
        .map((item) => {
          if (item._id !== id) return item
          const next = item.cartQuantity + delta
          if (next <= 0) return null
          if (next > Number(item.stock)) {
            showToast('Maximum available stock reached', 'error')
            return item
          }
          return { ...item, cartQuantity: next }
        })
        .filter(Boolean)
    )
  }

  const buyNow = (med) => {
    if (!cart.find((i) => i._id === med._id)) {
      setCart([...cart, { ...med, cartQuantity: 1 }])
    }
    setSelectedMed(null)
    navigate('cart')
  }

  const toggleWishlist = (med) => {
    setWishlist((prev) => {
      const exists = prev.includes(med._id)
      showToast(exists ? 'Removed from saved list' : `${med.name} saved to wishlist`)
      return exists ? prev.filter((id) => id !== med._id) : [...prev, med._id]
    })
  }

  const toggleCompare = (med) => {
    setCompareIds((prev) => {
      if (prev.includes(med._id)) return prev.filter((id) => id !== med._id)
      if (prev.length >= 3) {
        showToast('Compare up to 3 medicines at once', 'error')
        return prev
      }
      return [...prev, med._id]
    })
  }

  const reorderItems = (order) => {
    let added = 0
    const updatedCart = [...cart]
    ;(order.items || []).forEach((it) => {
      const liveMed = storeMedicines.find((m) => m._id === it._id || m.name === it.name)
      if (liveMed && Number(liveMed.stock) > 0) {
        const idx = updatedCart.findIndex((c) => c._id === liveMed._id)
        if (idx >= 0) updatedCart[idx].cartQuantity = Math.min(Number(liveMed.stock), updatedCart[idx].cartQuantity + 1)
        else updatedCart.push({ ...liveMed, cartQuantity: 1 })
        added++
      }
    })
    if (added > 0) {
      setCart(updatedCart)
      showToast(`${added} item(s) added from previous order`)
      navigate('cart')
    } else {
      showToast('Items from that order are currently out of stock', 'error')
    }
  }

  const cartSubTotal = cart.reduce((t, i) => t + Number(i.price) * i.cartQuantity, 0)
  const deliveryCharges = cartSubTotal > 0 && cartSubTotal < 1500 ? 250 : 0
  const cartTotal = cartSubTotal + deliveryCharges
  const cartCount = cart.reduce((s, i) => s + i.cartQuantity, 0)

  const handleCheckout = async (e) => {
    e.preventDefault()
    if (!cart.length) return showToast('Your cart is empty', 'error')
    if (checkoutData.paymentMethod === 'JazzCash' && checkoutData.transactionId.trim().length < 11) {
      return showToast('Please enter a valid 11-12 digit JazzCash TID', 'error')
    }

    const invoiceSnap = {
      orderId: `PC-${Math.floor(100000 + Math.random() * 900000)}`,
      customerName: checkoutData.customerName,
      phone: checkoutData.phone,
      address: checkoutData.address,
      paymentMethod: checkoutData.paymentMethod,
      transactionId: checkoutData.transactionId,
      subTotal: cartSubTotal,
      delivery: deliveryCharges,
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

    try {
      const res = await fetch(`${API_BASE}/orders`, { method: 'POST', body: fd })
      if (res.ok) {
        setOrderConfirmation(invoiceSnap)
        setCart([])
        setCheckoutData((prev) => ({ ...prev, transactionId: '', prescriptionFile: null }))
        showToast(`Order #${invoiceSnap.orderId} confirmed`)
        navigate('orderSuccess')
        loadMedicines()
        loadOrders(true)
      } else {
        showToast('Unable to place order right now', 'error')
      }
    } catch {
      showToast('Network error while placing order', 'error')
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
        setCurrentView('adminDashboard')
        window.location.hash = ROUTE_TO_HASH.adminDashboard
        loadOrders()
        showToast('Authenticated as Administrator')
      } else {
        showToast('Invalid Admin email or password', 'error')
      }
    } catch {
      showToast('Cannot connect to server', 'error')
    }
  }

  const handleUpdateOrderStatus = async (id, status) => {
    await fetch(`${API_BASE}/orders/status/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status })
    })
    loadOrders(true)
    showToast(`Order status updated to ${status}`)
  }

  const handleAddMedicine = async (med) => {
    const fd = new FormData()
    fd.append('name', med.name)
    fd.append('formula', med.formula)
    fd.append('price', med.price)
    fd.append('stock', med.stock)
    fd.append('expiryDate', med.expiryDate)
    fd.append('imageUrl', med.imageUrl || '')
    if (med.imageFile) fd.append('image', med.imageFile)
    const res = await fetch(`${API_BASE}/medicines`, { method: 'POST', body: fd })
    if (res.ok) {
      loadMedicines()
      showToast('Medicine added to inventory')
      return true
    }
    showToast('Failed to add medicine', 'error')
    return false
  }

  const handleUpdateMedicine = async (med) => {
    const fd = new FormData()
    fd.append('name', med.name)
    fd.append('formula', med.formula)
    fd.append('price', med.price)
    fd.append('stock', med.stock)
    fd.append('expiryDate', med.expiryDate || '')
    fd.append('imageUrl', med.imageUrl || '')
    if (med.imageFile) fd.append('image', med.imageFile)
    const res = await fetch(`${API_BASE}/medicines/${med._id}`, { method: 'PUT', body: fd })
    if (res.ok) {
      loadMedicines()
      showToast('Medicine record updated')
      return true
    }
    showToast('Failed to update medicine', 'error')
    return false
  }

  const handleDeleteMedicine = async (id) => {
    if (!window.confirm('Delete this medicine permanently?')) return
    await fetch(`${API_BASE}/medicines/${id}`, { method: 'DELETE' })
    loadMedicines()
    showToast('Medicine deleted')
  }

  const handleLoadSamples = async () => {
    if (!window.confirm('Load sample pharmacy products into database?')) return
    await fetch(`${API_BASE}/seed-medicines`)
    loadMedicines()
    showToast('Sample stock loaded')
  }

  const sendWhatsApp = (order) => {
    const items = (order.items || []).map((i) => `- ${i.name} (x${i.cartQuantity})`).join('\n')
    const msg = `PHARMACARE ORDER UPDATE\n\nAssalam o Alaikum ${order.customerName},\nYour order status is now: *${order.status}*\n\nItems:\n${items}\nTotal Bill: Rs ${order.totalBill}\n\nThank you for choosing PharmaCare.`
    let phone = (order.phone || '').replace(/\D/g, '')
    if (phone.startsWith('0')) phone = '92' + phone.substring(1)
    window.open(`https://wa.me/${phone}?text=${encodeURIComponent(msg)}`, '_blank')
  }

  const sendSMS = (order) => {
    const msg = `PharmaCare Update: Assalam o Alaikum ${order.customerName}, your order status is ${order.status}. Total Bill: Rs ${order.totalBill}.`
    window.location.href = `sms:${order.phone}?body=${encodeURIComponent(msg)}`
  }

  const handleBookAppointment = (booking) => {
    setAppointments((prev) => [booking, ...prev])
    showToast(`Consultation ${booking.id} scheduled`)
  }

  const handleUpdateAppointmentStatus = (id, status) => {
    setAppointments((prev) => prev.map((a) => (a.id === id ? { ...a, status } : a)))
    showToast(`Booking marked ${status}`)
  }

  const handleCustomerLogin = (e) => {
    e.preventDefault()
    const profile = {
      name: accountForm.name.trim(),
      phone: accountForm.phone.trim(),
      address: accountForm.address.trim()
    }
    setCustomerUser(profile)
    setCheckoutData((prev) => ({
      ...prev,
      customerName: profile.name,
      phone: profile.phone,
      address: profile.address
    }))
    loadOrders(true)
    showToast(`Signed in as ${profile.name}`)
  }

  // 3D Forward-Coming Queue Positioning (Ice Cream Style — glides smoothly toward viewer)
  const getHeroQueueStyle = (idx) => {
    const len = featuredMeds.length
    const offset = (idx - heroIndex + len) % len
    if (offset === 0) {
      return {
        transform: 'translate3d(-12px, 10px, 120px) scale(1.06) rotateY(-5deg)',
        opacity: 1,
        zIndex: 40,
        filter: 'blur(0px)'
      }
    }
    if (offset === 1) {
      return {
        transform: 'translate3d(135px, -16px, 20px) scale(0.82) rotateY(-14deg) rotateZ(4deg)',
        opacity: 0.88,
        zIndex: 30,
        filter: 'blur(0.4px)'
      }
    }
    if (offset === 2) {
      return {
        transform: 'translate3d(245px, -36px, -80px) scale(0.62) rotateY(-20deg) rotateZ(9deg)',
        opacity: 0.56,
        zIndex: 20,
        filter: 'blur(1px)'
      }
    }
    if (offset === 3) {
      return {
        transform: 'translate3d(320px, -52px, -160px) scale(0.44) rotateY(-24deg) rotateZ(13deg)',
        opacity: 0.24,
        zIndex: 10,
        filter: 'blur(1.8px)'
      }
    }
    if (offset === len - 1) {
      return {
        transform: 'translate3d(-230px, 38px, 260px) scale(1.32) rotateY(14deg) rotateZ(-9deg)',
        opacity: 0,
        zIndex: 50,
        pointerEvents: 'none',
        filter: 'blur(2px)'
      }
    }
    return {
      transform: 'translate3d(360px, -60px, -220px) scale(0.32) rotateY(-26deg)',
      opacity: 0,
      zIndex: 5,
      pointerEvents: 'none'
    }
  }

  if (currentView === 'adminDashboard' && isAdmin) {
    return (
      <>
        {toast && (
          <div className={`fixed top-5 right-5 z-[350] px-5 py-3 rounded-xl shadow-2xl text-white text-xs font-bold flex items-center gap-2 ${toast.type === 'success' ? 'bg-teal-600' : 'bg-rose-600'}`}>
            <Icon name={toast.type === 'success' ? 'check' : 'alert'} className="w-4 h-4" />
            <span>{toast.msg}</span>
          </div>
        )}
        <AdminDashboard
          medicines={medicines}
          orders={orders}
          appointments={appointments}
          loadingOrders={loadingOrders}
          onRefreshData={() => { loadMedicines(); loadOrders() }}
          onUpdateOrderStatus={handleUpdateOrderStatus}
          onSendWhatsApp={sendWhatsApp}
          onSendSMS={sendSMS}
          onAddMedicine={handleAddMedicine}
          onUpdateMedicine={handleUpdateMedicine}
          onDeleteMedicine={handleDeleteMedicine}
          onLoadSamples={handleLoadSamples}
          onUpdateAppointmentStatus={handleUpdateAppointmentStatus}
          onViewStore={() => navigate('store')}
          onLogout={() => { setIsAdmin(false); navigate('store'); showToast('Signed out of Admin Console') }}
        />
      </>
    )
  }

  const activeHeroMed = featuredMeds[heroIndex % featuredMeds.length] || featuredMeds[0]
  const activeHeroAccent = HERO_ACCENTS[heroIndex % HERO_ACCENTS.length]
  const pageBg = darkMode ? 'bg-slate-950 text-slate-100' : 'bg-[#f8fafc] text-slate-900'
  const surface = darkMode ? 'bg-slate-900 border-slate-800 text-slate-100' : 'bg-white border-slate-200 text-slate-900'
  const muted = darkMode ? 'text-slate-400' : 'text-slate-600'

  return (
    <div className={`min-h-screen font-sans transition-colors duration-300 overflow-x-hidden ${pageBg}`}>
      <style>{`
        @keyframes heroFloat {
          0%, 100% { transform: translateY(0px) rotate(-1.5deg); }
          50% { transform: translateY(-10px) rotate(1.5deg); }
        }
        .hero-prod-float {
          animation: heroFloat 3.6s ease-in-out infinite;
        }
        .hero-front-card:hover {
          box-shadow: 0 32px 64px -14px rgba(15, 118, 110, 0.45), 0 0 0 2px rgba(20, 184, 166, 0.75) !important;
        }
        .hero-front-card:hover .hero-prod-img {
          transform: scale(1.14) translateY(-6px) rotate(-3deg);
        }

        /* Premium 3D Medicine Catalog Card Hover Effects */
        .med-card-3d {
          position: relative;
          overflow: hidden;
          transform-style: preserve-3d;
          transition: transform 0.38s cubic-bezier(0.22, 1, 0.36, 1), box-shadow 0.38s ease, border-color 0.3s ease;
        }
        .med-card-3d::before {
          content: '';
          position: absolute;
          top: 0;
          left: -130%;
          width: 65%;
          height: 100%;
          background: linear-gradient(110deg, transparent 0%, rgba(20, 184, 166, 0.14) 50%, transparent 100%);
          transform: skewX(-22deg);
          transition: left 0.7s cubic-bezier(0.22, 1, 0.36, 1);
          pointer-events: none;
          z-index: 20;
        }
        .med-card-3d:hover::before {
          left: 155%;
        }
        .med-card-3d:hover {
          transform: translateY(-10px) scale(1.02) rotateX(3deg) rotateY(-2deg);
          border-color: #14b8a6;
          box-shadow: 0 26px 50px -16px rgba(15, 118, 110, 0.34), 0 0 0 1px rgba(20, 184, 166, 0.45);
        }
        .med-card-3d .med-img-wrap {
          transition: background-color 0.35s ease, border-color 0.35s ease, box-shadow 0.35s ease;
        }
        .med-card-3d:hover .med-img-wrap {
          border-color: rgba(20, 184, 166, 0.45);
          box-shadow: inset 0 0 24px rgba(20, 184, 166, 0.14);
        }
        .med-card-3d .med-img-pop {
          transition: transform 0.45s cubic-bezier(0.22, 1, 0.36, 1), filter 0.35s ease;
        }
        .med-card-3d:hover .med-img-pop {
          transform: scale(1.18) translateY(-5px) rotate(-4deg);
          filter: drop-shadow(0 16px 18px rgba(15, 23, 42, 0.24));
        }
        .med-card-3d .med-quick-pill {
          opacity: 0;
          transform: translateY(10px);
          transition: all 0.32s cubic-bezier(0.22, 1, 0.36, 1);
        }
        .med-card-3d:hover .med-quick-pill {
          opacity: 1;
          transform: translateY(0px);
        }

        @media print {
          body * { visibility: hidden; }
          #printable-invoice, #printable-invoice * { visibility: visible; }
          #printable-invoice { position: absolute; left: 0; top: 0; width: 100%; border: none !important; box-shadow: none !important; }
          .no-print { display: none !important; }
        }
      `}</style>

      {/* Toast Notification */}
      {toast && (
        <div className={`fixed top-5 right-5 z-[350] px-5 py-3 rounded-xl shadow-2xl text-white text-xs font-bold flex items-center gap-2 no-print ${toast.type === 'success' ? 'bg-teal-700' : 'bg-rose-600'}`}>
          <Icon name={toast.type === 'success' ? 'check' : 'alert'} className="w-4 h-4" />
          <span>{toast.msg}</span>
        </div>
      )}

      {/* Side-by-Side Medicine Compare Modal */}
      {showCompare && (
        <CompareModal
          darkMode={darkMode}
          items={compareItems}
          onClose={() => setShowCompare(false)}
          onRemove={(id) => setCompareIds((prev) => prev.filter((x) => x !== id))}
          onAddToCart={addToCart}
        />
      )}

      {/* Quick View Modal */}
      {selectedMed && (
        <div className="fixed inset-0 bg-slate-950/75 backdrop-blur-sm z-[250] flex items-center justify-center p-4 no-print" onClick={() => setSelectedMed(null)}>
          <div className={`w-full max-w-3xl rounded-3xl border shadow-2xl overflow-hidden flex flex-col md:flex-row relative ${surface}`} onClick={(e) => e.stopPropagation()}>
            <button onClick={() => setSelectedMed(null)} className="absolute top-4 right-4 z-10 w-9 h-9 rounded-full bg-slate-500/15 hover:bg-rose-500/20 hover:text-rose-500 flex items-center justify-center cursor-pointer">
              <Icon name="close" className="w-4 h-4" />
            </button>
            <div className="md:w-1/2 bg-slate-100 p-8 flex items-center justify-center">
              <img src={selectedMed.imageUrl || FALLBACK_IMG} onError={(e) => { e.currentTarget.src = FALLBACK_IMG }} alt={selectedMed.name} className="max-h-64 object-contain hero-prod-float drop-shadow-xl" />
            </div>
            <div className="md:w-1/2 p-7 flex flex-col justify-center">
              <span className="text-[11px] font-bold uppercase tracking-widest text-teal-600">{classifyMedicine(selectedMed)}</span>
              <h2 className="text-2xl font-black mt-1">{selectedMed.name}</h2>
              <p className={`text-xs mt-1 mb-4 ${muted}`}>Composition: <span className="font-semibold">{selectedMed.formula}</span></p>
              <div className={`p-4 rounded-2xl border mb-5 ${darkMode ? 'bg-slate-950 border-slate-800' : 'bg-teal-50/70 border-teal-100'}`}>
                <span className="text-3xl font-black text-teal-600">Rs {selectedMed.price}</span>
                <p className="text-[11px] opacity-75 mt-1">Batch verified • Genuine distributor supply</p>
              </div>
              <div className="flex items-center justify-between text-xs mb-6">
                <span className={`px-3 py-1 rounded-full font-bold ${Number(selectedMed.stock) > 0 ? 'bg-emerald-500/15 text-emerald-600' : 'bg-rose-500/15 text-rose-600'}`}>
                  {Number(selectedMed.stock) > 0 ? `${selectedMed.stock} Units Available` : 'Out of Stock'}
                </span>
                {selectedMed.expiryDate && <span className={muted}>Exp: {selectedMed.expiryDate}</span>}
              </div>
              <div className="flex gap-2.5 mt-auto">
                <button onClick={() => addToCart(selectedMed)} disabled={Number(selectedMed.stock) <= 0} className="flex-1 py-3 rounded-xl bg-slate-900 hover:bg-slate-800 dark:bg-slate-800 dark:hover:bg-slate-700 text-white text-xs font-bold disabled:opacity-40 cursor-pointer">
                  Add to Cart
                </button>
                <button onClick={() => buyNow(selectedMed)} disabled={Number(selectedMed.stock) <= 0} className="flex-1 py-3 rounded-xl bg-teal-700 hover:bg-teal-800 text-white text-xs font-bold disabled:opacity-40 cursor-pointer">
                  Buy Now
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ==================== CLEAN CLINICAL HEADER & NAVIGATION ==================== */}
      <header className={`sticky top-0 z-50 border-b backdrop-blur-xl no-print ${darkMode ? 'bg-slate-950/85 border-slate-800' : 'bg-white/90 border-slate-200'}`}>
        <div className="max-w-7xl mx-auto px-4 md:px-6 h-16 flex items-center justify-between gap-4">
          <button onClick={() => navigate('store')} className="flex items-center gap-2.5 cursor-pointer shrink-0">
            <div className="w-9 h-9 rounded-xl bg-teal-700 text-white flex items-center justify-center shadow-sm">
              <Icon name="brand" className="w-5 h-5" />
            </div>
            <div className="text-left">
              <span className="block font-black text-base tracking-tight leading-none">
                PHARMA<span className="text-teal-600">CARE</span>
              </span>
              <span className="block text-[10px] font-semibold uppercase tracking-widest opacity-55">
                Digital Pharmacy
              </span>
            </div>
          </button>

          <nav className="hidden lg:flex items-center gap-1">
            {[
              { id: 'store', label: 'Pharmacy Store' },
              { id: 'track', label: 'Track Order' },
              { id: 'consult', label: 'Book Pharmacist' },
              { id: 'tools', label: 'Health Tools' },
              { id: 'account', label: customerUser ? customerUser.name.split(' ')[0] : 'My Account' }
            ].map((item) => (
              <button
                key={item.id}
                onClick={() => navigate(item.id)}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold transition cursor-pointer ${
                  currentView === item.id
                    ? 'bg-teal-700 text-white'
                    : darkMode ? 'text-slate-300 hover:bg-slate-800' : 'text-slate-700 hover:bg-slate-100'
                }`}
              >
                {item.label}
              </button>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setDarkMode(!darkMode)}
              className={`w-9 h-9 rounded-xl border flex items-center justify-center cursor-pointer transition ${darkMode ? 'border-slate-700 hover:bg-slate-800' : 'border-slate-200 hover:bg-slate-100'}`}
              title="Toggle Theme"
            >
              <Icon name={darkMode ? 'sun' : 'moon'} className="w-4 h-4" />
            </button>

            <button
              onClick={() => navigate('cart')}
              className="px-3.5 py-2 rounded-xl bg-teal-700 hover:bg-teal-800 text-white text-xs font-bold flex items-center gap-2 shadow-sm cursor-pointer transition"
            >
              <Icon name="cart" className="w-4 h-4" />
              <span className="hidden sm:inline">Cart</span>
              <span className="px-1.5 py-0.5 rounded-md bg-white text-teal-800 text-[11px] font-black">
                {cartCount}
              </span>
            </button>

            <button
              onClick={() => navigate(isAdmin ? 'adminDashboard' : 'adminLogin')}
              className={`px-3.5 py-2 rounded-xl border text-xs font-bold flex items-center gap-1.5 cursor-pointer transition ${darkMode ? 'border-slate-700 hover:bg-slate-800' : 'border-slate-300 hover:bg-slate-100'}`}
            >
              <Icon name="lock" className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Admin</span>
            </button>
          </div>
        </div>

        <div className="lg:hidden flex items-center gap-1.5 px-4 pb-2.5 overflow-x-auto">
          {[
            { id: 'store', label: 'Store' },
            { id: 'track', label: 'Track' },
            { id: 'consult', label: 'Pharmacist' },
            { id: 'tools', label: 'Health Tools' },
            { id: 'account', label: 'Account' }
          ].map((item) => (
            <button
              key={item.id}
              onClick={() => navigate(item.id)}
              className={`px-3 py-1.5 rounded-lg text-[11px] font-bold whitespace-nowrap cursor-pointer ${
                currentView === item.id
                  ? 'bg-teal-700 text-white'
                  : darkMode ? 'bg-slate-900 text-slate-300' : 'bg-slate-100 text-slate-700'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </header>

      {/* ==================== VIEW 1: MAIN STOREFRONT ==================== */}
      {currentView === 'store' && (
        <main>
          {/* 3D FORWARD-COMING MEDICINE QUEUE HERO SECTION */}
          <section className={`relative border-b overflow-hidden ${darkMode ? 'bg-slate-900/70 border-slate-800' : 'bg-white border-slate-200'}`}>
            {/* Smooth Color-Morphing Ambient Glow */}
            <div
              className="absolute -top-20 right-[10%] w-[460px] h-[460px] rounded-full blur-[120px] pointer-events-none transition-colors duration-700"
              style={{ backgroundColor: activeHeroAccent.glow }}
            />

            <div className="max-w-7xl mx-auto px-4 md:px-6 py-12 md:py-16 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center relative z-10">
              <div className="lg:col-span-6 space-y-6">
                <div
                  className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border text-xs font-bold uppercase tracking-wider transition-colors duration-500"
                  style={{
                    borderColor: `${activeHeroAccent.bright}55`,
                    backgroundColor: `${activeHeroAccent.bright}18`,
                    color: activeHeroAccent.accent
                  }}
                >
                  <Icon name="shield" className="w-3.5 h-3.5" />
                  <span>{activeHeroAccent.tag}</span>
                </div>

                <h1 className="text-4xl md:text-6xl font-black tracking-tight leading-[1.05]">
                  Clinical Precision in{' '}
                  <span style={{ color: activeHeroAccent.bright }} className="transition-colors duration-500">
                    Every Dose.
                  </span>
                </h1>

                <p className={`text-sm md:text-base max-w-xl leading-relaxed ${muted}`}>
                  Watch verified medicines glide straight into focus. Order authentic stock online, upload doctor prescriptions securely, compare formulas side by side, and track live delivery.
                </p>

                <div className="flex flex-wrap gap-3">
                  <button
                    onClick={() => navigate('catalog')}
                    className="px-6 py-3.5 rounded-2xl bg-teal-700 hover:bg-teal-800 text-white font-bold text-sm shadow-md inline-flex items-center gap-2 cursor-pointer transition hover:-translate-y-0.5"
                  >
                    <span>Explore Medicines</span>
                    <Icon name="arrowRight" className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => navigate('consult')}
                    className={`px-6 py-3.5 rounded-2xl border font-bold text-sm inline-flex items-center gap-2 cursor-pointer transition hover:-translate-y-0.5 ${darkMode ? 'border-slate-700 hover:bg-slate-800' : 'border-slate-300 hover:bg-slate-50'}`}
                  >
                    <Icon name="calendar" className="w-4 h-4 text-teal-600" />
                    <span>Book Pharmacist</span>
                  </button>
                  <button
                    onClick={() => navigate('track')}
                    className={`px-5 py-3.5 rounded-2xl border font-bold text-sm inline-flex items-center gap-2 cursor-pointer transition hover:-translate-y-0.5 ${darkMode ? 'border-slate-700 hover:bg-slate-800' : 'border-slate-300 hover:bg-slate-50'}`}
                  >
                    <Icon name="truck" className="w-4 h-4 text-sky-600" />
                    <span>Track Order</span>
                  </button>
                </div>

                <div className="grid grid-cols-3 gap-4 pt-4 max-w-md border-t border-slate-500/15 text-xs">
                  <div>
                    <p className="font-black text-base">100%</p>
                    <p className={muted}>Authentic Stock</p>
                  </div>
                  <div>
                    <p className="font-black text-base">Free</p>
                    <p className={muted}>Delivery &gt; Rs 1500</p>
                  </div>
                  <div>
                    <p className="font-black text-base">24/7</p>
                    <p className={muted}>Live Tracking</p>
                  </div>
                </div>
              </div>

              {/* RIGHT: 3D FORWARD-GLIDING MEDICINE STAGE (No flat LCD box) */}
              <div
                className="lg:col-span-6 relative flex flex-col items-center justify-center"
                onMouseEnter={() => setHeroPaused(true)}
                onMouseLeave={() => setHeroPaused(false)}
              >
                <div
                  className="relative w-full h-[380px] flex items-center justify-center"
                  style={{ perspective: '1050px', transformStyle: 'preserve-3d' }}
                >
                  {/* Subtle Floor Depth Halo */}
                  <div
                    className="absolute bottom-6 left-1/2 -translate-x-1/2 w-72 h-14 rounded-full blur-2xl pointer-events-none transition-colors duration-700"
                    style={{ backgroundColor: activeHeroAccent.glow }}
                  />

                  {featuredMeds.map((med, idx) => {
                    const isFront = idx === heroIndex
                    const qStyle = getHeroQueueStyle(idx)
                    return (
                      <div
                        key={med._qKey || med._id || idx}
                        onClick={() =>
                          isFront
                            ? !String(med._id).startsWith('demo') && setSelectedMed(med)
                            : setHeroIndex(idx)
                        }
                        style={{
                          ...qStyle,
                          transition: 'all 0.68s cubic-bezier(0.22, 1, 0.36, 1)',
                          boxShadow: isFront
                            ? `0 28px 55px -16px rgba(15, 23, 42, 0.38), 0 0 0 1.5px ${activeHeroAccent.bright}88`
                            : '0 16px 32px -12px rgba(15, 23, 42, 0.25)'
                        }}
                        className={`absolute w-64 sm:w-72 rounded-[2rem] border p-5 cursor-pointer select-none ${
                          isFront ? 'hero-front-card' : ''
                        } ${
                          darkMode
                            ? 'bg-slate-900/95 border-slate-700 text-white'
                            : 'bg-white/95 border-slate-200 text-slate-900'
                        }`}
                      >
                        <div className="flex items-center justify-between mb-3">
                          <span
                            className="text-[10px] font-extrabold uppercase tracking-wider px-2.5 py-0.5 rounded-full"
                            style={{
                              backgroundColor: `${activeHeroAccent.bright}1f`,
                              color: activeHeroAccent.accent
                            }}
                          >
                            {classifyMedicine(med)}
                          </span>
                          <span className="text-[10px] font-bold text-emerald-600">
                            {med.stock > 0 ? `${med.stock} Left` : 'Out'}
                          </span>
                        </div>

                        <div className="h-44 rounded-2xl bg-slate-50 border border-slate-200/70 p-4 flex items-center justify-center relative overflow-hidden">
                          <img
                            src={med.imageUrl || FALLBACK_IMG}
                            onError={(e) => { e.currentTarget.src = FALLBACK_IMG }}
                            alt={med.name}
                            className={`hero-prod-img max-h-36 object-contain drop-shadow-[0_18px_18px_rgba(15,23,42,0.28)] transition-transform duration-500 ${
                              isFront ? 'hero-prod-float' : ''
                            }`}
                          />
                        </div>

                        <div className="mt-4 flex items-end justify-between gap-2">
                          <div className="min-w-0">
                            <h3 className="font-black text-base truncate">{med.name}</h3>
                            <p className={`text-[11px] truncate ${muted}`}>{med.formula}</p>
                          </div>
                          <span
                            className="px-3 py-1.5 rounded-xl text-white font-black text-xs shrink-0 shadow-sm"
                            style={{ backgroundColor: activeHeroAccent.accent }}
                          >
                            Rs {med.price}
                          </span>
                        </div>
                      </div>
                    )
                  })}
                </div>

                {/* Fast Carousel Controls */}
                <div className="flex items-center gap-3 mt-3 relative z-50">
                  <button
                    onClick={() => setHeroIndex((p) => (p - 1 + featuredMeds.length) % featuredMeds.length)}
                    className={`w-9 h-9 rounded-full border font-black text-xs flex items-center justify-center cursor-pointer transition hover:scale-110 ${surface}`}
                    title="Previous"
                  >
                    ←
                  </button>
                  <div className="flex gap-1.5">
                    {featuredMeds.map((m, i) => (
                      <button
                        key={m._qKey || m._id || i}
                        onClick={() => setHeroIndex(i)}
                        className="h-2 rounded-full transition-all cursor-pointer"
                        style={{
                          width: i === heroIndex ? '28px' : '8px',
                          backgroundColor: i === heroIndex ? activeHeroAccent.bright : '#94a3b866'
                        }}
                      />
                    ))}
                  </div>
                  <button
                    onClick={() => setHeroIndex((p) => (p + 1) % featuredMeds.length)}
                    className={`w-9 h-9 rounded-full border font-black text-xs flex items-center justify-center cursor-pointer transition hover:scale-110 ${surface}`}
                    title="Next"
                  >
                    →
                  </button>
                </div>
              </div>
            </div>
          </section>

          {/* Luxury 3D Double-Leaf Architectural Portal Doors */}
          <OpeningDoorsSection darkMode={darkMode} onNavigate={(target) => navigate(target)} />

          {/* Editorial Departments with Floating Hover Preview */}
          <DepartmentsHoverSection
            darkMode={darkMode}
            medicines={storeMedicines}
            onSelectCategory={(cat) => {
              setSelectedCategory(cat)
              navigate('catalog')
            }}
          />

          {/* Full Pharmacy Catalog with 3D Interactive Card Hover Effects */}
          <section id="catalog-section" className="max-w-7xl mx-auto px-4 md:px-6 py-16">
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-8">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.22em] text-teal-600">Live Inventory</p>
                <h2 className="text-3xl md:text-4xl font-black tracking-tight mt-1.5">Pharmacy Catalog</h2>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <div className="relative flex-1 sm:flex-none sm:w-64">
                  <Icon name="search" className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 opacity-50" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search medicine or formula..."
                    className={`w-full pl-10 pr-4 py-2.5 rounded-xl border text-xs font-medium outline-none focus:ring-2 focus:ring-teal-600 ${surface}`}
                  />
                </div>

                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className={`px-3.5 py-2.5 rounded-xl border text-xs font-bold outline-none cursor-pointer ${surface}`}
                >
                  <option value="featured">Sort: Featured</option>
                  <option value="priceAsc">Price: Low to High</option>
                  <option value="priceDesc">Price: High to Low</option>
                  <option value="nameAsc">Name: A to Z</option>
                </select>

                <button
                  onClick={() => setInStockOnly(!inStockOnly)}
                  className={`px-3.5 py-2.5 rounded-xl border text-xs font-bold cursor-pointer transition ${
                    inStockOnly ? 'bg-teal-700 text-white border-teal-700' : surface
                  }`}
                >
                  In Stock Only
                </button>
              </div>
            </div>

            <div className="flex items-center gap-2 overflow-x-auto pb-4 mb-6">
              {['All', ...DEPARTMENTS.map((d) => d.id)].map((cat) => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-4 py-2 rounded-full text-xs font-bold whitespace-nowrap border transition cursor-pointer ${
                    selectedCategory === cat
                      ? 'bg-slate-900 text-white border-slate-900 dark:bg-teal-600 dark:border-teal-600'
                      : `${surface} hover:border-teal-600`
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            {loadingMeds ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {[1, 2, 3, 4, 5, 6].map((n) => (
                  <div key={n} className={`h-52 rounded-3xl border p-5 animate-pulse ${surface}`} />
                ))}
              </div>
            ) : filteredCatalog.length === 0 ? (
              <div className={`rounded-3xl border p-12 text-center ${surface}`}>
                <Icon name="pill" className="w-8 h-8 mx-auto opacity-40 mb-3" />
                <p className="font-bold">No medicines match your current filter.</p>
                <button
                  onClick={() => { setSearchQuery(''); setSelectedCategory('All'); setInStockOnly(false) }}
                  className="mt-4 px-4 py-2 rounded-xl bg-teal-700 text-white text-xs font-bold cursor-pointer"
                >
                  Reset Filters
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6" style={{ perspective: '1200px' }}>
                {filteredCatalog.map((med) => {
                  const isSaved = wishlist.includes(med._id)
                  const isCompared = compareIds.includes(med._id)
                  return (
                    <div
                      key={med._id}
                      onClick={() => setSelectedMed(med)}
                      className={`med-card-3d group rounded-3xl border p-5 flex gap-4 cursor-pointer ${surface}`}
                    >
                      <div className="med-img-wrap w-28 h-36 sm:w-32 shrink-0 rounded-2xl bg-slate-100 border border-slate-200/80 p-3 flex items-center justify-center relative overflow-hidden">
                        <img
                          src={med.imageUrl || FALLBACK_IMG}
                          onError={(e) => { e.currentTarget.src = FALLBACK_IMG }}
                          alt={med.name}
                          className="med-img-pop max-h-full object-contain"
                        />
                        <span className="med-quick-pill absolute bottom-2 left-1/2 -translate-x-1/2 px-2.5 py-0.5 rounded-full bg-slate-900/90 text-white text-[9px] font-bold uppercase tracking-wider whitespace-nowrap shadow-md">
                          Quick View
                        </span>
                      </div>

                      <div className="flex-1 min-w-0 flex flex-col justify-between relative z-10">
                        <div>
                          <div className="flex items-center justify-between gap-2 mb-1">
                            <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full ${Number(med.stock) > 0 ? 'bg-emerald-500/15 text-emerald-600' : 'bg-rose-500/15 text-rose-600'}`}>
                              {Number(med.stock) > 0 ? `${med.stock} In Stock` : 'Out'}
                            </span>
                            <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
                              <button
                                onClick={() => toggleCompare(med)}
                                title="Compare Medicine"
                                className={`w-7 h-7 rounded-lg flex items-center justify-center border transition cursor-pointer hover:scale-110 ${
                                  isCompared ? 'bg-teal-700 text-white border-teal-700' : 'border-slate-500/20 opacity-60 hover:opacity-100 hover:border-teal-500'
                                }`}
                              >
                                <Icon name="compare" className="w-3.5 h-3.5" />
                              </button>
                              <button
                                onClick={() => toggleWishlist(med)}
                                title="Save to Wishlist"
                                className={`w-7 h-7 rounded-lg flex items-center justify-center border transition cursor-pointer hover:scale-110 ${
                                  isSaved ? 'bg-rose-500/15 text-rose-500 border-rose-500/30' : 'border-slate-500/20 opacity-60 hover:opacity-100 hover:border-rose-400'
                                }`}
                              >
                                <Icon name={isSaved ? 'heartFill' : 'heart'} className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>

                          <h3 className="font-black text-base truncate group-hover:text-teal-600 transition-colors">{med.name}</h3>
                          <p className={`text-xs truncate mt-0.5 ${muted}`}>{med.formula}</p>
                        </div>

                        <div className="mt-3">
                          <p className="text-xl font-black text-teal-600 mb-2.5">Rs {med.price}</p>
                          <div className="flex gap-2" onClick={(e) => e.stopPropagation()}>
                            <button
                              onClick={() => addToCart(med)}
                              disabled={Number(med.stock) <= 0}
                              className="flex-1 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 dark:bg-slate-800 dark:hover:bg-slate-700 text-white text-xs font-bold disabled:opacity-35 cursor-pointer transition active:scale-95"
                            >
                              Add Cart
                            </button>
                            <button
                              onClick={() => buyNow(med)}
                              disabled={Number(med.stock) <= 0}
                              className="flex-1 py-2 rounded-xl bg-teal-700 hover:bg-teal-600 text-white text-xs font-bold disabled:opacity-35 cursor-pointer transition active:scale-95 shadow-sm"
                            >
                              Buy Now
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </section>

          <WorkflowProcessSection
            darkMode={darkMode}
            totalMeds={storeMedicines.length}
            totalOrders={orders.length}
          />

          <section className="max-w-5xl mx-auto px-4 md:px-6 pb-20">
            <div className={`rounded-3xl border p-8 md:p-10 shadow-sm ${surface}`}>
              <p className="text-xs font-bold uppercase tracking-[0.22em] text-teal-600">Patient Support</p>
              <h2 className="text-2xl md:text-3xl font-black tracking-tight mt-1.5 mb-6">Frequently Asked Questions</h2>
              <div className="divide-y divide-slate-500/15">
                {FAQS.map((item, idx) => (
                  <div key={idx} className="py-4">
                    <button
                      onClick={() => setOpenFaq(openFaq === idx ? -1 : idx)}
                      className="w-full text-left font-bold text-sm md:text-base flex justify-between items-center gap-4 cursor-pointer"
                    >
                      <span>{item.q}</span>
                      <span className="text-teal-600 font-black text-lg">{openFaq === idx ? '−' : '+'}</span>
                    </button>
                    {openFaq === idx && <p className={`text-xs md:text-sm mt-2.5 leading-relaxed ${muted}`}>{item.a}</p>}
                  </div>
                ))}
              </div>
            </div>
          </section>
        </main>
      )}

      {/* ==================== VIEW 2: LIVE ORDER TRACKER ==================== */}
      {currentView === 'track' && (
        <OrderTrackerView
          darkMode={darkMode}
          orders={orders}
          onRefresh={() => loadOrders(true)}
          customerUser={customerUser}
        />
      )}

      {/* ==================== VIEW 3: BOOK A PHARMACIST ==================== */}
      {currentView === 'consult' && (
        <ConsultBookingView
          darkMode={darkMode}
          appointments={appointments}
          onBookAppointment={handleBookAppointment}
          customerUser={customerUser}
        />
      )}

      {/* ==================== VIEW 4: CLINICAL HEALTH TOOLS ==================== */}
      {currentView === 'tools' && (
        <HealthToolsView darkMode={darkMode} onNavigate={(v) => navigate(v)} />
      )}

      {/* ==================== VIEW 5: CUSTOMER ACCOUNT ==================== */}
      {currentView === 'account' && (
        <div className="max-w-6xl mx-auto px-4 md:px-6 py-12">
          {!customerUser ? (
            <div className={`max-w-md mx-auto rounded-3xl border p-8 shadow-sm ${surface}`}>
              <div className="w-12 h-12 rounded-2xl bg-teal-700 text-white flex items-center justify-center mb-4">
                <Icon name="user" className="w-6 h-6" />
              </div>
              <h1 className="text-2xl font-black">Customer Account</h1>
              <p className={`text-xs mt-1 mb-6 ${muted}`}>
                Sign in with your name and phone to save delivery address, view order history, and reorder in one click.
              </p>
              <form onSubmit={handleCustomerLogin} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold uppercase opacity-70 mb-1">Full Name</label>
                  <input type="text" required value={accountForm.name} onChange={(e) => setAccountForm({ ...accountForm, name: e.target.value })} placeholder="e.g. Hammad Fareed" className={`w-full p-3 rounded-xl border text-sm outline-none focus:ring-2 focus:ring-teal-600 ${darkMode ? 'bg-slate-950 border-slate-700' : 'bg-slate-50 border-slate-300'}`} />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase opacity-70 mb-1">Phone / WhatsApp</label>
                  <input type="text" required value={accountForm.phone} onChange={(e) => setAccountForm({ ...accountForm, phone: e.target.value })} placeholder="03xxxxxxxxx" className={`w-full p-3 rounded-xl border text-sm outline-none focus:ring-2 focus:ring-teal-600 ${darkMode ? 'bg-slate-950 border-slate-700' : 'bg-slate-50 border-slate-300'}`} />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase opacity-70 mb-1">Default Delivery Address</label>
                  <textarea rows="2" required value={accountForm.address} onChange={(e) => setAccountForm({ ...accountForm, address: e.target.value })} placeholder="House, street, city..." className={`w-full p-3 rounded-xl border text-sm outline-none focus:ring-2 focus:ring-teal-600 ${darkMode ? 'bg-slate-950 border-slate-700' : 'bg-slate-50 border-slate-300'}`} />
                </div>
                <button type="submit" className="w-full py-3.5 rounded-2xl bg-teal-700 hover:bg-teal-800 text-white font-bold text-sm cursor-pointer">
                  Save & Sign In
                </button>
              </form>
            </div>
          ) : (
            <div className="space-y-8">
              <div className={`rounded-3xl border p-6 md:p-8 flex flex-wrap justify-between items-center gap-4 ${surface}`}>
                <div className="flex items-center gap-4">
                  <div className="w-14 h-14 rounded-2xl bg-teal-700 text-white font-black text-xl flex items-center justify-center">
                    {customerUser.name.slice(0, 2).toUpperCase()}
                  </div>
                  <div>
                    <h1 className="text-2xl font-black">{customerUser.name}</h1>
                    <p className={`text-xs ${muted}`}>{customerUser.phone} • {customerUser.address}</p>
                  </div>
                </div>
                <button
                  onClick={() => { setCustomerUser(null); showToast('Signed out') }}
                  className="px-4 py-2 rounded-xl border border-rose-500/30 text-rose-600 text-xs font-bold hover:bg-rose-500/10 cursor-pointer"
                >
                  Sign Out
                </button>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                <div className={`lg:col-span-7 rounded-3xl border p-6 ${surface}`}>
                  <h2 className="text-lg font-black mb-4">My Order History ({myOrders.length})</h2>
                  {myOrders.length === 0 ? (
                    <p className={`text-xs py-6 ${muted}`}>No orders matched your account phone/name yet.</p>
                  ) : (
                    <div className="space-y-3">
                      {myOrders.map((o) => (
                        <div key={o._id} className={`p-4 rounded-2xl border flex flex-wrap justify-between items-center gap-3 ${darkMode ? 'bg-slate-950 border-slate-800' : 'bg-slate-50 border-slate-200'}`}>
                          <div>
                            <p className="text-xs font-mono opacity-60">#{String(o._id).slice(-6).toUpperCase()} • {o.status}</p>
                            <p className="font-bold text-sm mt-0.5">{(o.items || []).map((i) => `${i.name} ×${i.cartQuantity}`).join(', ')}</p>
                            <p className="text-xs font-black text-teal-600 mt-1">Rs {o.totalBill} ({o.paymentMethod})</p>
                          </div>
                          <button onClick={() => reorderItems(o)} className="px-4 py-2 rounded-xl bg-teal-700 hover:bg-teal-800 text-white text-xs font-bold cursor-pointer">
                            1-Click Reorder
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className={`lg:col-span-5 rounded-3xl border p-6 ${surface}`}>
                  <h2 className="text-lg font-black mb-4">Saved Wishlist ({wishlistedMeds.length})</h2>
                  {wishlistedMeds.length === 0 ? (
                    <p className={`text-xs py-6 ${muted}`}>Tap the heart icon on any medicine card to save it here.</p>
                  ) : (
                    <div className="space-y-3">
                      {wishlistedMeds.map((m) => (
                        <div key={m._id} className={`p-3 rounded-2xl border flex items-center justify-between gap-3 ${darkMode ? 'bg-slate-950 border-slate-800' : 'bg-slate-50 border-slate-200'}`}>
                          <div className="flex items-center gap-3 min-w-0">
                            <img src={m.imageUrl || FALLBACK_IMG} alt={m.name} className="w-11 h-11 object-contain bg-white rounded-xl p-1" />
                            <div className="min-w-0">
                              <p className="font-bold text-xs truncate">{m.name}</p>
                              <p className="text-xs font-black text-teal-600">Rs {m.price}</p>
                            </div>
                          </div>
                          <button onClick={() => addToCart(m)} className="px-3 py-1.5 rounded-lg bg-teal-700 text-white text-[11px] font-bold shrink-0 cursor-pointer">
                            Add Cart
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ==================== VIEW 6: CART & CHECKOUT ==================== */}
      {currentView === 'cart' && (
        <div className="max-w-7xl mx-auto px-4 md:px-6 py-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className={`lg:col-span-7 rounded-3xl border p-6 md:p-8 h-fit ${surface}`}>
              <h1 className="text-2xl font-black pb-4 mb-6 border-b border-slate-500/15">Shopping Cart ({cartCount})</h1>
              {cart.length === 0 ? (
                <div className="text-center py-12">
                  <Icon name="cart" className="w-10 h-10 mx-auto opacity-30 mb-3" />
                  <p className={`text-sm mb-4 ${muted}`}>Your cart is currently empty.</p>
                  <button onClick={() => navigate('catalog')} className="px-6 py-2.5 rounded-xl bg-teal-700 text-white text-xs font-bold cursor-pointer">
                    Browse Pharmacy
                  </button>
                </div>
              ) : (
                <div className="space-y-4">
                  {cart.map((item) => (
                    <div key={item._id} className="flex items-center justify-between gap-3 pb-4 border-b border-slate-500/15">
                      <div className="flex items-center gap-4 min-w-0">
                        <img src={item.imageUrl || FALLBACK_IMG} alt={item.name} className="w-14 h-14 object-contain bg-white rounded-xl p-1 border border-slate-200" />
                        <div className="min-w-0">
                          <h4 className="font-bold text-sm truncate">{item.name}</h4>
                          <p className={`text-xs ${muted}`}>Rs {item.price} each</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3 shrink-0">
                        <div className="flex items-center gap-2 bg-slate-500/10 rounded-xl px-2 py-1">
                          <button onClick={() => updateCartQty(item._id, -1)} className="w-6 h-6 font-black cursor-pointer">−</button>
                          <span className="text-xs font-bold w-5 text-center">{item.cartQuantity}</span>
                          <button onClick={() => updateCartQty(item._id, 1)} className="w-6 h-6 font-black cursor-pointer">+</button>
                        </div>
                        <span className="font-black text-sm text-teal-600 min-w-[68px] text-right">Rs {item.price * item.cartQuantity}</span>
                        <button onClick={() => setCart(cart.filter((i) => i._id !== item._id))} className="w-7 h-7 rounded-full bg-rose-500/15 text-rose-600 flex items-center justify-center cursor-pointer">
                          <Icon name="close" className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                  <div className="p-5 rounded-2xl bg-slate-500/5 space-y-2 text-sm mt-4">
                    <div className="flex justify-between"><span className={muted}>Subtotal</span><span className="font-bold">Rs {cartSubTotal}</span></div>
                    <div className="flex justify-between"><span className={muted}>Express Delivery (Free &gt; Rs 1500)</span><span className="font-bold">Rs {deliveryCharges}</span></div>
                    <div className="flex justify-between text-xl font-black pt-3 border-t border-slate-500/15">
                      <span>Total Payable</span><span className="text-teal-600">Rs {cartTotal}</span>
                    </div>
                  </div>
                </div>
              )}
            </div>

            <div className={`lg:col-span-5 rounded-3xl border border-t-4 border-t-teal-700 p-6 md:p-8 h-fit ${surface}`}>
              <h2 className="text-xl font-black pb-4 mb-5 border-b border-slate-500/15">Checkout & Prescription</h2>
              <form onSubmit={handleCheckout} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold uppercase opacity-70 mb-1">Full Name</label>
                  <input type="text" required value={checkoutData.customerName} onChange={(e) => setCheckoutData({ ...checkoutData, customerName: e.target.value })} className={`w-full p-3 rounded-xl border text-sm outline-none focus:ring-2 focus:ring-teal-600 ${darkMode ? 'bg-slate-950 border-slate-700' : 'bg-slate-50 border-slate-300'}`} />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase opacity-70 mb-1">Phone / WhatsApp</label>
                  <input type="text" required placeholder="03xxxxxxxxx" value={checkoutData.phone} onChange={(e) => setCheckoutData({ ...checkoutData, phone: e.target.value })} className={`w-full p-3 rounded-xl border text-sm outline-none focus:ring-2 focus:ring-teal-600 ${darkMode ? 'bg-slate-950 border-slate-700' : 'bg-slate-50 border-slate-300'}`} />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase opacity-70 mb-1">Delivery Address</label>
                  <textarea rows="2" required value={checkoutData.address} onChange={(e) => setCheckoutData({ ...checkoutData, address: e.target.value })} className={`w-full p-3 rounded-xl border text-sm outline-none focus:ring-2 focus:ring-teal-600 ${darkMode ? 'bg-slate-950 border-slate-700' : 'bg-slate-50 border-slate-300'}`} />
                </div>

                <div className={`p-4 rounded-2xl border ${darkMode ? 'bg-slate-950 border-slate-800' : 'bg-teal-50/70 border-teal-200'}`}>
                  <label className="block text-xs font-bold uppercase text-teal-700 mb-1.5">Doctor Prescription (Optional • Cloudinary)</label>
                  <input type="file" accept="image/*" onChange={(e) => setCheckoutData({ ...checkoutData, prescriptionFile: e.target.files[0] })} className="w-full text-xs file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:bg-teal-700 file:text-white file:font-bold cursor-pointer" />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase opacity-70 mb-1">Payment Method</label>
                  <select value={checkoutData.paymentMethod} onChange={(e) => setCheckoutData({ ...checkoutData, paymentMethod: e.target.value, transactionId: '' })} className={`w-full p-3 rounded-xl border text-sm font-bold outline-none ${darkMode ? 'bg-slate-950 border-slate-700' : 'bg-slate-50 border-slate-300'}`}>
                    <option value="COD">Cash on Delivery (COD)</option>
                    <option value="JazzCash">JazzCash Online Payment</option>
                  </select>
                  {checkoutData.paymentMethod === 'JazzCash' && (
                    <div className="mt-3 p-4 rounded-2xl bg-rose-50 border border-rose-200 text-slate-900">
                      <p className="text-xs font-bold text-rose-700 mb-1">Send Rs {cartTotal} to JazzCash Account:</p>
                      <div className="bg-white p-2 rounded-xl text-center font-mono font-black tracking-widest text-base border border-rose-200 mb-3">03095518882</div>
                      <label className="block text-[11px] font-bold uppercase mb-1">12-Digit Transaction ID (TID) *</label>
                      <input type="text" required placeholder="e.g. 012345678912" value={checkoutData.transactionId} onChange={(e) => setCheckoutData({ ...checkoutData, transactionId: e.target.value })} className="w-full p-2.5 rounded-xl border border-rose-300 bg-white text-center font-mono text-sm" />
                    </div>
                  )}
                </div>

                <button type="submit" disabled={!cart.length} className="w-full py-4 rounded-2xl bg-teal-700 hover:bg-teal-800 text-white font-bold text-sm shadow-lg disabled:opacity-40 cursor-pointer">
                  Confirm & Place Order
                </button>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* ==================== VIEW 7: ORDER SUCCESS & PRINTABLE PDF INVOICE ==================== */}
      {currentView === 'orderSuccess' && orderConfirmation && (
        <div className="max-w-2xl mx-auto px-4 py-12">
          <div id="printable-invoice" className={`rounded-3xl border shadow-xl overflow-hidden ${surface}`}>
            <div className="bg-teal-800 text-white p-8 flex flex-wrap justify-between items-center gap-4">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-widest text-teal-200">Official Pharmacy Invoice</p>
                <h1 className="text-2xl md:text-3xl font-black mt-1">Order Confirmed</h1>
                <p className="text-xs text-teal-100 mt-1">Thank you for choosing PharmaCare, {orderConfirmation.customerName}.</p>
              </div>
              <div className="text-right">
                <span className="inline-block px-3.5 py-1 rounded-full bg-white/15 font-mono text-xs font-bold">
                  #{orderConfirmation.orderId}
                </span>
                <p className="text-[11px] text-teal-200 mt-1">{orderConfirmation.date}</p>
              </div>
            </div>

            <div className="p-6 md:p-8 space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div className="p-4 rounded-2xl border border-slate-500/15">
                  <p className="uppercase font-bold opacity-60 mb-1">Billed To</p>
                  <p className="font-black text-sm">{orderConfirmation.customerName}</p>
                  <p className="opacity-75 mt-0.5">{orderConfirmation.phone}</p>
                  <p className="opacity-75">{orderConfirmation.address}</p>
                </div>
                <div className="p-4 rounded-2xl border border-slate-500/15">
                  <p className="uppercase font-bold opacity-60 mb-1">Payment & Status</p>
                  <p className="font-black text-sm text-teal-600">Status: Confirmed</p>
                  <p className="opacity-75 mt-0.5">Method: {orderConfirmation.paymentMethod}</p>
                  {orderConfirmation.transactionId && <p className="font-mono opacity-75">TID: {orderConfirmation.transactionId}</p>}
                </div>
              </div>

              <div className="rounded-2xl border border-slate-500/15 overflow-hidden">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="bg-slate-500/5 uppercase font-bold opacity-70">
                      <th className="p-3">Medicine</th>
                      <th className="p-3 text-center">Qty</th>
                      <th className="p-3 text-right">Subtotal</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-500/15">
                    {orderConfirmation.items.map((it) => (
                      <tr key={it._id}>
                        <td className="p-3 font-bold">{it.name}</td>
                        <td className="p-3 text-center">{it.cartQuantity} × Rs {it.price}</td>
                        <td className="p-3 text-right font-black">Rs {it.price * it.cartQuantity}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                <div className="p-4 bg-slate-500/5 border-t border-slate-500/15 space-y-1 text-xs">
                  <div className="flex justify-between"><span>Delivery Fee</span><span>Rs {orderConfirmation.delivery}</span></div>
                  <div className="flex justify-between text-base font-black pt-1">
                    <span>Total Payable</span><span className="text-teal-600">Rs {orderConfirmation.totalBill}</span>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap gap-3 no-print">
                <button onClick={() => window.print()} className="flex-1 py-3.5 rounded-2xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold flex items-center justify-center gap-2 cursor-pointer">
                  <Icon name="printer" className="w-4 h-4" />
                  <span>Print / Save PDF Invoice</span>
                </button>
                <button onClick={() => navigate('track')} className="flex-1 py-3.5 rounded-2xl bg-teal-700 hover:bg-teal-800 text-white text-xs font-bold cursor-pointer">
                  Track Live Status
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ==================== VIEW 8: ADMIN LOGIN ==================== */}
      {currentView === 'adminLogin' && (
        <div className="max-w-md mx-auto px-4 py-16">
          <div className={`rounded-3xl border p-8 shadow-xl ${surface}`}>
            <div className="w-12 h-12 rounded-2xl bg-teal-700 text-white flex items-center justify-center mb-4">
              <Icon name="lock" className="w-6 h-6" />
            </div>
            <h1 className="text-2xl font-black">Admin Console Login</h1>
            <p className={`text-xs mt-1 mb-6 ${muted}`}>Sign in to access live revenue analytics, orders, and inventory.</p>
            <form onSubmit={handleAdminLogin} className="space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase opacity-70 mb-1">Admin Email</label>
                <input type="email" required value={loginData.email} onChange={(e) => setLoginData({ ...loginData, email: e.target.value })} className={`w-full p-3.5 rounded-xl border text-sm outline-none focus:ring-2 focus:ring-teal-600 ${darkMode ? 'bg-slate-950 border-slate-700' : 'bg-slate-50 border-slate-300'}`} />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase opacity-70 mb-1">Password</label>
                <input type="password" required value={loginData.password} onChange={(e) => setLoginData({ ...loginData, password: e.target.value })} className={`w-full p-3.5 rounded-xl border text-sm outline-none focus:ring-2 focus:ring-teal-600 ${darkMode ? 'bg-slate-950 border-slate-700' : 'bg-slate-50 border-slate-300'}`} />
              </div>
              <button type="submit" className="w-full py-3.5 rounded-2xl bg-teal-700 hover:bg-teal-800 text-white font-bold text-sm shadow-md cursor-pointer">
                Access Admin Console
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Floating Bottom Compare Tray */}
      {compareItems.length > 0 && currentView === 'store' && (
        <div className="fixed bottom-5 left-1/2 -translate-x-1/2 z-[200] bg-slate-900 text-white px-5 py-3 rounded-2xl shadow-2xl border border-slate-700 flex items-center gap-4 no-print">
          <div className="flex items-center gap-2 text-xs font-bold">
            <Icon name="compare" className="w-4 h-4 text-teal-400" />
            <span>{compareItems.length} medicine(s) selected</span>
          </div>
          <button onClick={() => setShowCompare(true)} className="px-4 py-1.5 rounded-xl bg-teal-600 hover:bg-teal-500 text-xs font-bold cursor-pointer">
            Compare Now
          </button>
          <button onClick={() => setCompareIds([])} className="text-xs text-slate-400 hover:text-white cursor-pointer">
            Clear
          </button>
        </div>
      )}

      {/* Clean Footer */}
      <footer className="border-t border-slate-800 bg-slate-950 text-slate-300 py-10 px-6 no-print">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-4 text-center md:text-left">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-teal-700 text-white flex items-center justify-center">
              <Icon name="brand" className="w-4 h-4" />
            </div>
            <div>
              <p className="font-black text-sm text-white">PHARMACARE DIGITAL PHARMACY</p>
              <p className="text-[11px] text-slate-400">MERN Stack • Cloudinary Prescriptions • Real-Time Inventory</p>
            </div>
          </div>
          <p className="text-xs text-slate-500">© {new Date().getFullYear()} PharmaCare. All Rights Reserved.</p>
        </div>
      </footer>
    </div>
  )
}

export default App
