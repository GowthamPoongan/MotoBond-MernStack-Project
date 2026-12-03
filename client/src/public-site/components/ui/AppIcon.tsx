import { Cable, Droplets, PaintRoller, PanelTop, ShieldCheck, type LucideIcon, type LucideProps } from 'lucide-react'
import type { ProductSlug } from '../../content/site'

const map: Record<ProductSlug, LucideIcon> = {
  'double-sided-acrylic-foam-tape': PanelTop,
  'wire-harness-tape': Cable,
  'automotive-masking-tape': PaintRoller,
  'sealing-damping-tapes': Droplets,
  'surface-protection-films': ShieldCheck,
}

export function AppIcon({ slug, ...props }: { slug: ProductSlug } & LucideProps) {
  const Icon = map[slug] || PanelTop
  return <Icon aria-hidden {...props} />
}
