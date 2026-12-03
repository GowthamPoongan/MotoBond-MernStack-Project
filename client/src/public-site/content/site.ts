// Motobond public content. Copy and claims are carried over from the current site;
// replace with API data (`/api/products`, `/api/content`) when wired to the MERN backend.

export type ProductSlug =
  | 'double-sided-acrylic-foam-tape'
  | 'wire-harness-tape'
  | 'automotive-masking-tape'
  | 'sealing-damping-tapes'
  | 'surface-protection-films'

export type AppStoryId = 'harness' | 'masking' | 'sealing' | 'protection'

export type Reference = { source: string; value: string; label: string; href: string; linkText: string }

export type Product = {
  slug: ProductSlug
  name: string
  objective: string
  application: string
  where: string
  summary: string
  uses: string[]
  /** Product-specific prompts for each buyer checklist item. */
  checks: Record<ChecklistId, string>
  roll: { outer: string; inner: string; edge: string; core?: string }
  adhesive: { face: string; liner: string }
  tint: string
  story?: AppStoryId
  /** Manufacturer example only — never a Motobond product claim. */
  reference?: Reference
}

export type ChecklistId = 'substrate' | 'geometry' | 'service' | 'quantity'

export const checklist: { id: ChecklistId; title: string; body: string }[] = [
  { id: 'substrate', title: 'Substrate', body: 'What the tape bonds to: painted steel, aluminium, glass, plastics such as PP or ABS, cable insulation.' },
  { id: 'geometry', title: 'Part geometry', body: 'Bond-line width and length, curvature, gaps to bridge and any drawing or die-cut shape.' },
  { id: 'service', title: 'Service conditions', body: 'Operating temperature, process steps such as paint bake, and exposure to moisture, fluids or sunlight.' },
  { id: 'quantity', title: 'Quantity', body: 'Rolls or parts per order, expected annual volume and the date you need samples.' },
]

export const references: Record<'gt6006' | 'tesa4173', Reference> = {
  gt6006: {
    source: '3M GT6000 acrylic foam series',
    value: '−40 to 120 °C',
    label: 'Operating range on the part',
    href: 'https://www.3m.com/3M/en_US/p/d/b40065720/',
    linkText: '3M GT6006 specification',
  },
  tesa4173: {
    source: 'tesa 4173 PV2 harness tape',
    value: '105 °C · 3,000 h',
    label: 'Temperature exposure rating',
    href: 'https://www.tesa.com/en-sg/industry/tesa-4173-pv2.html',
    linkText: 'tesa 4173 PV2 specification',
  },
}

