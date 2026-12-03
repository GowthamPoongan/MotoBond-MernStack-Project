import { Link } from 'react-router-dom'
import { useDemoAccess, StaffHomeLink } from '../../../DemoAccess.jsx'
import { Wordmark } from '../art/Wordmark'
import { usePublicCatalog } from '../../CatalogData'
const contactEmail = import.meta.env.VITE_CONTACT_EMAIL?.trim()

export function Footer() {
  const staff = useDemoAccess() === 'enabled' ? 'Staff demo' : 'Staff sign in'
  const { products } = usePublicCatalog()
  return (
    <footer className="mb-footer">
      <div className="mb-wrap mb-footer__grid">
        <div>
          <p className="mb-footer__lede">Automotive adhesive tapes for Tier 1 and Tier 2 teams.</p>
          <Link to="/contact" className="mb-btn mb-btn--lime">Request a quote</Link>
        </div>
        <nav aria-label="Products">
          <h2>Products</h2>
          {products.map((p) => (
            <Link key={p.slug} to={`/products/${p.slug}`}>{p.name}</Link>
          ))}
        </nav>
        <nav aria-label="Company">
          <h2>Company</h2>
          <Link to="/about">About</Link>
          <Link to="/industries">Industries</Link>
          <Link to="/capabilities">Capabilities</Link>
          <Link to="/contact">Contact</Link>
          {contactEmail && <a href={'mailto:' + contactEmail}>{contactEmail}</a>}
        </nav>
        <nav aria-label={staff}>
          <h2>{staff}</h2>
          <StaffHomeLink role="employee">Employee workspace</StaffHomeLink>
          <StaffHomeLink role="admin">Administrator workspace</StaffHomeLink>
        </nav>
      </div>
      <div className="mb-wrap mb-footer__mark">
        <Wordmark size="xl" />
      </div>
      <div className="mb-wrap mb-footer__legal">
        <small>© {new Date().getFullYear()} Motobond Industries</small>
        <small>Third-party product names are trademarks of their respective owners.</small>
      </div>
    </footer>
  )
}
