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
    id: 'fever_flu',
    title: 'Fever, Flu & Body Ache',
    keys: ['fever', 'bukhar', 'temperature', 'chills', 'body ache', 'flu', 'nazla', 'zukam', 'shivering', 'thakan'],
    advice: 'Hydrate with water, ORS, or warm fluids; take rest and monitor temperature every 4-6 hours.',
    doctorNote: 'Consult a doctor if temperature stays high (>102°F), lasts more than 3 days, or causes severe headache, neck stiffness, or rash.',
    formulaHints: ['paracetamol', 'ibuprofen', 'pseudoephedrine']
  },
  {
    id: 'head_pain',
    title: 'Headache & Migraine Discomfort',
    keys: ['headache', 'sar dard', 'head pain', 'migraine', 'temple', 'forehead', 'dizzy', 'chakkar'],
    advice: 'Rest in a quiet, dimly lit room, stay hydrated, avoid screen strain, and note any visual or stress triggers.',
    doctorNote: 'Seek prompt medical care if headache is sudden and severe, follows head injury, or comes with vision loss, weakness, or vomiting.',
    formulaHints: ['paracetamol', 'ibuprofen']
  },
  {
    id: 'stomach_acidity',
    title: 'Acidity, Gas & Stomach Upset',
    keys: ['acidity', 'gas', 'heartburn', 'tezabiat', 'stomach', 'pet', 'ulcer', 'reflux', 'bloating', 'indigestion', 'nausea', 'ulti'],
    advice: 'Eat smaller, timely meals; avoid spicy, fried, carbonated, or late-night heavy foods and remain upright for 45 minutes after eating.',
    doctorNote: 'See a doctor if pain is sharp/severe, persistent vomiting occurs, or you notice blood/black stools or difficulty swallowing.',
    formulaHints: ['omeprazole', 'esomeprazole', 'antacid']
  },
  {
    id: 'allergy_skin',
    title: 'Allergy, Sneezing & Skin Irritation',
    keys: ['allergy', 'sneeze', 'chheenk', 'rash', 'khujli', 'itch', 'hive', 'runny nose', 'sinus', 'skin'],
    advice: 'Minimize exposure to dust, pollen, or suspected allergens; wash exposed skin with cool water and avoid scratching.',
    doctorNote: 'Get urgent medical attention if you notice swelling of lips, tongue, face, or throat, or any trouble breathing.',
    formulaHints: ['cetirizine', 'loratadine', 'fexofenadine']
  },
  {
    id: 'throat_cough',
    title: 'Throat Pain, Cough & Chest Congestion',
    keys: ['throat', 'gala', 'cough', 'khansi', 'chest', 'sore throat', 'phlegm', 'balgham', 'voice'],
    advice: 'Use warm salt-water gargles, sip warm fluids/honey-tea (for adults), and keep indoor air humidified.',
    doctorNote: 'Consult a physician if breathing feels short or wheezing, chest pain occurs, or cough/throat pain lasts over a week.',
    formulaHints: ['amoxiclav', 'co-amoxiclav', 'azithromycin', 'paracetamol']
  },
  {
    id: 'joint_dental',
    title: 'Joint, Muscle or Tooth Pain',
    keys: ['joint', 'jorr', 'muscle', 'patha', 'tooth', 'daant', 'back pain', 'kamar', 'sprain', 'swelling'],
    advice: 'Rest the strained area, apply a cold pack initially or warm compress for stiffness, and avoid heavy lifting.',
    doctorNote: 'Visit a doctor or dentist if there is visible swelling/pus, joint redness/warmth, or pain that does not ease.',
    formulaHints: ['ibuprofen', 'diclofenac', 'paracetamol']
  }
]

const HERO_THEMES = [
  { bg: 'radial-gradient(circle at 25% 25%, #0f766e 0%, #064e3b 50%, #022c22 100%)', orb: '#34d399', accent: '#6ee7b7', tag: 'Fast Pain & Fever Relief' },
  { bg: 'radial-gradient(circle at 25% 25%, #1d4ed8 0%, #1e3a8a 50%, #0f172a 100%)', orb: '#38bdf8', accent: '#7dd3fc', tag: '100% Authentic Healthcare' },
  { bg: 'radial-gradient(circle at 25% 25%, #be123c 0%, #881337 50%, #3b0764 100%)', orb: '#fb7185', accent: '#fda4af', tag: '24/7 Express Delivery' },
  { bg: 'radial-gradient(circle at 25% 25%, #9a3412 0%, #7c2d12 50%, #29150e 100%)', orb: '#fbbf24', accent: '#fde68a', tag: 'Doctor Verified Stock' }
]

const NAV_TABS = [
  { id: 'home', label: 'Home', icon: '🏠', href: '#hero' },
  { id: 'catalog', label: 'Medicines', icon: '💊', href: '#catalog' },
  { id: 'healthGuide', label: 'Health Guide', icon: '🩺', view: 'healthGuide' },
  { id: 'track', label: 'Track Order', icon: '📦', view: 'track' },
  { id: 'userLogin', label: 'User Login', icon: '👤', view: 'userLogin' },
  { id: 'tech', label: 'Tech', icon: '🧬', href: '#tech' },
  { id: 'faq', label: 'FAQ', icon: '💬', href: '#faq' }
]

const CAPSULE_GRANULES = [
  { tx: '-54px', ty: '-44px', c: '#f8fafc', s: 9, d: '0s' },
  { tx: '50px', ty: '-40px', c: '#99f6e4', s: 10, d: '0.07s' },
  { tx: '-58px', ty: '14px', c: '#fde68a', s: 8, d: '0.12s' },
  { tx: '58px', ty: '12px', c: '#fecdd3', s: 9, d: '0.05s' },
  { tx: '-22px', ty: '-60px', c: '#e2e8f0', s: 7, d: '0.1s' },
  { tx: '24px', ty: '54px', c: '#5eead4', s: 10, d: '0.09s' },
  { tx: '-34px', ty: '48px', c: '#fda4af', s: 8, d: '0.14s' },
  { tx: '42px', ty: '-10px', c: '#fef08a', s: 7, d: '0.04s' }
]

const FAQS = [
  { q: 'Are all medicines on PharmaCare 100% original?', a: 'Yes! Every medicine is sourced from licensed distributors, checked for batch expiry, and kept under safe storage conditions.' },
  { q: 'How does the Health Guide assistant analyze different symptoms?', a: 'It matches specific terms and body areas from your input—such as fever, headache, acidity, allergy, throat/cough, or joint/tooth pain—to provide tailored care notes and matching medicines.' },
  { q: 'What happens if my internet is weak or disconnects?', a: 'Your cached medicines, orders, and profile stay accessible, and offline orders queue up to sync automatically once reconnected.' },
  { q: 'What payment methods are supported?', a: 'You can pay via Cash on Delivery (COD) or instant online payment through our verified JazzCash gateway.' }
]

const REVIEWS = [
  { name: 'Ayesha Khan', role: 'Verified Patient', text: 'Ordered urgent medicines at night with a prescription upload. Clear status updates and timely delivery.' },
  { name: 'Usman Tariq', role: 'Regular Customer', text: 'Formula details, stock counts, and order tracking are clean, fast, and easy to use.' },
  { name: 'Dr. Bilal Ahmed', role: 'Healthcare Advisor', text: 'Structured symptom guidance, doctor referral notes, and expiry tracking make digital pharmacy workflows much clearer.' }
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

function Tilt3DCard({ children, className = '' }) {
  const cardRef = useRef(null)
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, gx: 50, gy: 50, active: false })

  const handleMove = (e) => {
    const el = cardRef.current
    if (!el) return
    const rect = el.getBoundingClientRect()
    const px = (e.clientX - rect.left) / rect.width
    const py = (e.clientY - rect.top) / rect.height
    setTilt({
      rx: (0.5 - py) * 16,
      ry: (px - 0.5) * 18,
      gx: px * 100,
      gy: py * 100,
      active: true
    })
  }

  const resetTilt = () => setTilt({ rx: 0, ry: 0, gx: 50, gy: 50, active: false })

  return (
    <div style={{ perspective: '1100px' }} className="h-full">
      <div
        ref={cardRef}
        onMouseMove={handleMove}
        onMouseLeave={resetTilt}
        style={{
          transform: `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg) translateZ(${tilt.active ? '12px' : '0px'})`,
          transition: tilt.active ? 'transform 0.08s ease-out' : 'transform 0.5s cubic-bezier(0.22, 1, 0.36, 1)',
          transformStyle: 'preserve-3d'
        }}
        className={`relative overflow-hidden h-full ${className}`}
      >
        <div
          className="pointer-events-none absolute inset-0 transition-opacity duration-300"
          style={{
            opacity: tilt.active ? 1 : 0,
            background: `radial-gradient(circle at ${tilt.gx}% ${tilt.gy}%, rgba(52, 211, 153, 0.22), transparent 60%)`
          }}
        />
        {children}
      </div>
    </div>
  )
}

