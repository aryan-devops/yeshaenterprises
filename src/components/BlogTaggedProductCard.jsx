import React from 'react'
import { Link } from 'react-router-dom'
import LucideIcon from './LucideIcon'
import { getProductBuyUrl, getProductDetailPath } from '../utils/productTags'

export default function BlogTaggedProductCard({
  product,
  contact = {},
  blogTitle = '',
  variant = 'card', // 'card' | 'sidebar' | 'mini'
}) {
  if (!product) return null

  const detailPath = getProductDetailPath(product)
  const buyUrl = getProductBuyUrl(product, contact, blogTitle)
  const inStock = (product.stock_status || 'In Stock').toLowerCase() === 'in stock'

  if (variant === 'mini') {
    return (
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 10,
          padding: '8px 10px',
          borderRadius: 12,
          background: 'var(--bg)',
          border: '1px solid var(--border)',
        }}
      >
        <Link
          to={detailPath}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 10,
            textDecoration: 'none',
            minWidth: 0,
            flex: 1,
          }}
        >
          <div
            style={{
              width: 36,
              height: 36,
              borderRadius: 8,
              background: 'var(--surface-hover)',
              overflow: 'hidden',
              flexShrink: 0,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            {product.image_url ? (
              <img
                src={product.image_url}
                alt={product.name}
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
              />
            ) : (
              <LucideIcon name="Package" size={16} color="var(--primary)" />
            )}
          </div>
          <div style={{ minWidth: 0 }}>
            <div
              style={{
                fontSize: '0.8rem',
                fontWeight: 700,
                color: 'var(--text-primary)',
                whiteSpace: 'nowrap',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
              }}
            >
              {product.name}
            </div>
            <div style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--primary)' }}>
              {product.price_range || product.category}
            </div>
          </div>
        </Link>

        <a
          href={buyUrl}
          target="_blank"
          rel="noopener noreferrer"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 5,
            padding: '6px 11px',
            borderRadius: 8,
            background: '#16a34a',
            color: 'white',
            fontSize: '0.74rem',
            fontWeight: 700,
            textDecoration: 'none',
            flexShrink: 0,
          }}
        >
          <LucideIcon name="ShoppingBag" size={12} />
          Buy
        </a>
      </div>
    )
  }

  if (variant === 'sidebar') {
    return (
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          gap: 10,
          padding: 12,
          borderRadius: 14,
          background: 'var(--bg)',
          border: '1px solid var(--border)',
        }}
      >
        <Link
          to={detailPath}
          style={{ display: 'flex', gap: 10, alignItems: 'center', textDecoration: 'none' }}
        >
          <div
            style={{
              width: 52,
              height: 52,
              borderRadius: 10,
              background: 'var(--surface-hover)',
              overflow: 'hidden',
              flexShrink: 0,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            {product.image_url ? (
              <img
                src={product.image_url}
                alt={product.name}
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
              />
            ) : (
              <LucideIcon name="Package" size={22} color="var(--primary)" />
            )}
          </div>
          <div style={{ minWidth: 0, flex: 1 }}>
            <div style={{ fontSize: '0.86rem', fontWeight: 700, color: 'var(--text-primary)', lineHeight: 1.3 }}>
              {product.name}
            </div>
            <div style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--primary)', marginTop: 2 }}>
              {product.price_range}
            </div>
          </div>
        </Link>

        <div style={{ display: 'flex', gap: 8 }}>
          <Link
            to={detailPath}
            style={{
              flex: 1,
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 4,
              padding: '7px 10px',
              borderRadius: 8,
              background: 'var(--surface)',
              border: '1px solid var(--border)',
              color: 'var(--text-primary)',
              fontSize: '0.76rem',
              fontWeight: 600,
              textDecoration: 'none',
            }}
          >
            View
          </Link>
          <a
            href={buyUrl}
            target="_blank"
            rel="noopener noreferrer"
            style={{
              flex: 1.3,
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 5,
              padding: '7px 10px',
              borderRadius: 8,
              background: '#16a34a',
              color: 'white',
              fontSize: '0.76rem',
              fontWeight: 700,
              textDecoration: 'none',
            }}
          >
            <LucideIcon name="ShoppingBag" size={13} />
            Buy Now
          </a>
        </div>
      </div>
    )
  }

  // Default 'card' variant — compact horizontal small card for blog article body
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 14,
        padding: 14,
        borderRadius: 16,
        background: 'var(--surface)',
        border: '1px solid var(--border)',
        boxShadow: 'var(--shadow-sm)',
      }}
    >
      <Link
        to={detailPath}
        style={{
          width: 68,
          height: 68,
          borderRadius: 12,
          background: 'var(--surface-hover)',
          overflow: 'hidden',
          flexShrink: 0,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          textDecoration: 'none',
        }}
      >
        {product.image_url ? (
          <img
            src={product.image_url}
            alt={product.name}
            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
          />
        ) : (
          <LucideIcon name="Package" size={26} color="var(--primary)" />
        )}
      </Link>

      <div style={{ minWidth: 0, flex: 1 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 3, flexWrap: 'wrap' }}>
          <span
            style={{
              fontSize: '0.68rem',
              fontWeight: 800,
              textTransform: 'uppercase',
              letterSpacing: '0.04em',
              color: 'var(--primary)',
            }}
          >
            {product.category || 'Product'}
          </span>
          <span
            style={{
              fontSize: '0.64rem',
              fontWeight: 700,
              padding: '2px 7px',
              borderRadius: 100,
              background: inStock ? 'rgba(16, 185, 129, 0.12)' : 'rgba(14, 165, 233, 0.12)',
              color: inStock ? '#10b981' : 'var(--primary)',
            }}
          >
            {product.stock_status || 'In Stock'}
          </span>
        </div>

        <Link
          to={detailPath}
          style={{
            display: 'block',
            fontSize: '0.95rem',
            fontWeight: 800,
            color: 'var(--text-primary)',
            textDecoration: 'none',
            lineHeight: 1.3,
            marginBottom: 4,
          }}
        >
          {product.name}
        </Link>

        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10, flexWrap: 'wrap' }}>
          <span style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--text-secondary)' }}>
            {product.price_range}
          </span>

          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Link
              to={detailPath}
              style={{
                padding: '6px 11px',
                borderRadius: 8,
                border: '1px solid var(--border)',
                background: 'var(--bg)',
                color: 'var(--text-primary)',
                fontSize: '0.76rem',
                fontWeight: 600,
                textDecoration: 'none',
              }}
            >
              Details
            </Link>
            <a
              href={buyUrl}
              target="_blank"
              rel="noopener noreferrer"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 5,
                padding: '6px 12px',
                borderRadius: 8,
                background: '#16a34a',
                color: 'white',
                fontSize: '0.76rem',
                fontWeight: 700,
                textDecoration: 'none',
              }}
            >
              <LucideIcon name="ShoppingBag" size={13} />
              Buy Now
            </a>
          </div>
        </div>
      </div>
    </div>
  )
}
