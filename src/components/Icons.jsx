export const Icon = ({ name, className = 'w-5 h-5' }) => {
  const props = {
    className,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: '1.8',
    strokeLinecap: 'round',
    strokeLinejoin: 'round'
  }

  switch (name) {
    case 'brand':
      return (
        <svg {...props}>
          <path d="M12 2v20M2 12h20" strokeWidth="2.6" />
          <rect x="4" y="4" width="16" height="16" rx="4" strokeWidth="1.6" />
        </svg>
      )
    case 'search':
      return (
        <svg {...props}>
          <circle cx="11" cy="11" r="7" />
          <path d="m20 20-3.5-3.5" />
        </svg>
      )
    case 'cart':
      return (
        <svg {...props}>
          <circle cx="9" cy="20" r="1.5" />
          <circle cx="17" cy="20" r="1.5" />
          <path d="M3 4h2l2.4 11.2a2 2 0 0 0 2 1.6h7.8a2 2 0 0 0 2-1.6L21 8H6" />
        </svg>
      )
    case 'user':
      return (
        <svg {...props}>
          <circle cx="12" cy="8" r="4" />
          <path d="M5 20a7 7 0 0 1 14 0" />
        </svg>
      )
    case 'shield':
      return (
        <svg {...props}>
          <path d="M12 3 4 6v6c0 5 3.4 8.4 8 10 4.6-1.6 8-5 8-10V6l-8-3Z" />
          <path d="m9 12 2 2 4-4" />
        </svg>
      )
    case 'truck':
      return (
        <svg {...props}>
          <path d="M14 17V6H3v11h11Z" />
          <path d="M14 10h4l3 3v4h-7v-7Z" />
          <circle cx="7" cy="17.5" r="2" />
          <circle cx="17.5" cy="17.5" r="2" />
        </svg>
      )
    case 'calendar':
      return (
        <svg {...props}>
          <rect x="3" y="5" width="18" height="16" rx="2" />
          <path d="M16 3v4M8 3v4M3 10h18" />
        </svg>
      )
    case 'heart':
      return (
        <svg {...props}>
          <path d="M12 20.5s-7.5-4.8-9.2-9.2C1.6 8.1 3.7 5 7 5c2 0 3.5 1.1 5 2.8C13.5 6.1 15 5 17 5c3.3 0 5.4 3.1 4.2 6.3-1.7 4.4-9.2 9.2-9.2 9.2Z" />
        </svg>
      )
    case 'heartFill':
      return (
        <svg {...props} fill="currentColor">
          <path d="M12 20.5s-7.5-4.8-9.2-9.2C1.6 8.1 3.7 5 7 5c2 0 3.5 1.1 5 2.8C13.5 6.1 15 5 17 5c3.3 0 5.4 3.1 4.2 6.3-1.7 4.4-9.2 9.2-9.2 9.2Z" />
        </svg>
      )
    case 'compare':
      return (
        <svg {...props}>
          <path d="M16 3h5v5M4 20l7-7M21 3l-7 7M8 3H3v5M3 3l7 7M20 20l-7-7" />
        </svg>
      )
    case 'pill':
      return (
        <svg {...props}>
          <path d="m10.5 20.5 10-10a4.95 4.95 0 1 0-7-7l-10 10a4.95 4.95 0 1 0 7 7Z" />
          <path d="m8.5 8.5 7 7" />
        </svg>
      )
    case 'activity':
      return (
        <svg {...props}>
          <path d="M22 12h-4l-3 9L9 3l-3 9H2" />
        </svg>
      )
    case 'sun':
      return (
        <svg {...props}>
          <circle cx="12" cy="12" r="4" />
          <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41" />
        </svg>
      )
    case 'moon':
      return (
        <svg {...props}>
          <path d="M20.5 14.5A8.5 8.5 0 1 1 9.5 3.5a7 7 0 0 0 11 11Z" />
        </svg>
      )
    case 'arrowRight':
      return (
        <svg {...props}>
          <path d="M5 12h14M13 6l6 6-6 6" />
        </svg>
      )
    case 'check':
      return (
        <svg {...props}>
          <path d="M20 6 9 17l-5-5" />
        </svg>
      )
    case 'clock':
      return (
        <svg {...props}>
          <circle cx="12" cy="12" r="9" />
          <path d="M12 7v5l3 2" />
        </svg>
      )
    case 'fileText':
      return (
        <svg {...props}>
          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z" />
          <path d="M14 2v6h6M8 13h8M8 17h6" />
        </svg>
      )
    case 'download':
      return (
        <svg {...props}>
          <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3" />
        </svg>
      )
    case 'printer':
      return (
        <svg {...props}>
          <path d="M6 9V3h12v6M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2" />
          <rect x="6" y="14" width="12" height="7" />
        </svg>
      )
    case 'dashboard':
      return (
        <svg {...props}>
          <rect x="3" y="3" width="7" height="9" rx="1.5" />
          <rect x="14" y="3" width="7" height="5" rx="1.5" />
          <rect x="14" y="12" width="7" height="9" rx="1.5" />
          <rect x="3" y="16" width="7" height="5" rx="1.5" />
        </svg>
      )
    case 'package':
      return (
        <svg {...props}>
          <path d="m12 3 8 4.5v9L12 21l-8-4.5v-9L12 3Z" />
          <path d="M12 12 4 7.5M12 12l8-4.5M12 12v9" />
        </svg>
      )
    case 'plus':
      return (
        <svg {...props}>
          <path d="M12 5v14M5 12h14" />
        </svg>
      )
    case 'alert':
      return (
        <svg {...props}>
          <path d="M12 9v4M12 17h.01" />
          <path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z" />
        </svg>
      )
    case 'logout':
      return (
        <svg {...props}>
          <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9" />
        </svg>
      )
    case 'close':
      return (
        <svg {...props}>
          <path d="M18 6 6 18M6 6l12 12" />
        </svg>
      )
    case 'lock':
      return (
        <svg {...props}>
          <rect x="5" y="11" width="14" height="10" rx="2" />
          <path d="M8 11V7a4 4 0 0 1 8 0v4" />
        </svg>
      )
    case 'phone':
      return (
        <svg {...props}>
          <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.8 19.8 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.8 19.8 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92Z" />
        </svg>
      )
    case 'store':
      return (
        <svg {...props}>
          <path d="M3 9l1.5-5h15L21 9M4 9v11h16V9M9 20v-6h6v6" />
        </svg>
      )
    default:
      return null
  }
}