// Slugs: confirm against `catalogSeed` in the production `shared/content.js` before release.
export const products: Product[] = [
  {
    slug: 'double-sided-acrylic-foam-tape',
    name: 'Double-sided acrylic foam tape',
    objective: 'Mount exterior trim',
    application: 'Exterior trim',
    where: 'Between a trim part and the painted body: emblems, mouldings, spoilers and interior trim.',
    summary: 'Best for exterior emblems, mouldings, spoilers and interior trim.',
    uses: ['Exterior emblems and badges', 'Body side mouldings', 'Spoilers and garnish', 'Interior trim panels'],
    checks: {
      substrate: 'Paint system on the body and the trim material.',
      geometry: 'Trim footprint, curvature and the gap the foam must fill.',
      service: 'Temperature range on the part and exposure to car-wash chemicals.',
      quantity: 'Rolls or die-cut parts per vehicle and per year.',
    },
    roll: { outer: '#1f5a3f', inner: '#0f3d2b', edge: '#2f7a54' },
    adhesive: { face: '#3b4347', liner: '#c6f36b' },
    tint: '#e4f1ea',
    reference: references.gt6006,
  },
  {
    slug: 'wire-harness-tape',
    name: 'Wire harness tape',
    objective: 'Wrap wire harnesses',
    application: 'Wire harnesses',
    where: 'Around wiring looms behind doors, dashboards and in the engine bay.',
    summary: 'Bundle wiring and help reduce abrasion and rattles behind panels.',
    uses: ['Door and dashboard harnesses', 'Engine bay looms', 'Anti-rattle wrapping', 'Abrasion protection'],
    checks: {
      substrate: 'Cable insulation type and any convoluted tubing.',
      geometry: 'Bundle diameter, branch points and wrap pattern.',
      service: 'Temperature class and location: cabin, door or engine bay.',
      quantity: 'Roll width and rolls per harness set.',
    },
    roll: { outer: '#22282a', inner: '#111517', edge: '#3a4245' },
    adhesive: { face: '#2a3033', liner: '#22282a' },
    tint: '#e9eef0',
    story: 'harness',
    reference: references.tesa4173,
  },
  {
    slug: 'automotive-masking-tape',
    name: 'Paint masking tape',
    objective: 'Mask for paint and repair',
    application: 'Paint masking',
    where: 'Along paint lines and over areas that must stay clean during priming, painting and repair.',
    summary: 'Mask edges and areas during priming, painting and repair.',
    uses: ['Two-tone paint lines', 'Repair and refinish', 'Primer and e-coat masking'],
    checks: {
      substrate: 'The coat you mask onto: e-coat, primer or cured paint.',
      geometry: 'Line straightness or curve and the width you need covered.',
      service: 'Oven temperature and dwell time, and how soon you remove it.',
      quantity: 'Roll widths and rolls per shift or job.',
    },
    roll: { outer: '#efe2bf', inner: '#d9c690', edge: '#f6ecd3' },
    adhesive: { face: '#e9dbb3', liner: '#efe2bf' },
    tint: '#f6f1e2',
    story: 'masking',
  },
  {
    slug: 'sealing-damping-tapes',
    name: 'Sealing tape',
    objective: 'Seal seams and gaps',
    application: 'Sealing',
    where: 'Over body seams, holes and gaps where moisture, dust or air could pass through.',
    summary: 'Close seams and gaps where moisture, dust or air could pass through.',
    uses: ['Body seams and holes', 'Door and roof seams', 'Dust and air barriers'],
    checks: {
      substrate: 'Bare, e-coated or painted metal and any sealer already present.',
      geometry: 'Seam width, step height and hole diameter.',
      service: 'Paint process temperatures and water, dust or air exposure.',
      quantity: 'Rolls or die-cut patches per vehicle.',
    },
    roll: { outer: '#5d6a73', inner: '#3d474e', edge: '#7c8a93' },
    adhesive: { face: '#4a555c', liner: '#d9dee2' },
    tint: '#eceff3',
    story: 'sealing',
  },
  {
    slug: 'surface-protection-films',
    name: 'Surface protection tape',
    objective: 'Protect finished surfaces',
    application: 'Surface protection',
    where: 'Over finished paint, trim and bright parts during assembly, storage and transport.',
    summary: 'Shield painted and trimmed surfaces during assembly, storage and transport.',
    uses: ['Painted panels in assembly', 'Trim and bright parts', 'Transport and storage'],
    checks: {
      substrate: 'Paint age and type, or the trim finish being covered.',
      geometry: 'Panel size and contours the film must follow.',
      service: 'How long the film stays on and whether it sees sunlight outdoors.',
      quantity: 'Film width and metres per vehicle.',
    },
    roll: { outer: '#2f6fe0', inner: '#1d4fb0', edge: '#5b92f2' },
    adhesive: { face: '#5b92f2', liner: '#2f6fe0' },
    tint: '#e6f0fd',
    story: 'protection',
  },
]

export const productBySlug = (slug?: string) => products.find((p) => p.slug === slug)

