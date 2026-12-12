import { useState, useEffect, useMemo, useRef } from 'react'

const API_BASE = 'https://pharma-backend-pgj5.onrender.com/api'
const FALLBACK_IMG = 'https://images.unsplash.com/photo-1584308666744-24d5e4b6c310?auto=format&fit=crop&w=500&q=80'

const SEED_MEDICINES = [
  { _id: 'seed-1', name: 'Panadol 500mg', formula: 'Paracetamol', price: 40, stock: 50, expiryDate: '2027-12-31', imageUrl: FALLBACK_IMG },
  { _id: 'seed-2', name: 'Augmentin 625mg', formula: 'Co-Amoxiclav', price: 320, stock: 30, expiryDate: '2027-10-15', imageUrl: FALLBACK_IMG },
  { _id: 'seed-3', name: 'Risek 40mg', formula: 'Omeprazole', price: 290, stock: 40, expiryDate: '2027-11-20', imageUrl: FALLBACK_IMG },
  { _id: 'seed-4', name: 'Arinac Forte', formula: 'Ibuprofen + Pseudoephedrine', price: 185, stock: 25, expiryDate: '2027-08-10', imageUrl: FALLBACK_IMG },
  { _id: 'seed-5', name: 'Brufen 400mg', formula: 'Ibuprofen', price: 85, stock: 45, expiryDate: '2027-09-30', imageUrl: FALLBACK_IMG },
  { _id: 'seed-6', name: 'Rigix 10mg', formula: 'Cetirizine', price: 140, stock: 35, expiryDate: '2028-01-15', imageUrl: FALLBACK_IMG }
]

const SYMPTOM_GUIDES = [
  {
    id: 'fever',
    keys: ['fever', 'bukhar', 'temperature', 'chills', 'body ache', 'pain', 'dard', 'headache', 'sar dard', 'flu', 'nazla', 'zukam'],
    condition: 'Fever, Flu or General Body / Head Ache',
    advice: 'Stay well-hydrated with water and oral fluids, rest properly, and monitor body temperature regularly.',
    doctorNote: 'Consult a qualified doctor if fever is high, persists beyond 2-3 days, or appears with severe stiffness, rash, or confusion.',
    formulaHints: ['paracetamol', 'ibuprofen']
  },
  {
    id: 'acidity',
    keys: ['acidity', 'gas', 'heartburn', 'tezabiat', 'stomach', 'pet', 'ulcer', 'reflux', 'bloating', 'indigestion'],
    condition: 'Acid Reflux, Gas or Stomach Discomfort',
    advice: 'Avoid spicy, oily, and heavy late-night meals; eat smaller portions and remain upright after eating.',
    doctorNote: 'Seek medical evaluation if you have severe abdominal pain, persistent vomiting, trouble swallowing, or dark stools.',
    formulaHints: ['omeprazole', 'esomeprazole', 'antacid']
  },
  {
    id: 'allergy',
    keys: ['allergy', 'sneeze', 'chheenk', 'rash', 'khujli', 'itch', 'hive', 'runny nose', 'sinus'],
    condition: 'Allergic Rhinitis or Mild Skin Irritation',
    advice: 'Avoid known triggers such as dust, pollen, or irritants and keep skin clean and cool.',
    doctorNote: 'Get urgent medical care if there is swelling of the face, lips, or throat, or any difficulty breathing.',
    formulaHints: ['cetirizine', 'loratadine', 'fexofenadine']
  },
  {
    id: 'infection',
    keys: ['infection', 'throat', 'gala', 'cough', 'khansi', 'tooth', 'wound', 'pus', 'antibiotic'],
    condition: 'Throat, Cough or Possible Respiratory Symptoms',
    advice: 'Take warm fluids, rest your voice, and use warm saline gargles for throat comfort.',
    doctorNote: 'Only take antibiotics on a doctor’s prescription, and see a physician if symptoms persist or breathing feels labored.',
    formulaHints: ['amoxiclav', 'co-amoxiclav', 'azithromycin', 'paracetamol']
  }
]

const HERO_THEMES = [
  { bg: 'linear-gradient(135deg, #064e3b 0%, #0f766e 55%, #115e59 100%)', accent: '#6ee7b7', tag: 'Clinical Guidance + Authentic Pharmacy' },
  { bg: 'linear-gradient(135deg, #0f172a 0%, #1e3a8a 60%, #1d4ed8 100%)', accent: '#93c5fd', tag: 'Verified Stock & Prescription Support' },
  { bg: 'linear-gradient(135deg, #1e1b4b 0%, #4c1d95 55%, #6d28d9 100%)', accent: '#ddd6fe', tag: '24/7 Care & Live Order Tracking' }
]

const NAV_TABS = [
  { id: 'home', label: 'Home', icon: '🏠', href: '#hero' },
  { id: 'catalog', label: 'Medicines', icon: '💊', href: '#catalog' },
  { id: 'healthGuide', label: 'Health Guide', icon: '🩺', view: 'healthGuide' },
  { id: 'track', label: 'Track Order', icon: '📦', view: 'track' },
  { id: 'userLogin', label: 'User Login', icon: '👤', view: 'userLogin' },
  { id: 'faq', label: 'FAQ', icon: '💬', href: '#faq' }
]

const FAQS = [
  { q: 'Are all medicines on MedCare & Health Guide genuine?', a: 'Yes! Medicines are sourced from licensed distributors, checked for expiry dates, and kept under proper storage conditions.' },
  { q: 'How does the Health Guidance Assistant help patients?', a: 'Enter symptoms and severity to receive general self-care guidance, warning signs to see a doctor, and matching store medicines.' },
  { q: 'How are doctor prescriptions handled?', a: 'Customers can attach a prescription image during checkout, and the pharmacy team can open it directly via View Prescription.' },
  { q: 'What payment methods are supported?', a: 'Orders support Cash on Delivery (COD) and JazzCash online payment with transaction ID verification.' }
]

const REVIEWS = [
  { name: 'Ayesha Khan', role: 'Patient', text: 'The symptom guidance pointed me to clear care steps and allowed me to upload my prescription without hassle.' },
  { name: 'Usman Tariq', role: 'Regular Customer', text: 'Order tracking and medicine search are straightforward, fast, and reliable.' },
  { name: 'Dr. Bilal Ahmed', role: 'Medical Reviewer', text: 'Clear separation between general guidance, doctor consultation notes, and inventory records makes the workflow practical.' }
]

const readSaved = (key, fallback) => {
  try {
    const raw = localStorage.getItem(key)
    return raw ? JSON.parse(raw) : fallback
  } catch {
    return fallback
  }
}

const writeSaved = (key, value) => {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {}
}

const fetchWithTimeout = async (url, options = {}, ms = 6000) => {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), ms)
  try {
    const res = await fetch(url, { ...options, signal: controller.signal })
    clearTimeout(timer)
    return res
  } catch (err) {
    clearTimeout(timer)
    throw err
  }
}