export const API_BASE = 'https://pharma-backend-pgj5.onrender.com/api'
export const FALLBACK_IMG = 'https://images.unsplash.com/photo-1584308666744-24d5e4b6c310?auto=format&fit=crop&w=600&q=80'

export const DEPARTMENTS = [
  {
    num: '01',
    id: 'Tablets & Capsules',
    title: 'Tablets & Pain Relief',
    subtitle: 'Fever, analgesics, anti-inflammatory & antibiotics',
    previewImg: 'https://images.unsplash.com/photo-1584308666744-24d5e4b6c310?auto=format&fit=crop&w=500&q=80',
    accent: '#0f766e'
  },
  {
    num: '02',
    id: 'Syrups & Liquids',
    title: 'Syrups & Respiratory Care',
    subtitle: 'Cough relief, allergy syrups & pediatric liquids',
    previewImg: 'https://images.unsplash.com/photo-1587854692152-cbe660dbde88?auto=format&fit=crop&w=500&q=80',
    accent: '#0369a1'
  },
  {
    num: '03',
    id: 'Creams & Drops',
    title: 'Dermatology, Creams & Drops',
    subtitle: 'Topical ointments, eye/ear drops & skin treatments',
    previewImg: 'https://images.unsplash.com/photo-1631549916768-4119b2e5f926?auto=format&fit=crop&w=500&q=80',
    accent: '#7c3aed'
  },
  {
    num: '04',
    id: 'Vitamins & Immunity',
    title: 'Vitamins & Daily Wellness',
    subtitle: 'Multivitamins, zinc, calcium & immunity boosters',
    previewImg: 'https://images.unsplash.com/photo-1550572017-edd951aa8f72?auto=format&fit=crop&w=500&q=80',
    accent: '#b45309'
  },
  {
    num: '05',
    id: 'First Aid & Care',
    title: 'First Aid & Essential Care',
    subtitle: 'Antiseptics, bandages, ORS & home medical essentials',
    previewImg: 'https://images.unsplash.com/photo-1603398938378-e54eab446dde?auto=format&fit=crop&w=500&q=80',
    accent: '#be123c'
  }
]

export const classifyMedicine = (med) => {
  const text = `${med?.name || ''} ${med?.formula || ''}`.toLowerCase()
  if (/syrup|syp|liquid|suspension|cough|rigix|acefyl|calpol|expectorant/.test(text)) return 'Syrups & Liquids'
  if (/cream|gel|ointment|lotion|drop|fradex|sofradex|dermovate|clobetasol|betnovate|dexamethasone/.test(text)) return 'Creams & Drops'
  if (/vitamin|multi|zinc|calcium|omega|shield|supplement|iron|folic|boost|complex/.test(text)) return 'Vitamins & Immunity'
  if (/tablet|tab|cap|panadol|brufen|voltral|arinac|augmentin|risek|paracetamol|ibuprofen|diclofenac|mg/.test(text)) return 'Tablets & Capsules'
  return 'First Aid & Care'
}

export const WORKFLOW_STEPS = [
  { num: '01', title: 'Select or Upload Prescription', desc: 'Browse verified medicines by department or attach your doctor’s prescription securely.' },
  { num: '02', title: 'Licensed Pharmacist Review', desc: 'Every prescription and batch expiry date is verified before dispatch.' },
  { num: '03', title: 'Temperature-Safe Packing', desc: 'Tamper-proof pharmacy packaging with automatic live inventory sync.' },
  { num: '04', title: 'Tracked Doorstep Delivery', desc: 'Track live status in real time with instant WhatsApp and SMS updates.' }
]

export const FAQS = [
  { q: 'Are all medicines on PharmaCare 100% genuine and batch-verified?', a: 'Yes. Every item is sourced directly from authorized pharmaceutical distributors and monitored with automated 60-day expiry alerts.' },
  { q: 'How can I track my order after checkout?', a: 'Open the Track Order portal in the navigation bar and enter your phone number or customer name to view your live 4-stage delivery timeline.' },
  { q: 'Can I consult a pharmacist before ordering?', a: 'Yes. Use our Book Pharmacist scheduler to reserve a free 15-minute phone or WhatsApp consultation slot for dosage guidance or monthly refills.' },
  { q: 'What are the delivery charges and payment options?', a: 'Orders above Rs 1,500 receive free express delivery. Orders below Rs 1,500 have a flat Rs 250 fee. Both Cash on Delivery and JazzCash are supported.' }
]
