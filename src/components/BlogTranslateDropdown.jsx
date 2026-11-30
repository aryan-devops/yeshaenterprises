import React from 'react'
import LucideIcon from './LucideIcon'
import {
  ALL_LANGUAGES,
  DEFAULT_LANGUAGE,
  POPULAR_LANGUAGES,
  getLanguageMeta,
} from '../utils/languages'

export default function BlogTranslateDropdown({
  language,
  onChange,
  isTranslating = false,
  error = null,
  onRetry = null,
  compact = false,
}) {
  const activeMeta = getLanguageMeta(language)
  const isTranslated = language !== DEFAULT_LANGUAGE

  return (
    <div
      className="blog-translate-wrapper"
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: 10,
      }}
    >
      <div
        style={{
          position: 'relative',
          display: 'inline-flex',
          alignItems: 'center',
          background: 'var(--surface)',
          border: `1px solid ${isTranslated ? 'var(--primary)' : 'var(--border)'}`,
          borderRadius: compact ? 100 : 14,
          padding: compact ? '0 14px 0 40px' : '0 16px 0 44px',
          height: compact ? 44 : 46,
          boxShadow: isTranslated
            ? '0 4px 16px rgba(var(--primary-rgb), 0.14)'
            : 'var(--shadow-sm)',
          transition: 'border-color 0.2s ease, box-shadow 0.2s ease',
        }}
      >
        <span
          aria-hidden="true"
          style={{
            position: 'absolute',
            left: compact ? 14 : 15,
            display: 'inline-flex',
            alignItems: 'center',
            color: isTranslated ? 'var(--primary)' : 'var(--text-muted)',
            pointerEvents: 'none',
          }}
        >
          {isTranslating ? (
            <LucideIcon name="Loader2" size={18} className="blog-translate-spin" />
          ) : (
            <LucideIcon name="Languages" size={18} />
          )}
        </span>

        <select
          aria-label="Translate blog to any language"
          value={language}
          onChange={(e) => onChange(e.target.value)}
          disabled={isTranslating}
          style={{
            appearance: 'none',
            WebkitAppearance: 'none',
            MozAppearance: 'none',
            background: 'transparent',
            border: 'none',
            outline: 'none',
            color: 'var(--text-primary)',
            fontFamily: 'inherit',
            fontSize: compact ? '0.9rem' : '0.95rem',
            fontWeight: 600,
            paddingRight: 24,
            cursor: isTranslating ? 'wait' : 'pointer',
            minWidth: compact ? 150 : 190,
            maxWidth: 250,
          }}
        >
          <optgroup label="Indian & Popular Languages">
            {POPULAR_LANGUAGES.map((lang) => (
              <option key={lang.code} value={lang.code} style={{ background: 'var(--surface)', color: 'var(--text-primary)' }}>
                {lang.code === DEFAULT_LANGUAGE
                  ? lang.name
                  : `${lang.name} (${lang.native})`}
              </option>
            ))}
          </optgroup>
          <optgroup label="All Languages (A–Z)">
            {ALL_LANGUAGES.map((lang) => (
              <option key={lang.code} value={lang.code} style={{ background: 'var(--surface)', color: 'var(--text-primary)' }}>
                {lang.name} ({lang.native})
              </option>
            ))}
          </optgroup>
        </select>

        <span
          aria-hidden="true"
          style={{
            position: 'absolute',
            right: 12,
            display: 'inline-flex',
            alignItems: 'center',
            color: 'var(--text-muted)',
            pointerEvents: 'none',
          }}
        >
          <LucideIcon name="ChevronDown" size={16} />
        </span>
      </div>

      {isTranslating && (
        <span
          style={{
            fontSize: '0.82rem',
            fontWeight: 600,
            color: 'var(--primary)',
          }}
        >
          Translating to {activeMeta.native}...
        </span>
      )}

      {!isTranslating && isTranslated && !error && (
        <button
          type="button"
          onClick={() => onChange(DEFAULT_LANGUAGE)}
          title="Switch back to English"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 6,
            padding: '8px 12px',
            borderRadius: 100,
            border: '1px solid var(--border)',
            background: 'var(--surface)',
            color: 'var(--text-secondary)',
            fontSize: '0.8rem',
            fontWeight: 600,
            cursor: 'pointer',
          }}
        >
          <LucideIcon name="RotateCcw" size={13} />
          Original
        </button>
      )}

      {error && (
        <span
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 8,
            fontSize: '0.82rem',
            fontWeight: 600,
            color: '#ef4444',
          }}
        >
          Translation failed.
          {onRetry && (
            <button
              type="button"
              onClick={onRetry}
              style={{
                color: 'var(--primary)',
                textDecoration: 'underline',
                fontWeight: 700,
                fontSize: '0.82rem',
                cursor: 'pointer',
              }}
            >
              Retry
            </button>
          )}
        </span>
      )}

      <style>{`
        @keyframes blog-tr-spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        .blog-translate-spin {
          animation: blog-tr-spin 0.9s linear infinite;
        }
      `}</style>
    </div>
  )
}
