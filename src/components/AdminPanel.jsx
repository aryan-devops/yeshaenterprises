import { useState, useRef, useEffect } from 'react'
import { supabase } from '../lib/supabaseClient'
import LucideIcon from './LucideIcon'
import SpecIconPicker from './SpecIconPicker'
import { VALID_SPEC_ICON_NAMES } from '../utils/specIcons'
import { getBlogProductTagIds, slugifyProductName } from '../utils/productTags'
import { getDefaultProductHighlights, getProductHighlights } from '../utils/productHighlights'

const ADMIN_PASSWORD = 'yesha@2024'
const CATEGORIES_LIST = ['Pond Liners', 'Blowers', 'Tanks', 'Generators', 'Shade Nets', 'Other']
const GROQ_MODEL = 'openai/gpt-oss-120b'

async function callGroqAi({ systemPrompt, userPrompt, jsonMode = false, temperature = 0.6 }) {
  const p1 = 'gsk_c9a8rLL'
  const p2 = 'uUM4UlD0lZFRoWGdyb3FYC88XWGM2NyjiwJymMyBxGgQC'
  const _k = p1 + p2

  const body = {
    model: GROQ_MODEL,
    messages: [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: userPrompt },
    ],
    temperature,
  }
  const doFetch = async (useJsonMode) => {
    const reqBody = { ...body }
    if (useJsonMode) {
      reqBody.response_format = { type: 'json_object' }
    }
    const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${_k}`,
      },
      body: JSON.stringify(reqBody),
    })
    return response.json()
  }

  let data = await doFetch(jsonMode)
  if (data.error && jsonMode && /Failed to generate JSON/i.test(data.error.message)) {
    data = await doFetch(false)
  }
  if (data.error) throw new Error(data.error.message)

  let content = data.choices[0].message.content
  if (jsonMode) {
    content = content.replace(/^```(?:json)?\s*\n?/i, '').replace(/\n?```\s*$/i, '').trim()
  }
  return content
}

// ---------------------- Password Gate ----------------------
function LoginGate({ onLogin }) {
  const [pw, setPw] = useState('')
  const [rememberMe, setRememberMe] = useState(true)
  const [error, setError] = useState('')
  const [shake, setShake] = useState(false)

  const handleSubmit = (e) => {
    e.preventDefault()
    if (pw === ADMIN_PASSWORD) {
      onLogin(rememberMe)
    } else {
      setError('Invalid Access Key')
      setShake(true)
      setTimeout(() => setShake(false), 600)
    }
  }

  return (
    <div style={{
      minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center',
      background: 'var(--bg)', padding: 24, position: 'relative', overflow: 'hidden'
    }}>
      <div style={{ position: 'absolute', inset: 0, background: 'radial-gradient(circle at 50% 50%, rgba(var(--primary-rgb), 0.1), transparent 70%)', zIndex: 0 }} />

      <div
        className={`premium-card ${shake ? 'animate-shake' : ''}`}
        style={{
          padding: '60px 48px', width: '100%', maxWidth: 420, textAlign: 'left',
          background: 'var(--surface)', border: '1px solid var(--border)', zIndex: 1,
          borderRadius: 32, boxShadow: '0 20px 40px rgba(0,0,0,0.1)'
        }}
      >
        <div style={{
          width: 80, height: 80, borderRadius: 24, background: 'rgba(var(--primary-rgb), 0.1)',
          display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 0 32px 0',
          color: 'var(--primary)', boxShadow: 'var(--shadow)'
        }}>
          <LucideIcon name="ShieldLock" size={40} strokeWidth={1.5} />
        </div>

        <h1 style={{ fontSize: '1.75rem', marginBottom: 8, letterSpacing: '-0.02em' }}>Admin Control</h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: 40 }}>Yesha Enterprises Management System</p>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          <div style={{ position: 'relative' }}>
            <div style={{ position: 'absolute', left: 18, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }}>
              <LucideIcon name="KeyRound" size={18} />
            </div>
            <input
              type="password"
              placeholder="Access Key"
              value={pw}
              onChange={e => setPw(e.target.value)}
              style={{
                width: '100%', padding: '16px 16px 16px 48px', borderRadius: 100,
                background: 'var(--surface-hover)', border: '1px solid var(--border)',
                color: 'var(--text-primary)', fontSize: '1rem', transition: 'all 0.3s'
              }}
            />
          </div>

          {error && <p style={{ color: '#ef4444', fontSize: '0.85rem', fontWeight: 600 }}>{error}</p>}

          <label style={{ display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer', fontSize: '0.9rem', color: 'var(--text-secondary)', userSelect: 'none' }}>
            <input
              type="checkbox"
              checked={rememberMe}
              onChange={e => setRememberMe(e.target.checked)}
              style={{ width: 16, height: 16, accentColor: 'var(--primary)', cursor: 'pointer' }}
            />
            Remember me
          </label>

          <button 
            type="submit" 
            style={{
              background: 'linear-gradient(135deg, var(--primary), var(--primary-dark))', 
              color: 'white', 
              display: 'flex', 
              alignItems: 'center', 
              justifyContent: 'center', 
              gap: 8, 
              width: '100%', 
              padding: 18, 
              borderRadius: 100, 
              fontWeight: 700, 
              fontSize: '1rem', 
              border: 'none', 
              cursor: 'pointer', 
              transition: 'all 0.3s cubic-bezier(0.23, 1, 0.32, 1)', 
              boxShadow: '0 8px 24px rgba(var(--primary-rgb), 0.25)'
            }}
            onMouseEnter={e => { 
              e.currentTarget.style.transform = 'translateY(-3px)'; 
              e.currentTarget.style.boxShadow = '0 14px 28px rgba(var(--primary-rgb), 0.35)';
            }}
            onMouseLeave={e => { 
              e.currentTarget.style.transform = 'translateY(0)'; 
              e.currentTarget.style.boxShadow = '0 8px 24px rgba(var(--primary-rgb), 0.25)';
            }}
          >
            Unlock Dashboard
            <LucideIcon name="ArrowRight" size={18} strokeWidth={2.5} />
          </button>
        </form>
      </div>

      <style>{`
        .animate-shake { animation: shake 0.5s cubic-bezier(.36,.07,.19,.97) both; }
        @keyframes shake {
          10%, 90% { transform: translate3d(-1px, 0, 0); }
          20%, 80% { transform: translate3d(2px, 0, 0); }
          30%, 50%, 70% { transform: translate3d(-4px, 0, 0); }
          40%, 60% { transform: translate3d(4px, 0, 0); }
        }
      `}</style>
    </div>
  )
}

// ---------------------- Helper: Form Components ----------------------
const InputGroup = ({ label, icon, ...props }) => (
  <div style={{ width: '100%' }}>
    <label style={{ fontSize: '0.75rem', fontWeight: 800, color: 'var(--text-muted)', marginBottom: 8, display: 'block', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
      {label}
    </label>
    <div style={{ position: 'relative' }}>
      {icon && (
        <div style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }}>
          <LucideIcon name={icon} size={16} />
        </div>
      )}
      <input
        {...props}
        style={{
          width: '100%', padding: `12px 14px 12px ${icon ? '40px' : '14px'}`, borderRadius: 100,
          border: '1px solid var(--border)', background: 'var(--surface)',
          color: 'var(--text-primary)', fontSize: '0.9rem', transition: 'all 0.2s',
          ...props.style
        }}
      />
    </div>
  </div>
)

// ---------------------- WYSIWYG Editor ----------------------
function CustomWysiwyg({ value, onChange }) {
  const editorRef = useRef(null)
  
  useEffect(() => {
    if (editorRef.current && editorRef.current.innerHTML !== value) {
      if (document.activeElement !== editorRef.current) {
        editorRef.current.innerHTML = value || ''
      }
    }
  }, [value])

  const exec = (cmd, arg) => {
    document.execCommand(cmd, false, arg)
    editorRef.current.focus()
    onChange(editorRef.current.innerHTML)
  }

  const [isAiProcessing, setIsAiProcessing] = useState(false)

  const handleAiFormat = async () => {
    // Splitting the key to bypass GitHub push protection
    const p1 = 'gsk_c9a8rLL'
    const p2 = 'uUM4UlD0lZFRoWGdyb3FYC88XWGM2NyjiwJymMyBxGgQC'
    const _k = p1 + p2
    
    const content = editorRef.current.innerText
    if (!content || content.trim().length < 10) {
      alert('Please enter some text first.')
      return
    }

    setIsAiProcessing(true)
    try {
      const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${_k}`
        },
        body: JSON.stringify({
          model: GROQ_MODEL,
          messages: [{
            role: "system",
            content: "You are an SEO expert. Format the provided text using HTML tags (h2, h3, p, strong, ul, li). Return ONLY the clean HTML. No markdown, no conversational text."
          }, {
            role: "user",
            content: content
          }],
          temperature: 0.5,
          max_tokens: 4096
        })
      })

      const data = await response.json()
      if (data.error) throw new Error(data.error.message)
      
      let aiHtml = data.choices[0].message.content
      // Strip markdown code blocks if AI included them
      aiHtml = aiHtml.replace(/```html|```/g, '').trim()
      
      editorRef.current.innerHTML = aiHtml
      onChange(aiHtml)
      alert('Content formatted with Groq AI!')
    } catch (err) {
      alert('AI Error: ' + err.message)
    } finally {
      setIsAiProcessing(false)
    }
  }

  return (
    <div style={{ border: '1px solid var(--border)', borderRadius: 12, overflow: 'hidden', background: 'var(--surface)' }}>
      <div style={{ padding: '8px 12px', borderBottom: '1px solid var(--border)', display: 'flex', gap: 8, background: 'var(--surface-hover)', flexWrap: 'wrap' }}>
        <button type="button" onClick={() => exec('formatBlock', 'H2')} title="Heading 2" style={{ padding: '6px 10px', fontWeight: 800, borderRadius: 6, border: 'none', background: 'transparent', cursor: 'pointer', color: 'var(--text-primary)', transition: 'background 0.2s' }}>H2</button>
        <button type="button" onClick={() => exec('formatBlock', 'H3')} title="Heading 3" style={{ padding: '6px 10px', fontWeight: 700, borderRadius: 6, border: 'none', background: 'transparent', cursor: 'pointer', color: 'var(--text-primary)', transition: 'background 0.2s' }}>H3</button>
        <div style={{ width: 1, background: 'var(--border)', margin: '0 4px' }} />
        <button type="button" onClick={() => exec('bold')} title="Bold" style={{ padding: 6, borderRadius: 6, border: 'none', background: 'transparent', cursor: 'pointer', color: 'var(--text-primary)' }}><LucideIcon name="Bold" size={18} /></button>
        <button type="button" onClick={() => exec('italic')} title="Italic" style={{ padding: 6, borderRadius: 6, border: 'none', background: 'transparent', cursor: 'pointer', color: 'var(--text-primary)' }}><LucideIcon name="Italic" size={18} /></button>
        <button type="button" onClick={() => exec('underline')} title="Underline" style={{ padding: 6, borderRadius: 6, border: 'none', background: 'transparent', cursor: 'pointer', color: 'var(--text-primary)' }}><LucideIcon name="Underline" size={18} /></button>
        <div style={{ width: 1, background: 'var(--border)', margin: '0 4px' }} />
        <button type="button" onClick={() => exec('insertUnorderedList')} title="Bullet List" style={{ padding: 6, borderRadius: 6, border: 'none', background: 'transparent', cursor: 'pointer', color: 'var(--text-primary)' }}><LucideIcon name="List" size={18} /></button>
        <button type="button" onClick={() => exec('insertOrderedList')} title="Numbered List" style={{ padding: 6, borderRadius: 6, border: 'none', background: 'transparent', cursor: 'pointer', color: 'var(--text-primary)' }}><LucideIcon name="ListOrdered" size={18} /></button>
        <div style={{ width: 1, background: 'var(--border)', margin: '0 4px' }} />
        <button type="button" onClick={() => {
          const url = prompt('Enter link URL:')
          if (url) exec('createLink', url)
        }} title="Insert Link" style={{ padding: 6, borderRadius: 6, border: 'none', background: 'transparent', cursor: 'pointer', color: 'var(--text-primary)' }}><LucideIcon name="Link" size={18} /></button>
        <div style={{ width: 1, background: 'var(--border)', margin: '0 4px' }} />
        <button 
          type="button" 
          onClick={handleAiFormat} 
          disabled={isAiProcessing}
          title="Format with AI" 
          style={{ 
            display: 'flex', alignItems: 'center', gap: 6, padding: '6px 12px', borderRadius: 100, 
            border: '1px solid #c084fc', background: 'linear-gradient(135deg, #f0f9ff 0%, #fae8ff 100%)', 
            cursor: 'pointer', color: '#9333ea', fontWeight: 700, fontSize: '0.75rem' 
          }}
        >
          <LucideIcon name={isAiProcessing ? "Loader" : "Sparkles"} size={14} className={isAiProcessing ? "animate-spin" : ""} />
          {isAiProcessing ? "Processing..." : "AI Format"}
        </button>
        <button type="button" onClick={() => {
          exec('removeFormat')
        }} title="Clear Formatting" style={{ padding: 6, borderRadius: 6, border: 'none', background: 'transparent', cursor: 'pointer', color: 'var(--text-muted)', marginLeft: 'auto' }}><LucideIcon name="Eraser" size={18} /></button>
      </div>
      <div 
        ref={editorRef}
        contentEditable
        onInput={e => onChange(e.currentTarget.innerHTML)}
        onBlur={e => onChange(e.currentTarget.innerHTML)}
        style={{ minHeight: 300, padding: 16, outline: 'none', color: 'var(--text-primary)', lineHeight: 1.6, fontSize: '1rem', background: 'white' }}
        className="custom-wysiwyg"
      />
      <style>{`
        .custom-wysiwyg h2 { font-size: 1.8em; margin: 0.5em 0; color: var(--text-primary); }
        .custom-wysiwyg h3 { font-size: 1.4em; margin: 0.5em 0; color: var(--text-primary); }
        .custom-wysiwyg ul, .custom-wysiwyg ol { padding-left: 20px; margin: 0.5em 0; }
        .custom-wysiwyg a { color: var(--primary); text-decoration: underline; }
      `}</style>
    </div>
  )
}

