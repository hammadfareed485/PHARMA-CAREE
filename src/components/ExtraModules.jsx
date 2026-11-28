import { useState, useMemo } from 'react'
import { Icon, DEPARTMENTS, WORKFLOW_STEPS, FALLBACK_IMG, classifyMedicine } from './Icons'

/* ==================== 1. REALISTIC 3D WOODEN DOUBLE DOORS ==================== */
export function OpeningDoorsSection({ darkMode, onNavigate }) {
  const [openDoor, setOpenDoor] = useState(null)

  const doors = [
    {
      num: '01',
      id: 'catalog',
      title: 'Medicine Store',
      tag: 'DISPENSARY',
      subtitle: 'Batch-verified tablets, syrups, skincare & daily supplements.',
      cta: 'Enter Pharmacy',
      icon: 'store',
      accent: '#14b8a6',
      glow: 'rgba(20, 184, 166, 0.55)',
      chamberBg: 'radial-gradient(circle at 50% 35%, #115e59 0%, #042f2e 55%, #020617 100%)',
      woodTop: '#a46b39',
      woodMid: '#854f24',
      woodBot: '#613615'
    },
    {
      num: '02',
      id: 'track',
      title: 'Track Order',
      tag: 'LIVE DISPATCH',
      subtitle: 'Real-time 4-stage delivery timeline synced with MongoDB.',
      cta: 'Open Tracker',
      icon: 'truck',
      accent: '#0ea5e9',
      glow: 'rgba(14, 165, 233, 0.55)',
      chamberBg: 'radial-gradient(circle at 50% 35%, #075985 0%, #082f49 55%, #020617 100%)',
      woodTop: '#9c6234',
      woodMid: '#7d4920',
      woodBot: '#593012'
    },
    {
      num: '03',
      id: 'consult',
      title: 'Book Pharmacist',
      tag: 'CLINICAL CARE',
      subtitle: 'Reserve a free dosage consultation or monthly refill slot.',
      cta: 'Reserve Slot',
      icon: 'calendar',
      accent: '#8b5cf6',
      glow: 'rgba(139, 92, 246, 0.55)',
      chamberBg: 'radial-gradient(circle at 50% 35%, #5b21b6 0%, #2e1065 55%, #09090b 100%)',
      woodTop: '#a86e3b',
      woodMid: '#885226',
      woodBot: '#633816'
    },
    {
      num: '04',
      id: 'tools',
      title: 'Health Tools',
      tag: 'DIAGNOSTICS',
      subtitle: 'Clinical BMI calculator and daily hydration estimator.',
      cta: 'Launch Tools',
      icon: 'activity',
      accent: '#f59e0b',
      glow: 'rgba(245, 158, 11, 0.55)',
      chamberBg: 'radial-gradient(circle at 50% 35%, #92400e 0%, #451a03 55%, #09090b 100%)',
      woodTop: '#985e30',
      woodMid: '#79461d',
      woodBot: '#562e10'
    }
  ]

  const getWoodSurface = (door) => ({
    backgroundImage: `
      repeating-linear-gradient(90deg, rgba(255, 230, 195, 0.06) 0px, rgba(255, 230, 195, 0.06) 2px, transparent 2px, transparent 8px),
      repeating-linear-gradient(90deg, rgba(35, 15, 5, 0.12) 0px, rgba(35, 15, 5, 0.12) 1px, transparent 1px, transparent 13px),
      linear-gradient(180deg, ${door.woodTop} 0%, ${door.woodMid} 50%, ${door.woodBot} 100%)
    `
  })

  const brassHandleStyle = {
    background: 'linear-gradient(180deg, #fef08a 0%, #eab308 45%, #a16207 100%)',
    boxShadow: '0 3px 8px rgba(0,0,0,0.55), inset 0 1px 2px rgba(255,255,255,0.85)'
  }

  const woodPanelBox = {
    background: 'linear-gradient(180deg, rgba(45, 20, 6, 0.28) 0%, rgba(255, 215, 165, 0.06) 100%)',
    border: '2px solid rgba(48, 22, 8, 0.65)',
    boxShadow: 'inset 0 4px 10px rgba(0, 0, 0, 0.45), inset 0 -2px 4px rgba(255, 220, 175, 0.22)'
  }

  return (
    <section className="max-w-7xl mx-auto px-4 md:px-6 py-16">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-12">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.22em] text-teal-600">Interactive Care Portals</p>
          <h2 className="text-3xl md:text-4xl font-black tracking-tight mt-2">
            Open a Door to Digital Healthcare
          </h2>
        </div>
        <p className={`text-sm max-w-md ${darkMode ? 'text-slate-400' : 'text-slate-600'}`}>
          Hover over any wooden pharmacy door to swing both leaves open and step straight into that live module.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
        {doors.map((door) => {
          const isOpen = openDoor === door.id
          return (
            <div
              key={door.id}
              onMouseEnter={() => setOpenDoor(door.id)}
              onMouseLeave={() => setOpenDoor(null)}
              onClick={() => onNavigate(door.id)}
              className="group relative cursor-pointer select-none flex flex-col items-center"
            >
              {/* Solid Mahogany Wooden Outer Frame (Chaukhat) */}
              <div
                className="relative w-full h-[380px] rounded-t-[2.2rem] rounded-b-lg p-3 transition-all duration-500"
                style={{
                  background: 'linear-gradient(180deg, #522b12 0%, #3b1d0a 60%, #2a1306 100%)',
                  border: '2px solid #6b3b1b',
                  boxShadow: isOpen
                    ? `0 26px 55px -12px ${door.glow}, inset 0 2px 6px rgba(255,210,160,0.25)`
                    : '0 18px 36px -12px rgba(15, 23, 42, 0.45), inset 0 2px 6px rgba(255,210,160,0.2)'
                }}
              >
                {/* Top Engraved Brass Room Nameplate */}
                <div
                  className="absolute -top-4 left-1/2 -translate-x-1/2 z-40 px-4 py-1.5 rounded-lg border shadow-lg flex items-center gap-2 whitespace-nowrap"
                  style={{
                    background: 'linear-gradient(180deg, #27150a 0%, #1a0d05 100%)',
                    borderColor: '#d97706'
                  }}
                >
                  <span className="w-2 h-2 rounded-full" style={{ backgroundColor: door.accent }} />
                  <span className="text-[11px] font-black tracking-wider text-amber-200 uppercase">
                    {door.num} • {door.title}
                  </span>
                </div>

                {/* 3D Doorway Opening */}
                <div
                  className="relative w-full h-full rounded-t-[1.6rem] rounded-b-sm overflow-hidden bg-slate-950"
                  style={{
                    perspective: '1300px',
                    boxShadow: 'inset 0 0 18px rgba(0,0,0,0.85)'
                  }}
                >
                  {/* INNER ILLUMINATED DIGITAL CHAMBER */}
                  <div
                    className="absolute inset-0 p-5 flex flex-col justify-between items-center text-center text-white"
                    style={{ background: door.chamberBg }}
                  >
                    <div
                      className="absolute top-8 left-1/2 -translate-x-1/2 w-44 h-44 rounded-full blur-3xl pointer-events-none transition-all duration-700"
                      style={{
                        backgroundColor: door.accent,
                        opacity: isOpen ? 0.55 : 0.12,
                        transform: isOpen ? 'translateX(-50%) scale(1.2)' : 'translateX(-50%) scale(0.7)'
                      }}
                    />

                    <div
                      className="relative z-10 mt-5 w-14 h-14 rounded-2xl border border-white/25 bg-white/15 backdrop-blur-md flex items-center justify-center shadow-2xl transition-all duration-500"
                      style={{
                        transform: isOpen ? 'translateY(0) scale(1.06)' : 'translateY(14px) scale(0.8)',
                        opacity: isOpen ? 1 : 0.3
                      }}
                    >
                      <Icon name={door.icon} className="w-7 h-7 text-white" />
                    </div>

                    <div
                      className="relative z-10 transition-all duration-500"
                      style={{
                        transform: isOpen ? 'translateY(0)' : 'translateY(12px)',
                        opacity: isOpen ? 1 : 0.25
                      }}
                    >
                      <span className="text-[10px] font-mono uppercase tracking-widest text-white/75">{door.tag}</span>
                      <h3 className="text-xl font-black tracking-tight mt-0.5">{door.title}</h3>
                      <p className="text-xs text-white/85 mt-2 leading-relaxed">{door.subtitle}</p>
                    </div>

                    <div
                      className="relative z-10 inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white text-slate-950 font-black text-xs uppercase tracking-wider shadow-xl transition-all duration-500 mb-1"
                      style={{
                        transform: isOpen ? 'translateY(0) scale(1)' : 'translateY(18px) scale(0.85)',
                        opacity: isOpen ? 1 : 0
                      }}
                    >
                      <span>{door.cta}</span>
                      <Icon name="arrowRight" className="w-4 h-4" />
                    </div>
                  </div>

                  {/* LEFT WOODEN DOOR LEAF */}
                  <div
                    className="absolute top-0 bottom-0 left-0 w-1/2 z-20 p-2.5 flex flex-col justify-between"
                    style={{
                      ...getWoodSurface(door),
                      borderRight: '2px solid #2a1205',
                      transformOrigin: 'left center',
                      transform: isOpen ? 'rotateY(-112deg)' : 'rotateY(0deg)',
                      transition: 'transform 0.8s cubic-bezier(0.22, 1, 0.36, 1)',
                      boxShadow: isOpen ? '10px 0 28px rgba(0,0,0,0.65)' : 'inset -3px 0 8px rgba(0,0,0,0.35)',
                      backfaceVisibility: 'hidden'
                    }}
                  >
                    {/* Brass Hinges on Left Edge */}
                    <div className="absolute left-0 top-10 w-1.5 h-7 rounded-r-sm" style={brassHandleStyle} />
                    <div className="absolute left-0 bottom-10 w-1.5 h-7 rounded-r-sm" style={brassHandleStyle} />

                    {/* Upper Carved Wooden Panel */}
                    <div className="h-[46%] rounded-tl-[1.1rem] rounded-tr-sm rounded-b-sm mt-2 ml-1 mr-1.5 p-1.5 flex items-center justify-center" style={woodPanelBox}>
                      <div className="w-full h-full rounded-tl-[0.8rem] border border-amber-200/15" />
                    </div>

                    {/* Lower Carved Wooden Panel */}
                    <div className="h-[38%] rounded-sm mb-1.5 ml-1 mr-1.5 p-1.5" style={woodPanelBox}>
                      <div className="w-full h-full border border-amber-200/15" />
                    </div>

                    {/* Golden Brass Door Handle & Lock Plate */}
                    <div className="absolute right-1.5 top-1/2 -translate-y-1/2 flex flex-col items-center gap-1">
                      <div className="w-2.5 h-12 rounded-full flex flex-col items-center justify-center" style={brassHandleStyle}>
                        <span className="w-1 h-1 rounded-full bg-amber-950/70 mt-6" />
                      </div>
                    </div>
                  </div>

                  {/* RIGHT WOODEN DOOR LEAF */}
                  <div
                    className="absolute top-0 bottom-0 right-0 w-1/2 z-20 p-2.5 flex flex-col justify-between"
                    style={{
                      ...getWoodSurface(door),
                      borderLeft: '2px solid #2a1205',
                      transformOrigin: 'right center',
                      transform: isOpen ? 'rotateY(112deg)' : 'rotateY(0deg)',
                      transition: 'transform 0.8s cubic-bezier(0.22, 1, 0.36, 1)',
                      boxShadow: isOpen ? '-10px 0 28px rgba(0,0,0,0.65)' : 'inset 3px 0 8px rgba(0,0,0,0.35)',
                      backfaceVisibility: 'hidden'
                    }}
                  >
                    {/* Brass Hinges on Right Edge */}
                    <div className="absolute right-0 top-10 w-1.5 h-7 rounded-l-sm" style={brassHandleStyle} />
                    <div className="absolute right-0 bottom-10 w-1.5 h-7 rounded-l-sm" style={brassHandleStyle} />

                    {/* Upper Carved Wooden Panel */}
                    <div className="h-[46%] rounded-tr-[1.1rem] rounded-tl-sm rounded-b-sm mt-2 mr-1 ml-1.5 p-1.5 flex items-center justify-center" style={woodPanelBox}>
                      <div className="w-full h-full rounded-tr-[0.8rem] border border-amber-200/15" />
                    </div>

                    {/* Lower Carved Wooden Panel */}
                    <div className="h-[38%] rounded-sm mb-1.5 mr-1 ml-1.5 p-1.5" style={woodPanelBox}>
                      <div className="w-full h-full border border-amber-200/15" />
                    </div>

                    {/* Golden Brass Door Handle & Keyhole */}
                    <div className="absolute left-1.5 top-1/2 -translate-y-1/2 flex flex-col items-center gap-1">
                      <div className="w-2.5 h-12 rounded-full flex flex-col items-center justify-center" style={brassHandleStyle}>
                        <span className="w-1 h-1 rounded-full bg-amber-950/70 mt-6" />
                      </div>
                    </div>
                  </div>

                  {/* Subtle Brass Emblem Medallion at Top-Center (Doesn't hide door panels or handles) */}
                  <div
                    className="absolute top-6 left-1/2 -translate-x-1/2 z-30 pointer-events-none transition-all duration-400 flex flex-col items-center"
                    style={{
                      opacity: isOpen ? 0 : 1,
                      transform: isOpen ? 'translateX(-50%) scale(1.2)' : 'translateX(-50%) scale(1)'
                    }}
                  >
                    <div
                      className="w-11 h-11 rounded-full flex items-center justify-center text-amber-100 border-2 border-amber-400/80 shadow-xl"
                      style={{ background: 'linear-gradient(145deg, #3b1d0a, #1f0e04)' }}
                    >
                      <Icon name={door.icon} className="w-5 h-5 text-amber-300" />
                    </div>
                  </div>

                  {/* Bottom Hover Hint Pill */}
                  <div
                    className="absolute bottom-4 left-1/2 -translate-x-1/2 z-30 pointer-events-none transition-all duration-300"
                    style={{ opacity: isOpen ? 0 : 0.92 }}
                  >
                    <span className="px-3 py-1 rounded-full bg-black/55 border border-amber-300/35 text-[10px] font-bold uppercase tracking-widest text-amber-100 backdrop-blur-sm whitespace-nowrap">
                      Hover to Open
                    </span>
                  </div>
                </div>
              </div>

              {/* Wooden Floor Threshold / Step Base */}
              <div
                className="w-[104%] h-3 rounded-b-xl shadow-md"
                style={{
                  background: 'linear-gradient(180deg, #5c3114 0%, #301708 100%)',
                  borderTop: '1px solid rgba(255, 215, 165, 0.25)'
                }}
              />
            </div>
          )
        })}
      </div>
    </section>
  )
}