function App() {
  const [currentView, setCurrentView] = useState('store')
  const [adminTab, setAdminTab] = useState('overview')
  const [darkMode, setDarkMode] = useState(false)
  const [isOnline, setIsOnline] = useState(() => (typeof navigator !== 'undefined' ? navigator.onLine : true))

  const [activeNav, setActiveNav] = useState('home')
  const navTabRefs = useRef({})
  const [pillStyle, setPillStyle] = useState({ left: 6, width: 84 })

  const [medicines, setMedicines] = useState(() => readSaved('pc_medicines_cache', SEED_MEDICINES))
  const [cart, setCart] = useState(() => readSaved('pc_cart_cache', []))
  const [orders, setOrders] = useState(() => readSaved('pc_orders_cache', []))
  const [offlineQueue, setOfflineQueue] = useState(() => readSaved('pc_offline_orders_queue', []))

  // Track Order state
  const [trackQuery, setTrackQuery] = useState('')
  const [trackSearched, setTrackSearched] = useState(false)

  // User Login state
  const [customerUser, setCustomerUser] = useState(() => readSaved('pc_customer_user', null))
  const [userForm, setUserForm] = useState({ name: '', phone: '', address: '' })

  // Health Guide state
  const [symptomInput, setSymptomInput] = useState('')
  const [symptomSeverity, setSymptomSeverity] = useState('Mild')
  const [guideResult, setGuideResult] = useState(null)
  const [guideError, setGuideError] = useState('')
  const [guideLoading, setGuideLoading] = useState(false)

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
  const [checkoutData, setCheckoutData] = useState(() => ({
    customerName: readSaved('pc_customer_user', null)?.name || '',
    phone: readSaved('pc_customer_user', null)?.phone || '',
    address: readSaved('pc_customer_user', null)?.address || '',
    paymentMethod: 'COD',
    transactionId: '',
    prescriptionFile: null
  }))
  const [newMed, setNewMed] = useState({ name: '', formula: '', price: '', stock: '', expiryDate: '', imageUrl: '', imageFile: null })
  const [toast, setToast] = useState(null)

  const showNotification = (msg, type = 'success') => {
    setToast({ msg, type })
    setTimeout(() => setToast(null), 3400)
  }

  const triggerPushNotification = (title, body) => {
    setPushNotif({ title, body, time: 'Just now' })
    setTimeout(() => setPushNotif(null), 7000)
  }

  useEffect(() => { writeSaved('pc_medicines_cache', medicines) }, [medicines])
  useEffect(() => { writeSaved('pc_cart_cache', cart) }, [cart])
  useEffect(() => { writeSaved('pc_orders_cache', orders) }, [orders])
  useEffect(() => { writeSaved('pc_offline_orders_queue', offlineQueue) }, [offlineQueue])

  useEffect(() => {
    if (customerUser) {
      writeSaved('pc_customer_user', customerUser)
      setCheckoutData(prev => ({
        ...prev,
        customerName: prev.customerName || customerUser.name,
        phone: prev.phone || customerUser.phone,
        address: prev.address || customerUser.address
      }))
    } else {
      localStorage.removeItem('pc_customer_user')
    }
  }, [customerUser])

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
      const res = await fetchWithTimeout(`${API_BASE}/medicines`, {}, 6000)
      if (!res.ok) return
      const data = await res.json()
      if (Array.isArray(data) && data.length > 0) {
        setMedicines(data)
      }
    } catch {}
  }

  const loadOrders = async () => {
    try {
      const res = await fetchWithTimeout(`${API_BASE}/orders`, {}, 6000)
      if (!res.ok) return
      const data = await res.json()
      if (Array.isArray(data)) {
        setOrders(prev => {
          const queuedOnly = prev.filter(o => o._queued)
          return [...queuedOnly, ...data]
        })
      }
    } catch {}
  }

  const syncOfflineQueue = async () => {
    if (!offlineQueue.length) return
    const remaining = []
    let syncedCount = 0
    for (const item of offlineQueue) {
      try {
        const fd = new FormData()
        fd.append('customerName', item.customerName)
        fd.append('phone', item.phone)
        fd.append('address', item.address)
        fd.append('paymentMethod', item.paymentMethod)
        fd.append('transactionId', item.transactionId || '')
        fd.append('totalBill', item.totalBill)
        fd.append('items', JSON.stringify(item.items || []))
        const res = await fetchWithTimeout(`${API_BASE}/orders`, { method: 'POST', body: fd }, 7000)
        if (res.ok) syncedCount += 1
        else remaining.push(item)
      } catch {
        remaining.push(item)
      }
    }
    setOfflineQueue(remaining)
    if (syncedCount > 0) {
      showNotification(`${syncedCount} queued order(s) synced with server.`, 'success')
      loadOrders()
      loadMedicines()
    }
  }

  useEffect(() => {
    const handleOnline = () => {
      setIsOnline(true)
      setGuideError('')
      loadMedicines()
      loadOrders()
      syncOfflineQueue()
    }
    const handleOffline = () => setIsOnline(false)
    window.addEventListener('online', handleOnline)
    window.addEventListener('offline', handleOffline)
    loadMedicines()
    loadOrders()
    if (navigator.onLine) syncOfflineQueue()
    return () => {
      window.removeEventListener('online', handleOnline)
      window.removeEventListener('offline', handleOffline)
    }
  }, [])

  useEffect(() => {
    let interval
    if (isAdmin && currentView === 'adminDashboard') {
      interval = setInterval(() => {
        if (navigator.onLine) loadOrders()
      }, 6000)
    }
    return () => clearInterval(interval)
  }, [isAdmin, currentView])

  const featuredMeds = useMemo(() => {
    const source = medicines.length ? medicines : SEED_MEDICINES
    if (source.length >= 4) return source.slice(0, 5)
    const arr = [...source]
    let i = 0
    while (arr.length < 4) {
      arr.push({ ...source[i % source.length], _qKey: `dup-${i}` })
      i++
    }
    return arr
  }, [medicines])

  useEffect(() => {
    if (currentView !== 'store' || featuredMeds.length <= 1) return
    const timer = setInterval(() => setHeroIndex(p => (p + 1) % featuredMeds.length), 4500)
    return () => clearInterval(timer)
  }, [currentView, featuredMeds.length])

  const activeTheme = HERO_THEMES[heroIndex % HERO_THEMES.length]

  const handleNavClick = (tab) => {
    setActiveNav(tab.id)
    if (tab.view) {
      setCurrentView(tab.view)
      if (tab.view === 'track') loadOrders()
      window.scrollTo({ top: 0, behavior: 'smooth' })
      return
    }
    setCurrentView('store')
    setTimeout(() => {
      if (tab.id === 'home') window.scrollTo({ top: 0, behavior: 'smooth' })
      else document.querySelector(tab.href)?.scrollIntoView({ behavior: 'smooth' })
    }, 60)
  }

  const matchCatalogMeds = (rawSymptoms) => {
    const q = rawSymptoms.toLowerCase()
    const matched = SYMPTOM_GUIDES.find(g => g.keys.some(k => q.includes(k)))
    const hints = matched ? matched.formulaHints : ['paracetamol', 'omeprazole', 'cetirizine']
    const pool = medicines.length ? medicines : SEED_MEDICINES
    const found = pool.filter(m => {
      const hay = `${m.name || ''} ${m.formula || ''}`.toLowerCase()
      return hints.some(h => hay.includes(h))
    })
    return found.length ? found.slice(0, 4) : pool.slice(0, 3)
  }

  const handleAnalyzeSymptoms = async (e) => {
    e.preventDefault()
    if (!symptomInput.trim()) return

    if (!navigator.onLine || !isOnline) {
      setGuideResult(null)
      const msg = 'Network Problem: No internet connection available for Health Guidance.'
      setGuideError(msg)
      showNotification(msg, 'error')
      triggerPushNotification('Network Problem • Health Guidance', 'Please reconnect to the internet to fetch health guidance.')
      return
    }

    setGuideLoading(true)
    setGuideResult(null)
    setGuideError('')

    try {
      const res = await fetchWithTimeout(
        `${API_BASE}/health-advice`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ symptoms: symptomInput, severity: symptomSeverity })
        },
        6000
      )
      if (!res.ok) throw new Error('Server response error')
      const data = await res.json()
      const fallbackRule = SYMPTOM_GUIDES.find(g => g.keys.some(k => symptomInput.toLowerCase().includes(k)))

      setGuideResult({
        source: data.source || 'Health Guidance Service',
        condition: data.condition || fallbackRule?.condition || 'General Symptom Guidance',
        severity: symptomSeverity,
        advice: data.advice || fallbackRule?.advice || 'Stay hydrated, rest well, and monitor symptoms.',
        doctorNote: data.doctorNote || fallbackRule?.doctorNote || 'Consult a qualified doctor for a medical diagnosis.',
        suggestedMeds: Array.isArray(data.suggestedMeds) && data.suggestedMeds.length
          ? data.suggestedMeds
          : matchCatalogMeds(symptomInput)
      })
    } catch {
      setGuideResult(null)
      const msg = 'Network Problem: Unable to reach the health guidance server.'
      setGuideError(msg)
      showNotification(msg, 'error')
      triggerPushNotification('Network Problem • Connection Failed', 'Network connection is weak or unavailable.')
    } finally {
      setGuideLoading(false)
    }
  }

  const trackedOrderResults = useMemo(() => {
    const q = trackQuery.trim().toLowerCase()
    if (!q) return []
    const digits = q.replace(/\D/g, '')
    return orders.filter(o => {
      const oid = String(o._id || o.orderId || '').toLowerCase()
      const shortId = oid.slice(-6)
      const cname = String(o.customerName || '').toLowerCase()
      const phoneDigits = String(o.phone || '').replace(/\D/g, '')
      return oid.includes(q) || shortId.includes(q) || cname.includes(q) || (digits.length >= 4 && phoneDigits.includes(digits))
    })
  }, [orders, trackQuery])

  const userOrderHistory = useMemo(() => {
    if (!customerUser) return []
    const uPhone = (customerUser.phone || '').replace(/\D/g, '')
    const uName = (customerUser.name || '').trim().toLowerCase()
    return orders.filter(o => {
      const oPhone = (o.phone || '').replace(/\D/g, '')
      const oName = (o.customerName || '').trim().toLowerCase()
      return (uPhone.length >= 6 && oPhone.includes(uPhone)) || (uName && oName === uName)
    })
  }, [orders, customerUser])

  const handleUserLogin = (e) => {
    e.preventDefault()
    const profile = {
      name: userForm.name.trim(),
      phone: userForm.phone.trim(),
      address: userForm.address.trim()
    }
    setCustomerUser(profile)
    setCheckoutData(prev => ({
      ...prev,
      customerName: profile.name,
      phone: profile.phone,
      address: profile.address
    }))
    loadOrders()
    showNotification(`Signed in as ${profile.name}`, 'success')
  }

  const handleUserLogout = () => {
    setCustomerUser(null)
    setUserForm({ name: '', phone: '', address: '' })
    showNotification('Signed out', 'success')
  }

  const addToCart = (med) => {
    const existing = cart.find(i => i._id === med._id)
    if (existing) {
      if (existing.cartQuantity < med.stock) {
        setCart(cart.map(i => i._id === med._id ? { ...i, cartQuantity: i.cartQuantity + 1 } : i))
        showNotification(`${med.name} added to cart`, 'success')
      } else showNotification('Out of stock', 'error')
    } else {
      setCart([...cart, { ...med, cartQuantity: 1 }])
      showNotification(`${med.name} added to cart`, 'success')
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
      return showNotification('Enter a valid JazzCash Transaction ID', 'error')
    }

    const orderId = `MC-${Math.floor(100000 + Math.random() * 900000)}`
    const snap = {
      orderId,
      customerName: checkoutData.customerName,
      phone: checkoutData.phone,
      address: checkoutData.address,
      paymentMethod: checkoutData.paymentMethod,
      transactionId: checkoutData.transactionId,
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
      const res = await fetchWithTimeout(`${API_BASE}/orders`, { method: 'POST', body: fd }, 7000)
      if (res.ok) {
        const created = await res.json().catch(() => null)
        setOrderConfirmation({ ...snap, dbId: created?._id || created?.order?._id || '', synced: true })
        triggerPushNotification('Order Confirmed', `Order #${snap.orderId} for ${snap.customerName} has been placed.`)
        setCart([])
        setCheckoutData({
          customerName: customerUser?.name || '',
          phone: customerUser?.phone || '',
          address: customerUser?.address || '',
          paymentMethod: 'COD',
          transactionId: '',
          prescriptionFile: null
        })
        setCurrentView('orderSuccess')
        loadMedicines()
        loadOrders()
        return
      }
    } catch {}

    const queuedOrder = {
      _id: `local-${Date.now()}`,
      ...snap,
      status: 'Pending (Offline Queue)',
      _queued: true
    }
    setOfflineQueue(prev => [queuedOrder, ...prev])
    setOrders(prev => [queuedOrder, ...prev])
    setMedicines(prev =>
      prev.map(m => {
        const bought = snap.items.find(i => i._id === m._id)
        return bought ? { ...m, stock: Math.max(0, Number(m.stock) - Number(bought.cartQuantity)) } : m
      })
    )
    setOrderConfirmation({ ...snap, dbId: queuedOrder._id, synced: false })
    triggerPushNotification('Queued Offline', `Order #${snap.orderId} saved locally and will sync when online.`)
    setCart([])
    setCheckoutData({
      customerName: customerUser?.name || '',
      phone: customerUser?.phone || '',
      address: customerUser?.address || '',
      paymentMethod: 'COD',
      transactionId: '',
      prescriptionFile: null
    })
    setCurrentView('orderSuccess')
  }

  const handleLogin = async (e) => {
    e.preventDefault()
    try {
      const res = await fetchWithTimeout(
        `${API_BASE}/admin/login`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(loginData)
        },
        6000
      )
      if (res.ok) {
        setIsAdmin(true)
        setCurrentView('adminDashboard')
        setAdminTab('overview')
        loadOrders()
        loadMedicines()
        showNotification('Signed in to Operations Dashboard', 'success')
      } else {
        showNotification('Invalid Email or Password', 'error')
      }
    } catch {
      showNotification('Network Problem: Unable to reach authentication server', 'error')
    }
  }

  const updateOrderStatus = async (id, status) => {
    setOrders(prev => prev.map(o => (o._id === id ? { ...o, status } : o)))
    try {
      await fetchWithTimeout(
        `${API_BASE}/orders/status/${id}`,
        {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ status })
        },
        6000
      )
      loadOrders()
      showNotification(`Order status updated to ${status}`, 'success')
    } catch {
      showNotification(`Saved locally as ${status} (will sync when online)`, 'success')
    }
  }

  const sendWhatsApp = (order) => {
    const items = (order.items || []).map(i => `• ${i.name} (x${i.cartQuantity})`).join('\n')
    const msg = `🔔 *MEDCARE & HEALTH GUIDE ORDER UPDATE*\n\nHello *${order.customerName}*,\nYour order status is now *${order.status}*.\n\n*Items:*\n${items}\n*Total Bill:* Rs ${order.totalBill}\n\nThank you for choosing MedCare & Health Guide.`
    let phone = (order.phone || '').replace(/\D/g, '')
    if (phone.startsWith('0')) phone = '92' + phone.substring(1)
    window.location.href = `whatsapp://send?phone=${phone}&text=${encodeURIComponent(msg)}`
  }

  const sendSMS = (order) => {
    const msg = `[MedCare] Hello ${order.customerName}, your order status is ${order.status}. Total: Rs ${order.totalBill}.`
    window.location.href = `sms:${order.phone}?body=${encodeURIComponent(msg)}`
  }

  const handleAddMedicine = async (e) => {
    e.preventDefault()
    const fd = new FormData()
    Object.entries({ name: newMed.name, formula: newMed.formula, price: newMed.price, stock: newMed.stock, expiryDate: newMed.expiryDate, imageUrl: newMed.imageUrl }).forEach(([k, v]) => fd.append(k, v))
    if (newMed.imageFile) fd.append('image', newMed.imageFile)
    try {
      await fetchWithTimeout(`${API_BASE}/medicines`, { method: 'POST', body: fd }, 7000)
      loadMedicines()
      showNotification('Medicine added to catalog', 'success')
    } catch {
      const localItem = {
        _id: `local-med-${Date.now()}`,
        name: newMed.name,
        formula: newMed.formula,
        price: Number(newMed.price) || 0,
        stock: Number(newMed.stock) || 0,
        expiryDate: newMed.expiryDate,
        imageUrl: newMed.imageUrl || FALLBACK_IMG
      }
      setMedicines(prev => [localItem, ...prev])
      showNotification('Saved in local cache', 'success')
    }
    setNewMed({ name: '', formula: '', price: '', stock: '', expiryDate: '', imageUrl: '', imageFile: null })
    if (document.getElementById('fileInput')) document.getElementById('fileInput').value = ''
  }

  const handleUpdateMedicine = async (e) => {
    e.preventDefault()
    setMedicines(prev => prev.map(m => (m._id === editingMed._id ? { ...m, ...editingMed } : m)))
    const fd = new FormData()
    Object.entries({ name: editingMed.name, formula: editingMed.formula, price: editingMed.price, stock: editingMed.stock, expiryDate: editingMed.expiryDate, imageUrl: editingMed.imageUrl || '' }).forEach(([k, v]) => fd.append(k, v))
    if (editingMed.imageFile) fd.append('image', editingMed.imageFile)
    try {
      await fetchWithTimeout(`${API_BASE}/medicines/${editingMed._id}`, { method: 'PUT', body: fd }, 7000)
      loadMedicines()
      showNotification('Medicine updated', 'success')
    } catch {
      showNotification('Updated locally', 'success')
    }
    setEditingMed(null)
  }

  const handleDeleteMedicine = async (id) => {
    if (window.confirm('Delete this medicine?')) {
      setMedicines(prev => prev.filter(m => m._id !== id))
      try {
        await fetchWithTimeout(`${API_BASE}/medicines/${id}`, { method: 'DELETE' }, 6000)
        loadMedicines()
      } catch {}
      showNotification('Medicine deleted', 'success')
    }
  }

  const fixPictures = async () => {
    if (window.confirm('Load sample medicines into catalog?')) {
      try {
        await fetchWithTimeout(`${API_BASE}/seed-medicines`, {}, 6000)
        loadMedicines()
      } catch {
        setMedicines(SEED_MEDICINES)
      }
      showNotification('Sample medicines loaded', 'success')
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

  const analytics = useMemo(() => {
    const totalRevenue = orders.reduce((s, o) => s + (Number(o.totalBill) || 0), 0)
    const pendingCount = orders.filter(o => String(o.status || 'Pending').startsWith('Pending')).length
    const shippedCount = orders.filter(o => o.status === 'Shipped').length
    const deliveredCount = orders.filter(o => o.status === 'Delivered').length
    const totalStockUnits = medicines.reduce((s, m) => s + (Number(m.stock) || 0), 0)
    const inventoryValue = medicines.reduce((s, m) => s + (Number(m.price) || 0) * (Number(m.stock) || 0), 0)
    const codRevenue = orders.filter(o => o.paymentMethod !== 'JazzCash').reduce((s, o) => s + (Number(o.totalBill) || 0), 0)
    const jazzRevenue = orders.filter(o => o.paymentMethod === 'JazzCash').reduce((s, o) => s + (Number(o.totalBill) || 0), 0)
    return { totalRevenue, pendingCount, shippedCount, deliveredCount, totalStockUnits, inventoryValue, codRevenue, jazzRevenue }
  }, [orders, medicines])

  const filteredOrders = useMemo(() => orders.filter(o => {
    if (orderStatusFilter !== 'All' && o.status !== orderStatusFilter) return false
    const q = orderSearch.toLowerCase()
    return (o.customerName || '').toLowerCase().includes(q) || (o.phone || '').toLowerCase().includes(q)
  }), [orders, orderStatusFilter, orderSearch])

  const filteredInventory = useMemo(() => {
    const q = invSearch.toLowerCase()
    return medicines.filter(m => (m.name || '').toLowerCase().includes(q) || (m.formula || '').toLowerCase().includes(q))
  }, [medicines, invSearch])

  const themeBg = darkMode ? 'bg-slate-950 text-slate-100' : 'bg-slate-50 text-slate-900'
  const cardBg = darkMode ? 'bg-slate-900/95 border-slate-800 text-slate-100' : 'bg-white border-slate-200/90 text-slate-900'

  const getQueueCardStyle = (idx) => {
    const len = featuredMeds.length
    const offset = (idx - heroIndex + len) % len
    if (offset === 0) return { transform: 'translate3d(0px, 0px, 40px) scale(1.04)', opacity: 1, zIndex: 30 }
    if (offset === 1) return { transform: 'translate3d(150px, -12px, 0px) scale(0.82)', opacity: 0.78, zIndex: 20 }
    if (offset === 2) return { transform: 'translate3d(245px, -24px, -30px) scale(0.62)', opacity: 0.4, zIndex: 10 }
    if (offset === len - 1) return { transform: 'translate3d(-180px, 16px, 60px) scale(1.1)', opacity: 0, zIndex: 35, pointerEvents: 'none' }
    return { transform: 'translate3d(280px, -30px, -60px) scale(0.5)', opacity: 0, zIndex: 5, pointerEvents: 'none' }
  }

  return (
    <div className={`min-h-screen font-sans transition-colors duration-300 overflow-x-hidden ${themeBg}`}>
      <style>{`
        @keyframes gentleFloat { 0%, 100% { transform: translateY(0px); } 50% { transform: translateY(-8px); } }
        @keyframes popIn { 0% { opacity: 0; transform: translateY(12px); } 100% { opacity: 1; transform: translateY(0); } }
        @keyframes slideDownNotif { 0% { opacity: 0; transform: translate(-50%, -100%); } 100% { opacity: 1; transform: translate(-50%, 0); } }
        @keyframes barRise { 0% { transform: scaleY(0.2); opacity: 0.4; } 100% { transform: scaleY(1); opacity: 1; } }
        .anim-float { animation: gentleFloat 4.5s ease-in-out infinite; }
        .anim-pop { animation: popIn 0.35s cubic-bezier(0.22, 1, 0.36, 1) forwards; }
        .anim-notif { animation: slideDownNotif 0.35s cubic-bezier(0.22, 1, 0.36, 1) forwards; }
        .dash-bar { transform-origin: bottom; animation: barRise 0.75s cubic-bezier(0.22, 1, 0.36, 1) forwards; }
        .med-card-hover {
          transition: transform 0.25s ease, box-shadow 0.25s ease, border-color 0.25s ease;
        }
        .med-card-hover:hover {
          transform: translateY(-5px);
          box-shadow: 0 16px 30px -12px rgba(15, 23, 42, 0.16);
        }
      `}</style>

      {/* Network Status Banner */}
      {(!isOnline || offlineQueue.length > 0) && (
        <div className="bg-amber-500 text-slate-950 text-xs font-bold px-4 py-2 flex flex-wrap justify-center items-center gap-3 z-[260] relative">
          <span>
            {!isOnline
              ? 'Offline / Weak Network Mode: Cached catalog and local order queue are active.'
              : `${offlineQueue.length} queued order(s) ready to sync.`}
          </span>
          {isOnline && offlineQueue.length > 0 && (
            <button onClick={syncOfflineQueue} className="px-3 py-1 rounded-full bg-slate-950 text-white text-[11px] cursor-pointer">
              Sync Now
            </button>
          )}
        </div>
      )}

      {/* Push Notification Banner */}
      {pushNotif && (
        <div className="fixed top-5 left-1/2 z-[350] w-[92%] max-w-md bg-slate-900 text-white p-4 rounded-2xl shadow-2xl border border-emerald-500/30 flex items-start gap-3 anim-notif">
          <div className="w-10 h-10 rounded-xl bg-emerald-600 flex items-center justify-center text-lg shrink-0">🔔</div>
          <div className="flex-1 min-w-0">
            <div className="flex justify-between items-center gap-2">
              <p className="font-bold text-xs text-emerald-400 uppercase tracking-wider truncate">{pushNotif.title}</p>
              <span className="text-[10px] text-slate-400">{pushNotif.time}</span>
            </div>
            <p className="text-xs text-slate-200 mt-1 leading-relaxed">{pushNotif.body}</p>
          </div>
          <button onClick={() => setPushNotif(null)} className="text-slate-400 hover:text-white font-bold text-lg cursor-pointer">×</button>
        </div>
      )}

      {/* Toast */}
      {toast && (
        <div className={`fixed top-5 right-5 z-[300] px-5 py-3 rounded-xl shadow-xl text-white text-xs font-bold flex items-center gap-2 ${toast.type === 'success' ? 'bg-emerald-700' : 'bg-rose-600'}`}>
          <span>{toast.type === 'success' ? '✓' : '!'}</span>
          <span>{toast.msg}</span>
        </div>
      )}

      {/* Edit Medicine Modal */}
      {editingMed && (
        <div className="fixed inset-0 bg-slate-950/75 backdrop-blur-sm flex justify-center items-center z-[250] p-4">
          <div className="w-full max-w-lg rounded-2xl shadow-2xl p-6 relative border border-slate-700 bg-slate-900 text-white anim-pop">
            <button onClick={() => setEditingMed(null)} className="absolute top-4 right-4 text-slate-400 hover:text-rose-400 text-xl font-bold w-9 h-9 rounded-full bg-slate-800 cursor-pointer">×</button>
            <h3 className="text-lg font-bold mb-4 pb-2 border-b border-slate-800">Edit Medicine</h3>
            <form onSubmit={handleUpdateMedicine} className="space-y-3">
              <div><label className="block text-xs font-semibold uppercase mb-1 text-slate-300">Name</label><input type="text" required value={editingMed.name} onChange={e => setEditingMed({ ...editingMed, name: e.target.value })} className="w-full border border-slate-700 p-2.5 rounded-xl bg-slate-800 text-white text-sm outline-none" /></div>
              <div><label className="block text-xs font-semibold uppercase mb-1 text-slate-300">Formula</label><input type="text" required value={editingMed.formula} onChange={e => setEditingMed({ ...editingMed, formula: e.target.value })} className="w-full border border-slate-700 p-2.5 rounded-xl bg-slate-800 text-white text-sm outline-none" /></div>
              <div className="grid grid-cols-2 gap-3">
                <div><label className="block text-xs font-semibold uppercase mb-1 text-slate-300">Price</label><input type="number" required value={editingMed.price} onChange={e => setEditingMed({ ...editingMed, price: e.target.value })} className="w-full border border-slate-700 p-2.5 rounded-xl bg-slate-800 text-white text-sm outline-none" /></div>
                <div><label className="block text-xs font-semibold uppercase mb-1 text-slate-300">Stock</label><input type="number" required value={editingMed.stock} onChange={e => setEditingMed({ ...editingMed, stock: e.target.value })} className="w-full border border-slate-700 p-2.5 rounded-xl bg-slate-800 text-white text-sm outline-none" /></div>
              </div>
              <div><label className="block text-xs font-semibold uppercase mb-1 text-slate-300">Expiry Date</label><input type="date" required value={editingMed.expiryDate} onChange={e => setEditingMed({ ...editingMed, expiryDate: e.target.value })} className="w-full border border-slate-700 p-2.5 rounded-xl bg-slate-800 text-white text-sm outline-none" /></div>
              <div><label className="block text-xs font-semibold uppercase mb-1 text-slate-300">Image URL</label><input type="text" value={editingMed.imageUrl || ''} onChange={e => setEditingMed({ ...editingMed, imageUrl: e.target.value })} className="w-full border border-slate-700 p-2.5 rounded-xl bg-slate-800 text-white text-xs outline-none" /></div>
              <div><label className="block text-xs font-semibold uppercase mb-1 text-slate-300">Upload Image</label><input type="file" accept="image/*" onChange={e => setEditingMed({ ...editingMed, imageFile: e.target.files[0] })} className="w-full text-xs border border-slate-700 p-1.5 rounded-xl bg-slate-800 text-slate-200" /></div>
              <button type="submit" className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3 rounded-xl shadow-md mt-2 cursor-pointer">Save Changes</button>
            </form>
          </div>
        </div>
      )}

      {/* Quick View Modal */}
      {selectedMed && (
        <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-sm flex justify-center items-center z-[250] p-4" onClick={() => setSelectedMed(null)}>
          <div className={`w-full max-w-3xl rounded-3xl shadow-2xl overflow-hidden flex flex-col md:flex-row relative border anim-pop ${cardBg}`} onClick={e => e.stopPropagation()}>
            <button onClick={() => setSelectedMed(null)} className="absolute top-4 right-4 z-10 text-slate-600 hover:text-rose-600 text-xl font-bold bg-slate-100 rounded-full w-9 h-9 cursor-pointer">×</button>
            <div className="md:w-1/2 bg-emerald-500/10 p-8 flex justify-center items-center">
              <img src={selectedMed.imageUrl || FALLBACK_IMG} onError={e => { e.currentTarget.src = FALLBACK_IMG }} alt={selectedMed.name} className="max-h-60 object-contain rounded-2xl anim-float" />
            </div>
            <div className="md:w-1/2 p-8 flex flex-col justify-center">
              <span className="text-emerald-600 font-bold text-xs uppercase tracking-wider mb-1">Verified Pharmacy Item</span>
              <h2 className="text-2xl font-extrabold mb-1">{selectedMed.name}</h2>
              <p className="opacity-70 text-sm mb-4">Active Formula: <span className="font-semibold">{selectedMed.formula}</span></p>
              <div className="bg-emerald-500/10 border border-emerald-500/20 p-4 rounded-2xl mb-5">
                <span className="text-3xl font-extrabold text-emerald-600">Rs {selectedMed.price}</span>
                <p className="text-xs opacity-75 mt-1">Expiry: {selectedMed.expiryDate || 'Standard batch'}</p>
              </div>
              <div className="flex items-center gap-2 mb-6">
                <span className="text-xs font-semibold opacity-70">Stock Status:</span>
                <span className={`px-3 py-1 rounded-full text-xs font-bold ${selectedMed.stock > 0 ? 'bg-emerald-500/15 text-emerald-600' : 'bg-rose-500/15 text-rose-600'}`}>
                  {selectedMed.stock > 0 ? `${selectedMed.stock} Units Available` : 'Out of Stock'}
                </span>
              </div>
              <div className="flex gap-3 mt-auto">
                <button onClick={() => addToCart(selectedMed)} disabled={selectedMed.stock <= 0} className="flex-1 bg-amber-500 hover:bg-amber-600 text-white font-bold py-3 rounded-xl disabled:opacity-40 cursor-pointer">Add to Cart</button>
                <button onClick={() => buyNow(selectedMed)} disabled={selectedMed.stock <= 0} className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3 rounded-xl disabled:opacity-40 cursor-pointer">Buy Now</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* PROFESSIONAL NAVIGATION BAR */}
      {currentView !== 'adminDashboard' && (
        <header className="sticky top-0 z-50 px-4 pt-3 pb-2">
          <nav
            className="max-w-7xl mx-auto px-4 md:px-6 py-2.5 rounded-2xl flex justify-between items-center gap-3 text-white shadow-lg"
            style={{
              background: 'rgba(15, 23, 42, 0.88)',
              backdropFilter: 'blur(16px)',
              border: '1px solid rgba(255, 255, 255, 0.12)'
            }}
          >
            <button onClick={() => handleNavClick(NAV_TABS[0])} className="text-left cursor-pointer flex items-center gap-2.5 shrink-0">
              <span className="w-9 h-9 rounded-xl bg-emerald-600 flex items-center justify-center text-base font-bold">+</span>
              <div>
                <span className="block text-sm md:text-base font-extrabold tracking-tight leading-none">
                  MedCare <span className="text-emerald-400">&amp; Health Guide</span>
                </span>
                <span className="block text-[10px] text-slate-400 mt-0.5">Pharmacy &amp; Symptom Assistant</span>
              </div>
            </button>

            <div className="hidden lg:flex items-center relative p-1 rounded-xl bg-white/5 border border-white/10">
              <div
                className="absolute top-1 bottom-1 rounded-lg bg-emerald-600 pointer-events-none"
                style={{
                  left: `${pillStyle.left}px`,
                  width: `${pillStyle.width}px`,
                  transition: 'left 0.25s ease, width 0.25s ease'
                }}
              />
              {NAV_TABS.map(tab => (
                <button
                  key={tab.id}
                  ref={el => { navTabRefs.current[tab.id] = el }}
                  onClick={() => handleNavClick(tab)}
                  className={`relative z-10 px-3.5 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer ${activeNav === tab.id ? 'text-white' : 'text-slate-300 hover:text-white'}`}
                >
                  <span>{tab.icon}</span>
                  <span>{tab.id === 'userLogin' && customerUser ? customerUser.name.split(' ')[0] : tab.label}</span>
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2">
              <button onClick={() => setDarkMode(!darkMode)} className="w-9 h-9 rounded-xl bg-white/10 hover:bg-white/15 border border-white/10 flex items-center justify-center text-sm cursor-pointer">
                {darkMode ? '☀️' : '🌙'}
              </button>
              <button onClick={() => setCurrentView('cart')} className="bg-amber-500 hover:bg-amber-600 px-3.5 py-2 rounded-xl font-bold flex items-center gap-2 text-xs text-white cursor-pointer">
                <span>Cart</span>
                <span className="bg-slate-950/30 px-2 py-0.5 rounded-full text-[11px] font-extrabold">{cart.reduce((s, i) => s + i.cartQuantity, 0)}</span>
              </button>
              <button onClick={() => isAdmin ? setCurrentView('adminDashboard') : setCurrentView('adminLogin')} className="bg-white/10 hover:bg-white/15 border border-white/15 px-3.5 py-2 rounded-xl font-bold text-xs cursor-pointer">
                Admin
              </button>
            </div>
          </nav>

          {/* Compact Quick Links on Smaller Screens */}
          <div className="flex lg:hidden gap-1.5 overflow-x-auto max-w-7xl mx-auto pt-2 pb-1">
            {NAV_TABS.map(tab => (
              <button
                key={tab.id}
                onClick={() => handleNavClick(tab)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold shrink-0 border cursor-pointer ${
                  activeNav === tab.id ? 'bg-emerald-600 text-white border-emerald-600' : `${cardBg}`
                }`}
              >
                {tab.icon} {tab.label}
              </button>
            ))}
          </div>
        </header>
      )}

      {/* ==================== HEALTH GUIDANCE ASSISTANT VIEW ==================== */}
      {currentView === 'healthGuide' && (
        <div className="max-w-5xl mx-auto px-4 md:px-6 py-10 space-y-6 anim-pop">
          <div className={`rounded-3xl border p-6 md:p-8 shadow-sm ${cardBg}`}>
            <span className="text-xs font-extrabold uppercase tracking-wider text-emerald-600">Clinical Guidance Module</span>
            <h1 className="text-2xl md:text-4xl font-extrabold mt-1">Health Guidance Assistant</h1>
            <p className="text-sm opacity-75 mt-1.5">
              Share symptoms and severity level to receive general health care advice, warning signs for consulting a doctor, and relevant medicines from our catalog.
            </p>

            <form onSubmit={handleAnalyzeSymptoms} className="mt-6 space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase mb-1.5">Symptoms / Health Concern</label>
                <textarea
                  rows="3"
                  required
                  value={symptomInput}
                  onChange={e => setSymptomInput(e.target.value)}
                  placeholder="Example: fever and body ache, acidity after meals, sneezing and allergy, throat pain..."
                  className={`w-full p-3.5 rounded-2xl border text-sm outline-none focus:ring-2 focus:ring-emerald-600 ${darkMode ? 'bg-slate-800 border-slate-700 text-white' : 'bg-slate-50 border-slate-300'}`}
                />
              </div>

              <div className="flex flex-wrap justify-between items-center gap-3">
                <div className="flex items-center gap-2 text-xs">
                  <span className="font-bold">Severity:</span>
                  {['Mild', 'Moderate', 'Severe'].map(lvl => (
                    <button
                      type="button"
                      key={lvl}
                      onClick={() => setSymptomSeverity(lvl)}
                      className={`px-3.5 py-1.5 rounded-xl font-bold border cursor-pointer ${
                        symptomSeverity === lvl ? 'bg-emerald-600 text-white border-emerald-600' : 'border-slate-500/20 opacity-75'
                      }`}
                    >
                      {lvl}
                    </button>
                  ))}
                </div>

                <button
                  type="submit"
                  disabled={guideLoading}
                  className="px-6 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-extrabold shadow-sm cursor-pointer"
                >
                  {guideLoading ? 'Checking Guidance...' : 'Get Health Guidance'}
                </button>
              </div>
            </form>

            {guideError && (
              <div className="mt-4 p-4 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-rose-600 text-xs font-bold flex items-center justify-between gap-3">
                <span>{guideError}</span>
                <button
                  type="button"
                  onClick={() => {
                    setIsOnline(navigator.onLine)
                    loadMedicines()
                    showNotification('Connection check completed', 'success')
                  }}
                  className="px-3 py-1.5 rounded-lg bg-rose-600 text-white text-[11px] font-bold shrink-0 cursor-pointer"
                >
                  Retry Connection
                </button>
              </div>
            )}

            <div className="mt-4 p-3.5 rounded-2xl bg-amber-500/10 border border-amber-500/25 text-xs leading-relaxed">
              <strong>Medical Disclaimer:</strong> This assistant provides general educational guidance and store item matching only. It is not a substitute for an in-person diagnosis or prescription from a licensed physician.
            </div>
          </div>

          {guideResult && (
            <div className={`rounded-3xl border p-6 md:p-8 shadow-sm space-y-6 anim-pop ${cardBg}`}>
              <div className="flex flex-wrap justify-between items-center gap-2 border-b border-slate-500/15 pb-4">
                <div>
                  <span className="text-[11px] font-bold uppercase text-emerald-600">{guideResult.source}</span>
                  <h2 className="text-xl font-extrabold mt-0.5">{guideResult.condition}</h2>
                </div>
                <span className="px-3 py-1 rounded-full bg-slate-500/10 text-xs font-bold">Severity: {guideResult.severity}</span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/20">
                  <p className="font-extrabold text-emerald-600 uppercase mb-1">Recommended Care Steps</p>
                  <p className="leading-relaxed opacity-90">{guideResult.advice}</p>
                </div>
                <div className="p-4 rounded-2xl bg-rose-500/10 border border-rose-500/20">
                  <p className="font-extrabold text-rose-600 uppercase mb-1">When to Consult a Doctor</p>
                  <p className="leading-relaxed opacity-90">{guideResult.doctorNote}</p>
                </div>
              </div>

              <div>
                <h3 className="text-sm font-extrabold mb-3">Related Catalog Medicines</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {guideResult.suggestedMeds.map(med => (
                    <div key={med._id} className="p-4 rounded-2xl border border-slate-500/15 flex justify-between items-center gap-3">
                      <div className="min-w-0">
                        <p className="font-bold text-sm truncate">{med.name}</p>
                        <p className="text-xs opacity-70 truncate">{med.formula}</p>
                        <p className="text-sm font-extrabold text-emerald-600 mt-1">Rs {med.price}</p>
                      </div>
                      <div className="flex flex-col gap-1.5 shrink-0">
                        <button onClick={() => addToCart(med)} className="px-3 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold cursor-pointer">Add Cart</button>
                        <button onClick={() => setSelectedMed(med)} className="px-3 py-1.5 rounded-xl bg-slate-500/15 text-xs font-bold cursor-pointer">Details</button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ==================== TRACK ORDER VIEW ==================== */}
      {currentView === 'track' && (
        <div className="max-w-4xl mx-auto px-4 md:px-6 py-10 anim-pop">
          <div className={`rounded-3xl border p-6 md:p-8 shadow-sm mb-6 ${cardBg}`}>
            <span className="text-xs font-extrabold uppercase tracking-wider text-emerald-600">Order Status Lookup</span>
            <h1 className="text-2xl md:text-3xl font-extrabold mt-1">Track Your Order</h1>
            <p className="text-xs opacity-75 mt-1">Search using Order ID, phone number, or customer name.</p>

            <form
              onSubmit={(e) => {
                e.preventDefault()
                loadOrders()
                setTrackSearched(true)
              }}
              className="mt-5 flex flex-col sm:flex-row gap-3"
            >
              <input
                type="text"
                required
                value={trackQuery}
                onChange={e => setTrackQuery(e.target.value)}
                placeholder="Enter Order ID, Phone (03xxxxxxxxx), or Name..."
                className={`flex-1 px-4 py-3 rounded-xl border text-sm outline-none focus:ring-2 focus:ring-emerald-600 ${darkMode ? 'bg-slate-800 border-slate-700 text-white' : 'bg-slate-50 border-slate-300'}`}
              />
              <button type="submit" className="px-6 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-extrabold cursor-pointer">
                Track Order
              </button>
            </form>
          </div>

          {trackSearched && trackedOrderResults.length === 0 && (
            <div className={`rounded-2xl border p-8 text-center text-sm opacity-75 ${cardBg}`}>
              No order found matching "{trackQuery}".
            </div>
          )}

          <div className="space-y-4">
            {trackedOrderResults.map(o => (
              <div key={o._id || o.orderId} className={`rounded-2xl border p-6 shadow-sm ${cardBg}`}>
                <div className="flex flex-wrap justify-between items-start gap-4 pb-4 border-b border-slate-500/15">
                  <div>
                    <p className="text-xs font-mono opacity-65">Order #{String(o.orderId || o._id || '').slice(-6).toUpperCase()}</p>
                    <h3 className="text-lg font-extrabold">{o.customerName}</h3>
                    <p className="text-xs opacity-75">{o.phone} • {o.address}</p>
                  </div>
                  <div className="text-right">
                    <span className={`inline-block px-3 py-1 rounded-full text-xs font-bold ${
                      o.status === 'Delivered' ? 'bg-emerald-500/15 text-emerald-600' : o.status === 'Shipped' ? 'bg-sky-500/15 text-sky-600' : 'bg-amber-500/15 text-amber-600'
                    }`}>
                      {o.status || 'Pending'}
                    </span>
                    <p className="text-lg font-extrabold text-emerald-600 mt-1">Rs {o.totalBill}</p>
                  </div>
                </div>
                <div className="pt-4 flex flex-wrap justify-between items-center gap-2 text-xs">
                  <div>
                    {(o.items || []).map((it, idx) => (
                      <span key={idx} className="mr-3 font-semibold">{it.name} × {it.cartQuantity}</span>
                    ))}
                  </div>
                  <div className="flex items-center gap-3">
                    {o.prescriptionUrl && (
                      <a href={o.prescriptionUrl} target="_blank" rel="noreferrer" className="text-emerald-600 font-bold underline">
                        View Prescription
                      </a>
                    )}
                    <span className="opacity-70">Payment: {o.paymentMethod}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ==================== USER LOGIN VIEW ==================== */}
      {currentView === 'userLogin' && (
        <div className="max-w-5xl mx-auto px-4 md:px-6 py-10 anim-pop">
          {!customerUser ? (
            <div className={`max-w-md mx-auto rounded-3xl border p-8 shadow-sm ${cardBg}`}>
              <span className="text-xs font-extrabold uppercase tracking-wider text-emerald-600">Patient Account</span>
              <h1 className="text-2xl font-extrabold mt-1 mb-1">User Login</h1>
              <p className="text-xs opacity-75 mb-6">Save your contact details for faster checkout and order history access.</p>
              <form onSubmit={handleUserLogin} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold uppercase mb-1">Full Name</label>
                  <input type="text" required value={userForm.name} onChange={e => setUserForm({ ...userForm, name: e.target.value })} placeholder="Full Name" className={`w-full p-3 rounded-xl border text-sm ${darkMode ? 'bg-slate-800 border-slate-700' : 'bg-slate-50 border-slate-300'}`} />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase mb-1">Phone Number</label>
                  <input type="text" required value={userForm.phone} onChange={e => setUserForm({ ...userForm, phone: e.target.value })} placeholder="03xxxxxxxxx" className={`w-full p-3 rounded-xl border text-sm ${darkMode ? 'bg-slate-800 border-slate-700' : 'bg-slate-50 border-slate-300'}`} />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase mb-1">Delivery Address</label>
                  <textarea rows="2" required value={userForm.address} onChange={e => setUserForm({ ...userForm, address: e.target.value })} placeholder="Street, area, city" className={`w-full p-3 rounded-xl border text-sm ${darkMode ? 'bg-slate-800 border-slate-700' : 'bg-slate-50 border-slate-300'}`} />
                </div>
                <button type="submit" className="w-full py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm cursor-pointer">
                  Continue to Account
                </button>
              </form>
            </div>
          ) : (
            <div className="space-y-6">
              <div className={`rounded-3xl border p-6 flex flex-wrap justify-between items-center gap-4 shadow-sm ${cardBg}`}>
                <div>
                  <span className="text-xs font-bold uppercase text-emerald-600">Active Profile</span>
                  <h2 className="text-2xl font-extrabold">{customerUser.name}</h2>
                  <p className="text-xs opacity-75">{customerUser.phone} • {customerUser.address}</p>
                </div>
                <button onClick={handleUserLogout} className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold cursor-pointer">
                  Logout
                </button>
              </div>

              <div className={`rounded-3xl border p-6 shadow-sm ${cardBg}`}>
                <h3 className="text-lg font-extrabold mb-4">Order History ({userOrderHistory.length})</h3>
                {userOrderHistory.length === 0 ? (
                  <p className="text-xs opacity-70">No orders placed under this profile yet.</p>
                ) : (
                  <div className="space-y-3">
                    {userOrderHistory.map(o => (
                      <div key={o._id || o.orderId} className="p-4 rounded-2xl border border-slate-500/15 flex flex-wrap justify-between items-center gap-3 text-xs">
                        <div>
                          <p className="font-mono opacity-65">#{String(o.orderId || o._id || '').slice(-6).toUpperCase()} • {o.status}</p>
                          <p className="font-bold text-sm mt-0.5">{(o.items || []).map(i => `${i.name} ×${i.cartQuantity}`).join(', ')}</p>
                        </div>
                        <div className="flex items-center gap-3">
                          {o.prescriptionUrl && (
                            <a href={o.prescriptionUrl} target="_blank" rel="noreferrer" className="text-emerald-600 font-bold underline">
                              View Prescription
                            </a>
                          )}
                          <p className="font-extrabold text-emerald-600 text-sm">Rs {o.totalBill}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      )}

      {/* ==================== ORDER CONFIRMATION VIEW ==================== */}
      {currentView === 'orderSuccess' && orderConfirmation && (
        <div className="max-w-2xl mx-auto px-4 py-10 anim-pop">
          <div className={`rounded-3xl shadow-lg border overflow-hidden ${cardBg}`}>
            <div className="bg-emerald-900 text-white p-8 text-center">
              <div className="w-16 h-16 mx-auto rounded-2xl bg-emerald-500 text-slate-950 flex items-center justify-center text-3xl font-black mb-3">✓</div>
              <span className="inline-block px-3 py-1 rounded-full bg-white/15 text-emerald-200 text-xs font-bold mb-2">Order #{orderConfirmation.orderId}</span>
              <h2 className="text-2xl md:text-3xl font-extrabold">
                {orderConfirmation.synced === false ? 'Order Queued Locally' : 'Order Placed Successfully'}
              </h2>
              <p className="text-emerald-100 text-xs md:text-sm mt-1.5">
                {orderConfirmation.synced === false
                  ? 'Saved offline and will sync once network access is restored.'
                  : `Thank you, ${orderConfirmation.customerName}. Your order has been recorded.`}
              </p>
            </div>
            <div className="p-6 md:p-8 space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                <div className="p-4 rounded-2xl bg-slate-500/5 border border-slate-500/15">
                  <p className="text-[11px] font-bold uppercase opacity-60">Recipient</p>
                  <p className="font-bold mt-1">{orderConfirmation.customerName}</p>
                  <p className="text-xs opacity-75 mt-0.5">{orderConfirmation.phone}</p>
                  <p className="text-xs opacity-75 mt-0.5">{orderConfirmation.address}</p>
                </div>
                <div className="p-4 rounded-2xl bg-slate-500/5 border border-slate-500/15">
                  <p className="text-[11px] font-bold uppercase opacity-60">Order Details</p>
                  <p className="font-bold text-emerald-600 mt-1">{orderConfirmation.synced === false ? 'Pending Sync' : 'Confirmed'}</p>
                  <p className="text-xs opacity-75 mt-0.5">Payment: {orderConfirmation.paymentMethod}</p>
                  <p className="text-xs opacity-60 mt-0.5">{orderConfirmation.date}</p>
                </div>
              </div>
              <div className="rounded-2xl border border-slate-500/15 p-4 space-y-2 text-sm">
                {orderConfirmation.items.map(it => (
                  <div key={it._id} className="flex justify-between">
                    <span>{it.name} × {it.cartQuantity}</span>
                    <span className="font-bold">Rs {it.price * it.cartQuantity}</span>
                  </div>
                ))}
                <div className="flex justify-between text-base font-extrabold pt-3 border-t border-slate-500/15">
                  <span>Total Payable</span>
                  <span className="text-emerald-600">Rs {orderConfirmation.totalBill}</span>
                </div>
              </div>
              <div className="flex flex-wrap gap-3">
                <button
                  onClick={() => {
                    setTrackQuery(orderConfirmation.orderId || orderConfirmation.phone)
                    setTrackSearched(true)
                    setCurrentView('track')
                  }}
                  className="flex-1 bg-slate-900 hover:bg-slate-800 text-white font-bold py-3.5 rounded-xl text-xs cursor-pointer"
                >
                  Track Order
                </button>
                <button onClick={() => setCurrentView('store')} className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3.5 rounded-xl text-xs cursor-pointer">
                  Back to Store
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ==================== STOREFRONT VIEW ==================== */}
      {currentView === 'store' && (
        <main className="max-w-7xl mx-auto px-4 md:px-6 pb-16 space-y-12">
          {/* Hero Banner */}
          <section id="hero" style={{ background: activeTheme.bg }} className="rounded-3xl text-white p-7 md:p-12 shadow-lg transition-colors duration-500">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              <div className="lg:col-span-7 space-y-4">
                <span className="inline-block px-3.5 py-1 rounded-full bg-white/15 border border-white/20 text-xs font-bold">
                  {activeTheme.tag}
                </span>
                <h1 className="text-3xl md:text-5xl font-extrabold leading-tight tracking-tight">
                  Health Guidance Assistant <span style={{ color: activeTheme.accent }}>&amp; Online Pharmacy</span>
                </h1>
                <p className="text-white/85 text-sm md:text-base max-w-2xl leading-relaxed">
                  Check general guidance for everyday symptoms, order verified medicines with prescription upload, and track deliveries in real time.
                </p>
                <div className="flex flex-wrap gap-3 pt-2">
                  <button
                    onClick={() => { setActiveNav('healthGuide'); setCurrentView('healthGuide') }}
                    className="bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold px-6 py-3 rounded-xl text-xs md:text-sm cursor-pointer"
                  >
                    Open Health Guidance Assistant
                  </button>
                  <a href="#catalog" className="bg-white/15 hover:bg-white/25 border border-white/20 text-white font-bold px-6 py-3 rounded-xl text-xs md:text-sm">
                    Browse Medicines
                  </a>
                </div>
              </div>

              <div className="lg:col-span-5 relative h-[280px] flex items-center justify-center">
                {featuredMeds.map((med, idx) => (
                  <div
                    key={med._qKey || med._id || idx}
                    onClick={() => !String(med._id).startsWith('demo') && setSelectedMed(med)}
                    style={{ ...getQueueCardStyle(idx), transition: 'all 0.55s ease' }}
                    className="absolute w-56 rounded-2xl bg-white text-slate-900 p-3.5 shadow-xl border border-slate-200 cursor-pointer"
                  >
                    <div className="h-32 bg-slate-100 rounded-xl p-2.5 flex items-center justify-center mb-2.5">
                      <img src={med.imageUrl || FALLBACK_IMG} onError={e => { e.currentTarget.src = FALLBACK_IMG }} alt={med.name} className="max-h-full object-contain" />
                    </div>
                    <h3 className="font-bold text-sm truncate">{med.name}</h3>
                    <div className="flex justify-between items-center mt-1">
                      <span className="text-xs text-slate-500 truncate">{med.formula}</span>
                      <span className="font-extrabold text-emerald-700 text-sm">Rs {med.price}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* Main Feature Banner for Health Guidance Assistant */}
          <section className={`rounded-3xl border p-6 md:p-8 shadow-sm ${cardBg}`}>
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
              <div className="space-y-1.5 max-w-2xl">
                <span className="text-xs font-extrabold uppercase tracking-wider text-emerald-600">Main Guidance Feature</span>
                <h2 className="text-2xl md:text-3xl font-extrabold">Health Guidance &amp; Symptom Helper</h2>
                <p className="text-xs md:text-sm opacity-75 leading-relaxed">
                  Not sure what care steps fit mild symptoms or when to visit a clinic? Use the dedicated Health Guidance Assistant for structured care advice, doctor consultation notes, and matching medicines.
                </p>
              </div>
              <button
                onClick={() => { setActiveNav('healthGuide'); setCurrentView('healthGuide') }}
                className="px-5 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-extrabold shrink-0 cursor-pointer"
              >
                Start Symptom Check →
              </button>
            </div>
          </section>

          {/* Medicines Catalog */}
          <section id="catalog">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
              <div>
                <h2 className="text-2xl md:text-3xl font-extrabold">Medicines Catalog</h2>
                <p className="text-xs opacity-70">{filteredStoreMeds.length} medicines available</p>
              </div>
              <div className="flex flex-wrap gap-2 w-full md:w-auto">
                <input
                  type="text"
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  placeholder="Search medicine or formula..."
                  className={`flex-1 md:w-64 px-4 py-2.5 rounded-xl border text-xs outline-none ${darkMode ? 'bg-slate-900 border-slate-700 text-white' : 'bg-white border-slate-300'}`}
                />
                {['all', 'inStock', 'budget'].map(f => (
                  <button
                    key={f}
                    onClick={() => setStoreFilter(f)}
                    className={`px-3.5 py-2.5 rounded-xl text-xs font-bold border transition cursor-pointer ${storeFilter === f ? 'bg-emerald-600 text-white border-emerald-600' : `${cardBg} hover:border-emerald-500`}`}
                  >
                    {f === 'all' ? 'All' : f === 'inStock' ? 'In Stock' : 'Under Rs 500'}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {filteredStoreMeds.map(med => (
                <div
                  key={med._id}
                  onClick={() => setSelectedMed(med)}
                  className={`group med-card-hover rounded-2xl border p-5 flex gap-4 hover:border-emerald-500 cursor-pointer ${cardBg}`}
                >
                  <div className="w-24 h-24 shrink-0 rounded-xl bg-slate-100 p-2 flex items-center justify-center overflow-hidden">
                    <img
                      src={med.imageUrl || FALLBACK_IMG}
                      onError={e => { e.currentTarget.src = FALLBACK_IMG }}
                      alt={med.name}
                      className="max-h-full object-contain transition-transform duration-200 group-hover:scale-105"
                    />
                  </div>
                  <div className="flex-1 min-w-0 flex flex-col justify-between">
                    <div>
                      <span className={`inline-block text-[10px] font-bold px-2.5 py-0.5 rounded-full mb-1 ${med.stock > 0 ? 'bg-emerald-500/15 text-emerald-600' : 'bg-rose-500/15 text-rose-600'}`}>
                        {med.stock > 0 ? `${med.stock} In Stock` : 'Out of Stock'}
                      </span>
                      <h3 className="font-bold text-base truncate">{med.name}</h3>
                      <p className="text-xs opacity-70 truncate">{med.formula}</p>
                    </div>
                    <div className="mt-3">
                      <p className="text-lg font-extrabold text-emerald-600 mb-2">Rs {med.price}</p>
                      <div className="flex gap-2" onClick={e => e.stopPropagation()}>
                        <button onClick={() => addToCart(med)} disabled={med.stock <= 0} className="flex-1 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold disabled:opacity-40 cursor-pointer">Add Cart</button>
                        <button onClick={() => buyNow(med)} disabled={med.stock <= 0} className="flex-1 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold disabled:opacity-40 cursor-pointer">Buy Now</button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Reviews & FAQ */}
          <section id="faq" className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className={`rounded-3xl border p-6 md:p-7 ${cardBg}`}>
              <h3 className="text-lg font-extrabold mb-4">Feedback &amp; Reviews</h3>
              <div className="space-y-3.5">
                {REVIEWS.map((r, idx) => (
                  <div key={idx} className="p-4 rounded-2xl bg-slate-500/5 border border-slate-500/15">
                    <p className="text-xs leading-relaxed opacity-85">“{r.text}”</p>
                    <p className="text-xs font-bold mt-2 text-emerald-600">{r.name} • <span className="opacity-65 font-normal">{r.role}</span></p>
                  </div>
                ))}
              </div>
            </div>

            <div className={`rounded-3xl border p-6 md:p-7 ${cardBg}`}>
              <h3 className="text-lg font-extrabold mb-4">Frequently Asked Questions</h3>
              <div className="divide-y divide-slate-500/15">
                {FAQS.map((f, idx) => (
                  <div key={idx} className="py-3">
                    <button onClick={() => setOpenFaq(openFaq === idx ? -1 : idx)} className="w-full text-left font-bold text-sm flex justify-between items-center cursor-pointer">
                      <span>{f.q}</span>
                      <span className="text-emerald-600 font-bold">{openFaq === idx ? '−' : '+'}</span>
                    </button>
                    {openFaq === idx && <p className="text-xs opacity-75 mt-2 leading-relaxed">{f.a}</p>}
                  </div>
                ))}
              </div>
            </div>
          </section>
        </main>
      )}

      {/* ==================== CART & CHECKOUT VIEW ==================== */}
      {currentView === 'cart' && (
        <div className="max-w-6xl mx-auto px-4 md:px-6 py-10 grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className={`lg:col-span-7 rounded-3xl border p-6 h-fit ${cardBg}`}>
            <h2 className="text-xl font-extrabold pb-4 mb-4 border-b border-slate-500/15">Shopping Cart</h2>
            {cart.length === 0 ? (
              <div className="text-center py-10">
                <p className="opacity-70 mb-4 text-sm">Your cart is empty.</p>
                <button onClick={() => setCurrentView('store')} className="bg-emerald-600 text-white px-6 py-2.5 rounded-xl font-bold text-xs cursor-pointer">Browse Medicines</button>
              </div>
            ) : (
              <div className="space-y-4">
                {cart.map(item => (
                  <div key={item._id} className="flex items-center justify-between gap-3 pb-3 border-b border-slate-500/15">
                    <div>
                      <h4 className="font-bold text-sm">{item.name}</h4>
                      <p className="text-xs opacity-65">Rs {item.price} each</p>
                    </div>
                    <div className="flex items-center gap-3">
                      <button onClick={() => updateCartQty(item._id, -1)} className="w-7 h-7 rounded-lg bg-slate-500/15 font-bold cursor-pointer">−</button>
                      <span className="text-xs font-bold">{item.cartQuantity}</span>
                      <button onClick={() => updateCartQty(item._id, 1)} className="w-7 h-7 rounded-lg bg-slate-500/15 font-bold cursor-pointer">+</button>
                      <span className="font-extrabold text-sm text-emerald-600 min-w-[65px] text-right">Rs {item.price * item.cartQuantity}</span>
                      <button onClick={() => removeFromCart(item._id)} className="text-rose-500 font-bold text-xs cursor-pointer">✕</button>
                    </div>
                  </div>
                ))}
                <div className="pt-3 space-y-1.5 text-sm">
                  <div className="flex justify-between"><span>Subtotal</span><span>Rs {cartSubTotal}</span></div>
                  <div className="flex justify-between"><span>Delivery (Free &gt; Rs 1500)</span><span>Rs {deliveryCharges}</span></div>
                  <div className="flex justify-between text-base font-extrabold pt-2 border-t border-slate-500/15">
                    <span>Total Payable</span><span className="text-emerald-600">Rs {cartTotal}</span>
                  </div>
                </div>
              </div>
            )}
          </div>

          <div className={`lg:col-span-5 rounded-3xl border p-6 h-fit ${cardBg}`}>
            <h2 className="text-xl font-extrabold pb-4 mb-4 border-b border-slate-500/15">Checkout Details</h2>
            <form onSubmit={handleCheckout} className="space-y-4">
              <div><label className="block text-xs font-bold uppercase mb-1">Full Name</label><input type="text" required value={checkoutData.customerName} onChange={e => setCheckoutData({ ...checkoutData, customerName: e.target.value })} className={`w-full p-3 rounded-xl border text-sm ${darkMode ? 'bg-slate-800 border-slate-700' : 'bg-slate-50 border-slate-300'}`} /></div>
              <div><label className="block text-xs font-bold uppercase mb-1">Phone Number</label><input type="text" required placeholder="03xxxxxxxxx" value={checkoutData.phone} onChange={e => setCheckoutData({ ...checkoutData, phone: e.target.value })} className={`w-full p-3 rounded-xl border text-sm ${darkMode ? 'bg-slate-800 border-slate-700' : 'bg-slate-50 border-slate-300'}`} /></div>
              <div><label className="block text-xs font-bold uppercase mb-1">Delivery Address</label><textarea rows="2" required value={checkoutData.address} onChange={e => setCheckoutData({ ...checkoutData, address: e.target.value })} className={`w-full p-3 rounded-xl border text-sm ${darkMode ? 'bg-slate-800 border-slate-700' : 'bg-slate-50 border-slate-300'}`} /></div>
              <div><label className="block text-xs font-bold uppercase mb-1">Prescription Image (Optional)</label><input type="file" accept="image/*,.pdf" onChange={e => setCheckoutData({ ...checkoutData, prescriptionFile: e.target.files[0] })} className="w-full text-xs" /></div>
              <div>
                <label className="block text-xs font-bold uppercase mb-1">Payment Method</label>
                <select value={checkoutData.paymentMethod} onChange={e => setCheckoutData({ ...checkoutData, paymentMethod: e.target.value, transactionId: '' })} className={`w-full p-3 rounded-xl border text-sm font-bold ${darkMode ? 'bg-slate-800 border-slate-700' : 'bg-slate-50 border-slate-300'}`}>
                  <option value="COD">Cash on Delivery (COD)</option>
                  <option value="JazzCash">JazzCash Online Payment</option>
                </select>
                {checkoutData.paymentMethod === 'JazzCash' && (
                  <div className="mt-3 p-3 rounded-xl bg-rose-50 border border-rose-200 text-slate-900">
                    <p className="text-xs font-bold text-rose-700 mb-1">JazzCash Number: 03095518882</p>
                    <input type="text" required placeholder="Enter 11-12 Digit Transaction ID" value={checkoutData.transactionId} onChange={e => setCheckoutData({ ...checkoutData, transactionId: e.target.value })} className="w-full p-2 rounded-lg border border-rose-300 bg-white text-xs font-mono" />
                  </div>
                )}
              </div>
              <button type="submit" disabled={!cart.length} className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3.5 rounded-xl disabled:opacity-40 cursor-pointer">
                Place Order
              </button>
            </form>
          </div>
        </div>
      )}

      {/* ==================== ADMIN LOGIN VIEW ==================== */}
      {currentView === 'adminLogin' && (
        <div className="max-w-md mx-auto px-4 py-14 anim-pop">
          <div className={`rounded-3xl border p-8 shadow-sm ${cardBg}`}>
            <span className="text-xs font-extrabold uppercase tracking-wider text-emerald-600">Staff Access</span>
            <h1 className="text-2xl font-extrabold mt-1 mb-1">Admin Sign In</h1>
            <p className="text-xs opacity-75 mb-6">Manage orders, prescriptions, medicine inventory, and stock alerts.</p>
            <form onSubmit={handleLogin} className="space-y-4">
              <div><label className="block text-xs font-bold uppercase mb-1">Admin Email</label><input type="email" required value={loginData.email} onChange={e => setLoginData({ ...loginData, email: e.target.value })} className={`w-full p-3 rounded-xl border text-sm ${darkMode ? 'bg-slate-800 border-slate-700' : 'bg-slate-50 border-slate-300'}`} /></div>
              <div><label className="block text-xs font-bold uppercase mb-1">Password</label><input type="password" required value={loginData.password} onChange={e => setLoginData({ ...loginData, password: e.target.value })} className={`w-full p-3 rounded-xl border text-sm ${darkMode ? 'bg-slate-800 border-slate-700' : 'bg-slate-50 border-slate-300'}`} /></div>
              <button type="submit" className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3.5 rounded-xl cursor-pointer">Sign In</button>
            </form>
          </div>
        </div>
      )}

      {/* ==================== OPERATIONS DASHBOARD VIEW ==================== */}
      {currentView === 'adminDashboard' && isAdmin && (
        <div className="min-h-screen bg-slate-950 text-slate-100">
          <div className="max-w-7xl mx-auto px-4 md:px-6 py-6">
            <div className="rounded-3xl bg-slate-900 border border-slate-800 p-5 md:p-6 mb-7 flex flex-wrap justify-between items-center gap-4">
              <div>
                <div className="flex items-center gap-2.5">
                  <h1 className="text-xl md:text-2xl font-extrabold text-white">MedCare Operations Dashboard</h1>
                  <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-[10px] font-bold text-emerald-400">
                    {isOnline ? 'Connected' : 'Offline Cache'}
                  </span>
                </div>
                <p className="text-xs text-slate-400 mt-0.5">Order processing, prescription review, inventory control, and stock alerts</p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {[
                  { id: 'overview', label: 'Overview', icon: '📊' },
                  { id: 'orders', label: `Orders (${orders.length})`, icon: '📦' },
                  { id: 'inventory', label: `Inventory (${medicines.length})`, icon: '💊' },
                  { id: 'alerts', label: `Alerts (${lowStockAlerts.length + expiryAlerts.length})`, icon: '🚨' }
                ].map(t => (
                  <button
                    key={t.id}
                    onClick={() => setAdminTab(t.id)}
                    className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition cursor-pointer ${
                      adminTab === t.id ? 'bg-emerald-600 text-white' : 'bg-slate-800 hover:bg-slate-700 text-slate-300'
                    }`}
                  >
                    <span>{t.icon}</span>
                    <span>{t.label}</span>
                  </button>
                ))}
                <button onClick={() => setCurrentView('store')} className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold cursor-pointer">Storefront</button>
                <button onClick={() => { setIsAdmin(false); setCurrentView('store') }} className="px-3.5 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold cursor-pointer">Logout</button>
              </div>
            </div>

            {adminTab === 'overview' && (
              <div className="space-y-6 anim-pop">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  <div className="rounded-2xl bg-slate-900 border border-slate-800 p-5">
                    <p className="text-[11px] font-bold uppercase text-slate-400">Total Revenue</p>
                    <p className="text-2xl md:text-3xl font-extrabold text-white mt-1.5">Rs {analytics.totalRevenue.toLocaleString()}</p>
                    <p className="text-[11px] text-slate-400 mt-1">COD: Rs {analytics.codRevenue} • JazzCash: Rs {analytics.jazzRevenue}</p>
                  </div>

                  <div className="rounded-2xl bg-slate-900 border border-slate-800 p-5">
                    <p className="text-[11px] font-bold uppercase text-slate-400">Total Orders</p>
                    <p className="text-2xl md:text-3xl font-extrabold text-white mt-1.5">{orders.length}</p>
                    <p className="text-[11px] text-slate-400 mt-1">Pending: {analytics.pendingCount} • Delivered: {analytics.deliveredCount}</p>
                  </div>

                  <div className="rounded-2xl bg-slate-900 border border-slate-800 p-5">
                    <p className="text-[11px] font-bold uppercase text-slate-400">Inventory Value</p>
                    <p className="text-2xl md:text-3xl font-extrabold text-white mt-1.5">Rs {analytics.inventoryValue.toLocaleString()}</p>
                    <p className="text-[11px] text-slate-400 mt-1">{analytics.totalStockUnits} Total Units</p>
                  </div>

                  <div className="rounded-2xl bg-slate-900 border border-slate-800 p-5">
                    <p className="text-[11px] font-bold uppercase text-slate-400">Stock &amp; Expiry Alerts</p>
                    <p className="text-2xl md:text-3xl font-extrabold text-white mt-1.5">{lowStockAlerts.length + expiryAlerts.length}</p>
                    <p className="text-[11px] text-slate-400 mt-1">Low Stock: {lowStockAlerts.length} • Expiring: {expiryAlerts.length}</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                  <div className="lg:col-span-7 rounded-2xl bg-slate-900 border border-slate-800 p-6">
                    <div className="flex justify-between items-center mb-5">
                      <div>
                        <h2 className="text-base font-extrabold text-white">Medicine Stock Levels</h2>
                        <p className="text-xs text-slate-400">Current unit counts across key catalog items</p>
                      </div>
                    </div>

                    <div className="h-52 flex items-end justify-around gap-3 px-2 pt-6 pb-2 rounded-2xl bg-slate-950 border border-slate-800/80">
                      {(medicines.slice(0, 6).length ? medicines.slice(0, 6) : SEED_MEDICINES).map((m, idx) => {
                        const pct = Math.min(100, Math.max(18, Math.round(((Number(m.stock) || 10) / 80) * 100)))
                        return (
                          <div key={m._id || idx} className="flex-1 flex flex-col items-center h-full justify-end">
                            <span className="text-[10px] font-bold text-slate-300 mb-1">{m.stock}u</span>
                            <div
                              style={{ height: `${pct}%`, animationDelay: `${idx * 0.07}s` }}
                              className="dash-bar w-full max-w-[42px] rounded-t-xl bg-gradient-to-t from-emerald-600 to-emerald-400"
                            />
                            <span className="text-[10px] text-slate-400 mt-2 truncate max-w-[68px] text-center">{m.name}</span>
                          </div>
                        )
                      })}
                    </div>
                  </div>

                  <div className="lg:col-span-5 rounded-2xl bg-slate-900 border border-slate-800 p-6 flex flex-col justify-between">
                    <div>
                      <h2 className="text-base font-extrabold text-white">Order Fulfillment Summary</h2>
                      <p className="text-xs text-slate-400">Distribution of customer orders by stage</p>
                    </div>

                    <div className="my-5 flex items-center justify-center">
                      <div className="w-32 h-32 rounded-full border-4 border-emerald-500/30 flex flex-col items-center justify-center bg-slate-950">
                        <span className="text-2xl font-extrabold text-white">{orders.length}</span>
                        <span className="text-[10px] uppercase tracking-wider text-slate-400 font-bold">Total Orders</span>
                      </div>
                    </div>

                    <div className="grid grid-cols-3 gap-2 text-center text-xs">
                      <div className="p-2.5 rounded-xl bg-amber-500/10 border border-amber-500/20">
                        <p className="font-extrabold text-amber-400 text-base">{analytics.pendingCount}</p>
                        <p className="text-[10px] text-slate-400">Pending</p>
                      </div>
                      <div className="p-2.5 rounded-xl bg-sky-500/10 border border-sky-500/20">
                        <p className="font-extrabold text-sky-400 text-base">{analytics.shippedCount}</p>
                        <p className="text-[10px] text-slate-400">Shipped</p>
                      </div>
                      <div className="p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20">
                        <p className="font-extrabold text-emerald-400 text-base">{analytics.deliveredCount}</p>
                        <p className="text-[10px] text-slate-400">Delivered</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {adminTab === 'orders' && (
              <div className="rounded-2xl bg-slate-900 border border-slate-800 overflow-x-auto anim-pop">
                <div className="p-4 flex flex-wrap justify-between items-center gap-3 border-b border-slate-800">
                  <div className="flex gap-2">
                    {['All', 'Pending', 'Shipped', 'Delivered'].map(st => (
                      <button key={st} onClick={() => setOrderStatusFilter(st)} className={`px-3.5 py-1.5 rounded-xl text-xs font-bold cursor-pointer ${orderStatusFilter === st ? 'bg-emerald-600 text-white' : 'bg-slate-800 text-slate-300'}`}>{st}</button>
                    ))}
                  </div>
                  <input type="text" value={orderSearch} onChange={e => setOrderSearch(e.target.value)} placeholder="Search customer or phone..." className="px-3.5 py-2 rounded-xl border border-slate-700 bg-slate-950 text-white text-xs outline-none" />
                </div>
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-slate-800 uppercase text-slate-400">
                      <th className="p-4">Customer</th>
                      <th className="p-4">Items</th>
                      <th className="p-4">Payment</th>
                      <th className="p-4">Prescription</th>
                      <th className="p-4">Status</th>
                      <th className="p-4">Notify</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800">
                    {filteredOrders.map(o => (
                      <tr key={o._id || o.orderId} className="hover:bg-white/[0.02]">
                        <td className="p-4"><p className="font-bold text-white">{o.customerName}</p><p className="text-slate-400">{o.phone}</p><p className="text-slate-500">{o.address}</p></td>
                        <td className="p-4">{(o.items || []).map((i, idx) => <div key={idx}>{i.name} × {i.cartQuantity}</div>)}<p className="font-extrabold text-emerald-400 mt-1">Rs {o.totalBill}</p></td>
                        <td className="p-4"><p className="font-bold">{o.paymentMethod}</p>{o.transactionId && <p className="font-mono text-slate-400">TID: {o.transactionId}</p>}</td>
                        <td className="p-4">{o.prescriptionUrl ? <a href={o.prescriptionUrl} target="_blank" rel="noreferrer" className="text-emerald-400 font-bold underline">View Prescription</a> : '—'}</td>
                        <td className="p-4">
                          <select value={o.status || 'Pending'} onChange={e => updateOrderStatus(o._id, e.target.value)} className="p-2 rounded-xl border border-slate-700 bg-slate-950 text-white font-bold">
                            <option value="Pending">Pending</option>
                            <option value="Shipped">Shipped</option>
                            <option value="Delivered">Delivered</option>
                          </select>
                        </td>
                        <td className="p-4 flex gap-1.5">
                          <button onClick={() => sendWhatsApp(o)} className="px-2.5 py-1.5 rounded-lg bg-emerald-600 text-white font-bold cursor-pointer">WA</button>
                          <button onClick={() => sendSMS(o)} className="px-2.5 py-1.5 rounded-lg bg-sky-600 text-white font-bold cursor-pointer">SMS</button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {adminTab === 'inventory' && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 anim-pop">
                <div className="lg:col-span-4 rounded-2xl bg-slate-900 border border-slate-800 p-6 h-fit">
                  <div className="flex justify-between items-center mb-4">
                    <h2 className="font-extrabold text-sm text-white">Add Medicine</h2>
                    <button onClick={fixPictures} className="text-xs font-bold text-emerald-400 underline cursor-pointer">Seed Samples</button>
                  </div>
                  <form onSubmit={handleAddMedicine} className="space-y-3">
                    <input type="text" required placeholder="Medicine Name" value={newMed.name} onChange={e => setNewMed({ ...newMed, name: e.target.value })} className="w-full p-2.5 rounded-xl border border-slate-700 bg-slate-950 text-white text-xs outline-none" />
                    <input type="text" required placeholder="Formula" value={newMed.formula} onChange={e => setNewMed({ ...newMed, formula: e.target.value })} className="w-full p-2.5 rounded-xl border border-slate-700 bg-slate-950 text-white text-xs outline-none" />
                    <div className="grid grid-cols-2 gap-2">
                      <input type="number" required placeholder="Price" value={newMed.price} onChange={e => setNewMed({ ...newMed, price: e.target.value })} className="w-full p-2.5 rounded-xl border border-slate-700 bg-slate-950 text-white text-xs outline-none" />
                      <input type="number" required placeholder="Stock" value={newMed.stock} onChange={e => setNewMed({ ...newMed, stock: e.target.value })} className="w-full p-2.5 rounded-xl border border-slate-700 bg-slate-950 text-white text-xs outline-none" />
                    </div>
                    <input type="date" required value={newMed.expiryDate} onChange={e => setNewMed({ ...newMed, expiryDate: e.target.value })} className="w-full p-2.5 rounded-xl border border-slate-700 bg-slate-950 text-white text-xs outline-none" />
                    <input type="text" placeholder="Image URL (optional)" value={newMed.imageUrl} onChange={e => setNewMed({ ...newMed, imageUrl: e.target.value })} className="w-full p-2.5 rounded-xl border border-slate-700 bg-slate-950 text-white text-xs outline-none" />
                    <input id="fileInput" type="file" accept="image/*" onChange={e => setNewMed({ ...newMed, imageFile: e.target.files[0] })} className="w-full text-xs text-slate-300" />
                    <button type="submit" className="w-full py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold cursor-pointer">Add Medicine</button>
                  </form>
                </div>

                <div className="lg:col-span-8 rounded-2xl bg-slate-900 border border-slate-800 overflow-x-auto">
                  <div className="p-4 border-b border-slate-800">
                    <input type="text" value={invSearch} onChange={e => setInvSearch(e.target.value)} placeholder="Search inventory..." className="w-full md:w-64 px-3.5 py-2 rounded-xl border border-slate-700 bg-slate-950 text-white text-xs outline-none" />
                  </div>
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-slate-800 uppercase text-slate-400">
                        <th className="p-4">Medicine</th>
                        <th className="p-4">Price</th>
                        <th className="p-4">Stock</th>
                        <th className="p-4">Expiry</th>
                        <th className="p-4">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800">
                      {filteredInventory.map(m => (
                        <tr key={m._id} className="hover:bg-white/[0.02]">
                          <td className="p-4"><p className="font-bold text-white">{m.name}</p><p className="text-slate-400">{m.formula}</p></td>
                          <td className="p-4 font-bold text-emerald-400">Rs {m.price}</td>
                          <td className="p-4 font-bold">{m.stock}</td>
                          <td className="p-4 text-slate-300">{m.expiryDate || '—'}</td>
                          <td className="p-4 flex gap-2">
                            <button onClick={() => setEditingMed(m)} className="px-2.5 py-1 rounded-lg bg-amber-500/20 text-amber-300 font-bold cursor-pointer">Edit</button>
                            <button onClick={() => handleDeleteMedicine(m._id)} className="px-2.5 py-1 rounded-lg bg-rose-500/20 text-rose-300 font-bold cursor-pointer">Delete</button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {adminTab === 'alerts' && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 anim-pop">
                <div className="rounded-2xl bg-slate-900 border border-rose-500/30 p-6">
                  <h2 className="font-extrabold text-sm text-rose-400 mb-4">Low Stock (&lt; 10 Units): {lowStockAlerts.length}</h2>
                  <div className="space-y-2.5">
                    {lowStockAlerts.map(m => (
                      <div key={m._id} className="p-3.5 rounded-xl bg-slate-950 border border-rose-500/20 flex justify-between items-center text-xs">
                        <div>
                          <p className="font-bold text-white">{m.name}</p>
                          <p className="text-slate-400">{m.formula}</p>
                        </div>
                        <div className="flex items-center gap-3">
                          <span className="font-bold text-rose-400">{m.stock} left</span>
                          <button onClick={() => setEditingMed(m)} className="px-3 py-1 rounded-lg bg-amber-500/20 text-amber-300 font-bold cursor-pointer">Restock</button>
                        </div>
                      </div>
                    ))}
                    {lowStockAlerts.length === 0 && <p className="text-xs text-slate-400">No low-stock items.</p>}
                  </div>
                </div>

                <div className="rounded-2xl bg-slate-900 border border-amber-500/30 p-6">
                  <h2 className="font-extrabold text-sm text-amber-400 mb-4">Expiring Within 60 Days: {expiryAlerts.length}</h2>
                  <div className="space-y-2.5">
                    {expiryAlerts.map(m => (
                      <div key={m._id} className="p-3.5 rounded-xl bg-slate-950 border border-amber-500/20 flex justify-between items-center text-xs">
                        <div>
                          <p className="font-bold text-white">{m.name}</p>
                          <p className="text-slate-400">{m.formula}</p>
                        </div>
                        <span className="font-bold text-amber-400">{m.expiryDate}</span>
                      </div>
                    ))}
                    {expiryAlerts.length === 0 && <p className="text-xs text-slate-400">No items expiring within 60 days.</p>}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}

export default App