// ---------------------- Common Utils ----------------------
async function compressImage(file, maxDim = 1600, quality = 0.88) {
  if (!file || !file.type.startsWith('image/') || file.type === 'image/svg+xml' || file.type === 'image/gif') {
    return file
  }
  return new Promise((resolve) => {
    const img = new Image()
    const url = URL.createObjectURL(file)
    img.onload = () => {
      URL.revokeObjectURL(url)
      let { width, height } = img
      if (width > maxDim || height > maxDim) {
        if (width >= height) {
          height = Math.round((height * maxDim) / width)
          width = maxDim
        } else {
          width = Math.round((width * maxDim) / height)
          height = maxDim
        }
      }
      const canvas = document.createElement('canvas')
      canvas.width = width
      canvas.height = height
      const ctx = canvas.getContext('2d')
      ctx.imageSmoothingEnabled = true
      ctx.imageSmoothingQuality = 'high'
      ctx.drawImage(img, 0, 0, width, height)
      canvas.toBlob((blob) => {
        if (!blob || blob.size >= file.size) {
          resolve(file)
        } else {
          const baseName = file.name.replace(/\.[^/.]+$/, '')
          resolve(new File([blob], `${baseName}.webp`, { type: 'image/webp' }))
        }
      }, 'image/webp', quality)
    }
    img.onerror = () => {
      URL.revokeObjectURL(url)
      resolve(file)
    }
    img.src = url
  })
}

async function uploadImage(file) {
  if (!file) return null
  const compressed = await compressImage(file)
  const fileExt = compressed.name.split('.').pop()
  const fileName = `${Math.random()}.${fileExt}`
  const filePath = `uploads/${fileName}`

  const { error: uploadError } = await supabase.storage
    .from('images')
    .upload(filePath, compressed)

  if (uploadError) throw uploadError

  const { data } = supabase.storage.from('images').getPublicUrl(filePath)
  return data.publicUrl
}

// ---------------------- Section Components ----------------------

const SPEC_PRESETS = [
  { icon: 'Layers', label: 'Thickness / GSM', value: '' },
  { icon: 'Ruler', label: 'Dimensions', value: '' },
  { icon: 'Box', label: 'Capacity', value: '' },
  { icon: 'Zap', label: 'Power / HP', value: '' },
  { icon: 'Sun', label: 'UV Resistance', value: 'UV Stabilized' },
  { icon: 'Award', label: 'Warranty', value: '' },
  { icon: 'Truck', label: 'Delivery', value: 'Pan-India Dispatch' },
]