/* ==================== 2. EDITORIAL DEPARTMENTS WITH HOVER PREVIEW ==================== */
export function DepartmentsHoverSection({ darkMode, medicines, onSelectCategory }) {
  const [activeDept, setActiveDept] = useState(DEPARTMENTS[0])

  const counts = useMemo(() => {
    const map = {}
    DEPARTMENTS.forEach((d) => { map[d.id] = 0 })
    medicines.forEach((m) => {
      const cat = classifyMedicine(m)
      map[cat] = (map[cat] || 0) + 1
    })
    return map
  }, [medicines])

  const borderCol = darkMode ? 'border-slate-800' : 'border-slate-200'
  const muted = darkMode ? 'text-slate-400' : 'text-slate-600'

  return (
    <section className={`border-y ${borderCol} ${darkMode ? 'bg-slate-900/50' : 'bg-white'}`}>
      <div className="max-w-7xl mx-auto px-4 md:px-6 py-16">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.22em] text-teal-600">Specialized Departments</p>
            <h2 className="text-3xl md:text-4xl font-black tracking-tight mt-2">Browse by Clinical Category</h2>
          </div>
          <p className={`text-sm max-w-md ${muted}`}>
            Hover over a department to inspect live inventory count, or click any row to filter the pharmacy catalog instantly.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7 divide-y divide-slate-500/15 border-y border-slate-500/15">
            {DEPARTMENTS.map((dept) => {
              const isCurrent = activeDept.id === dept.id
              return (
                <button
                  key={dept.id}
                  type="button"
                  onMouseEnter={() => setActiveDept(dept)}
                  onFocus={() => setActiveDept(dept)}
                  onClick={() => onSelectCategory(dept.id)}
                  className={`w-full text-left py-5 px-4 flex items-center justify-between gap-4 transition-all cursor-pointer ${
                    isCurrent
                      ? darkMode ? 'bg-slate-800/80' : 'bg-slate-50'
                      : 'hover:bg-slate-500/5'
                  }`}
                >
                  <div className="flex items-baseline gap-5 min-w-0">
                    <span
                      className="text-sm font-mono font-bold transition-colors"
                      style={{ color: isCurrent ? dept.accent : undefined }}
                    >
                      {dept.num}
                    </span>
                    <div className="min-w-0">
                      <h3 className="text-lg md:text-xl font-black tracking-tight truncate">{dept.title}</h3>
                      <p className={`text-xs mt-0.5 truncate ${muted}`}>{dept.subtitle}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-4 shrink-0">
                    <span className={`text-xs font-bold px-3 py-1 rounded-full ${darkMode ? 'bg-slate-800 text-slate-300' : 'bg-slate-100 text-slate-700'}`}>
                      {counts[dept.id] || 0} items
                    </span>
                    <Icon
                      name="arrowRight"
                      className={`w-4 h-4 transition-transform ${isCurrent ? 'translate-x-1 text-teal-600' : 'opacity-40'}`}
                    />
                  </div>
                </button>
              )
            })}
          </div>

          <div className="lg:col-span-5">
            <div className={`rounded-3xl overflow-hidden border shadow-2xl transition-all duration-300 ${darkMode ? 'bg-slate-900 border-slate-800' : 'bg-slate-50 border-slate-200'}`}>
              <div className="h-64 w-full relative overflow-hidden bg-slate-900">
                <img
                  key={activeDept.id}
                  src={activeDept.previewImg}
                  alt={activeDept.title}
                  className="w-full h-full object-cover opacity-90 transition-all duration-500 hover:scale-105"
                />
                <div
                  className="absolute inset-0"
                  style={{ background: 'linear-gradient(to top, rgba(15,23,42,0.88) 0%, rgba(15,23,42,0.15) 60%, transparent 100%)' }}
                />
                <div className="absolute bottom-5 left-5 right-5 text-white">
                  <span className="text-xs font-mono uppercase tracking-widest opacity-80">Department {activeDept.num}</span>
                  <h4 className="text-2xl font-black mt-0.5">{activeDept.title}</h4>
                </div>
              </div>
              <div className="p-6 flex items-center justify-between gap-4">
                <div>
                  <p className={`text-xs ${muted}`}>{activeDept.subtitle}</p>
                  <p className="text-xs font-bold text-teal-600 mt-1.5">
                    {counts[activeDept.id] || 0} verified products ready for dispatch
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onSelectCategory(activeDept.id)}
                  className="px-5 py-2.5 rounded-xl bg-teal-700 hover:bg-teal-800 text-white text-xs font-bold shrink-0 cursor-pointer transition"
                >
                  Filter Store
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