export const productGroups: { label: string; items: ProductSlug[] }[] = [
  { label: 'Bond & mount', items: ['double-sided-acrylic-foam-tape'] },
  { label: 'Wrap & route', items: ['wire-harness-tape'] },
  { label: 'Paint & finish', items: ['automotive-masking-tape'] },
  { label: 'Seal & protect', items: ['sealing-damping-tapes', 'surface-protection-films'] },
]

export type Condition = 'heat' | 'cold' | 'vibration' | 'moisture' | 'chemicals' | 'uv'

export const story: { id: Condition; label: string; title: string; body: string; tint: string }[] = [
  { id: 'heat', label: 'Heat', title: 'When the temperature climbs.', body: 'Select a tape for the actual service temperature, whether the joint sits near a hot assembly or passes through a paint process.', tint: '#ffd9b8' },
  { id: 'cold', label: 'Cold', title: 'Through the freeze.', body: 'Check low-temperature flexibility and bond performance for winter service. Application temperature can differ from operating temperature.', tint: '#d6ebff' },
  { id: 'vibration', label: 'Vibration', title: 'When the road won’t sit still.', body: 'Conformable materials can distribute loads at trim joints. Harness wraps can also help damp rattles in doors and dashboards.', tint: '#d9f2c4' },
  { id: 'moisture', label: 'Moisture', title: 'Keep the weather outside.', body: 'Use a suitable sealing tape at seams and gaps where moisture, dust, or air could pass through.', tint: '#cfe8f6' },
  { id: 'chemicals', label: 'Chemicals', title: 'Check what touches the bond.', body: 'Specify resistance to the actual fluids, cleaners, or solvents the part encounters in assembly and service.', tint: '#e4dcfb' },
  { id: 'uv', label: 'UV exposure', title: 'Out in the open.', body: 'For exposed trim and graphics, check the tape and its backing for suitability under sunlight and weathering.', tint: '#fff0b8' },
]

export const intro =
  'Automotive adhesive tapes bond, seal, mask and protect parts during manufacturing, assembly and repair. Follow a roll down the line to see what each application demands.'

export const manufacturerData = [references.gt6006, references.tesa4173]

export const benefits = [
  { id: 'hardware', title: 'Less hardware', body: 'Compatible bonded joints can replace some mechanical fasteners.' },
  { id: 'finish', title: 'Cleaner finishes', body: 'Concealed bonds can leave visible surfaces free of fastener heads.' },
  { id: 'stress', title: 'Distributed stress', body: 'A continuous bond can spread loads across a wider surface area.' },
] as const

export const publicRoutes = ['/', '/products', '/industries', '/capabilities', '/about', '/contact']

const titles: Record<string, [string, string]> = {
  '/': ['Motobond Industries | Automotive adhesive tapes', 'Explore automotive adhesive tapes for vehicle bonding, wiring, paint, sealing and surface protection.'],
  '/products': ['Products | Motobond Industries', 'Find automotive adhesive tape by application: trim, harnesses, masking, sealing and protection.'],
  '/industries': ['Automotive applications | Motobond Industries', 'Six conditions, one assembly line. See what each automotive application demands.'],
  '/capabilities': ['Tape capabilities | Motobond Industries', 'Why manufacturers use tape: less hardware, cleaner finishes and distributed stress.'],
  '/about': ['About | Motobond Industries', 'Motobond Industries supplies adhesive tape solutions for Tier 1 and Tier 2 automotive suppliers.'],
  '/contact': ['Contact | Motobond Industries', 'Tell us what you’re bonding: surface, operating conditions and quantity.'],
}

export function metadata(pathname: string) {
  const portal = /^\/(employee|admin)(\/|$)/.test(pathname)
  if (portal) return { title: 'Portal | Motobond Industries', description: 'Motobond staff portal.', portal }
  const product = pathname.startsWith('/products/') ? productBySlug(pathname.split('/')[2]) : undefined
  if (product) return { title: `${product.name} | Motobond Industries`, description: product.summary, portal }
  const [title, description] = titles[pathname] ?? titles['/']
  return { title, description, portal }
}