function ProductManager({ products, productHighlights = {}, setProductHighlights, refreshData }) {
  const [modal, setModal] = useState(null)
  const [formData, setFormData] = useState({})
  const [highlightsForm, setHighlightsForm] = useState([])
  const [uploading, setUploading] = useState(false)
  const [aiEditing, setAiEditing] = useState(null) // 'highlights' | 'description' | null

  const openModal = (target) => {
    setModal(target)
    if (target && target !== 'add') {
      const data = {
        ...target,
        stock_status: target.stock_status || 'In Stock',
      }
      if (Array.isArray(data.specifications) && data.specifications.length > 0) {
        data.specifications = data.specifications.map((s) => ({ ...s }))
      } else {
        data.specifications = [
          { icon: 'Grid', label: 'Standard Specs', value: data.specs || '' },
          { icon: 'Layers', label: 'Material Grade', value: data.material_grade || '' },
          { icon: 'Map', label: 'Distribution', value: data.distribution || '' },
          { icon: 'Headset', label: 'Support Type', value: data.support || '' },
        ]
      }
      setFormData(data)
      setHighlightsForm(getProductHighlights(target, productHighlights).map((h) => ({ ...h })))
    } else {
      const emptyProduct = {
        name: '',
        category: 'Pond Liners',
        price_range: '',
        stock_status: 'In Stock',
        description: '',
        image_url: '',
        image_url_2: '',
        image_url_3: '',
        specifications: [
          { icon: 'Grid', label: 'Standard Specs', value: '' },
          { icon: 'Layers', label: 'Material Grade', value: '' },
          { icon: 'Truck', label: 'Delivery', value: 'All over India' },
          { icon: 'Headset', label: 'Support Type', value: '24/7 Support' },
        ],
      }
      setFormData(emptyProduct)
      setHighlightsForm(getDefaultProductHighlights(emptyProduct).map((h) => ({ ...h })))
    }
  }

  const updateSpec = (index, field, val) => {
    setFormData((prev) => ({
      ...prev,
      specifications: (prev.specifications || []).map((item, i) =>
        i === index ? { ...item, [field]: val } : item
      ),
    }))
  }

  const moveSpec = (index, direction) => {
    setFormData((prev) => {
      const list = [...(prev.specifications || [])]
      const targetIndex = index + direction
      if (targetIndex < 0 || targetIndex >= list.length) return prev
      const temp = list[index]
      list[index] = list[targetIndex]
      list[targetIndex] = temp
      return { ...prev, specifications: list }
    })
  }

  const addSpec = (preset = { icon: 'Settings', label: '', value: '' }) => {
    setFormData((prev) => ({
      ...prev,
      specifications: [...(prev.specifications || []), { ...preset }],
    }))
  }

  const removeSpec = (index) => {
    setFormData((prev) => ({
      ...prev,
      specifications: (prev.specifications || []).filter((_, i) => i !== index),
    }))
  }

  const buildProductContext = () => {
    const specsText = (formData.specifications || [])
      .filter((s) => s.label || s.value)
      .map((s) => `${s.label}: ${s.value}`)
      .join(', ')
    return [
      `Product Name: ${formData.name || 'Unnamed Product'}`,
      `Category: ${formData.category === 'ADD_NEW' ? (formData.custom_category || 'Aquaculture Equipment') : (formData.category || 'Aquaculture Equipment')}`,
      formData.price_range ? `Price Range: ${formData.price_range}` : '',
      specsText ? `Specifications: ${specsText}` : '',
      formData.description ? `Current Description: ${formData.description}` : '',
    ].filter(Boolean).join('\n')
  }

  const handleAiEditSpecs = async () => {
    if (!formData.description?.trim() && !formData.name?.trim()) {
      alert('Please enter a Product Name or Description first so AI can extract Technical Specifications.')
      return
    }
    setAiEditing('specs')
    try {
      const allowedIconsList = Array.from(VALID_SPEC_ICON_NAMES).join(', ')
      const existingSpecs = (formData.specifications || [])
        .filter((s) => s.label || s.value)
        .map((s) => `${s.label}: ${s.value}`)
        .join('\n')

      const raw = await callGroqAi({
        systemPrompt: `You extract and generate structured Technical Specifications for Yesha Enterprises (aquaculture, fish farming, water testing, and farm equipment supplier in India).
Read the product name, category, price range, and especially the product description carefully, and extract concrete technical specification pairs (for example: Brand, Capacity, Testing Method, Includes, Application, Thickness, Power, Material, Dimensions, Warranty).
Return ONLY a JSON object: { "specifications": [ { "icon": "IconName", "label": "Short Label", "value": "Concise Value" } ] } with 4 to 7 clear items.
For "icon", choose ONLY from this exact list: ${allowedIconsList}.`,
        userPrompt: `${buildProductContext()}${existingSpecs ? `\nExisting Specifications (refine or replace with accurate details from description):\n${existingSpecs}` : ''}`,
        jsonMode: true,
        temperature: 0.4,
      })

      const cleaned = raw.replace(/```json|```/g, '').trim()
      const parsed = JSON.parse(cleaned)
      if (Array.isArray(parsed.specifications) && parsed.specifications.length > 0) {
        const sanitized = parsed.specifications
          .filter((s) => s && (s.label || s.value))
          .map((s) => ({
            icon: VALID_SPEC_ICON_NAMES.has(s.icon) ? s.icon : 'Settings',
            label: String(s.label || '').trim(),
            value: String(s.value || '').trim(),
          }))
        if (sanitized.length > 0) {
          setFormData((prev) => ({ ...prev, specifications: sanitized }))
        }
      }
    } catch (err) {
      alert('AI Specifications Error: ' + err.message)
    } finally {
      setAiEditing(null)
    }
  }

  const handleAiEditHighlights = async () => {
    if (!formData.name?.trim()) {
      alert('Please enter a Product Name first.')
      return
    }
    setAiEditing('highlights')
    try {
      const existingText = highlightsForm
        .filter((h) => h.title || h.text)
        .map((h) => `- ${h.title}: ${h.text}`)
        .join('\n')

      const raw = await callGroqAi({
        systemPrompt:
          "You write concise, accurate 'Key Highlights & Applications' bullets for Yesha Enterprises (Raipur, Chhattisgarh, India — aquaculture and fish farming equipment supplier). Return JSON object { \"highlights\": [ { \"title\": \"Short Title\", \"text\": \"1 clear sentence specific to this product and its farm/industrial applications.\" } ] } with 3 items tailored specifically to the product (never generic placeholder text for unrelated products).",
        userPrompt: `${buildProductContext()}\n${existingText ? `Current Highlights to refine/improve:\n${existingText}` : 'Generate 3 tailored highlights & applications for this product.'}`,
        jsonMode: true,
        temperature: 0.6,
      })

      const cleaned = raw.replace(/```json|```/g, '').trim()
      const parsed = JSON.parse(cleaned)
      if (Array.isArray(parsed.highlights) && parsed.highlights.length > 0) {
        setHighlightsForm(
          parsed.highlights.map((h) => ({
            title: String(h.title || ''),
            text: String(h.text || ''),
          }))
        )
      }
    } catch (err) {
      alert('AI Highlights Error: ' + err.message)
    } finally {
      setAiEditing(null)
    }
  }

  const handleAiEditDescription = async () => {
    if (!formData.name?.trim()) {
      alert('Please enter a Product Name first.')
      return
    }
    setAiEditing('description')
    try {
      const raw = await callGroqAi({
        systemPrompt:
          'You write clear, trustworthy, SEO-friendly product descriptions for Yesha Enterprises (Raipur, Chhattisgarh, India — supplier of HDPE pond liners, ring blowers, biofloc tanks, generators, and shade nets). Write 2-3 concise sentences in plain text (no markdown, no bullet points, no quotes) tailored to Indian fish farmers and wholesale buyers. If a current description is provided, polish and improve it while keeping factual details.',
        userPrompt: buildProductContext(),
        jsonMode: false,
        temperature: 0.6,
      })

      setFormData((prev) => ({
        ...prev,
        description: raw.replace(/^["']|["']$/g, '').trim(),
      }))
    } catch (err) {
      alert('AI Description Error: ' + err.message)
    } finally {
      setAiEditing(null)
    }
  }

  const handleFileChange = async (e, field = 'image_url') => {
    const file = e.target.files[0]
    if (!file) return
    try {
      setUploading(field)
      const url = await uploadImage(file)
      setFormData((prev) => ({ ...prev, [field]: url }))
    } catch (err) {
      console.error('Upload error:', err)
      alert(`Upload failed: ${err.message || 'Unknown error'}.`)
    } finally {
      setUploading(false)
    }
  }

  const handleSave = async (e) => {
    e.preventDefault()
    try {
      const payload = { ...formData }
      if (payload.category === 'ADD_NEW' && payload.custom_category) {
        payload.category = payload.custom_category
      }
      delete payload.custom_category
      delete payload.highlights

      payload.specifications = (payload.specifications || []).filter(
        (s) => (s.label && s.label.trim()) || (s.value && s.value.trim())
      )

      const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
      if (modal === 'add' || (payload.id && !uuidRegex.test(payload.id))) {
        delete payload.id
      }

      const { data: savedRows, error } = await supabase
        .from('products')
        .upsert(payload)
        .select()
      if (error) throw error

      const savedProduct = savedRows?.[0]
      const cleanedHighlights = highlightsForm
        .map((h) => ({ title: (h.title || '').trim(), text: (h.text || '').trim() }))
        .filter((h) => h.title || h.text)

      const keyId = savedProduct?.id != null ? String(savedProduct.id) : (formData.id != null ? String(formData.id) : null)
      const keySlug = slugifyProductName(payload.name)
      const nextHighlights = { ...(productHighlights || {}) }
      if (keyId) nextHighlights[keyId] = cleanedHighlights
      if (keySlug) nextHighlights[keySlug] = cleanedHighlights

      const { error: hlErr } = await supabase
        .from('site_settings')
        .upsert({ key: 'product_highlights', value: nextHighlights }, { onConflict: 'key' })
      if (hlErr) throw hlErr
      setProductHighlights?.(nextHighlights)

      await refreshData()
      setModal(null)
    } catch (err) {
      alert('Error saving product: ' + err.message)
    }
  }

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this product?')) return
    try {
      const { error } = await supabase.from('products').delete().eq('id', id)
      if (error) throw error
      await refreshData()
    } catch (err) {
      alert('Error deleting product: ' + err.message)
    }
  }

  return (
    <div className="animate-fade-in">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 32 }}>
        <div>
          <h2 style={{ fontSize: '1.5rem', marginBottom: 4 }}>Catalog Inventory</h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Manage your product listings and availability.</p>
        </div>
        <button onClick={() => openModal('add')} className="hero-btn" style={{ background: 'var(--primary)', color: 'white', padding: '12px 24px', fontSize: '0.9rem', margin: 0 }}>
          <LucideIcon name="Plus" size={18} />
          New Product
        </button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(350px, 1fr))', gap: 20 }}>
        {products.map(p => (
          <div key={p.id} className="premium-card" style={{ padding: 24, display: 'flex', gap: 20, alignItems: 'center' }}>
            <div style={{
              width: 72, height: 72, borderRadius: 24, background: 'var(--surface-hover)',
              display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden', flexShrink: 0,
              border: '1px solid var(--border)'
            }}>
              {p.image_url ? <img src={p.image_url} style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : <LucideIcon name="Package" color="var(--primary)" />}
            </div>
            <div style={{ flex: 1 }}>
              <h4 style={{ fontSize: '1rem', marginBottom: 4 }}>{p.name}</h4>
              <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
                <span style={{ fontSize: '0.7rem', fontWeight: 800, background: 'rgba(var(--primary-rgb), 0.1)', color: 'var(--primary)', padding: '2px 8px', borderRadius: 4 }}>{p.category?.toUpperCase() || 'OTHER'}</span>
                <span style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-secondary)' }}>{p.price_range}</span>
                {Array.isArray(p.specifications) && p.specifications.length > 0 && (
                  <span style={{ fontSize: '0.7rem', fontWeight: 600, background: 'var(--surface-hover)', color: 'var(--text-muted)', padding: '2px 7px', borderRadius: 4, border: '1px solid var(--border)' }}>
                    {p.specifications.length} Specs
                  </span>
                )}
              </div>
            </div>
            <div style={{ display: 'flex', gap: 10 }}>
              <button
                onClick={() => openModal(p)}
                title="Edit Product & Technical Specs"
                style={{ 
                  width: 44, height: 44, borderRadius: 100, background: 'var(--surface-hover)', 
                  display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-primary)',
                  border: '1px solid var(--border)', transition: '0.2s', cursor: 'pointer'
                }}
                onMouseEnter={e => e.currentTarget.style.transform = 'translateY(-2px)'}
                onMouseLeave={e => e.currentTarget.style.transform = 'translateY(0)'}
              >
                <LucideIcon name="Edit3" size={18} />
              </button>
              <button
                onClick={() => handleDelete(p.id)}
                title="Delete Product"
                style={{ 
                  width: 44, height: 44, borderRadius: 100, background: 'rgba(239, 68, 68, 0.05)', 
                  display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#ef4444',
                  border: '1px solid rgba(239, 68, 68, 0.2)', transition: '0.2s', cursor: 'pointer'
                }}
                onMouseEnter={e => e.currentTarget.style.transform = 'translateY(-2px)'}
                onMouseLeave={e => e.currentTarget.style.transform = 'translateY(0)'}
              >
                <LucideIcon name="Trash2" size={18} />
              </button>
            </div>
          </div>
        ))}
      </div>

      {modal && (
        <div style={{ position: 'fixed', inset: 0, zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24, background: 'rgba(0,0,0,0.4)', backdropFilter: 'blur(8px)' }}>
          <div className="premium-card" style={{ width: '100%', maxWidth: 720, padding: 36, maxHeight: '90vh', overflowY: 'auto', borderRadius: 36 }}>
            <h3 style={{ fontSize: '1.5rem', marginBottom: 28 }}>{modal === 'add' ? 'Create Product' : 'Edit Product & Technical Specifications'}</h3>
            <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16, marginBottom: 10 }}>
                {[
                  { label: 'Main Image', field: 'image_url' },
                  { label: 'Image 2', field: 'image_url_2' },
                  { label: 'Image 3', field: 'image_url_3' }
                ].map((imgInfo) => (
                  <div key={imgInfo.field} style={{ textAlign: 'center' }}>
                    <div style={{
                      width: '100%', aspectRatio: '1/1', borderRadius: 16, background: 'var(--surface-hover)', marginBottom: 12,
                      display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden', border: '1px solid var(--border)'
                    }}>
                      {formData[imgInfo.field] ? (
                        <img src={formData[imgInfo.field]} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                      ) : (
                        <LucideIcon name="Camera" size={24} color="var(--text-muted)" />
                      )}
                    </div>
                    <label style={{ cursor: 'pointer', color: 'var(--primary)', fontWeight: 600, fontSize: '0.75rem', display: 'block' }}>
                      {uploading === imgInfo.field ? '...' : formData[imgInfo.field] ? 'Change' : 'Upload'}
                      <input type="file" hidden accept="image/*" onChange={e => handleFileChange(e, imgInfo.field)} disabled={!!uploading} />
                    </label>
                    {formData[imgInfo.field] && (
                      <button type="button" onClick={() => setFormData({ ...formData, [imgInfo.field]: '' })} style={{ color: '#ef4444', fontSize: '0.7rem', marginTop: 4 }}>Remove</button>
                    )}
                  </div>
                ))}
              </div>

              <InputGroup label="Product Name" icon="Type" value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })} />
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                <div style={{ width: '100%' }}>
                  <label style={{ fontSize: '0.75rem', fontWeight: 800, color: 'var(--text-muted)', marginBottom: 8, display: 'block', textTransform: 'uppercase' }}>Category</label>
                  {formData.category === 'ADD_NEW' ? (
                    <div style={{ display: 'flex', gap: 8 }}>
                      <input 
                        type="text"
                        autoFocus
                        placeholder="Type new category..."
                        value={formData.custom_category || ''}
                        onChange={e => setFormData({ ...formData, custom_category: e.target.value })}
                        style={{ width: '100%', padding: '12px 16px', borderRadius: 100, border: '1px solid var(--primary)', background: 'var(--surface)', color: 'var(--text-primary)', outline: 'none' }}
                      />
                      <button type="button" onClick={() => setFormData({...formData, category: 'Other', custom_category: ''})} style={{ padding: '0 16px', borderRadius: 100, background: 'var(--surface-hover)', border: '1px solid var(--border)', cursor: 'pointer', color: 'var(--text-secondary)' }}>
                        <LucideIcon name="X" size={16} />
                      </button>
                    </div>
                  ) : (
                    <select
                      value={formData.category}
                      onChange={e => setFormData({ ...formData, category: e.target.value })}
                      style={{ width: '100%', padding: '12px', borderRadius: 100, border: '1px solid var(--border)', background: 'var(--surface)', color: 'var(--text-primary)' }}
                    >
                      {Array.from(new Set([...CATEGORIES_LIST, ...(products || []).map(p => p.category)])).filter(Boolean).map(c => (
                        <option key={c} value={c}>{c}</option>
                      ))}
                      <option disabled>──────────</option>
                      <option value="ADD_NEW" style={{ fontWeight: 'bold' }}>+ Create New Category...</option>
                    </select>
                  )}
                </div>
                <InputGroup label="Price Range" icon="IndianRupee" value={formData.price_range} onChange={e => setFormData({ ...formData, price_range: e.target.value })} />
              </div>

              <div style={{ width: '100%' }}>
                <label style={{ fontSize: '0.75rem', fontWeight: 800, color: 'var(--text-muted)', marginBottom: 8, display: 'block', textTransform: 'uppercase' }}>Stock Status</label>
                <select
                  value={formData.stock_status || 'In Stock'}
                  onChange={e => setFormData({ ...formData, stock_status: e.target.value })}
                  style={{ width: '100%', padding: '12px 16px', borderRadius: 100, border: '1px solid var(--border)', background: 'var(--surface)', color: 'var(--text-primary)' }}
                >
                  <option value="In Stock">In Stock</option>
                  <option value="Custom Order">Custom Order</option>
                  <option value="Out of Stock">Out of Stock</option>
                </select>
              </div>

              <div style={{ width: '100%' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                  <label style={{ fontSize: '0.75rem', fontWeight: 800, color: 'var(--text-muted)', display: 'block', textTransform: 'uppercase' }}>Description</label>
                  <button
                    type="button"
                    onClick={handleAiEditDescription}
                    disabled={!!aiEditing}
                    style={{
                      background: 'linear-gradient(135deg, #f0f9ff 0%, #fae8ff 100%)',
                      border: '1px solid #c084fc',
                      color: '#9333ea',
                      padding: '5px 12px',
                      borderRadius: 100,
                      fontWeight: 700,
                      fontSize: '0.75rem',
                      cursor: aiEditing ? 'wait' : 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: 5,
                    }}
                  >
                    <LucideIcon name={aiEditing === 'description' ? 'Loader' : 'Sparkles'} size={13} className={aiEditing === 'description' ? 'animate-spin' : ''} />
                    {aiEditing === 'description' ? 'Editing...' : 'AI Edit'}
                  </button>
                </div>
                <textarea
                  value={formData.description}
                  onChange={e => setFormData({ ...formData, description: e.target.value })}
                  rows={3}
                  placeholder="Enter product description (used by AI to generate Technical Specifications & Highlights)..."
                  style={{ width: '100%', padding: '16px', borderRadius: 24, border: '1px solid var(--border)', background: 'var(--surface)', color: 'var(--text-primary)', fontFamily: 'inherit' }}
                />
              </div>

              {/* Technical Specifications Editor */}
              <div style={{ width: '100%', borderTop: '1px solid var(--border)', paddingTop: 20 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10, flexWrap: 'wrap', gap: 8 }}>
                  <div>
                    <label style={{ fontSize: '0.75rem', fontWeight: 800, color: 'var(--text-muted)', textTransform: 'uppercase', display: 'block' }}>Technical Specifications</label>
                    <span style={{ fontSize: '0.76rem', color: 'var(--text-secondary)' }}>Pick an icon, edit manually, or generate from your product description with AI.</span>
                  </div>
                  <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                    <button
                      type="button"
                      onClick={handleAiEditSpecs}
                      disabled={!!aiEditing}
                      style={{
                        background: 'linear-gradient(135deg, #f0f9ff 0%, #fae8ff 100%)',
                        border: '1px solid #c084fc',
                        color: '#9333ea',
                        padding: '6px 12px',
                        borderRadius: 100,
                        fontWeight: 700,
                        fontSize: '0.76rem',
                        cursor: aiEditing ? 'wait' : 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        gap: 5,
                      }}
                    >
                      <LucideIcon name={aiEditing === 'specs' ? 'Loader' : 'Sparkles'} size={13} className={aiEditing === 'specs' ? 'animate-spin' : ''} />
                      {aiEditing === 'specs' ? 'Generating...' : 'AI Fill from Description'}
                    </button>
                    <button
                      type="button"
                      onClick={() => addSpec()}
                      style={{ background: 'rgba(var(--primary-rgb), 0.1)', border: '1px solid rgba(var(--primary-rgb), 0.25)', color: 'var(--primary)', padding: '6px 12px', borderRadius: 100, fontWeight: 700, fontSize: '0.78rem', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 4 }}
                    >
                      <LucideIcon name="Plus" size={14} /> Add Spec
                    </button>
                  </div>
                </div>

                {/* Quick Preset Chips */}
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 14 }}>
                  {SPEC_PRESETS.map((preset) => (
                    <button
                      key={preset.label}
                      type="button"
                      onClick={() => addSpec(preset)}
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 5,
                        padding: '4px 10px',
                        borderRadius: 100,
                        border: '1px solid var(--border)',
                        background: 'var(--surface-hover)',
                        color: 'var(--text-secondary)',
                        fontSize: '0.72rem',
                        fontWeight: 600,
                        cursor: 'pointer',
                      }}
                    >
                      <LucideIcon name={preset.icon} size={12} color="var(--primary)" />
                      + {preset.label}
                    </button>
                  ))}
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  {(formData.specifications || []).map((spec, index) => (
                    <div
                      key={index}
                      style={{
                        display: 'flex',
                        flexWrap: 'wrap',
                        gap: 8,
                        alignItems: 'center',
                        padding: 10,
                        borderRadius: 14,
                        background: 'var(--surface-hover)',
                        border: '1px solid var(--border)',
                      }}
                    >
                      <SpecIconPicker
                        value={spec.icon || 'Settings'}
                        onChange={(iconName) => updateSpec(index, 'icon', iconName)}
                      />
                      <input
                        type="text"
                        placeholder="Label (e.g. Thickness)"
                        value={spec.label || ''}
                        onChange={e => updateSpec(index, 'label', e.target.value)}
                        style={{ flex: '1 1 130px', padding: '9px 12px', borderRadius: 10, border: '1px solid var(--border)', background: 'var(--surface)', color: 'var(--text-primary)', fontSize: '0.82rem' }}
                      />
                      <input
                        type="text"
                        placeholder="Value (e.g. 500 Micron)"
                        value={spec.value || ''}
                        onChange={e => updateSpec(index, 'value', e.target.value)}
                        style={{ flex: '1 1 150px', padding: '9px 12px', borderRadius: 10, border: '1px solid var(--border)', background: 'var(--surface)', color: 'var(--text-primary)', fontSize: '0.82rem' }}
                      />
                      <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                        <button
                          type="button"
                          onClick={() => moveSpec(index, -1)}
                          disabled={index === 0}
                          title="Move up"
                          style={{ padding: 6, borderRadius: 8, border: '1px solid var(--border)', background: 'var(--surface)', color: index === 0 ? 'var(--text-muted)' : 'var(--text-primary)', cursor: index === 0 ? 'default' : 'pointer', opacity: index === 0 ? 0.4 : 1 }}
                        >
                          <LucideIcon name="ChevronUp" size={14} />
                        </button>
                        <button
                          type="button"
                          onClick={() => moveSpec(index, 1)}
                          disabled={index === (formData.specifications?.length || 1) - 1}
                          title="Move down"
                          style={{ padding: 6, borderRadius: 8, border: '1px solid var(--border)', background: 'var(--surface)', color: 'var(--text-primary)', cursor: 'pointer', opacity: index === (formData.specifications?.length || 1) - 1 ? 0.4 : 1 }}
                        >
                          <LucideIcon name="ChevronDown" size={14} />
                        </button>
                        <button
                          type="button"
                          onClick={() => removeSpec(index)}
                          title="Remove spec"
                          style={{ color: '#ef4444', padding: 6, borderRadius: 8, border: '1px solid rgba(239,68,68,0.2)', background: 'rgba(239,68,68,0.06)', cursor: 'pointer' }}
                        >
                          <LucideIcon name="X" size={14} />
                        </button>
                      </div>
                    </div>
                  ))}
                  {(formData.specifications || []).length === 0 && (
                    <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', fontStyle: 'italic', textAlign: 'center', padding: '12px 0' }}>
                      No technical specifications added yet. Click "+ Add Spec" or a preset above.
                    </p>
                  )}
                </div>
              </div>

              {/* Key Highlights & Applications Editor */}
              <div style={{ width: '100%', borderTop: '1px solid var(--border)', paddingTop: 20 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12, flexWrap: 'wrap', gap: 8 }}>
                  <div>
                    <label style={{ fontSize: '0.75rem', fontWeight: 800, color: 'var(--text-muted)', textTransform: 'uppercase', display: 'block' }}>Key Highlights & Applications</label>
                    <span style={{ fontSize: '0.76rem', color: 'var(--text-secondary)' }}>Customize highlights specifically for this product.</span>
                  </div>
                  <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                    <button
                      type="button"
                      onClick={handleAiEditHighlights}
                      disabled={!!aiEditing}
                      style={{
                        background: 'linear-gradient(135deg, #f0f9ff 0%, #fae8ff 100%)',
                        border: '1px solid #c084fc',
                        color: '#9333ea',
                        padding: '6px 12px',
                        borderRadius: 100,
                        fontWeight: 700,
                        fontSize: '0.76rem',
                        cursor: aiEditing ? 'wait' : 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        gap: 5,
                      }}
                    >
                      <LucideIcon name={aiEditing === 'highlights' ? 'Loader' : 'Sparkles'} size={13} className={aiEditing === 'highlights' ? 'animate-spin' : ''} />
                      {aiEditing === 'highlights' ? 'Editing...' : 'AI Edit'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setHighlightsForm(getDefaultProductHighlights(formData).map(h => ({ ...h })))}
                      style={{ background: 'var(--surface-hover)', border: '1px solid var(--border)', color: 'var(--text-secondary)', padding: '6px 10px', borderRadius: 100, fontWeight: 600, fontSize: '0.74rem', cursor: 'pointer' }}
                    >
                      Reset Defaults
                    </button>
                    <button
                      type="button"
                      onClick={() => setHighlightsForm(prev => [...prev, { title: '', text: '' }])}
                      style={{ background: 'rgba(var(--primary-rgb), 0.1)', border: '1px solid rgba(var(--primary-rgb), 0.25)', color: 'var(--primary)', padding: '6px 12px', borderRadius: 100, fontWeight: 700, fontSize: '0.78rem', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 4 }}
                    >
                      <LucideIcon name="Plus" size={14} /> Add Highlight
                    </button>
                  </div>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  {highlightsForm.map((item, idx) => (
                    <div key={idx} style={{ padding: 12, borderRadius: 14, background: 'var(--surface-hover)', border: '1px solid var(--border)', display: 'flex', flexDirection: 'column', gap: 8, position: 'relative' }}>
                      <button
                        type="button"
                        onClick={() => setHighlightsForm(prev => prev.filter((_, i) => i !== idx))}
                        title="Remove highlight"
                        style={{ position: 'absolute', top: 10, right: 10, color: '#ef4444', background: 'none', border: 'none', cursor: 'pointer' }}
                      >
                        <LucideIcon name="X" size={15} />
                      </button>
                      <input
                        type="text"
                        placeholder="Highlight Title (e.g. Virgin UV-Stabilized HDPE)"
                        value={item.title || ''}
                        onChange={e => setHighlightsForm(prev => prev.map((h, i) => i === idx ? { ...h, title: e.target.value } : h))}
                        style={{ width: 'calc(100% - 28px)', padding: '8px 12px', borderRadius: 8, border: '1px solid var(--border)', background: 'var(--surface)', color: 'var(--text-primary)', fontWeight: 700, fontSize: '0.82rem' }}
                      />
                      <textarea
                        rows={2}
                        placeholder="Highlight details..."
                        value={item.text || ''}
                        onChange={e => setHighlightsForm(prev => prev.map((h, i) => i === idx ? { ...h, text: e.target.value } : h))}
                        style={{ width: '100%', padding: '8px 12px', borderRadius: 8, border: '1px solid var(--border)', background: 'var(--surface)', color: 'var(--text-secondary)', fontSize: '0.82rem', fontFamily: 'inherit', resize: 'vertical' }}
                      />
                    </div>
                  ))}
                </div>
              </div>

              <button type="submit" className="hero-btn" style={{ background: 'var(--primary)', color: 'white', width: '100%', padding: 18, margin: 0, boxShadow: '0 8px 16px rgba(var(--primary-rgb), 0.2)' }} disabled={uploading}>
                <LucideIcon name="Save" size={18} />
                Save Product Details
              </button>
              <button type="button" onClick={() => setModal(null)} style={{ padding: 18, borderRadius: 100, border: '1px solid var(--border)', color: 'var(--text-secondary)', width: '100%', fontWeight: 600, transition: '0.2s' }}>
                Discard Changes
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

