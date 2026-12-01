import React, { useState, useMemo, useEffect } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import SEO from '../components/SEO'
import PageHero from '../components/PageHero'
import LucideIcon from '../components/LucideIcon'
import BlogTranslateDropdown from '../components/BlogTranslateDropdown'
import BlogTaggedProductCard from '../components/BlogTaggedProductCard'
import useTranslatedBlogCards from '../hooks/useTranslatedBlogCards'
import { resolveTaggedProducts } from '../utils/productTags'

export default function BlogPage({ blogs, products = [], contact = {}, blogProductTags = {} }) {
  const [searchParams, setSearchParams] = useSearchParams()
  const [searchQuery, setSearchQuery] = useState(searchParams.get('q') || '')

  useEffect(() => {
    const q = searchParams.get('q') || ''
    Promise.resolve().then(() => setSearchQuery(q))
  }, [searchParams])

  const publishedBlogs = useMemo(() => blogs.filter(b => b.is_published), [blogs])

  const {
    language,
    setLanguage,
    isTranslating,
    translateError,
    retry,
    isRtl,
    getDisplayBlog,
  } = useTranslatedBlogCards(publishedBlogs)

  const filteredBlogs = useMemo(() => {
    if (!searchQuery.trim()) return publishedBlogs
    const lowerQuery = searchQuery.toLowerCase()
    return publishedBlogs.filter((b, i) => {
      const display = getDisplayBlog(b, i)
      return (
        b.title.toLowerCase().includes(lowerQuery) ||
        b.excerpt.toLowerCase().includes(lowerQuery) ||
        display.title.toLowerCase().includes(lowerQuery) ||
        display.excerpt.toLowerCase().includes(lowerQuery) ||
        (b.keywords && b.keywords.toLowerCase().includes(lowerQuery))
      )
    })
  }, [publishedBlogs, searchQuery, getDisplayBlog])

  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    "itemListElement": [
      {
        "@type": "ListItem",
        "position": 1,
        "name": "Home",
        "item": "https://www.yeshaenterprises.in/"
      },
      {
        "@type": "ListItem",
        "position": 2,
        "name": "Blog",
        "item": "https://www.yeshaenterprises.in/blog"
      }
    ]
  };

  return (
    <>
      <SEO 
        title="Aquaculture & Biofloc Knowledge Hub — Guides, Costs & Tips"
        description="Comprehensive guides on HDPE pond liners, ring blower sizing, biofloc setup costs, PMMSY subsidies, and modern fish farming practices in India."
        keywords="fish farming blog, biofloc tips, pond liner buying guide, biofloc setup cost India, PMMSY subsidy fish farming"
        url="https://www.yeshaenterprises.in/blog"
      />
      <script type="application/ld+json">
        {JSON.stringify(breadcrumbSchema)}
      </script>
      <PageHero
        title="Fish Farming Knowledge Hub"
        subtitle="Guides, Tips & Industry News"
        description="Learn how to grow your fish farming business with expert advice."
        bgImage="/assets/blog-hero.png"
        gradient="linear-gradient(135deg, rgba(6, 78, 59, 0.8), rgba(5, 150, 105, 0.7))"
        badge="OUR BLOG"
        icon="BookOpen"
      />

      <section style={{ padding: '80px 0', background: 'var(--bg)', minHeight: '60vh' }}>
        <div className="container">
          
          {/* Search & Translate Bar */}
          <div style={{ maxWidth: 920, margin: '0 auto 60px', display: 'flex', flexWrap: 'wrap', gap: 16, alignItems: 'center', justifyContent: 'center' }}>
            <div style={{ flex: '1 1 320px', maxWidth: 560, position: 'relative' }}>
              <div style={{ position: 'absolute', left: 20, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }}>
                <LucideIcon name="Search" size={20} />
              </div>
              <input 
                type="text" 
                placeholder="Search guides, tips, or keywords..." 
                value={searchQuery}
                onChange={(e) => {
                  const val = e.target.value
                  setSearchQuery(val)
                  if (val) setSearchParams({ q: val })
                  else setSearchParams({})
                }}
                style={{ 
                  width: '100%', padding: '18px 20px 18px 56px', borderRadius: 100, 
                  border: '1px solid var(--border)', background: 'var(--surface)',
                  fontSize: '1.1rem', color: 'var(--text-primary)', outline: 'none',
                  boxShadow: '0 10px 30px rgba(0,0,0,0.05)'
                }}
                onFocus={e => e.target.style.borderColor = 'var(--primary)'}
                onBlur={e => e.target.style.borderColor = 'var(--border)'}
              />
            </div>

            <BlogTranslateDropdown
              language={language}
              onChange={setLanguage}
              isTranslating={isTranslating}
              error={translateError}
              onRetry={retry}
              compact
            />
          </div>

          {filteredBlogs.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '60px 0' }}>
              <LucideIcon name="SearchX" size={64} color="var(--text-muted)" style={{ marginBottom: 20 }} />
              <h3 style={{ fontSize: '1.5rem', color: 'var(--text-secondary)' }}>No articles found</h3>
              <p style={{ color: 'var(--text-muted)' }}>Try adjusting your search terms.</p>
            </div>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))', gap: 30 }}>
              {filteredBlogs.map((blog, idx) => {
                const display = getDisplayBlog(blog, idx)
                const taggedProducts = resolveTaggedProducts(blog, products, blogProductTags)
                return (
                <div key={blog.id} className="premium-card" style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
                  <Link to={`/blog/${blog.slug}`} style={{ textDecoration: 'none', display: 'flex', flexDirection: 'column', flexGrow: 1 }}>
                    <div style={{ width: '100%', height: 220, background: 'var(--surface-hover)', overflow: 'hidden' }}>
                      {blog.image_url ? (
                        <img src={blog.image_url} alt={display.title} style={{ width: '100%', height: '100%', objectFit: 'cover', transition: 'transform 0.5s ease' }} className="hover-zoom" />
                      ) : (
                        <div style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)' }}>
                          <LucideIcon name="Image" size={48} />
                        </div>
                      )}
                    </div>
                    <div dir={isRtl ? 'rtl' : 'ltr'} style={{ padding: taggedProducts.length > 0 ? '30px 30px 20px' : 30, display: 'flex', flexDirection: 'column', flexGrow: 1 }}>
                      <div style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--primary)', marginBottom: 12, textTransform: 'uppercase', letterSpacing: '1px' }}>
                        {new Date(blog.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                      </div>
                      <h3 style={{ fontSize: '1.3rem', fontWeight: 800, color: 'var(--text-primary)', marginBottom: 16, lineHeight: 1.3 }}>
                        {display.title}
                      </h3>
                      <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', lineHeight: 1.6, marginBottom: 24, flexGrow: 1 }}>
                        {display.excerpt}
                      </p>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: 'var(--primary)', fontWeight: 700, fontSize: '0.9rem' }}>
                        Read Article <LucideIcon name="ArrowRight" size={16} />
                      </div>
                    </div>
                  </Link>

                  {taggedProducts.length > 0 && (
                    <div style={{ padding: '14px 20px 20px', borderTop: '1px solid var(--border)', display: 'flex', flexDirection: 'column', gap: 8, background: 'var(--surface-hover)' }}>
                      <div style={{ fontSize: '0.7rem', fontWeight: 800, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em', display: 'flex', alignItems: 'center', gap: 6 }}>
                        <LucideIcon name="Tag" size={12} color="var(--primary)" />
                        Tagged Products
                      </div>
                      {taggedProducts.slice(0, 2).map((product) => (
                        <BlogTaggedProductCard
                          key={product.id}
                          product={product}
                          contact={contact}
                          blogTitle={blog.title}
                          variant="mini"
                        />
                      ))}
                    </div>
                  )}
                </div>
                )
              })}
            </div>
          )}

        </div>
      </section>
      <style>{`
        .hover-zoom:hover { transform: scale(1.05); }
      `}</style>
    </>
  )
}
