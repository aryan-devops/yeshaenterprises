import { useState, useRef, useEffect } from 'react'
import LucideIcon from './LucideIcon'
import { SPEC_ICONS } from '../utils/specIcons'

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
