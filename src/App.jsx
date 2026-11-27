import { useState, useEffect, useMemo, useRef } from 'react'

const API_BASE = 'https://pharma-backend-pgj5.onrender.com/api'
const FALLBACK_IMG = 'https://images.unsplash.com/photo-1584308666744-24d5e4b6c310?auto=format&fit=crop&w=500&q=80'

const HERO_THEMES = [
  {
    bg: '#107869',
    bgGlow: 'radial-gradient(circle at 65% 45%, rgba(52, 211, 153, 0.45) 0%, rgba(16, 120, 105, 0) 65%)',
    accent: '#a7f3d0',
    tag: 'Fast Pain & Fever Relief'
  },
  {
    bg: '#1e4e8c',
    bgGlow: 'radial-gradient(circle at 65% 45%, rgba(56, 189, 248, 0.45) 0%, rgba(30, 78, 140, 0) 65%)',
    accent: '#bae6fd',
    tag: '100% Authentic Healthcare'
  },
  {
    bg: '#b94e68',
    bgGlow: 'radial-gradient(circle at 65% 45%, rgba(251, 113, 133, 0.45) 0%, rgba(185, 78, 104, 0) 65%)',
    accent: '#fecdd3',
    tag: 'Doctor Verified Stock'
  },
  {
    bg: '#7c5338',
    bgGlow: 'radial-gradient(circle at 65% 45%, rgba(251, 191, 36, 0.38) 0%, rgba(124, 83, 56, 0) 65%)',
    accent: '#fde68a',
    tag: '24/7 Express Delivery'
  }
]

const CAPSULE_BEADS = [
  { x: '-62px', y: '-36px', size: 11, color: '#34d399', delay: '0s' },
  { x: '66px', y: '-30px', size: 10, color: '#38bdf8', delay: '0.06s' },
  { x: '-74px', y: '8px', size: 9, color: '#fbbf24', delay: '0.1s' },
  { x: '76px', y: '14px', size: 11, color: '#f472b6', delay: '0.04s' },
  { x: '-44px', y: '44px', size: 10, color: '#a78bfa', delay: '0.12s' },
  { x: '48px', y: '42px', size: 9, color: '#34d399', delay: '0.08s' },
  { x: '-16px', y: '-52px', size: 8, color: '#ffffff', delay: '0.05s' },
  { x: '22px', y: '-48px', size: 10, color: '#22d3ee', delay: '0.14s' },
  { x: '0px', y: '54px', size: 9, color: '#fb7185', delay: '0.09s' },
  { x: '-32px', y: '-12px', size: 8, color: '#fde047', delay: '0.03s' },
  { x: '34px', y: '-6px', size: 9, color: '#6ee7b7', delay: '0.11s' },
  { x: '4px', y: '6px', size: 10, color: '#ffffff', delay: '0.02s' }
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
  { name: 'Usman Tariq', role: 'Regular Customer', text: 'Love how clearly stock and formulas are shown. The 3D showcase and instant WhatsApp updates make it feel like a world-class pharmacy.' },
  { name: 'Dr. Bilal Ahmed', role: 'Healthcare Advisor', text: 'Digital prescription handling and live expiry tracking make PharmaCare far more reliable than traditional manual medical stores.' }
]

const NAV_TABS = [
  { id: 'home', label: 'Home', href: '#top', icon: 'M3 10.5L12 3l9 7.5V20a1 1 0 01-1 1h-5.5v-6.5h-5V21H4a1 1 0 01-1-1v-9.5z' },
  { id: 'medicines', label: 'Medicines', href: '#catalog', icon: 'M10.5 6.5l7 7a4.95 4.95 0 11-7-7zm0 0l-4 4a4.95 4.95 0 107 7l4-4m-9-1l4 4' },
  { id: 'tech', label: 'Tech', href: '#tech', icon: 'M13 2L3 14h7l-1 8 10-12h-7l1-8z' },
  { id: 'faq', label: 'FAQ', href: '#faq', icon: 'M12 22c5.523 0 10-4.477 10-10S17.523 2 12 2 2 6.477 2 12s4.477 10 10 10zm0-6h.01M9.5 9.5a2.5 2.5 0 014.5 1.5c0 1.5-2 2-2 3' }
]

