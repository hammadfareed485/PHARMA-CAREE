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
