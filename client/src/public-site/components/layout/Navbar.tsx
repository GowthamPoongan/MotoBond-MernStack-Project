import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { ArrowRight, BriefcaseBusiness, ChevronDown, ChevronRight, LayoutDashboard, LogIn, Menu, MessageSquareText, X } from 'lucide-react'
import { AppIcon } from '../ui/AppIcon'
import { productGroups } from '../../content/site'
import { useDemoAccess } from '../../../DemoAccess.jsx'
import { usePublicCatalog } from '../../CatalogData'
import { useMedia, useScrolled } from '../../lib/hooks'

type MenuId = 'products' | 'staff' | null

export const staffWorkspaces = [
  { role: 'employee', label: 'Employee workspace', note: 'Orders, stock and enquiries', Icon: BriefcaseBusiness },
  { role: 'admin', label: 'Administrator workspace', note: 'Catalogue, vendors and inventory', Icon: LayoutDashboard },
]

const pageLabels: Record<string, string> = {
  '/products': 'Products',
  '/industries': 'Industries',
  '/capabilities': 'Capabilities',
  '/contact': 'Contact',
  '/about': 'About',
};

const productLabels: Record<string, string> = {
  'double-sided-acrylic-foam-tape': 'Acrylic foam tape',
  'wire-harness-tape': 'Wire harness tape',
  'automotive-masking-tape': 'Paint masking tape',
  'sealing-damping-tapes': 'Sealing and damping tapes',
  'surface-protection-films': 'Surface protection films',
};

function Breadcrumbs({ pathname, productName }: { pathname: string; productName?: string }) {
  const detail = pathname.startsWith('/products/');
  const current = detail ? (productName || 'Product details') : (pageLabels[pathname] || 'Page not found');
  return <nav className="mb-nav__context" aria-label="Breadcrumb">
    <ol>
      <li><Link to="/">Home</Link></li>
      {detail && <li><ChevronRight size={14} aria-hidden /><Link to="/products">Products</Link></li>}
      <li className="mb-nav__current"><ChevronRight size={14} aria-hidden /><span aria-current="page">{current}</span></li>
    </ol>
  </nav>;
}

