import { slugifyProductName } from './productTags.js'

export function getDefaultProductHighlights(product) {
  const name = (product?.name || '').toLowerCase()
  const category = (product?.category || '').toLowerCase()
  const combined = `${name} ${category}`

  if (combined.includes('liner') || combined.includes('geomembrane')) {
    return [
      {
        title: 'Virgin UV-Stabilized HDPE',
        text: '100% fish-safe, non-toxic geomembrane engineered to resist harsh Indian sunlight and prevent 95%+ water seepage.',
      },
      {
        title: 'Custom Sizes & Welding',
        text: 'Available in 200–500 GSM / micron options and custom-cut dimensions for fish ponds, irrigation reservoirs, and biofloc setups.',
      },
      {
        title: 'Raipur Wholesale Hub',
        text: 'Direct factory-rate supply from Yesha Enterprises with ready stock and reliable pan-India dispatch.',
      },
    ]
  }

  if (combined.includes('blower') || combined.includes('aerator') || combined.includes('pump')) {
    return [
      {
        title: '24/7 Continuous Duty',
        text: 'High-pressure, low-noise aeration engineered for uninterrupted dissolved oxygen delivery in intensive fish culture.',
      },
      {
        title: 'Energy-Efficient Performance',
        text: 'Available in single-phase and three-phase configurations (1HP–5HP+) for biofloc tanks, shrimp ponds, and hatcheries.',
      },
      {
        title: 'Expert Sizing & Dispatch',
        text: 'Free airflow & manifold sizing guidance from Yesha Enterprises with fast shipping across India.',
      },
    ]
  }

  if (combined.includes('tank') || combined.includes('biofloc')) {
    return [
      {
        title: 'Heavy-Duty Tarpaulin & GI Mesh',
        text: 'Reinforced circular tanks (500L–50,000L) built with rust-resistant galvanized frames and leak-proof liners.',
      },
      {
        title: 'Easy Cleaning & Drainage',
        text: 'Designed for high-density Biofloc farming of Tilapia, Catfish, Shrimp, and Pangasius with central drain support.',
      },
      {
        title: 'Complete Setup Support',
        text: 'Supplied directly from our Raipur warehouse with matching aeration blowers and pan-India delivery.',
      },
    ]
  }

  if (combined.includes('generator') || combined.includes('dg')) {
    return [
      {
        title: 'Reliable Farm Power Backup',
        text: 'Heavy-duty diesel power generation (5KVA–50KVA) to keep ring blowers and aerators running during power outages.',
      },
      {
        title: 'Fuel-Efficient & Durable',
        text: 'Built for continuous agricultural and commercial aquaculture operations with low maintenance requirements.',
      },
      {
        title: 'Pan-India Supply & Support',
        text: 'Transparent wholesale pricing and coordinated freight delivery from Yesha Enterprises, Raipur.',
      },
    ]
  }

  if (combined.includes('shade') || combined.includes('net')) {
    return [
      {
        title: 'UV-Treated HDPE Mesh',
        text: 'High-tensile shade netting (35%–90% shade factor) that protects ponds from heat stress, birds, and excessive algae.',
      },
      {
        title: 'Custom Cut Dimensions',
        text: 'Lightweight, tear-resistant rolls cut to fit fish ponds, biofloc sheds, nurseries, and agricultural greenhouses.',
      },
      {
        title: 'Wholesale Pricing & Dispatch',
        text: 'Direct supply from Yesha Enterprises warehouse in Raipur with quick nationwide transport.',
      },
    ]
  }

  return [
    {
      title: 'Industrial-Grade Quality',
      text: 'Tested for durability, reliability, and long service life under demanding Indian aquaculture and farm conditions.',
    },
    {
      title: 'Versatile Farm Applications',
      text: 'Ideal for commercial fish farming, Biofloc installations, hatcheries, and agricultural infrastructure.',
    },
    {
      title: 'Raipur Wholesale Hub',
      text: 'Direct supply from Yesha Enterprises warehouse with transparent wholesale pricing & pan-India freight.',
    },
  ]
}

export function getProductHighlightsKey(product) {
  if (!product) return ''
  return String(product.id ?? slugifyProductName(product.name))
}

export function getProductHighlights(product, productHighlightsMap = {}) {
  if (!product) return []
  const idKey = product.id != null ? String(product.id) : null
  const slugKey = slugifyProductName(product.name)

  const custom =
    (idKey && productHighlightsMap[idKey]) ||
    (slugKey && productHighlightsMap[slugKey]) ||
    product.highlights

  if (Array.isArray(custom) && custom.length > 0) {
    return custom.filter((h) => h && (h.title || h.text))
  }

  return getDefaultProductHighlights(product)
}
