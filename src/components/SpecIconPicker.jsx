import { useState, useRef, useEffect } from 'react'
import LucideIcon from './LucideIcon'

const SPEC_ICONS = [
  // Dimensions & Structure
  { name: 'Ruler', label: 'Size / Dimension' },
  { name: 'Maximize2', label: 'Area / Span' },
  { name: 'Layers', label: 'Thickness / Grade' },
  { name: 'Grid', label: 'Mesh / Specs' },
  { name: 'Box', label: 'Capacity / Volume' },
  { name: 'Package', label: 'Packaging' },
  { name: 'Boxes', label: 'Bulk Qty' },
  { name: 'Scale', label: 'Weight' },

  // Power & Performance
  { name: 'Gauge', label: 'Pressure / Output' },
  { name: 'Zap', label: 'Power / Voltage' },
  { name: 'Fan', label: 'Airflow / Blower' },
  { name: 'Activity', label: 'Performance' },
  { name: 'Cpu', label: 'Motor / Control' },
  { name: 'Flame', label: 'Fuel / Engine' },
  { name: 'BatteryCharging', label: 'Backup / Phase' },
  { name: 'Settings', label: 'Standard Spec' },
  { name: 'Sliders', label: 'Adjustable' },
  { name: 'Cog', label: 'Mechanism' },
  { name: 'Wrench', label: 'Installation' },

  // Aquaculture & Environment
  { name: 'Fish', label: 'Fish Safe' },
  { name: 'Droplets', label: 'Waterproof' },
  { name: 'Waves', label: 'Aeration / Water' },
  { name: 'Sun', label: 'UV Resistance' },
  { name: 'Thermometer', label: 'Temp Control' },
  { name: 'Wind', label: 'Air Supply' },
  { name: 'Sprout', label: 'Aquaculture' },
  { name: 'Leaf', label: 'Eco / Non-Toxic' },

  // Quality, Delivery & Support
  { name: 'ShieldCheck', label: 'Certified Quality' },
  { name: 'Shield', label: 'Protection' },
  { name: 'Award', label: 'Warranty' },
  { name: 'CheckCircle2', label: 'Verified' },
  { name: 'Star', label: 'Top Grade' },
  { name: 'Sparkles', label: 'Feature' },
  { name: 'Truck', label: 'Delivery' },
  { name: 'MapPin', label: 'Origin / Hub' },
  { name: 'Map', label: 'Coverage' },
  { name: 'Globe', label: 'Pan-India' },
  { name: 'Clock', label: 'Lifespan / Hours' },
  { name: 'Headset', label: 'Support' },
  { name: 'Phone', label: 'Contact' },
  { name: 'IndianRupee', label: 'Pricing' },
  { name: 'Tag', label: 'Category / SKU' },
  { name: 'FileText', label: 'Documentation' },
]

export default function SpecIconPicker({ value = 'Settings', onChange }) {
  const [open, setOpen] = useState(false)
  const [search, setSearch] = useState('')
  const wrapperRef = useRef(null)

  useEffect(() => {
    if (!open) return
    const handleClickOutside = (e) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target)) {
        setOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [open])

  const query = search.trim().toLowerCase()
  const filteredIcons = query
    ? SPEC_ICONS.filter(
        (icon) =>
          icon.name.toLowerCase().includes(query) ||
          icon.label.toLowerCase().includes(query)
      )
    : SPEC_ICONS

  const currentMeta = SPEC_ICONS.find((i) => i.name === value)

  return (
    <div ref={wrapperRef} style={{ position: 'relative', flexShrink: 0 }}>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        title={currentMeta ? `${currentMeta.name} (${currentMeta.label})` : value || 'Choose Icon'}
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 6,
          padding: '9px 10px',
          borderRadius: 10,
          border: `1px solid ${open ? 'var(--primary)' : 'var(--border)'}`,
          background: 'var(--surface)',
          color: 'var(--text-primary)',
          cursor: 'pointer',
          minWidth: 118,
          justifyContent: 'space-between',
          fontSize: '0.78rem',
          fontWeight: 600,
        }}
      >
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, minWidth: 0 }}>
          <LucideIcon name={value || 'Settings'} size={16} color="var(--primary)" />
          <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: 68 }}>
            {value || 'Settings'}
          </span>
        </span>
        <LucideIcon name={open ? 'ChevronUp' : 'ChevronDown'} size={14} color="var(--text-muted)" />
      </button>

      {open && (
        <div
          style={{
            position: 'absolute',
            top: 'calc(100% + 6px)',
            left: 0,
            zIndex: 1200,
            width: 310,
            maxWidth: '80vw',
            background: 'var(--surface)',
            border: '1px solid var(--border)',
            borderRadius: 16,
            boxShadow: 'var(--shadow-xl)',
            padding: 12,
          }}
        >
          <div style={{ position: 'relative', marginBottom: 10 }}>
            <LucideIcon
              name="Search"
              size={14}
              color="var(--text-muted)"
              style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)' }}
            />
            <input
              type="text"
              placeholder="Search icons (e.g. power, sun, water)..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              autoFocus
              style={{
                width: '100%',
                padding: '7px 10px 7px 30px',
                borderRadius: 8,
                border: '1px solid var(--border)',
                background: 'var(--bg)',
                color: 'var(--text-primary)',
                fontSize: '0.78rem',
                outline: 'none',
              }}
            />
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(3, 1fr)',
              gap: 6,
              maxHeight: 230,
              overflowY: 'auto',
              paddingRight: 2,
            }}
          >
            {filteredIcons.map((icon) => {
              const isSelected = value === icon.name
              return (
                <button
                  key={icon.name}
                  type="button"
                  onClick={() => {
                    onChange(icon.name)
                    setOpen(false)
                    setSearch('')
                  }}
                  title={`${icon.name} — ${icon.label}`}
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: 4,
                    padding: '8px 4px',
                    borderRadius: 10,
                    border: `1px solid ${isSelected ? 'var(--primary)' : 'var(--border)'}`,
                    background: isSelected ? 'rgba(var(--primary-rgb), 0.12)' : 'var(--surface-hover)',
                    color: 'var(--text-primary)',
                    cursor: 'pointer',
                    textAlign: 'center',
                  }}
                >
                  <LucideIcon name={icon.name} size={18} color={isSelected ? 'var(--primary)' : 'var(--text-primary)'} />
                  <span style={{ fontSize: '0.64rem', fontWeight: 600, lineHeight: 1.2, color: 'var(--text-secondary)' }}>
                    {icon.label}
                  </span>
                </button>
              )
            })}
            {filteredIcons.length === 0 && (
              <div style={{ gridColumn: '1 / -1', textAlign: 'center', padding: 16, fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                No matching icons found
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
