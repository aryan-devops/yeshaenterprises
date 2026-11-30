import { useState, useEffect, useRef, useCallback } from 'react'
import LucideIcon from './LucideIcon'
import brochurePdf from '../assets/yesha-enterprises.pdf'

export default function HeroSlider({ slides, contact }) {
  const [current, setCurrent] = useState(0)
  const [animKey, setAnimKey] = useState(0)
  const [paused, setPaused] = useState(false)
  const [progressKey, setProgressKey] = useState(0)
  const touchStartX = useRef(null)
  const intervalRef = useRef(null)
  const totalSlides = slides?.length || 0

  const goTo = useCallback((idx) => {
    setCurrent((idx + totalSlides) % totalSlides)
    setAnimKey(k => k + 1)
    setProgressKey(k => k + 1)
  }, [totalSlides])

  const next = useCallback(() => goTo(current + 1), [current, goTo])
  const prev = useCallback(() => goTo(current - 1), [current, goTo])

  useEffect(() => {
    if (paused || totalSlides <= 1) return
    intervalRef.current = setInterval(() => {
      next()
    }, 5000)
    return () => clearInterval(intervalRef.current)
  }, [paused, next, totalSlides])

  const onTouchStart = (e) => { touchStartX.current = e.touches[0].clientX }
  const onTouchEnd = (e) => {
    if (touchStartX.current === null) return
    const delta = e.changedTouches[0].clientX - touchStartX.current
    if (Math.abs(delta) > 50) delta < 0 ? next() : prev()
    touchStartX.current = null
  }

  if (!totalSlides) return null
  const slide = slides[current]

  return (
    <section
      className="hero-slider-section"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onTouchStart={onTouchStart}
      onTouchEnd={onTouchEnd}
    >
      <style>{`
        .hero-slider-section {
          position: relative;
          height: 80vh;
          min-height: clamp(500px, 80vh, 700px);
          overflow: hidden;
          display: flex;
          align-items: center;
        }

        .hero-progress-bar {
          position: absolute; top: 0; left: 0; height: 4px;
          background: var(--primary);
          box-shadow: 0 0 12px var(--primary);
          animation: progress-horizontal 5s linear infinite;
          z-index: 100;
        }
        @keyframes progress-horizontal { from { width: 0; } to { width: 100%; } }

        .hero-overlay {
          position: absolute;
          inset: 0;
          background: linear-gradient(90deg, rgba(224, 242, 254, 0.95) 0%, rgba(240, 249, 255, 0.72) 45%, rgba(255,255,255,0) 100%);
        }

        .hero-subtitle {
          color: var(--primary-dark);
          font-weight: 800;
          font-size: 0.85rem;
          text-transform: uppercase;
          letter-spacing: 2px;
          margin-bottom: 14px;
          opacity: 0;
          animation: fade-in 1s 0.3s forwards;
        }

        .hero-content {
          position: relative; z-index: 10;
          max-width: 900px;
          padding: 0 24px;
        }

        .hero-title {
          font-family: var(--font-heading);
          font-weight: 800;
          font-size: clamp(2.2rem, 10vw, 4rem);
          color: var(--text-primary);
          line-height: 1.1;
          margin-bottom: 22px;
          opacity: 0;
          transform: translateY(30px);
          animation: slide-up 0.8s forwards;
        }

        .hero-description {
          color: var(--text-secondary);
          margin-bottom: 30px;
          max-width: 540px;
          font-size: clamp(1rem, 4vw, 1.15rem);
          line-height: 1.65;
          opacity: 0;
          animation: fade-in 1s 0.5s forwards;
        }

        .hero-dots {
          position: absolute;
          bottom: 24px;
          left: 50%;
          transform: translateX(-50%);
          display: flex;
          align-items: center;
          gap: 8px;
          z-index: 50;
        }

        .hero-dot {
          width: 8px;
          height: 8px;
          border-radius: 100px;
          border: none;
          padding: 0;
          cursor: pointer;
          background: rgba(15, 23, 42, 0.25);
          transition: all 0.3s ease;
        }

        .hero-dot.active {
          width: 24px;
          background: var(--primary);
        }

        @media (max-width: 768px) {
          .hero-slider-section {
            height: auto;
            min-height: 520px;
            padding: 36px 0 56px;
          }
          .hero-overlay {
            background: linear-gradient(180deg, rgba(224, 242, 254, 0.94) 0%, rgba(240, 249, 255, 0.88) 65%, rgba(240, 249, 255, 0.72) 100%);
          }
          .hero-content {
            padding: 8px 8px 0;
            text-align: left;
          }
          .hero-subtitle {
            font-size: 0.78rem;
            letter-spacing: 1.8px;
            margin-bottom: 10px;
          }
          .hero-title {
            font-size: clamp(1.75rem, 7.2vw, 2.5rem);
            line-height: 1.15;
            margin-bottom: 14px;
          }
          .hero-description {
            margin: 0 0 22px 0;
            font-size: 0.94rem;
            line-height: 1.55;
            color: #1e293b;
          }
          .hero-btns {
            flex-direction: column;
            width: 100%;
            gap: 10px !important;
          }
          .hero-btn {
            width: 100%;
            justify-content: center;
          }
          .hero-controls {
            display: none !important;
          }
          .hero-dots {
            bottom: 16px;
          }
        }

        .hero-slider-section svg {
          display: block;
          transform: translateY(0.5px);
        }

        /* ===== SLIDER BUTTON FIX ===== */
        .slider-btn {
          width: 50px;
          height: 50px;
          border-radius: 14px;
          border: 1px solid rgba(0,0,0,0.08);
          background: rgba(255,255,255,0.65);
          backdrop-filter: blur(10px);

          display: flex;
          align-items: center;
          justify-content: center;

          padding: 0;
          line-height: 0;
          cursor: pointer;
          transition: 0.3s;
        }

        .slider-btn:hover {
          transform: scale(1.08);
          background: rgba(255,255,255,0.9);
        }

        .slider-btn svg {
          width: 20px;
          height: 20px;
        }
      `}</style>

      {/* Progress */}
      {totalSlides > 1 && <div key={progressKey} className="hero-progress-bar" />}

      {/* Slides */}
      <div style={{ position: 'absolute', inset: 0 }}>
        {slides.map((s, i) => (
          <div key={i}
            style={{
              position: 'absolute',
              inset: 0,
              opacity: i === current ? 1 : 0,
              transition: 'opacity 1s ease-in-out',
              zIndex: i === current ? 1 : 0
            }}
          >
            {/* Background Image Layer */}
            {s.image_url && (
              <img 
                src={s.image_url} 
                alt={s.headline || "Hero Slide"}
                fetchPriority={i === 0 ? "high" : "auto"}
                loading={i === 0 ? "eager" : "lazy"}
                style={{
                  position: 'absolute', inset: 0,
                  width: '100%', height: '100%',
                  objectFit: 'cover',
                  objectPosition: 'center',
                  filter: 'none'
                }} 
              />
            )}
            
            <div className="hero-overlay" />
          </div>
        ))}
      </div>

      {/* Content */}
      <div className="container hero-container" style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'flex-start', paddingLeft: 'clamp(10px, 3vw, 24px)' }}>
        <div key={animKey} className="hero-content" style={{ textAlign: 'left', marginLeft: 0, marginRight: 'auto' }}>
          <div className="hero-subtitle">{slide.subtitle}</div>

          <h1 className="hero-title" style={{ maxWidth: '800px' }}>Fish Farming & Aquaculture Equipment Supplier in India</h1>
          <p className="hero-description" style={{ marginLeft: 0 }}><strong>{slide?.headline}</strong> — {slide?.description}</p>

          <div className="hero-btns" style={{ display: 'flex', gap: 16, justifyContent: 'flex-start', flexWrap: 'wrap' }}>
            <a href="/products" className="hero-btn" style={{ background: 'var(--primary)', color: 'white' }}>
              {slide?.cta_primary || slide?.cta1 || 'View Catalog'}
              <LucideIcon name="ChevronRight" size={18} />
            </a>

            <a href={`https://wa.me/${contact?.whatsapp || ''}`} className="hero-btn btn-secondary" style={{ backdropFilter: 'blur(8px)', background: 'rgba(255,255,255,0.65)', color: '#0f172a', border: '1px solid rgba(15,23,42,0.12)' }}>
              <LucideIcon name="MessageCircle" size={18} />
              {slide?.cta_secondary || slide?.cta2 || 'Direct Inquiry'}
            </a>

            <a href={brochurePdf} download="Yesha_Enterprises_Brochure.pdf" className="hero-btn btn-tertiary" style={{ color: '#0f172a', background: 'rgba(255,255,255,0.45)', border: '1px solid rgba(15,23,42,0.12)' }}>
              <LucideIcon name="Download" size={18} />
              Download Brochure
            </a>
          </div>
        </div>
      </div>

      {/* Slide Dots */}
      {totalSlides > 1 && (
        <div className="hero-dots" role="tablist" aria-label="Slide navigation">
          {slides.map((_, i) => (
            <button
              key={i}
              type="button"
              aria-label={`Go to slide ${i + 1}`}
              aria-selected={i === current}
              className={`hero-dot ${i === current ? 'active' : ''}`}
              onClick={() => goTo(i)}
            />
          ))}
        </div>
      )}

      {/* Controls */}
      {totalSlides > 1 && (
        <div className="hero-controls" style={{
          position: 'absolute',
          bottom: 50,
          right: 50,
          display: 'flex',
          gap: 12,
          zIndex: 50
        }}>
          <button className="slider-btn" onClick={prev} aria-label="Previous slide">
            <LucideIcon name="ArrowLeft" color="var(--text-primary)" />
          </button>

          <button className="slider-btn" onClick={next} aria-label="Next slide">
            <LucideIcon name="ArrowRight" color="var(--text-primary)" />
          </button>
        </div>
      )}
    </section>
  )
}
