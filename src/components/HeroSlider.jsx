import { useState, useEffect, useRef, useCallback } from 'react'
import { Link } from 'react-router-dom'
import LucideIcon from './LucideIcon'
import brochurePdf from '../assets/yesha-enterprises.pdf'

export default function HeroSlider({ slides = [], contact = {} }) {
  const [current, setCurrent] = useState(0)
  const [animKey, setAnimKey] = useState(0)
  const [progressKey, setProgressKey] = useState(0)

  const touchStartX = useRef(null)
  const intervalRef = useRef(null)
  const totalSlides = slides?.length || 0

  const safeCurrent = totalSlides > 0 ? current % totalSlides : 0

  const goTo = useCallback(
    (idx) => {
      if (!totalSlides) return
      setCurrent((idx + totalSlides) % totalSlides)
      setAnimKey((k) => k + 1)
      setProgressKey((k) => k + 1)
    },
    [totalSlides]
  )

  const next = useCallback(() => goTo(safeCurrent + 1), [safeCurrent, goTo])
  const prev = useCallback(() => goTo(safeCurrent - 1), [safeCurrent, goTo])

  useEffect(() => {
    if (totalSlides <= 1) return
    intervalRef.current = setInterval(() => {
      next()
    }, 5000)
    return () => clearInterval(intervalRef.current)
  }, [next, totalSlides])

  const onTouchStart = (e) => {
    touchStartX.current = e.touches[0].clientX
  }
  const onTouchEnd = (e) => {
    if (touchStartX.current === null) return
    const delta = e.changedTouches[0].clientX - touchStartX.current
    if (Math.abs(delta) > 50) {
      if (delta < 0) next()
      else prev()
    }
    touchStartX.current = null
  }

  const scrollDown = () => {
    const target = document.getElementById('products')
    if (target) {
      target.scrollIntoView({ behavior: 'smooth' })
    } else {
      window.scrollBy({ top: window.innerHeight * 0.8, behavior: 'smooth' })
    }
  }

  if (!totalSlides) return null
  const slide = slides[safeCurrent]
  const whatsappNumber = contact?.whatsapp?.replace(/[^0-9]/g, '') || '919977228924'

  return (
    <section
      className="editorial-hero"
      onTouchStart={onTouchStart}
      onTouchEnd={onTouchEnd}
    >
      <style>{`
        .editorial-hero {
          position: relative;
          min-height: clamp(560px, 82vh, 740px);
          display: flex;
          flex-direction: column;
          justify-content: flex-end;
          overflow: hidden;
          background: transparent;
          color: #ffffff;
          font-family: var(--font-body);
        }

        .editorial-slide-bg {
          position: absolute;
          inset: 0;
          width: 100%;
          height: 100%;
          object-fit: cover;
          object-position: center;
          transition: transform 6s ease-out;
        }

        .editorial-slide-active .editorial-slide-bg {
          transform: scale(1.04);
        }

        .editorial-overlay {
          position: absolute;
          inset: 0;
          background: linear-gradient(
            180deg,
            rgba(0, 0, 0, 0.1) 0%,
            rgba(0, 0, 0, 0.04) 45%,
            rgba(0, 0, 0, 0.26) 100%
          );
        }

        .editorial-center {
          position: relative;
          z-index: 20;
          margin-top: auto;
          margin-bottom: auto;
          padding: 48px 0 32px;
        }

        .editorial-glass-card {
          max-width: 740px;
          padding: clamp(22px, 3.6vw, 38px);
          border-radius: 28px;
          background: rgba(255, 255, 255, 0.1);
          backdrop-filter: blur(18px) saturate(160%);
          -webkit-backdrop-filter: blur(18px) saturate(160%);
          border: 1px solid rgba(255, 255, 255, 0.24);
          box-shadow: 0 20px 50px rgba(0, 0, 0, 0.18);
        }

        .editorial-eyebrow {
          display: inline-flex;
          align-items: center;
          gap: 10px;
          font-family: var(--font-display);
          font-weight: 600;
          font-size: 0.76rem;
          letter-spacing: 0.16em;
          text-transform: uppercase;
          color: rgba(255, 255, 255, 0.88);
          margin-bottom: 14px;
          opacity: 0;
          animation: fade-in 0.7s 0.1s forwards;
        }

        .editorial-eyebrow-line {
          width: 24px;
          height: 1.5px;
          background: #38bdf8;
          display: inline-block;
        }

        .editorial-title {
          font-family: var(--font-heading);
          font-weight: 800;
          font-size: clamp(2rem, 5.2vw, 3.8rem);
          line-height: 1.08;
          letter-spacing: -0.025em;
          color: #ffffff;
          max-width: 820px;
          margin-bottom: 18px;
          text-shadow: 0 6px 28px rgba(0, 0, 0, 0.35);
          opacity: 0;
          transform: translateY(20px);
          animation: slide-up 0.7s 0.15s forwards;
        }

        .editorial-desc {
          font-family: var(--font-body);
          font-weight: 300;
          font-size: clamp(0.98rem, 2.2vw, 1.15rem);
          line-height: 1.65;
          color: rgba(255, 255, 255, 0.86);
          max-width: 580px;
          margin-bottom: 28px;
          opacity: 0;
          animation: fade-in 0.8s 0.25s forwards;
        }

        .editorial-desc-serif {
          font-family: var(--font-serif);
          font-style: italic;
          font-weight: 400;
          color: #ffffff;
        }

        .editorial-cta-row {
          display: flex;
          align-items: center;
          flex-wrap: wrap;
          gap: 14px;
          opacity: 0;
          animation: fade-in 0.8s 0.35s forwards;
        }

        .editorial-btn-primary {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          padding: 13px 26px;
          border-radius: 100px;
          background: #ffffff;
          color: #0f172a;
          font-family: var(--font-heading);
          font-weight: 700;
          font-size: 0.9rem;
          letter-spacing: 0.02em;
          transition: transform 0.25s ease, box-shadow 0.25s ease;
          box-shadow: 0 10px 26px rgba(0, 0, 0, 0.25);
        }

        .editorial-btn-primary:hover {
          transform: translateY(-2px);
          box-shadow: 0 14px 30px rgba(0, 0, 0, 0.35);
        }

        .editorial-btn-glass {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          padding: 12px 22px;
          border-radius: 100px;
          background: rgba(255, 255, 255, 0.12);
          backdrop-filter: blur(10px);
          -webkit-backdrop-filter: blur(10px);
          border: 1px solid rgba(255, 255, 255, 0.28);
          color: #ffffff;
          font-family: var(--font-heading);
          font-weight: 600;
          font-size: 0.9rem;
          transition: background 0.25s ease, border-color 0.25s ease;
        }

        .editorial-btn-glass:hover {
          background: rgba(255, 255, 255, 0.22);
          border-color: rgba(255, 255, 255, 0.55);
        }

        .editorial-btn-link {
          display: inline-flex;
          align-items: center;
          gap: 7px;
          padding: 10px 14px;
          color: rgba(255, 255, 255, 0.88);
          font-family: var(--font-body);
          font-weight: 400;
          font-size: 0.88rem;
          transition: color 0.2s ease;
        }

        .editorial-btn-link:hover {
          color: #ffffff;
        }

        /* Bottom Segmented Slide Strip */
        .editorial-bottom-bar {
          position: relative;
          z-index: 20;
          padding-bottom: 22px;
        }

        .editorial-bottom-inner {
          display: flex;
          align-items: flex-end;
          justify-content: space-between;
          gap: 24px;
          padding: 14px 20px;
          border-radius: 22px;
          background: rgba(255, 255, 255, 0.1);
          backdrop-filter: blur(16px) saturate(160%);
          -webkit-backdrop-filter: blur(16px) saturate(160%);
          border: 1px solid rgba(255, 255, 255, 0.22);
          box-shadow: 0 12px 32px rgba(0, 0, 0, 0.14);
        }

        .editorial-segments {
          flex: 1;
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
          gap: 18px;
        }

        .editorial-segment-btn {
          text-align: left;
          padding: 0;
          background: none;
          border: none;
          cursor: pointer;
          color: rgba(255, 255, 255, 0.65);
          transition: color 0.25s ease;
          display: flex;
          flex-direction: column;
          gap: 14px;
        }

        .editorial-segment-btn:hover,
        .editorial-segment-btn.active {
          color: #ffffff;
        }

        .editorial-segment-track {
          position: relative;
          width: 100%;
          height: 2px;
          background: rgba(255, 255, 255, 0.24);
          border-radius: 2px;
          overflow: hidden;
        }

        .editorial-segment-fill {
          position: absolute;
          top: 0;
          left: 0;
          height: 100%;
          background: #ffffff;
          width: 0;
          animation: editorial-progress 5s linear forwards;
        }

        @keyframes editorial-progress {
          from { width: 0%; }
          to { width: 100%; }
        }

        .editorial-segment-label-row {
          display: flex;
          align-items: flex-start;
          gap: 12px;
        }

        .editorial-diamond {
          width: 24px;
          height: 24px;
          border: 1px solid rgba(255, 255, 255, 0.35);
          border-radius: 4px;
          transform: rotate(45deg);
          display: inline-flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
          margin-top: 2px;
          transition: all 0.25s ease;
        }

        .editorial-segment-btn.active .editorial-diamond {
          border-color: #ffffff;
          background: rgba(255, 255, 255, 0.16);
        }

        .editorial-diamond span {
          transform: rotate(-45deg);
          font-size: 0.72rem;
          font-weight: 700;
          color: #ffffff;
          line-height: 1;
        }

        .editorial-segment-text {
          font-family: var(--font-body);
          font-size: 0.8rem;
          line-height: 1.35;
          font-weight: 300;
          display: -webkit-box;
          -webkit-line-clamp: 2;
          -webkit-box-orient: vertical;
          overflow: hidden;
        }

        .editorial-segment-btn.active .editorial-segment-text {
          font-weight: 600;
        }

        .editorial-scroll-cue {
          display: inline-flex;
          flex-direction: column;
          align-items: center;
          gap: 6px;
          color: rgba(255, 255, 255, 0.8);
          flex-shrink: 0;
          padding-bottom: 2px;
          transition: color 0.2s ease, transform 0.2s ease;
        }

        .editorial-scroll-cue:hover {
          color: #ffffff;
          transform: translateY(2px);
        }

        .editorial-mouse {
          width: 22px;
          height: 34px;
          border: 1.5px solid rgba(255, 255, 255, 0.65);
          border-radius: 100px;
          position: relative;
        }

        .editorial-mouse-dot {
          width: 3px;
          height: 6px;
          border-radius: 3px;
          background: #ffffff;
          position: absolute;
          top: 7px;
          left: 50%;
          transform: translateX(-50%);
          animation: editorial-wheel 1.8s ease-in-out infinite;
        }

        @keyframes editorial-wheel {
          0%, 100% { opacity: 1; transform: translate(-50%, 0); }
          50% { opacity: 0.4; transform: translate(-50%, 6px); }
        }

        @media (max-width: 768px) {
          .editorial-hero {
            min-height: 520px;
            height: auto;
          }

          .editorial-overlay {
            background: linear-gradient(
              180deg,
              rgba(0, 0, 0, 0.1) 0%,
              rgba(0, 0, 0, 0.06) 45%,
              rgba(0, 0, 0, 0.28) 100%
            );
          }

          .editorial-center {
            padding: 28px 0 20px;
          }

          .editorial-glass-card {
            padding: 20px 18px;
            border-radius: 22px;
          }

          .editorial-bottom-inner {
            padding: 12px 14px;
            border-radius: 18px;
          }

          .editorial-title {
            font-size: clamp(1.75rem, 7.5vw, 2.4rem);
            margin-bottom: 12px;
          }

          .editorial-desc {
            font-size: 0.94rem;
            margin-bottom: 20px;
          }

          .editorial-cta-row {
            gap: 10px;
          }

          .editorial-btn-primary,
          .editorial-btn-glass,
          .editorial-btn-link {
            width: 100%;
            justify-content: center;
          }

          .editorial-segments {
            display: flex;
            overflow-x: auto;
            gap: 14px;
            padding-bottom: 4px;
            scrollbar-width: none;
          }

          .editorial-segments::-webkit-scrollbar {
            display: none;
          }

          .editorial-segment-btn {
            flex: 0 0 155px;
            gap: 10px;
          }

          .editorial-scroll-cue {
            display: none;
          }
        }
      `}</style>

      {/* Background Slides */}
      <div style={{ position: 'absolute', inset: 0 }}>
        {slides.map((s, i) => {
          const isActive = i === safeCurrent
          return (
            <div
              key={s.id ?? i}
              className={isActive ? 'editorial-slide-active' : ''}
              style={{
                position: 'absolute',
                inset: 0,
                opacity: isActive ? 1 : 0,
                transition: 'opacity 0.9s ease-in-out',
                zIndex: isActive ? 1 : 0,
              }}
            >
              {s.image_url && (
                <img
                  src={s.image_url}
                  alt={s.headline || 'Yesha Enterprises Aquaculture Equipment'}
                  fetchPriority={i === 0 ? 'high' : 'auto'}
                  loading={i === 0 ? 'eager' : 'lazy'}
                  className="editorial-slide-bg"
                />
              )}
              <div className="editorial-overlay" />
            </div>
          )
        })}
      </div>

      {/* Main Editorial Content */}
      <div className="editorial-center">
        <div className="container">
          <div key={animKey} className="editorial-glass-card">
            <div className="editorial-eyebrow">
              <span className="editorial-eyebrow-line" />
              <span>{slide.subtitle || 'AQUACULTURE SOLUTIONS'}</span>
            </div>

            {safeCurrent === 0 ? (
              <h1 className="editorial-title">
                {slide.headline || 'Fish Farming & Aquaculture Equipment Supplier in India'}
              </h1>
            ) : (
              <h2 className="editorial-title">
                {slide.headline}
              </h2>
            )}

            <p className="editorial-desc">
              {slide.highlight && (
                <span className="editorial-desc-serif">{slide.highlight} — </span>
              )}
              {slide.description}
            </p>

            <div className="editorial-cta-row">
              <Link to={slide.cta_link || '/products'} className="editorial-btn-primary">
                <span>{slide.cta_primary || slide.cta1 || 'View Catalog'}</span>
                <LucideIcon name="ChevronRight" size={17} />
              </Link>

              <a
                href={`https://wa.me/${whatsappNumber}?text=${encodeURIComponent(`Hello Yesha Enterprises, I would like details about ${slide.headline || 'fish farming equipment'}.`)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="editorial-btn-glass"
              >
                <LucideIcon name="MessageCircle" size={17} />
                <span>{slide.cta_secondary || slide.cta2 || 'Direct Inquiry'}</span>
              </a>

              <a
                href={brochurePdf}
                download="Yesha_Enterprises_Brochure.pdf"
                className="editorial-btn-link"
              >
                <LucideIcon name="Download" size={16} />
                <span>Download Brochure</span>
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Segmented Progress & Numbered Diamond Navigation */}
      <div className="editorial-bottom-bar">
        <div className="container">
          <div className="editorial-bottom-inner">
            <div className="editorial-segments" role="tablist" aria-label="Hero slides">
              {slides.map((s, i) => {
                const isActive = i === safeCurrent
                return (
                  <button
                    key={s.id ?? i}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => goTo(i)}
                    className={`editorial-segment-btn ${isActive ? 'active' : ''}`}
                  >
                    <div className="editorial-segment-track">
                      {isActive && (
                        <div key={progressKey} className="editorial-segment-fill" />
                      )}
                    </div>
                    <div className="editorial-segment-label-row">
                      <span className="editorial-diamond">
                        <span>{i + 1}</span>
                      </span>
                      <span className="editorial-segment-text">
                        {s.nav_title || s.headline || s.subtitle}
                      </span>
                    </div>
                  </button>
                )
              })}
            </div>

            <button
              type="button"
              onClick={scrollDown}
              aria-label="Scroll to products"
              className="editorial-scroll-cue"
            >
              <span className="editorial-mouse">
                <span className="editorial-mouse-dot" />
              </span>
              <LucideIcon name="ChevronDown" size={14} />
            </button>
          </div>
        </div>
      </div>
    </section>
  )
}