/* ==================== 3. 4-STEP WORKFLOW & LIVE METRICS ==================== */
export function WorkflowProcessSection({ darkMode, totalMeds, totalOrders }) {
  const stats = [
    { label: 'Verified Medicines', value: `${Math.max(totalMeds, 20)}+` },
    { label: 'Orders Fulfilled', value: `${Math.max(totalOrders, 45)}+` },
    { label: 'Expiry Monitoring', value: '60-Day Guard' },
    { label: 'Express Dispatch', value: '24 / 7' }
  ]

  return (
    <section className="max-w-7xl mx-auto px-4 md:px-6 py-16">
      <div className={`grid grid-cols-2 lg:grid-cols-4 gap-4 p-6 md:p-8 rounded-3xl border mb-14 ${darkMode ? 'bg-slate-900 border-slate-800' : 'bg-slate-900 text-white border-slate-800'}`}>
        {stats.map((s) => (
          <div key={s.label} className="px-2">
            <p className="text-2xl md:text-3xl font-black text-teal-400 tracking-tight">{s.value}</p>
            <p className="text-xs text-slate-400 font-semibold uppercase tracking-wider mt-1">{s.label}</p>
          </div>
        ))}
      </div>

      <div className="mb-10">
        <p className="text-xs font-bold uppercase tracking-[0.22em] text-teal-600">Clinical Fulfillment Standard</p>
        <h2 className="text-3xl md:text-4xl font-black tracking-tight mt-2">How PharmaCare Works</h2>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {WORKFLOW_STEPS.map((step) => (
          <div
            key={step.num}
            className={`p-6 rounded-3xl border transition-all hover:-translate-y-1.5 hover:shadow-xl hover:border-teal-500/40 ${darkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200 shadow-sm'}`}
          >
            <span className="inline-block text-xs font-mono font-black px-3 py-1 rounded-full bg-teal-600/15 text-teal-600 mb-4">
              STEP {step.num}
            </span>
            <h3 className="text-lg font-black tracking-tight">{step.title}</h3>
            <p className={`text-xs mt-2 leading-relaxed ${darkMode ? 'text-slate-400' : 'text-slate-600'}`}>
              {step.desc}
            </p>
          </div>
        ))}
      </div>
    </section>
  )
}