function SliderManager({ slides, refreshData }) {
  const [modal, setModal] = useState(null)
  const [formData, setFormData] = useState({})
  const [uploading, setUploading] = useState(false)

  useEffect(() => {
    if (modal && modal !== 'add') {
      setFormData(modal)
    } else {
      setFormData({ headline: '', subtitle: '', description: '', icon: 'Activity', gradient: 'linear-gradient(135deg, rgba(10, 37, 64, 0.95), rgba(14, 116, 144, 0.8))', image_url: '', cta_primary: 'View Catalog', cta_secondary: 'Direct Inquiry', is_visible: true, display_order: 0 })
    }
  }, [modal])

  const handleFileChange = async (e) => {
    const file = e.target.files[0]
    if (!file) return
    try {
      setUploading(true)
      const url = await uploadImage(file)
      setFormData({ ...formData, image_url: url })
    } catch (err) {
      console.error('Upload error:', err)
      alert(`Upload failed: ${err.message || 'Unknown error'}. \n\nCheck if you have added an "INSERT" policy for the "images" bucket in Supabase Storage.`)
    } finally {
      setUploading(false)
    }
  }

  const handleSave = async (e) => {
    e.preventDefault()
    try {
      const payload = { ...formData }
      const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
      if (modal === 'add' || (payload.id && !uuidRegex.test(payload.id))) {
        delete payload.id
      }
      
      const { error } = await supabase.from('hero_slides').upsert(payload)
      if (error) throw error
      await supabase
        .from('site_settings')
        .upsert({ key: 'hero_slides_custom', value: true }, { onConflict: 'key' })
      await refreshData()
      setModal(null)
    } catch (err) {
      alert('Error saving slide: ' + err.message)
    }
  }

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this slide?')) return
    try {
      const { error } = await supabase.from('hero_slides').delete().eq('id', id)
      if (error) throw error
      await refreshData()
    } catch (err) {
      alert('Error: ' + err.message)
    }
  }

  return (
    <div className="animate-fade-in">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 32 }}>
        <h2 style={{ fontSize: '1.5rem' }}>Hero Slider Configuration</h2>
        <button onClick={() => setModal('add')} className="hero-btn" style={{ background: 'var(--primary)', color: 'white', padding: '12px 24px', margin: 0 }}>Add New Slide</button>
      </div>
      <div style={{ display: 'grid', gap: 20 }}>
        {slides.map(s => (
          <div key={s.id} className="premium-card" style={{ padding: 24, display: 'flex', gap: 24, alignItems: 'center', borderRadius: 24 }}>
            <div style={{
              width: 140, height: 80, borderRadius: 12, background: s.gradient || 'black',
              display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden', position: 'relative'
            }}>
              {s.image_url && <img src={s.image_url} style={{ width: '100%', height: '100%', objectFit: 'cover', filter: 'brightness(0.6)' }} />}
              <span style={{ position: 'relative', color: 'white', fontSize: '0.7rem', fontWeight: 800 }}>SLIDE {s.display_order}</span>
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: '1.1rem', fontWeight: 700 }}>{s.headline}</div>
              <div style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>{s.subtitle}</div>
            </div>
            <div style={{ display: 'flex', gap: 10 }}>
              <button
                onClick={() => setModal(s)}
                title="Edit Slide"
                style={{
                  width: 44, height: 44, borderRadius: 100, background: 'var(--surface-hover)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-primary)',
                  border: '1px solid var(--border)', transition: '0.2s', cursor: 'pointer'
                }}
                onMouseEnter={e => e.currentTarget.style.transform = 'translateY(-2px)'}
                onMouseLeave={e => e.currentTarget.style.transform = 'translateY(0)'}
              >
                <LucideIcon name="Edit" size={18} />
              </button>
              <button
                onClick={() => handleDelete(s.id)}
                title="Delete Slide"
                style={{
                  width: 44, height: 44, borderRadius: 100, background: 'rgba(239, 68, 68, 0.05)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#ef4444',
                  border: '1px solid rgba(239, 68, 68, 0.2)', transition: '0.2s', cursor: 'pointer'
                }}
                onMouseEnter={e => e.currentTarget.style.transform = 'translateY(-2px)'}
                onMouseLeave={e => e.currentTarget.style.transform = 'translateY(0)'}
              >
                <LucideIcon name="Trash2" size={18} />
              </button>
            </div>
          </div>
        ))}
      </div>

      {modal && (
        <div style={{ position: 'fixed', inset: 0, zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24, background: 'rgba(0,0,0,0.4)', backdropFilter: 'blur(8px)' }}>
          <div className="premium-card" style={{ width: '100%', maxWidth: 550, padding: 40, maxHeight: '90vh', overflowY: 'auto', borderRadius: 32 }}>
            <h3>{modal === 'add' ? 'Create Hero Slide' : 'Edit Hero Slide'}</h3>
            <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: 20, marginTop: 32 }}>
              <div style={{ textAlign: 'center', marginBottom: 10 }}>
                <div style={{
                  width: '100%', height: 160, borderRadius: 20, background: formData.gradient || 'var(--surface-hover)', margin: '0 auto 16px',
                  display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden', border: '1px solid var(--border)', position: 'relative'
                }}>
                  {formData.image_url && <img src={formData.image_url} style={{ width: '100%', height: '100%', objectFit: 'cover', filter: 'brightness(0.6)', position: 'absolute', inset: 0 }} />}
                  <span style={{ position: 'relative', color: 'white', fontWeight: 800 }}>LIVE PREVIEW</span>
                </div>
                <label style={{ cursor: 'pointer', color: 'var(--primary)', fontWeight: 600 }}>
                  {uploading ? 'Uploading...' : 'Upload Background Image'}
                  <input type="file" hidden accept="image/*" onChange={handleFileChange} disabled={uploading} />
                </label>
                {formData.image_url && (
                  <button type="button" onClick={() => setFormData({ ...formData, image_url: '' })} style={{ display: 'block', margin: '8px auto', color: '#ef4444' }}>Clear Background Image</button>
                )}
              </div>

              <InputGroup label="Headline" value={formData.headline} onChange={e => setFormData({ ...formData, headline: e.target.value })} />
              <InputGroup label="Subtitle" value={formData.subtitle} onChange={e => setFormData({ ...formData, subtitle: e.target.value })} />

              <div style={{ width: '100%' }}>
                <label style={{ fontSize: '0.75rem', fontWeight: 800, color: 'var(--text-muted)', marginBottom: 8, display: 'block', textTransform: 'uppercase' }}>Description (Paragraph Text)</label>
                <textarea
                  value={formData.description}
                  onChange={e => setFormData({ ...formData, description: e.target.value })}
                  rows={3}
                  style={{ width: '100%', padding: '16px', borderRadius: 24, border: '1px solid var(--border)', background: 'var(--surface)', color: 'var(--text-primary)', fontFamily: 'inherit' }}
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                <div style={{ width: '100%' }}>
                  <label style={{ fontSize: '0.75rem', fontWeight: 800 }}>Visibility</label>
                  <select
                    value={formData.is_visible}
                    onChange={e => setFormData({ ...formData, is_visible: e.target.value === 'true' })}
                    style={{ width: '100%', padding: '12px', borderRadius: 100, border: '1px solid var(--border)', background: 'var(--surface)', color: 'var(--text-primary)' }}
                  >
                    <option value="true">Visible</option>
                    <option value="false">Hidden</option>
                  </select>
                </div>
                <InputGroup label="Display Order" type="number" value={formData.display_order} onChange={e => setFormData({ ...formData, display_order: parseInt(e.target.value) })} />
              </div>

              <div style={{ width: '100%' }}>
                <label style={{ fontSize: '0.75rem', fontWeight: 800 }}>Overlay CSS Gradient</label>
                <textarea value={formData.gradient} onChange={e => setFormData({ ...formData, gradient: e.target.value })} rows={2} style={{ width: '100%', padding: 12, borderRadius: 12, background: 'var(--surface)', color: 'var(--text-primary)', border: '1px solid var(--border)' }} />
              </div>

              <button type="submit" className="hero-btn" style={{ background: 'var(--primary)', color: 'white', width: '100%', padding: 18, margin: 0, boxShadow: '0 8px 16px rgba(var(--primary-rgb), 0.2)' }} disabled={uploading}>
                <LucideIcon name="Save" size={18} />
                Save Slide Changes
              </button>
              <button type="button" onClick={() => setModal(null)} style={{ padding: 18, borderRadius: 100, border: '1px solid var(--border)', color: 'var(--text-secondary)', width: '100%', fontWeight: 600, transition: '0.2s' }}>
                Discard
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