function App() {
  const [currentView, setCurrentView] = useState('store')
  const [adminTab, setAdminTab] = useState('overview')
  const [darkMode, setDarkMode] = useState(false)

  // Glassy Sliding Nav Indicator States
  const [activeNav, setActiveNav] = useState('home')
  const [pillStyle, setPillStyle] = useState({ left: 6, width: 88, opacity: 1 })
  const navBtnRefs = useRef({})

  const [medicines, setMedicines] = useState([])
  const [cart, setCart] = useState([])
  const [orders, setOrders] = useState([])

  // Depth Hero Carousel + FAQ
  const [heroIndex, setHeroIndex] = useState(0)
  const [openFaq, setOpenFaq] = useState(0)

  // Order Confirmation Page + Push Notification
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

  const triggerPushNotification = (title, body, orderId) => {
    setPushNotif({ title, body, orderId, time: 'Just now' })
    setTimeout(() => setPushNotif(null), 7000)
  }

  // Update Liquid Glass Sliding Pill position
  useEffect(() => {
    const updatePill = () => {
      const el = navBtnRefs.current[activeNav]
      if (el) {
        setPillStyle({ left: el.offsetLeft, width: el.offsetWidth, opacity: 1 })
      }
    }
    updatePill()
    window.addEventListener('resize', updatePill)
    return () => window.removeEventListener('resize', updatePill)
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
      const res = await fetch(`${API_BASE}/orders`) const data = await res.json() if (Array.isArray(data)) setOrders(data) } catch (e) { console.error(e) } }  useEffect(() => { loadMedicines() }, [])  useEffect(() => { let interval if (isAdmin && currentView === 'adminDashboard') { interval = setInterval(() => { loadOrders() }, 5000) } return () => clearInterval(interval) }, [isAdmin, currentView])  // Ensure at least 4 medicines for smooth depth-carousel animation const featuredMeds = useMemo(() => { const fallbackList = [ { _id: 'demo1', name: 'Panadol Extra', formula: 'Paracetamol 500mg', price: 120, stock: 50, imageUrl: FALLBACK_IMG }, { _id: 'demo2', name: 'Augmentin 625mg', formula: 'Amoxicillin + Clavulanic', price: 420, stock: 35, imageUrl: FALLBACK_IMG }, { _id: 'demo3', name: 'Risek 40mg', formula: 'Omeprazole Capsules', price: 310, stock: 40, imageUrl: FALLBACK_IMG }, { _id: 'demo4', name: 'Brufen 400mg', formula: 'Ibuprofen Relief', price: 150, stock: 60, imageUrl: FALLBACK_IMG } ] if (medicines.length >= 4) return medicines.slice(0, 6) if (medicines.length > 0) return [...medicines, ...fallbackList.slice(0, 4 - medicines.length)] return fallbackList }, [medicines])  useEffect(() => { if (currentView !== 'store' \vert{}\vert{} featuredMeds.length <= 1) return const timer = setInterval(() => { setHeroIndex(prev => (prev + 1) \% featuredMeds.length) }, 4200) return () => clearInterval(timer) }, [currentView, featuredMeds.length])  const activeHeroMed = featuredMeds[heroIndex \% featuredMeds.length] \vert{}\vert{} featuredMeds[0] const activeTheme = HERO_THEMES[heroIndex \% HERO_THEMES.length]  const addToCart = (med) => { const existing = cart.find(item => item._id === med._id) if (existing) { if (existing.cartQuantity < med.stock) { setCart(cart.map(item => item._id === med._id ? { ...item, cartQuantity: item.cartQuantity + 1 } : item)) showNotification(`${med.name} added to cart!`, 'success')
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

    const orderSnapshot = {
      orderId: `PC-${Math.floor(100000 + Math.random() * 900000)}`, customerName: checkoutData.customerName, phone: checkoutData.phone, address: checkoutData.address, paymentMethod: checkoutData.paymentMethod, totalBill: cartTotal, items: [...cart], date: new Date().toLocaleString() }  const formData = new FormData() formData.append('customerName', checkoutData.customerName) formData.append('phone', checkoutData.phone) formData.append('address', checkoutData.address) formData.append('paymentMethod', checkoutData.paymentMethod) formData.append('transactionId', checkoutData.transactionId) formData.append('totalBill', cartTotal) formData.append('items', JSON.stringify(cart)) if (checkoutData.prescriptionFile) { formData.append('prescription', checkoutData.prescriptionFile) }  const res = await fetch(`${API_BASE}/orders`, { method: 'POST', body: formData })

    if (res.ok) {
      setOrderConfirmation(orderSnapshot)
      triggerPushNotification(
        'Order Confirmed • PharmaCare',
        `Assalam o Alaikum ${orderSnapshot.customerName}! Aapka order #${orderSnapshot.orderId} (Rs${orderSnapshot.totalBill