export function Navbar() {
  const demo = useDemoAccess() === 'enabled'
  const staffLabel = demo ? 'Staff demo' : 'Staff sign in'
  const workspaces = staffWorkspaces.map(item => ({ ...item, to: demo
    ? (item.role === 'admin' ? '/admin/dashboard' : '/employee')
    : '/' + item.role + '/account' }))
  const { products } = usePublicCatalog()
  const productBySlug = (slug: string) => products.find(p => p.slug === slug)
  const scrolled = useScrolled(16)
  const compact = useMedia('(max-width: 980px)')
  const [open, setOpen] = useState<MenuId>(null)
  const [mobile, setMobile] = useState(false)
  const ref = useRef<HTMLElement>(null)
  const { pathname: currentPath, key, hash } = useLocation()
  const pathname = currentPath.replace(/\/+$/, '') || '/'
  const hasContext = pathname !== '/'
  const isProductSection = pathname === '/products' || pathname.startsWith('/products/')
  const productSlug = pathname.slice('/products/'.length)
  const productName = productLabels[productSlug] || productBySlug(productSlug)?.name

  useEffect(() => {
    setOpen(null)
    setMobile(false)
  }, [key, compact])

  useEffect(() => {
    if (!hash) return
    const main = document.getElementById('main')
    if (!main) return
    let id: string
    try { id = decodeURIComponent(hash.slice(1)) } catch { return }
    // Product details may arrive after the initial route scroll.
    if (document.getElementById(id)) return
    const observer = new MutationObserver(() => {
      const target = document.getElementById(id)
      if (!target) return
      observer.disconnect()
      target.scrollIntoView({ block: 'start' })
    })
    observer.observe(main, { childList: true, subtree: true })
    return () => observer.disconnect()
  }, [pathname, hash])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return
      const active = document.activeElement
      if (ref.current?.contains(active)) {
        const trigger = Array.from(ref.current.querySelectorAll<HTMLButtonElement>('button[aria-expanded="true"]')).find(button => button.getClientRects().length)
        trigger?.focus()
      }
      setOpen(null)
      setMobile(false)
    }
    const onDown = (e: PointerEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(null)
        setMobile(false)
      }
    }
    document.addEventListener('keydown', onKey)
    document.addEventListener('pointerdown', onDown)
    return () => {
      document.removeEventListener('keydown', onKey)
      document.removeEventListener('pointerdown', onDown)
    }
  }, [])

  useEffect(() => {
    document.documentElement.classList.toggle('mb-lock', mobile)
    return () => document.documentElement.classList.remove('mb-lock')
  }, [mobile])

  const toggle = (id: MenuId) => setOpen((cur) => (cur === id ? null : id))

  return (
    <header ref={ref} className={`mb-nav${hasContext ? ' mb-nav--context' : ''}${scrolled ? ' is-glass' : ''}`}
      onBlur={event => {
        if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) {
          setOpen(null)
          setMobile(false)
        }
      }}>
      <a className="mb-skip" href="#main">Skip to content</a>
      <div className="mb-nav__panel">
        <div className="mb-nav__bar">
          <Link to="/" className="mb-nav__brand" aria-current={pathname === '/' ? 'page' : undefined} aria-label="Motobond Industries home">
            <img src="/assets/motobond-logo.svg" width="273" height="47" alt="" />
          </Link>

          <nav className="mb-nav__links" aria-label="Primary">
            <div className="mb-nav__item">
              <button type="button" className="mb-nav__link" data-current={isProductSection || undefined} aria-current={pathname === '/products' ? 'page' : undefined} aria-expanded={open === 'products'} aria-controls="mb-products-menu" onClick={() => toggle('products')}>
                Products <ChevronDown size={16} aria-hidden />
              </button>
              <div id="mb-products-menu" className="mb-mega" hidden={open !== 'products'}>
                <div className="mb-mega__groups">
                  {productGroups.map((g) => (
                    <div key={g.label} className="mb-mega__group">
                      <p className="mb-mega__label">{g.label}</p>
                      {g.items.map((slug) => {
                        const p = productBySlug(slug)
                        if (!p) return null
                        return (
                          <NavLink key={slug} to={`/products/${slug}`} className="mb-mega__link">
                            <AppIcon slug={slug} size={18} className="mb-mega__icon" />
                            <span>
                              <span>{p.objective}</span>
                              <small>{p.name}</small>
                            </span>
                          </NavLink>
                        )
                      })}
                    </div>
                  ))}
                </div>
                <Link to="/products" className="mb-mega__all">
                  All tape families <ArrowRight size={16} aria-hidden />
                </Link>
              </div>
            </div>
            <NavLink to="/industries" className="mb-nav__link">Industries</NavLink>
            <NavLink to="/capabilities" className="mb-nav__link">Capabilities</NavLink>
            <NavLink to="/contact" className="mb-nav__link">Contact</NavLink>
          </nav>

          <div className="mb-nav__actions">
            <div className="mb-nav__item mb-nav__staff">
              <button type="button" className="mb-staff-btn" aria-expanded={open === 'staff'} aria-controls="mb-staff-menu" onClick={() => toggle('staff')}>
                <LogIn size={16} aria-hidden /> {staffLabel} <ChevronDown size={15} aria-hidden />
              </button>
              <div id="mb-staff-menu" className="mb-pop" hidden={open !== 'staff'}>
                {workspaces.map(({ to, label, note, Icon }) => (
                  <Link key={to} to={to} className="mb-pop__link">
                    <Icon size={18} aria-hidden className="mb-mega__icon" />
                    <span>
                      <span>{label}</span>
                      <small>{note}</small>
                    </span>
                  </Link>
                ))}
              </div>
            </div>
            <Link to="/contact" className="mb-btn mb-btn--sm mb-nav__quote">
              <MessageSquareText size={16} aria-hidden /> Request a quote
            </Link>
            <button type="button" className="mb-menu-btn" aria-expanded={mobile} aria-controls="mb-mobile" onClick={() => setMobile((m) => !m)}>
              {mobile ? <X size={20} aria-hidden /> : <Menu size={20} aria-hidden />}
              <span>{mobile ? 'Close' : 'Menu'}</span>
            </button>
          </div>
        </div>
        {hasContext && <Breadcrumbs pathname={pathname} productName={productName} />}
      </div>

      <div id="mb-mobile" className="mb-sheet" hidden={!mobile}>
        <nav aria-label="Mobile">
          <details className="mb-sheet__group">
            <summary data-current={isProductSection || undefined}>Products <ChevronDown size={18} aria-hidden /></summary>
            {productGroups.flatMap((g) => g.items).filter(slug => productBySlug(slug)).map((slug) => (
              <NavLink key={slug} to={`/products/${slug}`} className="mb-sheet__sub">
                <AppIcon slug={slug} size={18} className="mb-mega__icon" />
                {productBySlug(slug)!.objective}
              </NavLink>
            ))}
            <NavLink to="/products" end className="mb-sheet__sub mb-sheet__sub--all">All tape families <ArrowRight size={16} aria-hidden /></NavLink>
          </details>
          <NavLink to="/industries" className="mb-sheet__link">Industries</NavLink>
          <NavLink to="/capabilities" className="mb-sheet__link">Capabilities</NavLink>
          <NavLink to="/about" className="mb-sheet__link">About</NavLink>
          <NavLink to="/contact" className="mb-sheet__link">Contact</NavLink>
          <Link to="/contact" className="mb-btn mb-sheet__cta"><MessageSquareText size={18} aria-hidden /> Request a quote</Link>
          <p className="mb-mega__label mb-sheet__portals">{staffLabel}</p>
          <div className="mb-sheet__staff">
            {workspaces.map(({ to, label, Icon }) => (
              <Link key={to} to={to} className="mb-sheet__sub">
                <Icon size={18} aria-hidden className="mb-mega__icon" /> {label}
              </Link>
            ))}
          </div>
        </nav>
      </div>
    </header>
  )
}