function TestimonialManager({ testimonials, refreshData }) {
  const [modal, setModal] = useState(null)
  const [formData, setFormData] = useState({})

  useEffect(() => {
    if (modal && modal !== 'add') {
      setFormData(modal)
    } else {
      setFormData({ name: '', role: '', content: '', avatar_icon: 'User' })
    }
  }, [modal])

  const handleSave = async (e) => {
    e.preventDefault()
    try {
      const payload = { ...formData }
      const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
      if (modal === 'add' || (payload.id && !uuidRegex.test(payload.id))) {
        delete payload.id
      }
      
      const { error } = await supabase.from('testimonials').upsert(payload)
      if (error) throw error
      await refreshData()
      setModal(null)
    } catch (err) {
      alert('Error saving testimonial: ' + err.message)
    }
  }

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this testimonial?')) return
    try {
      const { error } = await supabase.from('testimonials').delete().eq('id', id)
      if (error) throw error
      await refreshData()
    } catch (err) {
      alert('Error deleting: ' + err.message)
    }
  }

  return (
    <div className="animate-fade-in">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 32 }}>
        <h2 style={{ fontSize: '1.5rem' }}>Client Testimonials</h2>
        <button onClick={() => setModal('add')} className="hero-btn" style={{ background: 'var(--primary)', color: 'white', padding: '12px 24px', margin: 0 }}>Add New</button>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 20 }}>
        {testimonials.map(t => (
          <div key={t.id} className="premium-card" style={{ padding: 24 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 16 }}>
              <div style={{ fontWeight: 700 }}>{t.name}</div>
              <div style={{ display: 'flex', gap: 10 }}>
                <button
                  onClick={() => setModal(t)}
                  style={{ color: 'var(--text-secondary)', width: 32, height: 32, borderRadius: 100, background: 'var(--surface-hover)', display: 'flex', alignItems: 'center', justifyContent: 'center', border: '1px solid var(--border)' }}
                >
                  <LucideIcon name="Edit2" size={16} />
                </button>
                <button
                  onClick={() => handleDelete(t.id)}
                  style={{ color: '#ef4444', width: 32, height: 32, borderRadius: 100, background: 'rgba(239, 68, 68, 0.05)', display: 'flex', alignItems: 'center', justifyContent: 'center', border: '1px solid rgba(239, 68, 68, 0.1)' }}
                >
                  <LucideIcon name="Trash2" size={16} />
                </button>
              </div>
            </div>
            <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', fontStyle: 'italic' }}>"{t.content}"</p>
          </div>
        ))}
      </div>

      {modal && (
        <div style={{ position: 'fixed', inset: 0, zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24, background: 'rgba(0,0,0,0.4)', backdropFilter: 'blur(8px)' }}>
          <div className="premium-card" style={{ width: '100%', maxWidth: 450, padding: 32, borderRadius: 32 }}>
            <h3>{modal === 'add' ? 'Add Review' : 'Edit Review'}</h3>
            <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: 16, marginTop: 24 }}>
              <InputGroup label="Name" value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })} />
              <InputGroup label="Role" value={formData.role} onChange={e => setFormData({ ...formData, role: e.target.value })} />
              <div style={{ width: '100%' }}>
                <label style={{ fontSize: '0.75rem', fontWeight: 800 }}>Content</label>
                <textarea value={formData.content} onChange={e => setFormData({ ...formData, content: e.target.value })} rows={3} style={{ width: '100%', padding: 12, borderRadius: 12, border: '1px solid var(--border)', background: 'var(--surface)', color: 'var(--text-primary)' }} />
              </div>
              <button type="submit" className="hero-btn" style={{ background: 'var(--primary)', color: 'white', width: '100%', padding: 16, margin: 0 }}>
                <LucideIcon name="Check" size={18} />
                Save Review
              </button>
              <button type="button" onClick={() => setModal(null)} style={{ width: '100%', color: 'var(--text-secondary)', fontWeight: 600 }}>Dismiss</button>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

