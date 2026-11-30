export function slugifyProductName(text) {
  return text?.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '') || ''
}

export function getProductDetailPath(product) {
  if (!product) return '/products'
  const slug = slugifyProductName(product.name)
  return `/product/${slug || product.id}`
}

export function getProductBuyUrl(product, contact = {}, blogTitle = '') {
  const whatsappNumber = contact?.whatsapp?.replace(/[^0-9]/g, '') || '919977228924'
  const priceText = product?.price_range ? ` (${product.price_range})` : ''
  const contextText = blogTitle ? ` from your blog "${blogTitle}"` : ''
  const message = `Hi Yesha Enterprises, I want to buy ${product?.name || 'this product'}${priceText}${contextText}. Please share order details.`
  return `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(message)}`
}

export function getBlogProductTagIds(blog, blogProductTags = {}) {
  if (!blog) return []
  if (blog.slug && Object.prototype.hasOwnProperty.call(blogProductTags, blog.slug)) {
    const val = blogProductTags[blog.slug]
    return Array.isArray(val) ? val : []
  }
  return Array.isArray(blog.tagged_products) ? blog.tagged_products : []
}

export function resolveTaggedProducts(blog, products = [], blogProductTags = {}) {
  const tagIds = getBlogProductTagIds(blog, blogProductTags)
  if (!tagIds.length || !products.length) return []

  const seen = new Set()
  const resolved = []

  for (const tag of tagIds) {
    const tagStr = String(tag)
    const match = products.find(
      (p) => String(p.id) === tagStr || slugifyProductName(p.name) === tagStr
    )
    if (match && !seen.has(String(match.id))) {
      seen.add(String(match.id))
      resolved.push(match)
    }
  }

  return resolved
}