function App() {
  const [currentView, setCurrentView] = useState('store')
  const [adminTab, setAdminTab] = useState('overview')
  const [darkMode, setDarkMode] = useState(false)
  const [liveTicker, setLiveTicker] = useState(0)
  const [isOnline, setIsOnline] = useState(() => (typeof navigator !== 'undefined' ? navigator.onLine : true))

  const [activeNav, setActiveNav] = useState('home')
  const navTabRefs = useRef({})
  const [pillStyle, setPillStyle] = useState({ left: 6, width: 84 })

  const [medicines, setMedicines] = useState(() => readSaved('pc_medicines_cache', SEED_MEDICINES))
  const [cart, setCart] = useState(() => readSaved('pc_cart_cache', []))
  const [orders, setOrders] = useState(() => readSaved('pc_orders_cache', []))
  const [offlineQueue, setOfflineQueue] = useState(() => readSaved('pc_offline_orders_queue', []))

  const [trackQuery, setTrackQuery] = useState('')
  const [trackSearched, setTrackSearched] = useState(false)

  const [customerUser, setCustomerUser] = useState(() => readSaved('pc_customer_user', null))
  const [userForm, setUserForm] = useState({ name: '', phone: '', address: '' })

  const [symptomInput, setSymptomInput] = useState('')
  const [symptomSeverity, setSymptomSeverity] = useState('Mild')
  const [guideResult, setGuideResult] = useState(null)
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
      showNotification(`${syncedCount} queued order(s) synced with server!`, 'success')
      loadOrders()
      loadMedicines()
    }
  }

  useEffect(() => {
    const handleOnline = () => {
      setIsOnline(true)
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
    let pulse
    if (isAdmin && currentView === 'adminDashboard') {
      interval = setInterval(() => {
        if (navigator.onLine) loadOrders()
      }, 6000)
      pulse = setInterval(() => setLiveTicker(t => t + 1), 1600)
    }
    return () => {
      clearInterval(interval)
      clearInterval(pulse)
    }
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
    const timer = setInterval(() => setHeroIndex(p => (p + 1) % featuredMeds.length), 4200)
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

  // Distinct, dynamic symptom analyzer based on user's written text and severity
  const buildLocalHealthAdvice = (rawSymptoms, severity) => {
    const cleanText = rawSymptoms.trim()
    const lower = cleanText.toLowerCase()

    const scored = SYMPTOM_GUIDES.map(guide => {
      const matchedKeys = guide.keys.filter(k => lower.includes(k))
      return { guide, matchedKeys, score: matchedKeys.length }
    }).sort((a, b) => b.score - a.score)

    const top = scored[0]
    const secondary = scored.slice(1).filter(s => s.score > 0).map(s => s.guide.title)

    const pool = medicines.length ? medicines : SEED_MEDICINES
    const activeHints = top && top.score > 0
      ? [...top.guide.formulaHints, ...scored.slice(1).filter(s => s.score > 0).flatMap(s => s.guide.formulaHints)]
      : lower.split(/\W+/).filter(w => w.length >= 4)

    const suggestedMeds = pool.filter(m => {
      const hay = `${m.name || ''} ${m.formula || ''}`.toLowerCase()
      return activeHints.some(h => hay.includes(h))
    })

    const isSevere = severity === 'Severe'
    const isModerate = severity === 'Moderate'

    return {
      queryText: cleanText,
      matchedTerms: top && top.score > 0 ? top.matchedKeys : cleanText.split(/\s+/).slice(0, 4),
      secondaryTopics: secondary,
      source: 'Dynamic Symptom Guidance Engine',
      condition: top && top.score > 0 ? top.guide.title : `Custom Symptom Check: "${cleanText.slice(0, 42)}"`,
      severity,
      advice: top && top.score > 0
        ? `${top.guide.advice}${isModerate ? ' Because symptoms are moderate, keep a symptom log and avoid skipping hydration or rest.' : ''}`
        : `For "${cleanText}", stay hydrated, get adequate rest, and observe whether the discomfort changes over the next 24 hours.`,
      doctorNote: isSevere
        ? `High/Severe severity noted: Please consult a doctor or visit a clinic promptly rather than waiting. ${top && top.score > 0 ? top.guide.doctorNote : ''}`
        : top && top.score > 0
          ? top.guide.doctorNote
          : 'If symptoms persist, worsen, or involve high fever, chest discomfort, or trouble breathing, consult a qualified doctor.',
      suggestedMeds: suggestedMeds.length ? suggestedMeds.slice(0, 4) : pool.slice(0, 3)
    }
  }

  const handleAnalyzeSymptoms = async (e) => {
    e.preventDefault()
    if (!symptomInput.trim()) return
    setGuideLoading(true)
    const computed = buildLocalHealthAdvice(symptomInput, symptomSeverity)
    try {
      const res = await fetchWithTimeout(
        `${API_BASE}/health-advice`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ symptoms: symptomInput, severity: symptomSeverity })
        },
        4500
      )
      if (res.ok) {
        const data = await res.json()
        setGuideResult({
          ...computed,
          source: data.source || 'Backend + Smart Symptom Matcher',
          condition: data.condition || computed.condition,
          advice: data.advice || computed.advice,
          doctorNote: data.doctorNote || computed.doctorNote,
          suggestedMeds: Array.isArray(data.suggestedMeds) && data.suggestedMeds.length
            ? data.suggestedMeds
            : computed.suggestedMeds
        })
      } else {
        setGuideResult(computed)
      }
    } catch {
      setGuideResult(computed)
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
    showNotification(`Logged in as ${profile.name}!`, 'success')
  }

  const handleUserLogout = () => {
    setCustomerUser(null)
    setUserForm({ name: '', phone: '', address: '' })
    showNotification('Logged out', 'success')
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

    const orderId = `PC-${Math.floor(100000 + Math.random() * 900000)}`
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
        triggerPushNotification(
          'Order Confirmed • PharmaCare',
          `Assalam o Alaikum ${snap.customerName}! Aapka order #${snap.orderId} (Rs ${snap.totalBill}) confirm ho gaya hai.`
        )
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
    triggerPushNotification(
      'Saved Offline • Will Sync Automatically',
      `Order #${snap.orderId} saved locally. It will sync to server automatically once internet is strong.`
    )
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
        showNotification('Welcome back, Admin!', 'success')
      } else {
        showNotification('Invalid Email or Password!', 'error')
      }
    } catch {
      showNotification('Network slow/offline: Admin login requires server connection.', 'error')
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
      showNotification(`Order marked as ${status}`, 'success')
    } catch {
      showNotification(`Updated locally to ${status} (will sync when online)`, 'success')
    }
  }

  const sendWhatsApp = (order) => {
    const items = (order.items || []).map(i => `• ${i.name} (x${i.cartQuantity})`).join('\n')
    const msg = `🔔 *PHARMACARE ORDER NOTIFICATION*\n\nAssalam o Alaikum *${order.customerName}*!\nAapka order confirm aur update ho gaya hai.\n\n📦 *Status:* ${order.status}\n💊 *Medicines:*\n${items}\n💰 *Total Bill:* Rs ${order.totalBill}\n\nThank you for choosing PharmaCare! 💚`
    let phone = (order.phone || '').replace(/\D/g, '')
    if (phone.startsWith('0')) phone = '92' + phone.substring(1)
    window.open(`https://wa.me/${phone}?text=${encodeURIComponent(msg)}`, '_blank')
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
    try {
      await fetchWithTimeout(`${API_BASE}/medicines`, { method: 'POST', body: fd }, 7000)
      loadMedicines()
      showNotification('Medicine added!', 'success')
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
      showNotification('Saved in local cache (offline/weak net)', 'success')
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
      showNotification('Medicine updated!', 'success')
    } catch {
      showNotification('Updated locally (offline/weak net)', 'success')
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
      showNotification('Medicine deleted!', 'success')
    }
  }

  const fixPictures = async () => {
    if (window.confirm('Sample medicines load ki jayen?')) {
      try {
        await fetchWithTimeout(`${API_BASE}/seed-medicines`, {}, 6000)
        loadMedicines()
      } catch {
        setMedicines(SEED_MEDICINES)
      }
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
        @keyframes orbitReverse { 0% { transform: rotate(360deg); } 100% { transform: rotate(0deg); } }
        @keyframes popIn { 0% { opacity: 0; transform: scale(0.88) translateY(18px); } 100% { opacity: 1; transform: scale(1) translateY(0); } }
        @keyframes slideDownNotif { 0% { opacity: 0; transform: translate(-50%, -120%); } 100% { opacity: 1; transform: translate(-50%, 0); } }
        @keyframes capDrift { 0%, 100% { transform: translateY(0px) rotate(-28deg); } 50% { transform: translateY(-9px) rotate(-24deg); } }
        @keyframes capTopOpen {
          0%, 18% { transform: translate3d(0, 0, 0) rotate(0deg); }
          36%, 64% { transform: translate3d(-12px, -28px, 12px) rotate(-14deg); }
          84%, 100% { transform: translate3d(0, 0, 0) rotate(0deg); }
        }
        @keyframes capBotOpen {
          0%, 18% { transform: translate3d(0, 0, 0) rotate(0deg); }
          36%, 64% { transform: translate3d(12px, 28px, 12px) rotate(14deg); }
          84%, 100% { transform: translate3d(0, 0, 0) rotate(0deg); }
        }
        @keyframes granulePop {
          0%, 24% { transform: translate(0, 0) scale(0); opacity: 0; }
          40% { opacity: 0.95; }
          58% { transform: translate(var(--tx), var(--ty)) scale(1.1); opacity: 0.9; }
          74% { transform: translate(calc(var(--tx) * 1.15), calc(var(--ty) * 1.15)) scale(0.7); opacity: 0.45; }
          86%, 100% { transform: translate(0, 0) scale(0); opacity: 0; }
        }
        @keyframes coreGlow { 0%, 20%, 84%, 100% { opacity: 0.15; transform: scale(0.8); } 50% { opacity: 0.85; transform: scale(1.25); } }
        @keyframes dashScan { 0% { transform: translateX(-100%); } 100% { transform: translateX(220%); } }
        @keyframes barRise { 0% { transform: scaleY(0.15); opacity: 0.3; } 100% { transform: scaleY(1); opacity: 1; } }
        @keyframes ecgPulse { 0% { stroke-dashoffset: 320; } 100% { stroke-dashoffset: 0; } }
        .anim-float { animation: gentleFloat 4.5s ease-in-out infinite; }
        .anim-orbit { animation: orbitSlow 18s linear infinite; }
        .anim-orbit-rev { animation: orbitReverse 24s linear infinite; }
        .anim-pop { animation: popIn 0.5s cubic-bezier(0.16, 1, 0.3, 1) forwards; }
        .anim-notif { animation: slideDownNotif 0.5s cubic-bezier(0.16, 1, 0.3, 1) forwards; }
        .cap-stage { animation: capDrift 5.4s ease-in-out infinite; transform-style: preserve-3d; }
        .cap-top { animation: capTopOpen 5.2s cubic-bezier(0.34, 1.56, 0.64, 1) infinite; }
        .cap-bot { animation: capBotOpen 5.2s cubic-bezier(0.34, 1.56, 0.64, 1) infinite; }
        .cap-dot { animation: granulePop 5.2s cubic-bezier(0.22, 1, 0.36, 1) infinite; }
        .cap-glow { animation: coreGlow 5.2s ease-in-out infinite; }
        .dash-scan { animation: dashScan 3.4s linear infinite; }
        .dash-bar { transform-origin: bottom; animation: barRise 0.85s cubic-bezier(0.22, 1, 0.36, 1) forwards; }
        .ecg-line { stroke-dasharray: 320; animation: ecgPulse 2.4s linear infinite; }
        .med-card-hover {
          transition: transform 0.35s cubic-bezier(0.22, 1, 0.36, 1), box-shadow 0.35s cubic-bezier(0.22, 1, 0.36, 1), border-color 0.35s ease;
        }
        .med-card-hover:hover {
          transform: translateY(-8px) scale(1.02);
          box-shadow: 0 22px 42px -12px rgba(16, 185, 129, 0.28), 0 10px 20px -10px rgba(0, 0, 0, 0.18);
        }
      `}</style>

      {/* Network Status Strip when Offline or Queue Pending */}
      {(!isOnline || offlineQueue.length > 0) && (
        <div className="bg-amber-500 text-slate-950 text-xs font-extrabold px-4 py-2 flex flex-wrap justify-center items-center gap-3 z-[260] relative">
          <span>
            {!isOnline
              ? 'Offline / Weak Signal Mode Active — Cached store, Health Guide & local order queue running.'
              : `${offlineQueue.length} offline order(s) waiting to sync.`}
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
          <div className="w-full max-w-lg rounded-3xl shadow-2xl p-6 relative border border-slate-700 bg-[#111827] text-white anim-pop">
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
                  className={`relative z-10 px-3.5 py-1.5 rounded-full text-xs font-extrabold flex items-center gap-1.5 transition-colors cursor-pointer ${
                    activeNav === tab.id
                      ? 'text-white'
                      : tab.id === 'healthGuide'
                        ? 'text-emerald-300 hover:text-white'
                        : 'text-slate-300 hover:text-white'
                  }`}
                >
                  <span>{tab.icon}</span>
                  <span>{tab.id === 'userLogin' && customerUser ? customerUser.name.split(' ')[0] : tab.label}</span>
                  {tab.id === 'healthGuide' && (
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                  )}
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

      {/* ==================== HIGHLIGHTED HEALTH GUIDE & SYMPTOM HELPER SECTION ==================== */}
      {currentView === 'healthGuide' && (
        <div className="max-w-5xl mx-auto px-4 md:px-6 py-10 space-y-6 anim-pop">
          <div className={`rounded-[2rem] border-2 border-emerald-500/40 p-6 md:p-8 shadow-2xl relative overflow-hidden ${cardBg}`}>
            <div className="flex flex-wrap justify-between items-center gap-2 mb-2">
              <span className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-xs font-black uppercase tracking-widest text-emerald-600">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
                Active Guidance Assistant
              </span>
              <span className="text-[11px] font-bold opacity-70">Tailored to your entered symptoms</span>
            </div>

            <h2 className="text-2xl md:text-3xl font-black mt-1">🩺 Smart Health Helper &amp; Symptom Assistant</h2>
            <p className="text-xs md:text-sm opacity-75 mt-1">
              Type specific symptoms or select a quick tag below so the assistant adapts to your exact problem and suggests matching medicines.
            </p>

            <div className="flex flex-wrap gap-2 mt-4">
              {[
                { label: 'Fever & Chills', val: 'fever and chills with body ache' },
                { label: 'Headache', val: 'severe headache and dizziness' },
                { label: 'Acidity / Gas', val: 'acidity, gas and bloating after meal' },
                { label: 'Allergy / Sneezing', val: 'sneezing, runny nose and skin itch' },
                { label: 'Throat & Cough', val: 'sore throat and dry cough' },
                { label: 'Joint / Tooth Pain', val: 'tooth pain and joint stiffness' }
              ].map(chip => (
                <button
                  type="button"
                  key={chip.label}
                  onClick={() => setSymptomInput(chip.val)}
                  className="px-3 py-1.5 rounded-xl bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/25 text-xs font-bold text-emerald-700 dark:text-emerald-300 transition cursor-pointer"
                >
                  + {chip.label}
                </button>
              ))}
            </div>

            <form onSubmit={handleAnalyzeSymptoms} className="mt-5 space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase mb-1">Symptoms / Problem</label>
                <textarea
                  rows="3"
                  required
                  value={symptomInput}
                  onChange={e => setSymptomInput(e.target.value)}
                  placeholder="Example: fever and body ache, acidity after meals, sneezing, throat pain, toothache..."
                  className={`w-full p-3.5 rounded-2xl border text-sm outline-none focus:ring-2 focus:ring-emerald-500 ${darkMode ? 'bg-slate-800 border-slate-700 text-white' : 'bg-slate-50 border-slate-300'}`}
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
                  className="px-6 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black shadow-lg cursor-pointer"
                >
                  {guideLoading ? 'Analyzing Symptoms...' : 'Analyze with Guidance Assistant'}
                </button>
              </div>
            </form>

            <div className="mt-4 p-3.5 rounded-2xl bg-amber-500/10 border border-amber-500/25 text-xs leading-relaxed">
              <strong>Disclaimer:</strong> This Health Guide provides general educational information and store catalog suggestions—it does not replace a licensed physician’s diagnosis or prescription.
            </div>
          </div>

          {guideResult && (
            <div className={`rounded-[2rem] border-2 border-emerald-500/30 p-6 md:p-8 shadow-2xl space-y-5 anim-pop ${cardBg}`}>
              <div className="flex flex-wrap justify-between items-start gap-3 border-b border-slate-500/15 pb-4">
                <div>
                  <span className="text-[11px] font-bold uppercase text-emerald-600">{guideResult.source}</span>
                  <h3 className="text-xl font-black mt-0.5">{guideResult.condition}</h3>
                  <p className="text-xs opacity-70 mt-1">
                    Input: <span className="font-semibold">“{guideResult.queryText}”</span>
                    {guideResult.secondaryTopics?.length > 0 && (
                      <span className="ml-2 text-emerald-600 font-bold">• Also relates to: {guideResult.secondaryTopics.join(', ')}</span>
                    )}
                  </p>
                </div>
                <span className="px-3 py-1 rounded-full bg-emerald-500/15 text-emerald-600 text-xs font-extrabold">Severity: {guideResult.severity}</span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/20">
                  <p className="font-black text-emerald-600 uppercase mb-1">General Care Guidance</p>
                  <p className="leading-relaxed opacity-90">{guideResult.advice}</p>
                </div>
                <div className="p-4 rounded-2xl bg-rose-500/10 border border-rose-500/20">
                  <p className="font-black text-rose-500 uppercase mb-1">When to See a Doctor</p>
                  <p className="leading-relaxed opacity-90">{guideResult.doctorNote}</p>
                </div>
              </div>

              <div>
                <h4 className="text-sm font-black mb-3">Matching Medicines in Store</h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {guideResult.suggestedMeds.map(med => (
                    <div key={med._id} className="p-4 rounded-2xl border border-slate-500/15 flex justify-between items-center gap-3">
                      <div className="min-w-0">
                        <p className="font-black text-sm truncate">{med.name}</p>
                        <p className="text-xs opacity-70 truncate">{med.formula}</p>
                        <p className="text-sm font-black text-emerald-600 mt-1">Rs {med.price}</p>
                      </div>
                      <div className="flex flex-col gap-1.5 shrink-0">
                        <button onClick={() => addToCart(med)} className="px-3 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold cursor-pointer">
                          Add Cart
                        </button>
                        <button onClick={() => setSelectedMed(med)} className="px-3 py-1.5 rounded-xl bg-slate-500/15 text-xs font-bold cursor-pointer">
                          Details
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ==================== PROFESSIONAL TRACK ORDER SECTION ==================== */}
      {currentView === 'track' && (
        <div className="max-w-4xl mx-auto px-4 md:px-6 py-12 anim-pop">
          <div className={`rounded-[2rem] border p-6 md:p-8 shadow-xl mb-6 ${cardBg}`}>
            <div className="flex flex-wrap justify-between items-center gap-2">
              <span className="text-xs font-black uppercase tracking-widest text-emerald-600">📦 Order Fulfillment Tracker</span>
              <span className="text-[11px] font-semibold opacity-65">{orders.length} records indexed</span>
            </div>
            <h2 className="text-2xl md:text-3xl font-black mt-1">Track Your Order Status</h2>
            <p className="text-xs opacity-70 mt-1">Search by Order ID, registered phone number, or customer name to view live dispatch progress.</p>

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
                placeholder="Enter Phone (03xxxxxxxxx), Order ID, or Name..."
                className={`flex-1 px-4 py-3 rounded-xl border text-sm outline-none focus:ring-2 focus:ring-emerald-500 ${darkMode ? 'bg-slate-800 border-slate-700 text-white' : 'bg-slate-50 border-slate-300'}`}
              />
              <button type="submit" className="px-6 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black cursor-pointer">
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
            {trackedOrderResults.map(o => {
              const st = String(o.status || 'Pending')
              const step = st === 'Delivered' ? 3 : st === 'Shipped' ? 2 : 1
              return (
                <div key={o._id || o.orderId} className={`rounded-2xl border p-6 shadow-md space-y-4 ${cardBg}`}>
                  <div className="flex flex-wrap justify-between items-start gap-4 pb-4 border-b border-slate-500/15">
                    <div>
                      <p className="text-xs font-mono opacity-65">Order ID: #{String(o.orderId || o._id || '').slice(-6).toUpperCase()}</p>
                      <h3 className="text-lg font-black">{o.customerName}</h3>
                      <p className="text-xs opacity-70">{o.phone} • {o.address}</p>
                    </div>
                    <div className="text-right">
                      <span className={`inline-block px-3 py-1 rounded-full text-xs font-bold ${
                        step === 3 ? 'bg-emerald-500/15 text-emerald-600' : step === 2 ? 'bg-sky-500/15 text-sky-600' : 'bg-amber-500/15 text-amber-600'
                      }`}>
                        {st}
                      </span>
                      <p className="text-lg font-black text-emerald-600 mt-1">Rs {o.totalBill}</p>
                    </div>
                  </div>

                  {/* Clean Fulfillment Progress Bar */}
                  <div className="grid grid-cols-3 gap-2 text-[11px] font-bold">
                    <div className={`p-2.5 rounded-xl border ${step >= 1 ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-600' : 'opacity-45 border-slate-500/15'}`}>
                      1. Order Confirmed
                    </div>
                    <div className={`p-2.5 rounded-xl border ${step >= 2 ? 'bg-sky-500/10 border-sky-500/30 text-sky-600' : 'opacity-45 border-slate-500/15'}`}>
                      2. Dispatched / Shipped
                    </div>
                    <div className={`p-2.5 rounded-xl border ${step >= 3 ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-600' : 'opacity-45 border-slate-500/15'}`}>
                      3. Delivered
                    </div>
                  </div>

                  <div className="pt-2 flex flex-wrap justify-between items-center gap-2 text-xs">
                    <div>
                      {(o.items || []).map((it, idx) => (
                        <span key={idx} className="mr-3 font-semibold">{it.name} × {it.cartQuantity}</span>
                      ))}
                    </div>
                    <span className="opacity-70 font-semibold">Payment: {o.paymentMethod}</span>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      )}

      {/* ==================== USER LOGIN SECTION ==================== */}
      {currentView === 'userLogin' && (
        <div className="max-w-5xl mx-auto px-4 md:px-6 py-12 anim-pop">
          {!customerUser ? (
            <div className={`max-w-md mx-auto rounded-[2rem] border p-8 shadow-xl ${cardBg}`}>
              <h2 className="text-2xl font-black mb-1">👤 User Login</h2>
              <p className="text-xs opacity-70 mb-6">Login to auto-fill checkout details and view your order history.</p>
              <form onSubmit={handleUserLogin} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold uppercase mb-1">Full Name</label>
                  <input type="text" required value={userForm.name} onChange={e => setUserForm({ ...userForm, name: e.target.value })} placeholder="Your Full Name" className={`w-full p-3 rounded-xl border text-sm ${darkMode ? 'bg-slate-800 border-slate-700' : 'bg-slate-50 border-slate-300'}`} />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase mb-1">Phone / WhatsApp</label>
                  <input type="text" required value={userForm.phone} onChange={e => setUserForm({ ...userForm, phone: e.target.value })} placeholder="03xxxxxxxxx" className={`w-full p-3 rounded-xl border text-sm ${darkMode ? 'bg-slate-800 border-slate-700' : 'bg-slate-50 border-slate-300'}`} />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase mb-1">Delivery Address</label>
                  <textarea rows="2" required value={userForm.address} onChange={e => setUserForm({ ...userForm, address: e.target.value })} placeholder="House, street, city..." className={`w-full p-3 rounded-xl border text-sm ${darkMode ? 'bg-slate-800 border-slate-700' : 'bg-slate-50 border-slate-300'}`} />
                </div>
                <button type="submit" className="w-full py-3.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-black text-sm shadow-lg cursor-pointer">
                  Login &amp; Save Profile
                </button>
              </form>
            </div>
          ) : (
            <div className="space-y-6">
              <div className={`rounded-3xl border p-6 flex flex-wrap justify-between items-center gap-4 shadow-md ${cardBg}`}>
                <div>
                  <span className="text-xs font-bold uppercase text-emerald-600">Logged In Customer</span>
                  <h2 className="text-2xl font-black">{customerUser.name}</h2>
                  <p className="text-xs opacity-75">{customerUser.phone} • {customerUser.address}</p>
                </div>
                <button onClick={handleUserLogout} className="px-4 py-2 rounded-xl bg-rose-600 text-white text-xs font-bold cursor-pointer">
                  Logout
                </button>
              </div>

              <div className={`rounded-3xl border p-6 shadow-md ${cardBg}`}>
                <h3 className="text-lg font-black mb-4">My Orders ({userOrderHistory.length})</h3>
                {userOrderHistory.length === 0 ? (
                  <p className="text-xs opacity-70">No orders found for this account yet.</p>
                ) : (
                  <div className="space-y-3">
                    {userOrderHistory.map(o => (
                      <div key={o._id || o.orderId} className="p-4 rounded-2xl border border-slate-500/15 flex flex-wrap justify-between items-center gap-3 text-xs">
                        <div>
                          <p className="font-mono opacity-65">#{String(o.orderId || o._id || '').slice(-6).toUpperCase()} • {o.status}</p>
                          <p className="font-bold text-sm mt-0.5">{(o.items || []).map(i => `${i.name} ×${i.cartQuantity}`).join(', ')}</p>
                        </div>
                        <p className="font-black text-emerald-600 text-sm">Rs {o.totalBill}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      )}

      {/* ==================== ORDER SUCCESS CONFIRMATION PAGE ==================== */}
      {currentView === 'orderSuccess' && orderConfirmation && (
        <div className="max-w-2xl mx-auto px-4 py-12 anim-pop">
          <div className={`rounded-[2.5rem] shadow-2xl border overflow-hidden ${cardBg}`}>
            <div className="bg-[#064e3b] text-white p-8 md:p-10 text-center">
              <div className="w-20 h-20 mx-auto rounded-full bg-emerald-500 flex items-center justify-center text-4xl shadow-[0_0_40px_rgba(16,185,129,0.75)] mb-4">✓</div>
              <span className="inline-block px-4 py-1 rounded-full bg-white/15 text-emerald-200 text-xs font-black uppercase tracking-widest mb-2">Order #{orderConfirmation.orderId}</span>
              <h2 className="text-3xl md:text-4xl font-black">
                {orderConfirmation.synced === false ? 'Order Saved Locally!' : 'Your Order Placed Successfully!'}
              </h2>
              <p className="text-emerald-100 text-sm md:text-base mt-2">
                {orderConfirmation.synced === false
                  ? 'Saved in offline queue and will sync automatically when network connects.'
                  : `Thank you for choosing PharmaCare, ${orderConfirmation.customerName}! 💚`}
              </p>
            </div>
            <div className="p-6 md:p-8 space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                <div className="p-4 rounded-2xl bg-slate-500/5 border border-slate-500/15">
                  <p className="text-[11px] font-bold uppercase opacity-60">Customer Details</p>
                  <p className="font-black mt-1">{orderConfirmation.customerName}</p>
                  <p className="text-xs opacity-75 mt-0.5">📞 {orderConfirmation.phone}</p>
                  <p className="text-xs opacity-75 mt-0.5">📍 {orderConfirmation.address}</p>
                </div>
                <div className="p-4 rounded-2xl bg-slate-500/5 border border-slate-500/15">
                  <p className="text-[11px] font-bold uppercase opacity-60">Order Summary</p>
                  <p className="font-black text-emerald-600 mt-1">Status: {orderConfirmation.synced === false ? 'Queued Offline' : 'Confirmed'}</p>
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
                <div className="flex justify-between text-lg font-black pt-3 border-t border-slate-500/15">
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
                  className="flex-1 bg-slate-900 hover:bg-slate-800 text-white font-black py-4 rounded-2xl shadow-lg cursor-pointer"
                >
                  📦 Track This Order
                </button>
                <button onClick={() => setCurrentView('store')} className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white font-black py-4 rounded-2xl shadow-lg cursor-pointer">
                  ← Back to Pharmacy Store
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ==================== STOREFRONT VIEW ==================== */}
      {currentView === 'store' && (
        <main className="max-w-7xl mx-auto px-4 md:px-6 pb-16">
          {/* HERO SECTION (Layout preserved; functions enhanced cleanly) */}
          <section id="hero" style={{ background: activeTheme.bg }} className="rounded-[2.5rem] text-white p-8 md:p-14 mb-14 shadow-2xl relative overflow-hidden transition-all duration-700">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center relative z-10">
              <div className="lg:col-span-6 space-y-5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-block px-4 py-1.5 rounded-full bg-white/15 border border-white/20 text-xs font-extrabold uppercase tracking-wider">
                    {activeTheme.tag}
                  </span>
                  <span className="inline-block px-3 py-1 rounded-full bg-black/25 border border-white/15 text-[11px] font-semibold text-white/90">
                    {medicines.length} Verified Items
                  </span>
                </div>
                <h2 className="text-4xl md:text-6xl font-black leading-tight tracking-tight">
                  Smart Pharmacy. <span style={{ color: activeTheme.accent }}>Instant Care.</span>
                </h2>
                <p className="text-white/85 text-sm md:text-base max-w-xl leading-relaxed">
                  Genuine medicines, Health Guide symptom helper, live order tracking, and offline-resilient ordering.
                </p>
                <div className="flex flex-wrap gap-3 pt-2">
                  <a href="#catalog" className="bg-amber-500 hover:bg-amber-600 text-white font-black px-7 py-3.5 rounded-2xl shadow-xl text-sm transition-transform hover:-translate-y-0.5">
                    Browse Medicines
                  </a>
                  <button
                    onClick={() => {
                      setActiveNav('healthGuide')
                      setCurrentView('healthGuide')
                      window.scrollTo({ top: 0, behavior: 'smooth' })
                    }}
                    className="bg-white/15 hover:bg-white/25 border border-white/25 text-white font-bold px-6 py-3.5 rounded-2xl text-sm cursor-pointer transition-transform hover:-translate-y-0.5"
                  >
                    🩺 Health Guide
                  </button>
                </div>
              </div>

              <div className="lg:col-span-6 relative h-[320px] flex items-center justify-center" style={{ perspective: '1000px' }}>
                {featuredMeds.map((med, idx) => (
                  <div
                    key={med._qKey || med._id || idx}
                    onClick={() => !String(med._id).startsWith('demo') && setSelectedMed(med)}
                    style={{ ...getQueueCardStyle(idx), transition: 'all 0.65s cubic-bezier(0.22, 1, 0.36, 1)' }}
                    className="absolute w-60 rounded-3xl bg-white text-slate-900 p-4 shadow-2xl border border-white/60 cursor-pointer"
                  >
                    <div className="h-36 bg-slate-100 rounded-2xl p-3 flex items-center justify-center mb-3">
                      <img src={med.imageUrl || FALLBACK_IMG} onError={e => { e.currentTarget.src = FALLBACK_IMG }} alt={med.name} className="max-h-full object-contain" />
                    </div>
                    <h3 className="font-black text-sm truncate">{med.name}</h3>
                    <div className="flex justify-between items-center mt-1">
                      <span className="text-xs opacity-65 truncate">{med.formula}</span>
                      <span className="font-black text-emerald-700 text-sm">Rs {med.price}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* ORIGINAL-LOOKING 3D GEL CAPSULE SECTION */}
          <section id="tech" className={`rounded-[2.5rem] border p-8 md:p-12 mb-14 ${cardBg}`}>
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              <div className="lg:col-span-5 h-60 flex items-center justify-center relative" style={{ perspective: '900px' }}>
                <div className="cap-glow w-24 h-24 rounded-full bg-teal-400/25 blur-2xl absolute" />
                {CAPSULE_GRANULES.map((g, i) => (
                  <span
                    key={i}
                    className="cap-dot rounded-full absolute shadow-sm"
                    style={{
                      width: `${g.s}px`,
                      height: `${g.s}px`,
                      backgroundColor: g.c,
                      '--tx': g.tx,
                      '--ty': g.ty,
                      animationDelay: g.d
                    }}
                  />
                ))}

                {/* Realistic Medical Capsule Shell (Crimson/Coral Cap + Ivory/Teal Base + Center Band) */}
                <div className="cap-stage flex flex-col items-center select-none">
                  {/* Top Hemispherical Cap */}
                  <div
                    className="cap-top w-16 h-11 rounded-t-full relative overflow-hidden shadow-xl border border-rose-300/40"
                    style={{
                      background: 'linear-gradient(105deg, #9f1239 0%, #e11d48 38%, #fb7185 68%, #be123c 100%)'
                    }}
                  >
                    <div className="w-2.5 h-7 rounded-full bg-white/45 blur-[1px] absolute top-2 left-3" />
                    <div className="w-full h-1.5 bg-rose-950/35 absolute bottom-0 inset-x-0" />
                  </div>

                  {/* Bottom Hemispherical Body */}
                  <div
                    className="cap-bot w-16 h-11 rounded-b-full relative overflow-hidden shadow-xl border border-teal-200/40"
                    style={{
                      background: 'linear-gradient(105deg, #0f766e 0%, #14b8a6 38%, #99f6e4 68%, #0d9488 100%)'
                    }}
                  >
                    <div className="w-full h-1.5 bg-teal-950/30 absolute top-0 inset-x-0" />
                    <div className="w-2.5 h-7 rounded-full bg-white/45 blur-[1px] absolute bottom-2 left-3" />
                  </div>
                </div>
              </div>

              <div className="lg:col-span-7 space-y-3">
                <span className="text-xs font-black uppercase tracking-widest text-emerald-600">Precision Formulation &amp; Resilience</span>
                <h2 className="text-3xl font-black">Quality-Checked Stock &amp; Always-On Mode</h2>
                <p className="text-sm opacity-75 leading-relaxed">
                  Every medicine entry tracks name, active formula, price, stock quantity, and expiry date, while local caching and offline queueing keep core actions working even on weak networks.
                </p>
              </div>
            </div>
          </section>

          {/* Medicine Catalog with Hover Motion Effects */}
          <section id="catalog" className="mb-14">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
              <div>
                <h2 className="text-3xl font-black">Medicines Catalog</h2>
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

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredStoreMeds.map(med => (
                <div
                  key={med._id}
                  onClick={() => setSelectedMed(med)}
                  className={`group med-card-hover rounded-3xl border p-5 flex gap-4 hover:border-emerald-500 cursor-pointer relative overflow-hidden ${cardBg}`}
                >
                  <div className="w-24 h-28 shrink-0 rounded-2xl bg-slate-100 p-2 flex items-center justify-center overflow-hidden">
                    <img
                      src={med.imageUrl || FALLBACK_IMG}
                      onError={e => { e.currentTarget.src = FALLBACK_IMG }}
                      alt={med.name}
                      className="max-h-full object-contain transition-transform duration-300 ease-out group-hover:scale-110 group-hover:-rotate-3"
                    />
                  </div>
                  <div className="flex-1 min-w-0 flex flex-col justify-between">
                    <div>
                      <span className={`inline-block text-[10px] font-bold px-2.5 py-0.5 rounded-full mb-1 transition-transform duration-300 group-hover:translate-x-1 ${med.stock > 0 ? 'bg-emerald-500/15 text-emerald-600' : 'bg-rose-500/15 text-rose-600'}`}>
                        {med.stock > 0 ? `${med.stock} In Stock` : 'Out of Stock'}
                      </span>
                      <h3 className="font-black text-base truncate transition-colors group-hover:text-emerald-600">{med.name}</h3>
                      <p className="text-xs opacity-70 truncate">{med.formula}</p>
                    </div>
                    <div className="mt-3">
                      <p className="text-lg font-black text-emerald-600 mb-2">Rs {med.price}</p>
                      <div className="flex gap-2" onClick={e => e.stopPropagation()}>
                        <button onClick={() => addToCart(med)} disabled={med.stock <= 0} className="flex-1 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 active:scale-95 text-white text-xs font-bold transition disabled:opacity-40 cursor-pointer">Add Cart</button>
                        <button onClick={() => buyNow(med)} disabled={med.stock <= 0} className="flex-1 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 active:scale-95 text-white text-xs font-bold transition disabled:opacity-40 cursor-pointer">Buy Now</button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Professional Reviews & FAQ */}
          <section id="faq" className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className={`rounded-3xl border p-7 shadow-sm ${cardBg}`}>
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-xl font-black">Customer Reviews</h3>
                <span className="text-xs font-bold text-emerald-600">4.9 / 5 Rating</span>
              </div>
              <div className="space-y-4">
                {REVIEWS.map((r, idx) => (
                  <div key={idx} className="p-4 rounded-2xl bg-slate-500/5 border border-slate-500/15 transition-transform duration-300 hover:-translate-y-0.5">
                    <div className="text-amber-500 text-xs mb-1">★★★★★</div>
                    <p className="text-xs leading-relaxed opacity-85">“{r.text}”</p>
                    <p className="text-xs font-black mt-2 text-emerald-600">{r.name} • <span className="opacity-65 font-normal">{r.role}</span></p>
                  </div>
                ))}
              </div>
            </div>

            <div className={`rounded-3xl border p-7 shadow-sm ${cardBg}`}>
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-xl font-black">Frequently Asked Questions</h3>
                <span className="text-xs font-semibold opacity-60">{FAQS.length} topics</span>
              </div>
              <div className="space-y-2.5">
                {FAQS.map((f, idx) => {
                  const isOpen = openFaq === idx
                  return (
                    <div key={idx} className={`rounded-2xl border px-4 py-3 transition ${isOpen ? 'border-emerald-500/40 bg-emerald-500/5' : 'border-slate-500/15'}`}>
                      <button onClick={() => setOpenFaq(isOpen ? -1 : idx)} className="w-full text-left font-bold text-sm flex justify-between items-center gap-3 cursor-pointer">
                        <span>{f.q}</span>
                        <span className="w-6 h-6 rounded-full bg-emerald-500/15 text-emerald-600 font-black flex items-center justify-center shrink-0 text-xs">{isOpen ? '−' : '+'}</span>
                      </button>
                      {isOpen && <p className="text-xs opacity-80 mt-2.5 pt-2.5 border-t border-slate-500/10 leading-relaxed">{f.a}</p>}
                    </div>
                  )
                })}
              </div>
            </div>
          </section>
        </main>
      )}

      {/* ==================== CART & CHECKOUT VIEW ==================== */}
      {currentView === 'cart' && (
        <div className="max-w-6xl mx-auto px-4 md:px-6 py-10 grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className={`lg:col-span-7 rounded-3xl border p-6 h-fit ${cardBg}`}>
            <h2 className="text-2xl font-black pb-4 mb-4 border-b border-slate-500/15">Shopping Cart</h2>
            {cart.length === 0 ? (
              <div className="text-center py-10">
                <p className="opacity-70 mb-4">Your cart is empty.</p>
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
                      <span className="font-black text-sm text-emerald-600 min-w-[65px] text-right">Rs {item.price * item.cartQuantity}</span>
                      <button onClick={() => removeFromCart(item._id)} className="text-rose-500 font-bold text-xs cursor-pointer">✕</button>
                    </div>
                  </div>
                ))}
                <div className="pt-3 space-y-1.5 text-sm">
                  <div className="flex justify-between"><span>Subtotal</span><span>Rs {cartSubTotal}</span></div>
                  <div className="flex justify-between"><span>Delivery (Free &gt; Rs 1500)</span><span>Rs {deliveryCharges}</span></div>
                  <div className="flex justify-between text-lg font-black pt-2 border-t border-slate-500/15">
                    <span>Total Payable</span><span className="text-emerald-600">Rs {cartTotal}</span>
                  </div>
                </div>
              </div>
            )}
          </div>

          <div className={`lg:col-span-5 rounded-3xl border p-6 h-fit ${cardBg}`}>
            <h2 className="text-xl font-black pb-4 mb-4 border-b border-slate-500/15">Checkout Details</h2>
            <form onSubmit={handleCheckout} className="space-y-4">
              <div><label className="block text-xs font-bold uppercase mb-1">Full Name</label><input type="text" required value={checkoutData.customerName} onChange={e => setCheckoutData({ ...checkoutData, customerName: e.target.value })} className={`w-full p-3 rounded-xl border text-sm ${darkMode ? 'bg-slate-800 border-slate-700' : 'bg-slate-50 border-slate-300'}`} /></div>
              <div><label className="block text-xs font-bold uppercase mb-1">Phone / WhatsApp</label><input type="text" required placeholder="03xxxxxxxxx" value={checkoutData.phone} onChange={e => setCheckoutData({ ...checkoutData, phone: e.target.value })} className={`w-full p-3 rounded-xl border text-sm ${darkMode ? 'bg-slate-800 border-slate-700' : 'bg-slate-50 border-slate-300'}`} /></div>
              <div><label className="block text-xs font-bold uppercase mb-1">Delivery Address</label><textarea rows="2" required value={checkoutData.address} onChange={e => setCheckoutData({ ...checkoutData, address: e.target.value })} className={`w-full p-3 rounded-xl border text-sm ${darkMode ? 'bg-slate-800 border-slate-700' : 'bg-slate-50 border-slate-300'}`} /></div>
              <div><label className="block text-xs font-bold uppercase mb-1">Prescription Photo (Optional)</label><input type="file" accept="image/*" onChange={e => setCheckoutData({ ...checkoutData, prescriptionFile: e.target.files[0] })} className="w-full text-xs" /></div>
              <div>
                <label className="block text-xs font-bold uppercase mb-1">Payment Method</label>
                <select value={checkoutData.paymentMethod} onChange={e => setCheckoutData({ ...checkoutData, paymentMethod: e.target.value, transactionId: '' })} className={`w-full p-3 rounded-xl border text-sm font-bold ${darkMode ? 'bg-slate-800 border-slate-700' : 'bg-slate-50 border-slate-300'}`}>
                  <option value="COD">Cash on Delivery (COD)</option>
                  <option value="JazzCash">JazzCash Online Payment</option>
                </select>
                {checkoutData.paymentMethod === 'JazzCash' && (
                  <div className="mt-3 p-3 rounded-xl bg-rose-50 border border-rose-200 text-slate-900">
                    <p className="text-xs font-bold text-rose-700 mb-1">JazzCash Number: 03095518882</p>
                    <input type="text" required placeholder="Enter 11-12 Digit TID" value={checkoutData.transactionId} onChange={e => setCheckoutData({ ...checkoutData, transactionId: e.target.value })} className="w-full p-2 rounded-lg border border-rose-300 bg-white text-xs font-mono" />
                  </div>
                )}
              </div>
              <button type="submit" disabled={!cart.length} className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-black py-3.5 rounded-2xl shadow-lg disabled:opacity-40 cursor-pointer">
                Place Order
              </button>
            </form>
          </div>
        </div>
      )}

      {/* ==================== ADMIN LOGIN VIEW ==================== */}
      {currentView === 'adminLogin' && (
        <div className="max-w-md mx-auto px-4 py-16 anim-pop">
          <div className={`rounded-3xl border p-8 shadow-xl ${cardBg}`}>
            <div className="w-14 h-14 rounded-2xl bg-emerald-500/15 text-emerald-500 flex items-center justify-center text-2xl mb-4">🛡️</div>
            <h2 className="text-2xl font-black mb-1">Admin Command Login</h2>
            <p className="text-xs opacity-70 mb-6">Sign in to launch the 3D live PharmaCare dashboard.</p>
            <form onSubmit={handleLogin} className="space-y-4">
              <div><label className="block text-xs font-bold uppercase mb-1">Admin Email</label><input type="email" required value={loginData.email} onChange={e => setLoginData({ ...loginData, email: e.target.value })} className={`w-full p-3 rounded-xl border text-sm ${darkMode ? 'bg-slate-800 border-slate-700' : 'bg-slate-50 border-slate-300'}`} /></div>
              <div><label className="block text-xs font-bold uppercase mb-1">Password</label><input type="password" required value={loginData.password} onChange={e => setLoginData({ ...loginData, password: e.target.value })} className={`w-full p-3 rounded-xl border text-sm ${darkMode ? 'bg-slate-800 border-slate-700' : 'bg-slate-50 border-slate-300'}`} /></div>
              <button type="submit" className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-black py-3.5 rounded-xl shadow-lg cursor-pointer">Launch 3D Dashboard</button>
            </form>
          </div>
        </div>
      )}

      {/* ==================== 3D FULLY ANIMATED LIVE ADMIN DASHBOARD ==================== */}
      {currentView === 'adminDashboard' && isAdmin && (
        <div className="min-h-screen bg-[#050914] text-slate-100 relative overflow-hidden">
          <div
            className="pointer-events-none fixed inset-0 opacity-25"
            style={{
              backgroundImage: 'linear-gradient(to right, rgba(16,185,129,0.16) 1px, transparent 1px), linear-gradient(to bottom, rgba(56,189,248,0.14) 1px, transparent 1px)',
              backgroundSize: '46px 46px',
              maskImage: 'radial-gradient(circle at 50% 30%, black 40%, transparent 90%)'
            }}
          />
          <div className="pointer-events-none fixed -top-32 -left-24 w-96 h-96 rounded-full bg-emerald-500/20 blur-[120px] anim-float" />
          <div className="pointer-events-none fixed top-1/3 -right-28 w-96 h-96 rounded-full bg-cyan-500/15 blur-[130px] anim-float" />

          <div className="max-w-7xl mx-auto px-4 md:px-6 py-6 relative z-10">
            <div className="rounded-3xl bg-slate-900/80 backdrop-blur-xl border border-white/10 p-5 md:p-6 mb-7 shadow-[0_20px_50px_rgba(0,0,0,0.5)] relative overflow-hidden">
              <div className="dash-scan pointer-events-none absolute inset-y-0 w-1/3 bg-gradient-to-r from-transparent via-emerald-400/10 to-transparent" />

              <div className="flex flex-wrap justify-between items-center gap-4">
                <div className="flex items-center gap-4">
                  <div className="relative w-14 h-14 rounded-2xl bg-gradient-to-br from-emerald-400 to-teal-600 flex items-center justify-center text-2xl shadow-[0_0_30px_rgba(16,185,129,0.55)]">
                    <span>🧬</span>
                    <span className="absolute -inset-1.5 rounded-2xl border border-emerald-400/40 anim-orbit" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2.5">
                      <h2 className="text-xl md:text-2xl font-black tracking-tight text-white">PharmaCare 3D Command Center</h2>
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-500/20 border border-emerald-400/30 text-[10px] font-black text-emerald-300 uppercase">
                        <span className={`w-2 h-2 rounded-full bg-emerald-400 ${liveTicker % 2 === 0 ? 'scale-125 opacity-100' : 'scale-75 opacity-60'} transition-all`} />
                        {isOnline ? 'LIVE SYNC' : 'OFFLINE CACHE'}
                      </span>
                    </div>
                    <p className="text-xs text-slate-400 mt-0.5">Real-time pharmacy telemetry, live orders, 3D analytics &amp; stock alerts</p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  <div className="hidden xl:flex items-center gap-2 px-3.5 py-1.5 rounded-2xl bg-slate-950/80 border border-emerald-500/25">
                    <svg width="96" height="26" viewBox="0 0 120 30" fill="none">
                      <path
                        d="M0 15 H28 L35 5 L43 26 L51 3 L59 22 L66 15 H120"
                        stroke="#34d399"
                        strokeWidth="2.4"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        className="ecg-line"
                      />
                    </svg>
                    <span className="text-[10px] font-mono text-emerald-400">{isOnline ? 'API OK' : 'CACHED'}</span>
                  </div>

                  {[
                    { id: 'overview', label: '3D Overview', icon: '📊' },
                    { id: 'orders', label: `Orders (${orders.length})`, icon: '📦' },
                    { id: 'inventory', label: `Inventory (${medicines.length})`, icon: '💊' },
                    { id: 'alerts', label: `Alerts (${lowStockAlerts.length + expiryAlerts.length})`, icon: '🚨' }
                  ].map(t => (
                    <button
                      key={t.id}
                      onClick={() => setAdminTab(t.id)}
                      className={`px-4 py-2.5 rounded-2xl text-xs font-extrabold flex items-center gap-1.5 transition-all cursor-pointer ${
                        adminTab === t.id
                          ? 'bg-gradient-to-r from-emerald-500 to-teal-500 text-slate-950 shadow-[0_8px_24px_rgba(16,185,129,0.45)] scale-105'
                          : 'bg-white/5 hover:bg-white/10 text-slate-300 border border-white/10'
                      }`}
                    >
                      <span>{t.icon}</span>
                      <span>{t.label}</span>
                    </button>
                  ))}

                  <button onClick={() => setCurrentView('store')} className="px-3.5 py-2.5 rounded-2xl bg-sky-500/15 hover:bg-sky-500/25 border border-sky-400/30 text-sky-300 text-xs font-bold cursor-pointer">
                    Store
                  </button>
                  <button onClick={() => { setIsAdmin(false); setCurrentView('store') }} className="px-3.5 py-2.5 rounded-2xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold cursor-pointer">
                    Logout
                  </button>
                </div>
              </div>
            </div>

            {adminTab === 'overview' && (
              <div className="space-y-7 anim-pop">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                  <Tilt3DCard className="rounded-3xl bg-gradient-to-br from-slate-900 via-slate-900 to-emerald-950/70 border border-emerald-500/30 p-6 shadow-2xl">
                    <div className="flex justify-between items-start">
                      <div>
                        <p className="text-[11px] font-bold uppercase tracking-wider text-emerald-300">Total Revenue</p>
                        <p className="text-3xl font-black text-white mt-2">Rs {analytics.totalRevenue.toLocaleString()}</p>
                        <p className="text-[11px] text-slate-400 mt-1">COD: Rs {analytics.codRevenue} • JazzCash: Rs {analytics.jazzRevenue}</p>
                      </div>
                      <span className="w-12 h-12 rounded-2xl bg-emerald-500/20 border border-emerald-400/30 flex items-center justify-center text-2xl anim-float">💰</span>
                    </div>
                  </Tilt3DCard>

                  <Tilt3DCard className="rounded-3xl bg-gradient-to-br from-slate-900 via-slate-900 to-sky-950/70 border border-sky-500/30 p-6 shadow-2xl">
                    <div className="flex justify-between items-start">
                      <div>
                        <p className="text-[11px] font-bold uppercase tracking-wider text-sky-300">Total Orders</p>
                        <p className="text-3xl font-black text-white mt-2">{orders.length}</p>
                        <p className="text-[11px] text-slate-400 mt-1">Pending: {analytics.pendingCount} • Delivered: {analytics.deliveredCount}</p>
                      </div>
                      <span className="w-12 h-12 rounded-2xl bg-sky-500/20 border border-sky-400/30 flex items-center justify-center text-2xl anim-float">📦</span>
                    </div>
                  </Tilt3DCard>

                  <Tilt3DCard className="rounded-3xl bg-gradient-to-br from-slate-900 via-slate-900 to-amber-950/70 border border-amber-500/30 p-6 shadow-2xl">
                    <div className="flex justify-between items-start">
                      <div>
                        <p className="text-[11px] font-bold uppercase tracking-wider text-amber-300">Inventory Value</p>
                        <p className="text-3xl font-black text-white mt-2">Rs {analytics.inventoryValue.toLocaleString()}</p>
                        <p className="text-[11px] text-slate-400 mt-1">{analytics.totalStockUnits} Total Medicine Units</p>
                      </div>
                      <span className="w-12 h-12 rounded-2xl bg-amber-500/20 border border-amber-400/30 flex items-center justify-center text-2xl anim-float">💊</span>
                    </div>
                  </Tilt3DCard>

                  <Tilt3DCard className="rounded-3xl bg-gradient-to-br from-slate-900 via-slate-900 to-rose-950/70 border border-rose-500/30 p-6 shadow-2xl">
                    <div className="flex justify-between items-start">
                      <div>
                        <p className="text-[11px] font-bold uppercase tracking-wider text-rose-300">Critical Alerts</p>
                        <p className="text-3xl font-black text-white mt-2">{lowStockAlerts.length + expiryAlerts.length}</p>
                        <p className="text-[11px] text-slate-400 mt-1">Low Stock: {lowStockAlerts.length} • Expiring: {expiryAlerts.length}</p>
                      </div>
                      <span className="w-12 h-12 rounded-2xl bg-rose-500/20 border border-rose-400/30 flex items-center justify-center text-2xl anim-float">⚡</span>
                    </div>
                  </Tilt3DCard>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                  <div className="lg:col-span-7 rounded-3xl bg-slate-900/80 border border-white/10 p-6 shadow-2xl">
                    <div className="flex justify-between items-center mb-6">
                      <div>
                        <h3 className="text-base font-black text-white">3D Top Medicine Stock Matrix</h3>
                        <p className="text-xs text-slate-400">Live animated pillars from inventory</p>
                      </div>
                      <span className="px-3 py-1 rounded-full bg-emerald-500/15 text-emerald-300 text-[11px] font-bold">Active</span>
                    </div>

                    <div className="h-56 flex items-end justify-around gap-3 px-2 pt-6 pb-2 rounded-2xl bg-slate-950/70 border border-white/5">
                      {(medicines.slice(0, 6).length ? medicines.slice(0, 6) : SEED_MEDICINES).map((m, idx) => {
                        const pct = Math.min(100, Math.max(18, Math.round(((Number(m.stock) || 10) / 80) * 100)))
                        const grads = [
                          'from-emerald-400 to-teal-600',
                          'from-sky-400 to-indigo-600',
                          'from-amber-400 to-orange-600',
                          'from-rose-400 to-pink-600',
                          'from-violet-400 to-purple-600',
                          'from-cyan-400 to-blue-600'
                        ]
                        return (
                          <div key={m._id || idx} className="flex-1 flex flex-col items-center h-full justify-end group">
                            <span className="text-[10px] font-black text-slate-300 mb-1.5 group-hover:text-emerald-300 transition">
                              {m.stock}u
                            </span>
                            <div
                              style={{ height: `${pct}%`, animationDelay: `${idx * 0.08}s` }}
                              className={`dash-bar w-full max-w-[44px] rounded-t-2xl bg-gradient-to-t ${grads[idx % grads.length]} shadow-[0_0_24px_rgba(16,185,129,0.3)] relative transition-transform duration-300 group-hover:scale-105`}
                            >
                              <div className="h-2.5 w-full rounded-full bg-white/35" />
                            </div>
                            <span className="text-[10px] text-slate-400 mt-2 truncate max-w-[68px] text-center font-semibold">
                              {m.name}
                            </span>
                          </div>
                        )
                      })}
                    </div>
                  </div>

                  <div className="lg:col-span-5 rounded-3xl bg-slate-900/80 border border-white/10 p-6 shadow-2xl flex flex-col justify-between">
                    <div>
                      <h3 className="text-base font-black text-white">3D Order Fulfillment Core</h3>
                      <p className="text-xs text-slate-400">Live breakdown of customer order pipeline</p>
                    </div>

                    <div className="my-4 flex items-center justify-center relative h-44">
                      <div className="w-40 h-40 rounded-full border-2 border-dashed border-emerald-400/35 anim-orbit absolute" />
                      <div className="w-32 h-32 rounded-full border border-cyan-400/30 anim-orbit-rev absolute" />
                      <div className="w-24 h-24 rounded-full bg-gradient-to-br from-emerald-500/30 to-cyan-500/20 border border-white/20 backdrop-blur-md flex flex-col items-center justify-center shadow-[0_0_35px_rgba(16,185,129,0.4)]">
                        <span className="text-2xl font-black text-white">{orders.length}</span>
                        <span className="text-[10px] uppercase tracking-wider text-emerald-300 font-bold">Orders</span>
                      </div>
                    </div>

                    <div className="grid grid-cols-3 gap-2 text-center text-xs">
                      <div className="p-2.5 rounded-2xl bg-amber-500/10 border border-amber-400/25">
                        <p className="font-black text-amber-300 text-base">{analytics.pendingCount}</p>
                        <p className="text-[10px] text-slate-400">Pending</p>
                      </div>
                      <div className="p-2.5 rounded-2xl bg-sky-500/10 border border-sky-400/25">
                        <p className="font-black text-sky-300 text-base">{analytics.shippedCount}</p>
                        <p className="text-[10px] text-slate-400">Shipped</p>
                      </div>
                      <div className="p-2.5 rounded-2xl bg-emerald-500/10 border border-emerald-400/25">
                        <p className="font-black text-emerald-300 text-base">{analytics.deliveredCount}</p>
                        <p className="text-[10px] text-slate-400">Delivered</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {adminTab === 'orders' && (
              <div className="rounded-3xl bg-slate-900/85 border border-white/10 overflow-x-auto shadow-2xl anim-pop">
                <div className="p-5 flex flex-wrap justify-between items-center gap-3 border-b border-white/10">
                  <div className="flex gap-2">
                    {['All', 'Pending', 'Shipped', 'Delivered'].map(st => (
                      <button key={st} onClick={() => setOrderStatusFilter(st)} className={`px-3.5 py-1.5 rounded-xl text-xs font-bold cursor-pointer ${orderStatusFilter === st ? 'bg-emerald-500 text-slate-950' : 'bg-white/5 text-slate-300'}`}>{st}</button>
                    ))}
                  </div>
                  <input type="text" value={orderSearch} onChange={e => setOrderSearch(e.target.value)} placeholder="Search customer or phone..." className="px-3.5 py-2 rounded-xl border border-white/15 bg-slate-950 text-white text-xs outline-none" />
                </div>
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-white/10 uppercase text-slate-400">
                      <th className="p-4">Customer</th>
                      <th className="p-4">Items</th>
                      <th className="p-4">Payment</th>
                      <th className="p-4">Rx</th>
                      <th className="p-4">Status</th>
                      <th className="p-4">Notify</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/10">
                    {filteredOrders.map(o => (
                      <tr key={o._id || o.orderId} className="hover:bg-white/[0.03]">
                        <td className="p-4"><p className="font-bold text-white">{o.customerName}</p><p className="text-slate-400">{o.phone}</p><p className="text-slate-500">{o.address}</p></td>
                        <td className="p-4">{(o.items || []).map((i, idx) => <div key={idx}>{i.name} × {i.cartQuantity}</div>)}<p className="font-black text-emerald-400 mt-1">Rs {o.totalBill}</p></td>
                        <td className="p-4"><p className="font-bold">{o.paymentMethod}</p>{o.transactionId && <p className="font-mono text-slate-400">TID: {o.transactionId}</p>}</td>
                        <td className="p-4">{o.prescriptionUrl ? <a href={o.prescriptionUrl} target="_blank" rel="noreferrer" className="text-emerald-400 font-bold underline">View</a> : '—'}</td>
                        <td className="p-4">
                          <select value={o.status || 'Pending'} onChange={e => updateOrderStatus(o._id, e.target.value)} className="p-2 rounded-xl border border-white/15 bg-slate-950 text-white font-bold">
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
                <div className="lg:col-span-4 rounded-3xl bg-slate-900/85 border border-white/10 p-6 h-fit shadow-2xl">
                  <div className="flex justify-between items-center mb-4">
                    <h3 className="font-black text-sm text-white">➕ Add New Medicine</h3>
                    <button onClick={fixPictures} className="text-xs font-bold text-emerald-400 underline cursor-pointer">Seed Samples</button>
                  </div>
                  <form onSubmit={handleAddMedicine} className="space-y-3">
                    <input type="text" required placeholder="Medicine Name" value={newMed.name} onChange={e => setNewMed({ ...newMed, name: e.target.value })} className="w-full p-2.5 rounded-xl border border-white/15 bg-slate-950 text-white text-xs outline-none" />
                    <input type="text" required placeholder="Formula" value={newMed.formula} onChange={e => setNewMed({ ...newMed, formula: e.target.value })} className="w-full p-2.5 rounded-xl border border-white/15 bg-slate-950 text-white text-xs outline-none" />
                    <div className="grid grid-cols-2 gap-2">
                      <input type="number" required placeholder="Price" value={newMed.price} onChange={e => setNewMed({ ...newMed, price: e.target.value })} className="w-full p-2.5 rounded-xl border border-white/15 bg-slate-950 text-white text-xs outline-none" />
                      <input type="number" required placeholder="Stock" value={newMed.stock} onChange={e => setNewMed({ ...newMed, stock: e.target.value })} className="w-full p-2.5 rounded-xl border border-white/15 bg-slate-950 text-white text-xs outline-none" />
                    </div>
                    <input type="date" required value={newMed.expiryDate} onChange={e => setNewMed({ ...newMed, expiryDate: e.target.value })} className="w-full p-2.5 rounded-xl border border-white/15 bg-slate-950 text-white text-xs outline-none" />
                    <input type="text" placeholder="Image URL (optional)" value={newMed.imageUrl} onChange={e => setNewMed({ ...newMed, imageUrl: e.target.value })} className="w-full p-2.5 rounded-xl border border-white/15 bg-slate-950 text-white text-xs outline-none" />
                    <input id="fileInput" type="file" accept="image/*" onChange={e => setNewMed({ ...newMed, imageFile: e.target.files[0] })} className="w-full text-xs text-slate-300" />
                    <button type="submit" className="w-full py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-black cursor-pointer">Add Medicine</button>
                  </form>
                </div>

                <div className="lg:col-span-8 rounded-3xl bg-slate-900/85 border border-white/10 overflow-x-auto shadow-2xl">
                  <div className="p-4 border-b border-white/10">
                    <input type="text" value={invSearch} onChange={e => setInvSearch(e.target.value)} placeholder="Search inventory..." className="w-full md:w-64 px-3.5 py-2 rounded-xl border border-white/15 bg-slate-950 text-white text-xs outline-none" />
                  </div>
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-white/10 uppercase text-slate-400">
                        <th className="p-4">Medicine</th>
                        <th className="p-4">Price</th>
                        <th className="p-4">Stock</th>
                        <th className="p-4">Expiry</th>
                        <th className="p-4">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/10">
                      {filteredInventory.map(m => (
                        <tr key={m._id} className="hover:bg-white/[0.03]">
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
                <div className="rounded-3xl bg-slate-900/85 border border-rose-500/30 p-6">
                  <h3 className="font-black text-base text-rose-400 mb-4">⚠️ Low Stock Medicines (&lt; 10 Units): {lowStockAlerts.length}</h3>
                  <div className="space-y-2.5">
                    {lowStockAlerts.map(m => (
                      <div key={m._id} className="p-3.5 rounded-2xl bg-slate-950/80 border border-rose-500/20 flex justify-between items-center text-xs">
                        <div>
                          <p className="font-bold text-white">{m.name}</p>
                          <p className="text-slate-400">{m.formula}</p>
                        </div>
                        <div className="flex items-center gap-3">
                          <span className="font-black text-rose-400">{m.stock} left</span>
                          <button onClick={() => setEditingMed(m)} className="px-3 py-1 rounded-lg bg-amber-500/20 text-amber-300 font-bold cursor-pointer">Restock</button>
                        </div>
                      </div>
                    ))}
                    {lowStockAlerts.length === 0 && <p className="text-xs text-slate-400">No low-stock medicines.</p>}
                  </div>
                </div>

                <div className="rounded-3xl bg-slate-900/85 border border-amber-500/30 p-6">
                  <h3 className="font-black text-base text-amber-400 mb-4">⏳ Expiring Within 60 Days: {expiryAlerts.length}</h3>
                  <div className="space-y-2.5">
                    {expiryAlerts.map(m => (
                      <div key={m._id} className="p-3.5 rounded-2xl bg-slate-950/80 border border-amber-500/20 flex justify-between items-center text-xs">
                        <div>
                          <p className="font-bold text-white">{m.name}</p>
                          <p className="text-slate-400">{m.formula}</p>
                        </div>
                        <span className="font-black text-amber-400">{m.expiryDate}</span>
                      </div>
                    ))}
                    {expiryAlerts.length === 0 && <p className="text-xs text-slate-400">No medicines expiring soon.</p>}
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