/* ==================== 4. LIVE ORDER TRACKING MODULE ==================== */
export function OrderTrackerView({ darkMode, orders, onRefresh, customerUser }) {
  const [query, setQuery] = useState(customerUser?.phone || '')
  const [searched, setSearched] = useState(Boolean(customerUser?.phone))
  const [loading, setLoading] = useState(false)

  const handleTrack = async (e) => {
    e.preventDefault()
    setLoading(true)
    await onRefresh()
    setLoading(false)
    setSearched(true)
  }

  const matchedOrders = useMemo(() => {
    const clean = query.trim().toLowerCase()
    if (!clean) return []
    const digits = clean.replace(/\D/g, '')
    return orders.filter((o) => {
      const nameMatch = (o.customerName || '').toLowerCase().includes(clean)
      const idMatch = (o._id || '').toLowerCase().includes(clean)
      const phoneDigits = (o.phone || '').replace(/\D/g, '')
      const phoneMatch = digits.length >= 4 && phoneDigits.includes(digits)
      return nameMatch || idMatch || phoneMatch
    })
  }, [orders, query])

  const getStepIndex = (status) => {
    if (status === 'Delivered') return 3
    if (status === 'Shipped') return 2
    return 1
  }

  const steps = ['Order Placed', 'Pharmacist Verified', 'Out for Delivery', 'Delivered']
  const card = darkMode ? 'bg-slate-900 border-slate-800 text-slate-100' : 'bg-white border-slate-200 text-slate-900'

  return (
    <div className="max-w-5xl mx-auto px-4 md:px-6 py-12">
      <div className={`rounded-3xl border p-8 md:p-10 shadow-sm mb-8 ${card}`}>
        <div className="flex items-center gap-3 text-teal-600 mb-2">
          <Icon name="truck" className="w-5 h-5" />
          <span className="text-xs font-bold uppercase tracking-[0.2em]">Live Order Tracking</span>
        </div>
        <h1 className="text-3xl md:text-4xl font-black tracking-tight">Track Your Pharmacy Dispatch</h1>
        <p className={`text-sm mt-2 max-w-xl ${darkMode ? 'text-slate-400' : 'text-slate-600'}`}>
          Enter the phone number or customer name used during checkout to inspect live MongoDB order status.
        </p>

        <form onSubmit={handleTrack} className="mt-6 flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Icon name="search" className="w-4 h-4 absolute left-4 top-1/2 -translate-y-1/2 opacity-50" />
            <input
              type="text"
              required
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Enter Phone (e.g. 03045518658) or Customer Name..."
              className={`w-full pl-11 pr-4 py-3.5 rounded-2xl border outline-none focus:ring-2 focus:ring-teal-600 text-sm font-medium ${darkMode ? 'bg-slate-950 border-slate-700 text-white' : 'bg-slate-50 border-slate-300 text-slate-900'}`}
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="px-7 py-3.5 rounded-2xl bg-teal-700 hover:bg-teal-800 text-white font-bold text-sm shadow-md transition cursor-pointer disabled:opacity-50"
          >
            {loading ? 'Syncing...' : 'Track Status'}
          </button>
        </form>
      </div>

      {searched && matchedOrders.length === 0 && (
        <div className={`rounded-3xl border p-10 text-center ${card}`}>
          <div className="w-12 h-12 rounded-2xl bg-slate-500/10 mx-auto flex items-center justify-center mb-3">
            <Icon name="package" className="w-6 h-6 opacity-60" />
          </div>
          <h3 className="font-black text-lg">No Matching Orders Found</h3>
          <p className={`text-sm mt-1 ${darkMode ? 'text-slate-400' : 'text-slate-600'}`}>
            Double-check your phone number or full name and try again.
          </p>
        </div>
      )}

      <div className="space-y-6">
        {matchedOrders.map((order) => {
          const activeStep = getStepIndex(order.status)
          return (
            <div key={order._id} className={`rounded-3xl border p-6 md:p-8 shadow-sm ${card}`}>
              <div className="flex flex-wrap justify-between items-start gap-4 pb-6 border-b border-slate-500/15">
                <div>
                  <span className="text-[11px] font-mono font-bold uppercase tracking-wider opacity-60">
                    Order ID #{String(order._id || '').slice(-6).toUpperCase()}
                  </span>
                  <h3 className="text-xl font-black mt-0.5">{order.customerName}</h3>
                  <p className={`text-xs mt-0.5 ${darkMode ? 'text-slate-400' : 'text-slate-600'}`}>
                    {order.phone} • {order.address}
                  </p>
                </div>
                <div className="text-right">
                  <span className={`inline-block px-3.5 py-1 rounded-full text-xs font-bold ${
                    order.status === 'Delivered'
                      ? 'bg-emerald-500/15 text-emerald-600'
                      : order.status === 'Shipped'
                      ? 'bg-sky-500/15 text-sky-600'
                      : 'bg-amber-500/15 text-amber-600'
                  }`}>
                    {order.status || 'Pending'}
                  </span>
                  <p className="text-lg font-black text-teal-600 mt-1">Rs {order.totalBill}</p>
                </div>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 py-6">
                {steps.map((label, idx) => {
                  const done = idx <= activeStep
                  return (
                    <div key={label} className="flex items-center gap-3">
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 text-xs font-black ${
                        done ? 'bg-teal-700 text-white' : darkMode ? 'bg-slate-800 text-slate-500' : 'bg-slate-100 text-slate-400'
                      }`}>
                        {done ? <Icon name="check" className="w-4 h-4" /> : idx + 1}
                      </div>
                      <div>
                        <p className={`text-xs font-bold ${done ? '' : 'opacity-45'}`}>{label}</p>
                        <p className="text-[10px] opacity-50">{done ? 'Completed' : 'Pending'}</p>
                      </div>
                    </div>
                  )
                })}
              </div>

              <div className="pt-4 border-t border-slate-500/15 flex flex-wrap justify-between items-center gap-3 text-xs">
                <div className="flex flex-wrap gap-2">
                  {(order.items || []).map((it, idx) => (
                    <span key={idx} className={`px-3 py-1 rounded-lg font-semibold ${darkMode ? 'bg-slate-800 text-slate-300' : 'bg-slate-100 text-slate-700'}`}>
                      {it.name} × {it.cartQuantity}
                    </span>
                  ))}
                </div>
                <span className="font-semibold opacity-70">Payment: {order.paymentMethod}</span>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

/* ==================== 5. BOOK A PHARMACIST / REFILL CALENDAR ==================== */
export function ConsultBookingView({ darkMode, appointments, onBookAppointment, customerUser }) {
  const upcomingDates = useMemo(() => {
    const arr = []
    for (let i = 0; i < 7; i++) {
      const d = new Date()
      d.setDate(d.getDate() + i)
      arr.push({
        iso: d.toISOString().split('T')[0],
        day: d.toLocaleDateString('en-US', { weekday: 'short' }),
        num: d.getDate(),
        month: d.toLocaleDateString('en-US', { month: 'short' })
      })
    }
    return arr
  }, [])

  const timeSlots = ['10:00 AM', '11:30 AM', '02:00 PM', '04:30 PM', '07:00 PM', '09:00 PM']
  const services = ['Prescription Review', 'Dosage Guidance', 'Monthly Refill Plan', 'Home Lab Test']

  const [selectedDate, setSelectedDate] = useState(upcomingDates[0].iso)
  const [selectedSlot, setSelectedSlot] = useState(timeSlots[0])
  const [serviceType, setServiceType] = useState(services[0])
  const [name, setName] = useState(customerUser?.name || '')
  const [phone, setPhone] = useState(customerUser?.phone || '')
  const [notes, setNotes] = useState('')
  const [confirmed, setConfirmed] = useState(null)

  const handleSubmit = (e) => {
    e.preventDefault()
    const booking = {
      id: `APT-${Math.floor(1000 + Math.random() * 9000)}`,
      patientName: name,
      phone,
      serviceType,
      date: selectedDate,
      slot: selectedSlot,
      notes,
      status: 'Scheduled',
      createdAt: new Date().toLocaleString()
    }
    onBookAppointment(booking)
    setConfirmed(booking)
    setNotes('')
  }

  const card = darkMode ? 'bg-slate-900 border-slate-800 text-slate-100' : 'bg-white border-slate-200 text-slate-900'
  const inputCls = darkMode ? 'bg-slate-950 border-slate-700 text-white' : 'bg-slate-50 border-slate-300 text-slate-900'

  return (
    <div className="max-w-6xl mx-auto px-4 md:px-6 py-12">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className={`lg:col-span-8 rounded-3xl border p-6 md:p-8 shadow-sm ${card}`}>
          <div className="flex items-center gap-2 text-teal-600 mb-2">
            <Icon name="calendar" className="w-5 h-5" />
            <span className="text-xs font-bold uppercase tracking-[0.2em]">Pharmacist Consultation</span>
          </div>
          <h1 className="text-3xl font-black tracking-tight">Reserve a Clinical Care Slot</h1>
          <p className={`text-sm mt-1.5 ${darkMode ? 'text-slate-400' : 'text-slate-600'}`}>
            Book a licensed pharmacist call for dosage verification, drug interactions, or automated monthly refills.
          </p>

          <form onSubmit={handleSubmit} className="mt-7 space-y-6">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider opacity-70 mb-2.5">01. Select Service</label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {services.map((srv) => (
                  <button
                    key={srv}
                    type="button"
                    onClick={() => setServiceType(srv)}
                    className={`py-2.5 px-3 rounded-xl text-xs font-bold border transition cursor-pointer ${
                      serviceType === srv
                        ? 'bg-teal-700 text-white border-teal-700'
                        : darkMode ? 'border-slate-700 hover:border-teal-500' : 'border-slate-200 hover:border-teal-600'
                    }`}
                  >
                    {srv}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider opacity-70 mb-2.5">02. Choose Date</label>
              <div className="grid grid-cols-4 sm:grid-cols-7 gap-2">
                {upcomingDates.map((d) => (
                  <button
                    key={d.iso}
                    type="button"
                    onClick={() => setSelectedDate(d.iso)}
                    className={`py-3 px-2 rounded-2xl border text-center transition cursor-pointer ${
                      selectedDate === d.iso
                        ? 'bg-teal-700 text-white border-teal-700 shadow-md'
                        : darkMode ? 'bg-slate-950 border-slate-800 hover:border-teal-500' : 'bg-slate-50 border-slate-200 hover:border-teal-600'
                    }`}
                  >
                    <span className="block text-[10px] uppercase font-bold opacity-75">{d.day}</span>
                    <span className="block text-lg font-black my-0.5">{d.num}</span>
                    <span className="block text-[10px] opacity-75">{d.month}</span>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider opacity-70 mb-2.5">03. Select Time Slot</label>
              <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                {timeSlots.map((slot) => (
                  <button
                    key={slot}
                    type="button"
                    onClick={() => setSelectedSlot(slot)}
                    className={`py-2.5 rounded-xl text-xs font-bold border transition cursor-pointer ${
                      selectedSlot === slot
                        ? 'bg-slate-900 text-white border-slate-900 dark:bg-teal-600 dark:border-teal-600'
                        : darkMode ? 'border-slate-700 hover:border-teal-500' : 'border-slate-200 hover:border-slate-400'
                    }`}
                  >
                    {slot}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider opacity-70 mb-1.5">Patient Name</label>
                <input type="text" required value={name} onChange={(e) => setName(e.target.value)} placeholder="Full Name" className={`w-full p-3 rounded-xl border text-sm outline-none focus:ring-2 focus:ring-teal-600 ${inputCls}`} />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider opacity-70 mb-1.5">Phone / WhatsApp</label>
                <input type="text" required value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="03xxxxxxxxx" className={`w-full p-3 rounded-xl border text-sm outline-none focus:ring-2 focus:ring-teal-600 ${inputCls}`} />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider opacity-70 mb-1.5">Symptoms or Medicine Notes (Optional)</label>
              <textarea rows="2" value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Mention current medicines or questions..." className={`w-full p-3 rounded-xl border text-sm outline-none focus:ring-2 focus:ring-teal-600 ${inputCls}`} />
            </div>

            <button type="submit" className="w-full py-4 rounded-2xl bg-teal-700 hover:bg-teal-800 text-white font-bold text-sm shadow-lg transition cursor-pointer">
              Confirm Free Consultation Slot
            </button>
          </form>
        </div>

        <div className="lg:col-span-4 space-y-6">
          {confirmed && (
            <div className="rounded-3xl p-6 bg-teal-700 text-white shadow-xl">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-teal-200">
                <Icon name="check" className="w-4 h-4" />
                <span>Booking Confirmed</span>
              </div>
              <h3 className="text-xl font-black mt-2">{confirmed.serviceType}</h3>
              <p className="text-xs text-teal-100 mt-2">
                ID: {confirmed.id} • {confirmed.date} at {confirmed.slot}
              </p>
              <p className="text-xs text-teal-100 mt-1">Our pharmacist will reach out on {confirmed.phone}.</p>
            </div>
          )}

          <div className={`rounded-3xl border p-6 shadow-sm ${card}`}>
            <h3 className="font-black text-base mb-4">Your Scheduled Bookings ({appointments.length})</h3>
            {appointments.length === 0 ? (
              <p className={`text-xs ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>
                No consultations booked yet. Select a date and slot to reserve.
              </p>
            ) : (
              <div className="space-y-3 max-h-80 overflow-y-auto pr-1">
                {appointments.map((a) => (
                  <div key={a.id} className={`p-3.5 rounded-2xl border text-xs ${darkMode ? 'bg-slate-950 border-slate-800' : 'bg-slate-50 border-slate-200'}`}>
                    <div className="flex justify-between items-center font-bold">
                      <span>{a.serviceType}</span>
                      <span className="text-teal-600">{a.status}</span>
                    </div>
                    <p className="opacity-70 mt-1">{a.date} • {a.slot}</p>
                    <p className="opacity-60 mt-0.5">{a.patientName} ({a.phone})</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

/* ==================== 6. CLINICAL HEALTH TOOLS (BMI & HYDRATION) ==================== */
export function HealthToolsView({ darkMode, onNavigate }) {
  const [weight, setWeight] = useState('70')
  const [height, setHeight] = useState('172')
  const [activity, setActivity] = useState('moderate')

  const bmiData = useMemo(() => {
    const w = parseFloat(weight)
    const h = parseFloat(height) / 100
    if (!w || !h || h <= 0) return null
    const val = +(w / (h * h)).toFixed(1)
    let category = 'Normal Weight'
    let color = '#059669'
    let advice = 'Maintain balanced nutrition, regular movement, and routine checkups.'
    if (val < 18.5) {
      category = 'Underweight'
      color = '#0284c7'
      advice = 'Consider nutrient-dense meals and discuss multivitamin support with a pharmacist.'
    } else if (val >= 25 && val < 30) {
      category = 'Overweight'
      color = '#d97706'
      advice = 'Focus on daily brisk walking, portion control, and regular blood pressure checks.'
    } else if (val >= 30) {
      category = 'Obese Range'
      color = '#dc2626'
      advice = 'Consult a healthcare professional for a tailored metabolic and nutrition plan.'
    }
    const pct = Math.min(100, Math.max(5, ((val - 12) / 28) * 100))
    return { val, category, color, advice, pct }
  }, [weight, height])

  const waterLiters = useMemo(() => {
    const w = parseFloat(weight) || 70
    const base = w * 0.033
    const bonus = activity === 'high' ? 0.7 : activity === 'moderate' ? 0.35 : 0
    return (base + bonus).toFixed(1)
  }, [weight, activity])

  const card = darkMode ? 'bg-slate-900 border-slate-800 text-slate-100' : 'bg-white border-slate-200 text-slate-900'
  const inputCls = darkMode ? 'bg-slate-950 border-slate-700 text-white' : 'bg-slate-50 border-slate-300 text-slate-900'

  return (
    <div className="max-w-6xl mx-auto px-4 md:px-6 py-12">
      <div className="mb-8">
        <div className="flex items-center gap-2 text-teal-600 mb-2">
          <Icon name="activity" className="w-5 h-5" />
          <span className="text-xs font-bold uppercase tracking-[0.2em]">Patient Wellness Utilities</span>
        </div>
        <h1 className="text-3xl md:text-4xl font-black tracking-tight">Smart Clinical Health Tools</h1>
        <p className={`text-sm mt-1.5 ${darkMode ? 'text-slate-400' : 'text-slate-600'}`}>
          Interactive wellness estimators built for everyday patient guidance. For medical diagnosis, always consult a licensed doctor.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className={`rounded-3xl border p-6 md:p-8 shadow-sm ${card}`}>
          <h2 className="text-xl font-black mb-5">01. Body Mass Index (BMI) Calculator</h2>
          <div className="grid grid-cols-2 gap-4 mb-6">
            <div>
              <label className="block text-xs font-bold uppercase opacity-70 mb-1.5">Weight (kg)</label>
              <input type="number" min="20" max="250" value={weight} onChange={(e) => setWeight(e.target.value)} className={`w-full p-3 rounded-xl border font-bold outline-none focus:ring-2 focus:ring-teal-600 ${inputCls}`} />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase opacity-70 mb-1.5">Height (cm)</label>
              <input type="number" min="80" max="240" value={height} onChange={(e) => setHeight(e.target.value)} className={`w-full p-3 rounded-xl border font-bold outline-none focus:ring-2 focus:ring-teal-600 ${inputCls}`} />
            </div>
          </div>

          {bmiData && (
            <div className={`p-5 rounded-2xl border ${darkMode ? 'bg-slate-950 border-slate-800' : 'bg-slate-50 border-slate-200'}`}>
              <div className="flex items-baseline justify-between mb-3">
                <div>
                  <p className="text-xs uppercase font-bold opacity-60">Calculated BMI</p>
                  <p className="text-4xl font-black mt-0.5" style={{ color: bmiData.color }}>{bmiData.val}</p>
                </div>
                <span className="px-3.5 py-1.5 rounded-full text-xs font-bold text-white" style={{ backgroundColor: bmiData.color }}>
                  {bmiData.category}
                </span>
              </div>
              <div className="w-full h-2.5 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden mb-3">
                <div className="h-full rounded-full transition-all duration-500" style={{ width: `${bmiData.pct}%`, backgroundColor: bmiData.color }} />
              </div>
              <p className="text-xs opacity-80 leading-relaxed">{bmiData.advice}</p>
            </div>
          )}
        </div>

        <div className={`rounded-3xl border p-6 md:p-8 shadow-sm flex flex-col justify-between ${card}`}>
          <div>
            <h2 className="text-xl font-black mb-5">02. Daily Hydration Estimator</h2>
            <p className={`text-xs mb-4 ${darkMode ? 'text-slate-400' : 'text-slate-600'}`}>
              Select your daily activity level to estimate recommended fluid intake based on your weight ({weight || 70} kg).
            </p>

            <div className="grid grid-cols-3 gap-2.5 mb-6">
              {[
                { id: 'low', label: 'Light' },
                { id: 'moderate', label: 'Moderate' },
                { id: 'high', label: 'Active' }
              ].map((lvl) => (
                <button
                  key={lvl.id}
                  type="button"
                  onClick={() => setActivity(lvl.id)}
                  className={`py-2.5 rounded-xl text-xs font-bold border transition cursor-pointer ${
                    activity === lvl.id
                      ? 'bg-teal-700 text-white border-teal-700'
                      : darkMode ? 'border-slate-700' : 'border-slate-200'
                  }`}
                >
                  {lvl.label}
                </button>
              ))}
            </div>

            <div className={`p-5 rounded-2xl border ${darkMode ? 'bg-slate-950 border-slate-800' : 'bg-slate-50 border-slate-200'}`}>
              <p className="text-xs uppercase font-bold opacity-60">Recommended Daily Intake</p>
              <div className="flex items-baseline gap-2 mt-1">
                <span className="text-4xl font-black text-sky-600">{waterLiters} L</span>
                <span className="text-xs font-semibold opacity-70">({Math.round((parseFloat(waterLiters) * 1000) / 250)} glasses / day)</span>
              </div>
              <p className="text-xs opacity-75 mt-2">Proper hydration supports medication absorption and kidney health.</p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onNavigate('consult')}
            className="mt-6 w-full py-3.5 rounded-2xl bg-slate-900 hover:bg-slate-800 dark:bg-teal-700 dark:hover:bg-teal-800 text-white text-xs font-bold uppercase tracking-wider cursor-pointer transition"
          >
            Need Personalized Advice? Book Free Pharmacist Call
          </button>
        </div>
      </div>
    </div>
  )
}

/* ==================== 7. SIDE-BY-SIDE MEDICINE COMPARE MODAL ==================== */
export function CompareModal({ darkMode, items, onClose, onRemove, onAddToCart }) {
  if (!items || items.length === 0) return null
  const minPrice = Math.min(...items.map((m) => Number(m.price) || Infinity))
  const modalBg = darkMode ? 'bg-slate-900 border-slate-800 text-slate-100' : 'bg-white border-slate-200 text-slate-900'

  return (
    <div className="fixed inset-0 bg-slate-950/75 backdrop-blur-sm z-[260] flex items-center justify-center p-4" onClick={onClose}>
      <div className={`w-full max-w-4xl rounded-3xl border shadow-2xl overflow-hidden ${modalBg}`} onClick={(e) => e.stopPropagation()}>
        <div className="px-6 py-5 border-b border-slate-500/15 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <Icon name="compare" className="w-5 h-5 text-teal-600" />
            <h3 className="text-lg font-black">Side-by-Side Medicine Comparison ({items.length})</h3>
          </div>
          <button onClick={onClose} className="w-9 h-9 rounded-full bg-slate-500/10 hover:bg-rose-500/15 hover:text-rose-500 flex items-center justify-center cursor-pointer">
            <Icon name="close" className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 overflow-x-auto">
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-5 min-w-[540px]">
            {items.map((med) => {
              const isBestValue = Number(med.price) === minPrice && items.length > 1
              return (
                <div key={med._id} className={`rounded-2xl border p-4 flex flex-col justify-between relative ${darkMode ? 'bg-slate-950 border-slate-800' : 'bg-slate-50 border-slate-200'}`}>
                  <button
                    onClick={() => onRemove(med._id)}
                    className="absolute top-3 right-3 text-xs font-bold opacity-50 hover:opacity-100 hover:text-rose-500 cursor-pointer"
                  >
                    Remove
                  </button>
                  <div>
                    <div className="h-32 rounded-xl bg-white p-3 flex items-center justify-center mb-4 border border-slate-200/70">
                      <img src={med.imageUrl || FALLBACK_IMG} alt={med.name} className="max-h-full object-contain" />
                    </div>
                    {isBestValue && (
                      <span className="inline-block mb-2 text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-emerald-600 text-white">
                        Best Value
                      </span>
                    )}
                    <h4 className="font-black text-base">{med.name}</h4>
                    <div className="mt-3 space-y-2 text-xs">
                      <div className="flex justify-between gap-2 py-1.5 border-b border-slate-500/10">
                        <span className="opacity-60">Formula</span>
                        <span className="font-semibold text-right">{med.formula}</span>
                      </div>
                      <div className="flex justify-between gap-2 py-1.5 border-b border-slate-500/10">
                        <span className="opacity-60">Department</span>
                        <span className="font-semibold text-right">{classifyMedicine(med)}</span>
                      </div>
                      <div className="flex justify-between gap-2 py-1.5 border-b border-slate-500/10">
                        <span className="opacity-60">Price</span>
                        <span className="font-black text-teal-600">Rs {med.price}</span>
                      </div>
                      <div className="flex justify-between gap-2 py-1.5 border-b border-slate-500/10">
                        <span className="opacity-60">Stock</span>
                        <span className="font-bold">{med.stock > 0 ? `${med.stock} units` : 'Out of Stock'}</span>
                      </div>
                      <div className="flex justify-between gap-2 py-1.5">
                        <span className="opacity-60">Expiry</span>
                        <span className="font-semibold">{med.expiryDate || 'Verified'}</span>
                      </div>
                    </div>
                  </div>
                  <button
                    onClick={() => onAddToCart(med)}
                    disabled={med.stock <= 0}
                    className="mt-5 w-full py-2.5 rounded-xl bg-teal-700 hover:bg-teal-800 text-white text-xs font-bold disabled:opacity-40 cursor-pointer transition"
                  >
                    Add to Cart
                  </button>
                </div>
              )
            })}
          </div>
        </div>
      </div>
    </div>
  )
}