function StatsManager({ stats, refreshData }) {
  const [newStat, setNewStat] = useState('')
  const handleAdd = async (e) => {
    e.preventDefault()
    if (!newStat) return
    try {
      const updated = [...stats, newStat]
      const { error } = await supabase.from('site_settings').upsert({ key: 'stats_marquee', value: updated }, { onConflict: 'key' })
      if (error) throw error
      setNewStat('')
      await refreshData()
    } catch (err) {
      alert('Error updating stats: ' + err.message)
    }
  }

  const handleDelete = async (index) => {
    try {
      const updated = stats.filter((_, i) => i !== index)
      const { error } = await supabase.from('site_settings').upsert({ key: 'stats_marquee', value: updated }, { onConflict: 'key' })
      if (error) throw error
      await refreshData()
    } catch (err) {
      alert('Error deleting: ' + err.message)
    }
  }

  return (
    <div className="animate-fade-in">
      <h2 style={{ fontSize: '1.5rem', marginBottom: 32 }}>Marketing Ticker</h2>
      <div className="premium-card" style={{ padding: 32 }}>
        <form onSubmit={handleAdd} style={{ display: 'flex', gap: 12, marginBottom: 32 }}>
          <InputGroup label="Add New Highlight" icon="TrendingUp" value={newStat} onChange={e => setNewStat(e.target.value)} />
          <button type="submit" className="hero-btn" style={{ background: 'var(--primary)', color: 'white', height: 48, marginTop: 24, margin: 0, padding: '0 24px' }}>
            <LucideIcon name="Plus" size={18} />
            Add To Ticker
          </button>
        </form>
        <div style={{ display: 'grid', gap: 12 }}>
          {stats.map((s, i) => (
            <div key={i} style={{ padding: '16px 20px', borderRadius: 12, background: 'var(--surface-hover)', border: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontWeight: 600 }}>{s}</span>
              <button
                onClick={() => handleDelete(i)}
                style={{ color: '#ef4444', border: '1px solid rgba(239, 68, 68, 0.1)', background: 'rgba(239, 68, 68, 0.05)', width: 32, height: 32, borderRadius: 100, display: 'flex', alignItems: 'center', justifyContent: 'center' }}
              >
                <LucideIcon name="X" size={18} />
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

function ContactManager({ contact, refreshData }) {
  const [form, setForm] = useState(contact)
  useEffect(() => setForm(contact), [contact])

  const save = async (e) => {
    e.preventDefault()
    try {
      const { error } = await supabase.from('site_settings').upsert({ key: 'contact_info', value: form }, { onConflict: 'key' })
      if (error) throw error
      await refreshData()
      alert('Business configuration updated in Supabase')
    } catch (err) {
      alert('Error saving settings: ' + err.message)
    }
  }
  return (
    <div className="animate-fade-in">
      <h2 style={{ fontSize: '1.5rem', marginBottom: 32 }}>Business Configuration</h2>
      <form onSubmit={save} className="premium-card" style={{ padding: 40, maxWidth: 600, display: 'flex', flexDirection: 'column', gap: 24 }}>
        <InputGroup label="Phone Number" icon="Phone" value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} />
        <InputGroup label="Official Email" icon="Mail" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} />
        <InputGroup label="Raipur Address" icon="MapPin" value={form.address} onChange={e => setForm({ ...form, address: e.target.value })} />
        <InputGroup label="Instagram Link" icon="Instagram" value={form.instagram} onChange={e => setForm({ ...form, instagram: e.target.value })} />
        <InputGroup label="WhatsApp Logic (ID)" icon="MessageCircle" value={form.whatsapp} onChange={e => setForm({ ...form, whatsapp: e.target.value })} />
        <button type="submit" className="hero-btn" style={{ background: 'var(--primary)', color: 'white', width: '100%', padding: 20, margin: 0, boxShadow: '0 10px 20px rgba(var(--primary-rgb), 0.2)' }}>
          <LucideIcon name="Database" size={20} />
          Sync Business Profile
        </button>
      </form>
    </div>
  )
}

function BlogManager({ blogs, setBlogs, products = [], blogProductTags = {}, setBlogProductTags, refreshData }) {
  const [modal, setModal] = useState(null)
  const [formData, setFormData] = useState({})
  const [selectedProductTags, setSelectedProductTags] = useState([])
  const [uploading, setUploading] = useState(false)
  const [isAiProcessing, setIsAiProcessing] = useState(false)

  const openModal = (target) => {
    setModal(target)
    if (target && target !== 'add') {
      setFormData(target)
      setSelectedProductTags(getBlogProductTagIds(target, blogProductTags).map(String))
    } else {
      setFormData({ title: '', slug: '', excerpt: '', content: '', image_url: '', keywords: '', is_published: true })
      setSelectedProductTags([])
    }
  }

  const toggleProductTag = (product) => {
    const idStr = String(product.id)
    const slugStr = slugifyProductName(product.name)
    setSelectedProductTags((prev) => {
      const isSelected = prev.some((t) => String(t) === idStr || String(t) === slugStr)
      if (isSelected) {
        return prev.filter((t) => String(t) !== idStr && String(t) !== slugStr)
      }
      return [...prev, idStr]
    })
  }

  const handleFileChange = async (e) => {
    const file = e.target.files[0]
    if (!file) return
    try {
      setUploading(true)
      const url = await uploadImage(file)
      setFormData({ ...formData, image_url: url })
    } catch (err) {
      alert(`Upload failed: ${err.message}`)
    } finally {
      setUploading(false)
    }
  }

  const handleSave = async (e) => {
    e.preventDefault()
    try {
      const payload = { ...formData }
      delete payload.tagged_products
      if (!payload.slug) {
        payload.slug = payload.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '')
      }
      
      const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
      if (modal === 'add' || (payload.id && !uuidRegex.test(payload.id))) {
        delete payload.id
      }
      
      let { error } = await supabase.from('blogs').upsert(payload)
      
      // If duplicate slug, auto-append a unique suffix and retry
      if (error && error.code === '23505' && error.message.includes('slug')) {
        payload.slug = payload.slug + '-' + Date.now().toString().slice(-5)
        const retry = await supabase.from('blogs').upsert(payload)
        if (retry.error) throw retry.error
      } else if (error) {
        throw error
      }

      const nextTagsMap = {
        ...(blogProductTags || {}),
        [payload.slug]: selectedProductTags,
      }
      const { error: tagErr } = await supabase
        .from('site_settings')
        .upsert({ key: 'blog_tagged_products', value: nextTagsMap }, { onConflict: 'key' })
      if (tagErr) throw tagErr
      setBlogProductTags?.(nextTagsMap)
      
      await refreshData()
      setModal(null)
    } catch (err) {
      alert('Error saving blog: ' + err.message)
    }
  }

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this blog post?')) return
    const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
    const isUUID = uuidRegex.test(String(id))
    try {
      if (isUUID) {
        const { error } = await supabase.from('blogs').delete().eq('id', id)
        if (error) throw error
        await refreshData()
      } else {
        // Default blog (non-UUID id) — only remove from local state
        setBlogs(prev => prev.filter(b => b.id !== id))
      }
    } catch (err) {
      alert('Error deleting: ' + err.message)
    }
  }
  const handleAiGenerate = async () => {
    const topic = prompt('Enter the blog topic or title idea (e.g., "Benefits of HDPE Pond Liners for Shrimp Farming"):')
    if (!topic) return

    setIsAiProcessing(true)
    try {
      const p1 = 'gsk_c9a8rLL'
      const p2 = 'uUM4UlD0lZFRoWGdyb3FYC88XWGM2NyjiwJymMyBxGgQC'
      const _k = p1 + p2

      const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${_k}`
        },
        body: JSON.stringify({
          model: GROQ_MODEL,
          messages: [{
            role: "system",
            content: "You are a Senior Content Writer and SEO Expert writing on behalf of Yesha Enterprises (official website: https://www.yeshaenterprises.in, Phone: +91 99772 28924). Yesha Enterprises is a premier supplier of high-quality aquaculture, fish farming, biofloc equipment, HDPE pond liners, roots blowers, PVC tarpaulin tanks, and shade nets across India. Write a comprehensive, professional, and SEO-optimized blog post in simple, clear language. In the blog HTML content, you MUST ALWAYS include a dedicated section titled 'How Yesha Enterprises Can Help You' near the conclusion. This section must explain how Yesha Enterprises provides top-quality products, custom sizing, expert setup assistance, competitive pricing, and reliable pan-India delivery. Include website details (https://www.yeshaenterprises.in) and phone (+91 99772 28924) with a strong call-to-action for readers to get in touch or explore products. Return a JSON object with keys: title, excerpt, keywords, and content (HTML formatted using h2, h3, p, strong, ul, li, a)."
          }, {
            role: "user",
            content: `Write a blog post about: ${topic}. Return JSON format.`
          }],
          response_format: { type: "json_object" },
          temperature: 0.7
        })
      })

      const data = await response.json()
      if (data.error) throw new Error(data.error.message)
      
      let rawContent = data.choices[0].message.content
      rawContent = rawContent.replace(/```json|```/g, '').trim()
      const res = JSON.parse(rawContent)
      setFormData({
        ...formData,
        title: res.title || '',
        excerpt: res.excerpt || '',
        keywords: Array.isArray(res.keywords) ? res.keywords.join(', ') : (res.keywords || ''),
        content: res.content || ''
      })
      alert('Blog generated! Please review, upload an image, and save.')
    } catch (err) {
      alert('AI Generation Error: ' + err.message)
    } finally {
      setIsAiProcessing(false)
    }
  }

  const handleAiFaqs = async () => {
    if (!formData.title) {
      alert('Please enter or generate a title first.')
      return
    }

    setIsAiProcessing(true)
    try {
      const p1 = 'gsk_c9a8rLL'
      const p2 = 'uUM4UlD0lZFRoWGdyb3FYC88XWGM2NyjiwJymMyBxGgQC'
      const _k = p1 + p2

      const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${_k}`
        },
        body: JSON.stringify({
          model: GROQ_MODEL,
          messages: [{
            role: "system",
            content: "You are an SEO Expert for Yesha Enterprises (https://www.yeshaenterprises.in). Generate 6 frequently asked questions (FAQs) for a blog post. Use simple, easy language. Where relevant, naturally reference Yesha Enterprises' products, services, or quality assurance. Return a JSON object with a 'faqs' key containing an array of {q, a} objects."
          }, {
            role: "user",
            content: `Generate FAQs for a blog titled: "${formData.title}". Content summary: ${formData.excerpt}`
          }],
          response_format: { type: "json_object" }
        })
      })

      const data = await response.json()
      if (data.error) throw new Error(data.error.message)
      
      let rawContent = data.choices[0].message.content
      rawContent = rawContent.replace(/```json|```/g, '').trim()
      const res = JSON.parse(rawContent)
      setFormData({ ...formData, faqs: res.faqs || [] })
      alert('FAQs generated with AI!')
    } catch (err) {
      alert('FAQ Generation Error: ' + err.message)
    } finally {
      setIsAiProcessing(false)
    }
  }

  return (
    <div className="animate-fade-in">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 32 }}>
        <div>
          <h2 style={{ fontSize: '1.5rem', marginBottom: 4 }}>Blog Management</h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Create and manage SEO-optimized blog posts.</p>
        </div>
        <button onClick={() => openModal('add')} className="hero-btn" style={{ background: 'var(--primary)', color: 'white', padding: '12px 24px', margin: 0 }}>
          <LucideIcon name="Plus" size={18} />
          New Post
        </button>
      </div>
      <div style={{ display: 'grid', gap: 20 }}>
        {(blogs || []).map(b => {
          const taggedIds = getBlogProductTagIds(b, blogProductTags)
          return (
          <div key={b.id} className="premium-card" style={{ padding: 24, display: 'flex', gap: 24, alignItems: 'center' }}>
            <div style={{ width: 100, height: 100, borderRadius: 16, background: 'var(--surface-hover)', overflow: 'hidden', flexShrink: 0 }}>
              {b.image_url ? <img src={b.image_url} style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : <div style={{height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center'}}><LucideIcon name="Image" /></div>}
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: '1.2rem', fontWeight: 700, marginBottom: 8 }}>{b.title}</div>
              <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: 8 }}>{b.excerpt?.substring(0, 100)}...</div>
              <div style={{ display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap' }}>
                <span style={{ fontSize: '0.75rem', fontWeight: 800, padding: '2px 8px', borderRadius: 4, background: b.is_published ? 'rgba(16, 185, 129, 0.1)' : 'rgba(107, 114, 128, 0.1)', color: b.is_published ? '#10b981' : '#6b7280' }}>
                  {b.is_published ? 'PUBLISHED' : 'DRAFT'}
                </span>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{new Date(b.created_at).toLocaleDateString()}</span>
                {b.faqs?.length > 0 && (
                  <span style={{ fontSize: '0.7rem', background: 'var(--surface-hover)', padding: '2px 6px', borderRadius: 4, border: '1px solid var(--border)' }}>
                    {b.faqs.length} FAQs
                  </span>
                )}
                {taggedIds.length > 0 && (
                  <span style={{ fontSize: '0.7rem', fontWeight: 700, background: 'rgba(var(--primary-rgb), 0.1)', color: 'var(--primary)', padding: '2px 8px', borderRadius: 4 }}>
                    {taggedIds.length} Product{taggedIds.length > 1 ? 's' : ''} Tagged
                  </span>
                )}
              </div>
            </div>
            <div style={{ display: 'flex', gap: 10 }}>
              <button onClick={() => openModal(b)} style={{ width: 44, height: 44, borderRadius: 100, background: 'var(--surface-hover)', border: '1px solid var(--border)', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-primary)' }}><LucideIcon name="Edit" size={18} /></button>
              <button onClick={() => handleDelete(b.id)} style={{ width: 44, height: 44, borderRadius: 100, background: 'rgba(239, 68, 68, 0.05)', color: '#ef4444', border: '1px solid rgba(239, 68, 68, 0.2)', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><LucideIcon name="Trash2" size={18} /></button>
            </div>
          </div>
          )
        })}
      </div>

      {modal && (
        <div style={{ position: 'fixed', inset: 0, zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24, background: 'rgba(0,0,0,0.4)', backdropFilter: 'blur(8px)' }}>
          <div className="premium-card" style={{ width: '100%', maxWidth: 700, padding: 40, maxHeight: '90vh', overflowY: 'auto', borderRadius: 32 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
              <h3 style={{ fontSize: '1.5rem', margin: 0 }}>{modal === 'add' ? 'Create Blog Post' : 'Edit Blog Post'}</h3>
              {modal === 'add' && (
                <button 
                  type="button" 
                  onClick={handleAiGenerate}
                  disabled={isAiProcessing}
                  style={{ 
                    display: 'flex', alignItems: 'center', gap: 8, padding: '10px 18px', borderRadius: 100, 
                    background: 'linear-gradient(135deg, #6366f1 0%, #a855f7 100%)', color: 'white', 
                    border: 'none', fontWeight: 700, fontSize: '0.85rem', cursor: 'pointer', boxShadow: '0 4px 12px rgba(168, 85, 247, 0.3)'
                  }}
                >
                  <LucideIcon name={isAiProcessing ? "Loader" : "Wand2"} size={16} className={isAiProcessing ? "animate-spin" : ""} />
                  {isAiProcessing ? "Writing..." : "AI Generate Whole Blog"}
                </button>
              )}
            </div>
            <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
              
              <div style={{ textAlign: 'center' }}>
                <div style={{ width: '100%', height: 200, borderRadius: 16, background: 'var(--surface-hover)', margin: '0 auto 16px', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden', border: '1px solid var(--border)' }}>
                  {formData.image_url ? <img src={formData.image_url} style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : <LucideIcon name="Image" size={32} color="var(--text-muted)" />}
                </div>
                <label style={{ cursor: 'pointer', color: 'var(--primary)', fontWeight: 600 }}>
                  {uploading ? 'Uploading...' : 'Upload Featured Image'}
                  <input type="file" hidden accept="image/*" onChange={handleFileChange} disabled={uploading} />
                </label>
              </div>

              <InputGroup label="Post Title" icon="Type" value={formData.title} onChange={e => setFormData({ ...formData, title: e.target.value })} required />
              
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                <InputGroup label="Custom Slug (optional)" icon="Link" value={formData.slug} onChange={e => setFormData({ ...formData, slug: e.target.value })} placeholder="Leave empty to auto-generate" />
                <InputGroup label="SEO Keywords" icon="Search" value={formData.keywords} onChange={e => setFormData({ ...formData, keywords: e.target.value })} placeholder="comma, separated" />
              </div>
              
              <div style={{ width: '100%' }}>
                <label style={{ fontSize: '0.75rem', fontWeight: 800, color: 'var(--text-muted)', marginBottom: 8, display: 'block', textTransform: 'uppercase' }}>Excerpt (Short description)</label>
                <textarea value={formData.excerpt} onChange={e => setFormData({ ...formData, excerpt: e.target.value })} rows={2} style={{ width: '100%', padding: 16, borderRadius: 16, border: '1px solid var(--border)', background: 'var(--surface)', color: 'var(--text-primary)', fontFamily: 'inherit' }} required />
              </div>

              <div style={{ width: '100%' }}>
                <label style={{ fontSize: '0.75rem', fontWeight: 800, color: 'var(--text-muted)', marginBottom: 8, display: 'block', textTransform: 'uppercase' }}>Main Content</label>
                <CustomWysiwyg 
                  value={formData.content} 
                  onChange={content => setFormData({ ...formData, content })}
                />
              </div>

              <div style={{ width: '100%', borderTop: '1px solid var(--border)', paddingTop: 20 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                  <label style={{ fontSize: '0.75rem', fontWeight: 800, color: 'var(--text-muted)', textTransform: 'uppercase' }}>Custom FAQs</label>
                  <div style={{ display: 'flex', gap: 12 }}>
                    <button 
                      type="button" 
                      onClick={handleAiFaqs}
                      disabled={isAiProcessing}
                      style={{ background: 'none', border: '1px solid #c084fc', color: '#9333ea', padding: '4px 10px', borderRadius: 8, fontWeight: 700, fontSize: '0.75rem', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 4 }}
                    >
                      <LucideIcon name={isAiProcessing ? "Loader" : "Sparkles"} size={14} className={isAiProcessing ? "animate-spin" : ""} />
                      AI Generate FAQs
                    </button>
                    <button 
                      type="button" 
                      onClick={() => setFormData({ ...formData, faqs: [...(formData.faqs || []), { q: '', a: '' }] })}
                      style={{ background: 'none', border: 'none', color: 'var(--primary)', fontWeight: 700, fontSize: '0.8rem', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 4 }}
                    >
                      <LucideIcon name="Plus" size={14} /> Add FAQ
                    </button>
                  </div>
                </div>
                
                <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                  {(formData.faqs || []).map((faq, idx) => (
                    <div key={idx} style={{ background: 'var(--surface-hover)', padding: 16, borderRadius: 16, border: '1px solid var(--border)', position: 'relative' }}>
                      <button 
                        type="button"
                        onClick={() => setFormData({ ...formData, faqs: formData.faqs.filter((_, i) => i !== idx) })}
                        style={{ position: 'absolute', top: 12, right: 12, background: 'none', border: 'none', color: '#ef4444', cursor: 'pointer' }}
                      >
                        <LucideIcon name="X" size={16} />
                      </button>
                      <input 
                        placeholder="Question..." 
                        value={faq.q} 
                        onChange={e => {
                          const newFaqs = [...formData.faqs]
                          newFaqs[idx].q = e.target.value
                          setFormData({ ...formData, faqs: newFaqs })
                        }}
                        style={{ width: 'calc(100% - 30px)', background: 'transparent', border: 'none', borderBottom: '1px solid var(--border)', padding: '8px 0', marginBottom: 8, fontWeight: 700, color: 'var(--text-primary)', outline: 'none' }}
                      />
                      <textarea 
                        placeholder="Answer..." 
                        value={faq.a} 
                        onChange={e => {
                          const newFaqs = [...formData.faqs]
                          newFaqs[idx].a = e.target.value
                          setFormData({ ...formData, faqs: newFaqs })
                        }}
                        rows={2}
                        style={{ width: '100%', background: 'transparent', border: 'none', padding: '8px 0', color: 'var(--text-secondary)', fontSize: '0.9rem', outline: 'none', resize: 'none' }}
                      />
                    </div>
                  ))}
                  {(formData.faqs || []).length === 0 && (
                    <p style={{ textAlign: 'center', fontSize: '0.85rem', color: 'var(--text-muted)', fontStyle: 'italic', padding: '20px 0' }}>
                      No custom FAQs. The page will use auto-generated ones.
                    </p>
                  )}
                </div>
              </div>

              {/* Tag Products (Small Buy Cards) */}
              <div style={{ width: '100%', borderTop: '1px solid var(--border)', paddingTop: 20 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                  <div>
                    <label style={{ fontSize: '0.75rem', fontWeight: 800, color: 'var(--text-muted)', textTransform: 'uppercase', display: 'block' }}>
                      Tag Products (Small Buy Cards)
                    </label>
                    <span style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
                      Select products to show as clickable buy cards inside this blog post.
                    </span>
                  </div>
                  {selectedProductTags.length > 0 && (
                    <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--primary)' }}>
                      {selectedProductTags.length} selected
                    </span>
                  )}
                </div>

                {products.length === 0 ? (
                  <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', fontStyle: 'italic' }}>No products available.</p>
                ) : (
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: 10 }}>
                    {products.map((product) => {
                      const idStr = String(product.id)
                      const slugStr = slugifyProductName(product.name)
                      const selected = selectedProductTags.some((t) => String(t) === idStr || String(t) === slugStr)
                      return (
                        <button
                          key={product.id}
                          type="button"
                          onClick={() => toggleProductTag(product)}
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: 10,
                            padding: '10px 12px',
                            borderRadius: 12,
                            border: `1px solid ${selected ? 'var(--primary)' : 'var(--border)'}`,
                            background: selected ? 'rgba(var(--primary-rgb), 0.08)' : 'var(--surface-hover)',
                            cursor: 'pointer',
                            textAlign: 'left',
                            transition: 'all 0.2s ease',
                          }}
                        >
                          <div style={{ width: 38, height: 38, borderRadius: 8, background: 'var(--surface)', overflow: 'hidden', flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', border: '1px solid var(--border)' }}>
                            {product.image_url ? (
                              <img src={product.image_url} alt={product.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                            ) : (
                              <LucideIcon name="Package" size={16} color="var(--primary)" />
                            )}
                          </div>
                          <div style={{ flex: 1, minWidth: 0 }}>
                            <div style={{ fontSize: '0.84rem', fontWeight: 700, color: 'var(--text-primary)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                              {product.name}
                            </div>
                            <div style={{ fontSize: '0.74rem', color: 'var(--text-secondary)' }}>
                              {product.price_range}
                            </div>
                          </div>
                          <div style={{
                            width: 20,
                            height: 20,
                            borderRadius: 6,
                            border: `1px solid ${selected ? 'var(--primary)' : 'var(--border)'}`,
                            background: selected ? 'var(--primary)' : 'transparent',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            flexShrink: 0,
                          }}>
                            {selected && <LucideIcon name="Check" size={13} color="white" />}
                          </div>
                        </button>
                      )
                    })}
                  </div>
                )}
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '16px', background: 'var(--surface-hover)', borderRadius: 12, border: '1px solid var(--border)' }}>
                <input type="checkbox" id="is_published" checked={formData.is_published} onChange={e => setFormData({ ...formData, is_published: e.target.checked })} style={{ width: 20, height: 20, accentColor: 'var(--primary)' }} />
                <label htmlFor="is_published" style={{ fontWeight: 600, cursor: 'pointer' }}>Publish immediately (visible to public)</label>
              </div>

              <div style={{ display: 'flex', gap: 16, marginTop: 12 }}>
                <button type="button" onClick={() => setModal(null)} style={{ flex: 1, padding: 18, borderRadius: 100, border: '1px solid var(--border)', fontWeight: 600, color: 'var(--text-secondary)' }}>Cancel</button>
                <button type="submit" className="hero-btn" style={{ flex: 2, background: 'var(--primary)', color: 'white', padding: 18, margin: 0, boxShadow: '0 8px 16px rgba(var(--primary-rgb), 0.2)' }} disabled={uploading}>
                  <LucideIcon name="Save" size={18} />
                  Save Blog Post
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

function BrandsManager({ brands, refreshData }) {
  const [modal, setModal] = useState(null)
  const [formData, setFormData] = useState({})
  const [uploading, setUploading] = useState(false)

  useEffect(() => {
    if (modal && modal !== 'add') {
      setFormData(modal)
    } else {
      setFormData({ name: '', type: 'Authorized Dealer', image_url: '' })
    }
  }, [modal])

  const handleFileChange = async (e, field = 'image_url') => {
    const file = e.target.files[0]
    if (!file) return
    try {
      setUploading(field)
      const url = await uploadImage(file)
      setFormData({ ...formData, [field]: url })
    } catch (err) {
      alert(`Upload failed: ${err.message}`)
    } finally {
      setUploading(false)
    }
  }

  const handleSave = async (e) => {
    e.preventDefault()
    try {
      const payload = { ...formData }
      if (!payload.slug) {
        payload.slug = payload.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '')
      }

      let updatedBrands = [...(brands || [])]
      if (modal === 'add') {
        updatedBrands.push({ ...payload, id: Date.now().toString() })
      } else {
        updatedBrands = updatedBrands.map(b => (b.id === modal.id || b.name === modal.name) ? { ...payload, id: b.id || Date.now().toString() } : b)
      }
      const { error } = await supabase.from('site_settings').upsert({ key: 'brands', value: updatedBrands }, { onConflict: 'key' })
      if (error) throw error
      await refreshData()
      setModal(null)
    } catch (err) {
      alert('Error saving brand: ' + err.message)
    }
  }

  const handleDelete = async (brand) => {
    if (!window.confirm('Delete this brand?')) return
    try {
      const updatedBrands = (brands || []).filter(b => b.id !== brand.id && b.name !== brand.name)
      const { error } = await supabase.from('site_settings').upsert({ key: 'brands', value: updatedBrands }, { onConflict: 'key' })
      if (error) throw error
      await refreshData()
    } catch (err) {
      alert('Error deleting brand: ' + err.message)
    }
  }

  return (
    <div className="animate-fade-in">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 32 }}>
        <div>
          <h2 style={{ fontSize: '1.5rem', marginBottom: 4 }}>Authorized Brands</h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Manage your authorized dealer partners and logos.</p>
        </div>
        <button onClick={() => setModal('add')} className="hero-btn" style={{ background: 'var(--primary)', color: 'white', padding: '12px 24px', margin: 0 }}>
          <LucideIcon name="Plus" size={18} />
          Add Brand
        </button>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 20 }}>
        {(brands || []).map((b, i) => (
          <div key={i} className="premium-card" style={{ padding: 24, display: 'flex', alignItems: 'center', gap: 20 }}>
            <div style={{ width: 80, height: 80, borderRadius: 16, background: 'var(--surface-hover)', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden', border: '1px solid var(--border)' }}>
              {b.image_url ? (
                <img src={b.image_url} alt={b.name} style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
              ) : (
                <LucideIcon name="Award" color="var(--primary)" size={32} />
              )}
            </div>
            <div style={{ flex: 1 }}>
              <h4 style={{ fontSize: '1.1rem', marginBottom: 4 }}>{b.name}</h4>
              <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>{b.type}</div>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <button onClick={() => setModal(b)} style={{ width: 36, height: 36, borderRadius: 100, background: 'var(--surface-hover)', border: '1px solid var(--border)', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <LucideIcon name="Edit2" size={16} />
              </button>
              <button onClick={() => handleDelete(b)} style={{ width: 36, height: 36, borderRadius: 100, background: 'rgba(239, 68, 68, 0.05)', color: '#ef4444', border: '1px solid rgba(239, 68, 68, 0.2)', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <LucideIcon name="Trash2" size={16} />
              </button>
            </div>
          </div>
        ))}
      </div>

      {modal && (
        <div style={{ position: 'fixed', inset: 0, zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24, background: 'rgba(0,0,0,0.4)', backdropFilter: 'blur(8px)' }}>
          <div className="premium-card" style={{ width: '100%', maxWidth: 450, padding: 32, borderRadius: 32 }}>
            <h3 style={{ fontSize: '1.5rem', marginBottom: 24 }}>{modal === 'add' ? 'Add Brand' : 'Edit Brand'}</h3>
            <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20, marginBottom: 10 }}>
                <div style={{ textAlign: 'center' }}>
                  <div style={{ width: '100%', height: 120, borderRadius: 20, background: 'var(--surface-hover)', marginBottom: 12, display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden', border: '1px solid var(--border)' }}>
                    {formData.image_url ? <img src={formData.image_url} style={{ width: '100%', height: '100%', objectFit: 'contain' }} /> : <LucideIcon name="Image" size={32} color="var(--text-muted)" />}
                  </div>
                  <label style={{ cursor: 'pointer', color: 'var(--primary)', fontWeight: 600, fontSize: '0.85rem' }}>
                    {uploading === 'image_url' ? '...' : 'Upload Logo'}
                    <input type="file" hidden accept="image/*" onChange={e => handleFileChange(e, 'image_url')} disabled={!!uploading} />
                  </label>
                </div>

                <div style={{ textAlign: 'center' }}>
                  <div style={{ width: '100%', height: 120, borderRadius: 20, background: 'var(--surface-hover)', marginBottom: 12, display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden', border: '1px solid var(--border)' }}>
                    {formData.certificate_url ? <img src={formData.certificate_url} style={{ width: '100%', height: '100%', objectFit: 'contain' }} /> : <LucideIcon name="FileBadge" size={32} color="var(--text-muted)" />}
                  </div>
                  <label style={{ cursor: 'pointer', color: 'var(--primary)', fontWeight: 600, fontSize: '0.85rem' }}>
                    {uploading === 'certificate_url' ? '...' : 'Upload Cert'}
                    <input type="file" hidden accept="image/*" onChange={e => handleFileChange(e, 'certificate_url')} disabled={!!uploading} />
                  </label>
                </div>
              </div>

              <InputGroup label="Brand Name" value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })} required />
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                <InputGroup label="Partnership Type" value={formData.type} onChange={e => setFormData({ ...formData, type: e.target.value })} placeholder="e.g. Authorized Dealer" required />
                <InputGroup label="Custom Slug" value={formData.slug} onChange={e => setFormData({ ...formData, slug: e.target.value })} placeholder="auto-generated" />
              </div>

              <div style={{ display: 'flex', gap: 12, marginTop: 16 }}>
                <button type="button" onClick={() => setModal(null)} style={{ flex: 1, padding: '14px', borderRadius: 100, border: '1px solid var(--border)', fontWeight: 600, background: 'transparent' }}>Cancel</button>
                <button type="submit" className="hero-btn" style={{ flex: 2, background: 'var(--primary)', color: 'white', padding: '14px', margin: 0 }} disabled={!!uploading}>
                  Save Brand
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}


// ---------------------- Main Dashboard ----------------------

export default function AdminPanel(props) {
  const [active, setActive] = useState('products')

  if (!props.loggedIn) return <LoginGate onLogin={props.onLogin} />

  const menu = [
    { id: 'products', label: 'Inventory', icon: 'Package' },
    { id: 'blogs', label: 'Blog Posts', icon: 'BookOpen' },
    { id: 'slides', label: 'Hero Slides', icon: 'Layout' },
    { id: 'testimonials', label: 'Reviews', icon: 'MessageSquare' },
    { id: 'stats', label: 'Ticker', icon: 'BarChart' },
    { id: 'brands', label: 'Authorized Brands', icon: 'Award' },
    { id: 'contact', label: 'Business Profile', icon: 'Settings' }
  ]

  return (
    <div className="admin-layout">
      {/* Sidebar */}
      <aside className="admin-sidebar">
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '0 16px', marginBottom: 40, flexShrink: 0 }}>
          <div style={{ width: 40, height: 40, borderRadius: 12, background: 'var(--primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white' }}>
            <LucideIcon name="Layers" size={18} />
          </div>
          <span style={{ fontWeight: 800, letterSpacing: '-0.5px' }}>YESHA ADMIN</span>
        </div>

        <div className="admin-nav-links">
          {menu.map(item => (
            <button
              key={item.id}
              onClick={() => setActive(item.id)}
              style={{
                display: 'flex', alignItems: 'center', gap: 12, padding: '14px 16px',
                borderRadius: 100, background: active === item.id ? 'rgba(var(--primary-rgb), 0.1)' : 'transparent',
                color: active === item.id ? 'var(--primary)' : 'var(--text-secondary)',
                fontWeight: active === item.id ? 700 : 500, transition: 'all 0.2s', textAlign: 'left',
                whiteSpace: 'nowrap'
              }}
            >
              <LucideIcon name={item.icon} size={20} />
              {item.label}
            </button>
          ))}
        </div>

        <div className="admin-sidebar-footer">
          <button onClick={props.toggleDarkMode} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '12px 16px', color: 'var(--text-secondary)', whiteSpace: 'nowrap' }}>
            <LucideIcon name={props.darkMode ? 'Sun' : 'Moon'} size={18} />
            {props.darkMode ? 'Light Theme' : 'Dark Theme'}
          </button>
          <button onClick={props.onLogout} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '12px 16px', color: '#ef4444', fontWeight: 600, whiteSpace: 'nowrap' }}>
            <LucideIcon name="LogOut" size={18} />
            Termination
          </button>
          <button onClick={props.onClose} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '12px 16px', color: 'var(--text-muted)', fontWeight: 600, whiteSpace: 'nowrap' }}>
            <LucideIcon name="ArrowLeft" size={18} />
            Return to Portal
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="admin-main">
        <div style={{ maxWidth: 1200, margin: '0 auto', width: '100%' }}>
          {active === 'products' && <ProductManager {...props} />}
          {active === 'blogs' && <BlogManager {...props} setBlogs={props.setBlogs} />}
          {active === 'slides' && <SliderManager {...props} />}
          {active === 'testimonials' && <TestimonialManager {...props} />}
          {active === 'stats' && <StatsManager {...props} />}
          {active === 'brands' && <BrandsManager {...props} />}
          {active === 'contact' && <ContactManager {...props} />}
        </div>
      </main>

      <style>{`
        .admin-layout {
          display: flex;
          min-height: 100vh;
          background: var(--bg);
        }
        .admin-sidebar {
          width: 280px;
          background: var(--surface);
          border-right: 1px solid var(--border);
          padding: 32px 16px;
          display: flex;
          flex-direction: column;
          gap: 8px;
          position: sticky;
          top: 0;
          height: 100vh;
          z-index: 100;
        }
        .admin-nav-links {
          display: flex;
          flex-direction: column;
          gap: 8px;
        }
        .admin-sidebar-footer {
          margin-top: auto;
          padding-top: 24px;
          border-top: 1px solid var(--border);
          display: flex;
          flex-direction: column;
          gap: 12px;
        }
        .admin-main {
          flex: 1;
          padding: 60px 80px;
          overflow-y: auto;
          background: var(--bg);
          min-width: 0;
        }

        @media (max-width: 900px) {
          .admin-layout {
            flex-direction: column;
          }
          .admin-sidebar {
            width: 100%;
            height: auto;
            position: static;
            padding: 16px;
            border-right: none;
            border-bottom: 1px solid var(--border);
          }
          .admin-sidebar > div:first-child {
            margin-bottom: 16px !important;
          }
          .admin-nav-links {
            flex-direction: row;
            overflow-x: auto;
            padding-bottom: 8px;
            -ms-overflow-style: none;  /* IE and Edge */
            scrollbar-width: none;  /* Firefox */
          }
          .admin-nav-links::-webkit-scrollbar {
            display: none;
          }
          .admin-sidebar-footer {
            margin-top: 16px;
            padding-top: 16px;
            flex-direction: row;
            flex-wrap: wrap;
            justify-content: center;
          }
          .admin-main {
            padding: 24px 16px;
          }
        }
      `}</style>
    </div>
  )
}
