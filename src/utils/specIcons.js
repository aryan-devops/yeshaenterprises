export const SPEC_ICONS = [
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

export const VALID_SPEC_ICON_NAMES = new Set(SPEC_ICONS.map((icon) => icon.name))
