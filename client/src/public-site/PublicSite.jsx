import { Routes, Route } from 'react-router-dom';
import { CatalogData } from './CatalogData';
import { Navbar } from './components/layout/Navbar';
import { Footer } from './components/layout/Footer';
import { Home } from './pages/Home';
import { ProductDetail } from './pages/ProductDetail';
import { ProductsPage, IndustriesPage, CapabilitiesPage, AboutPage, ContactPage, NotFound } from './pages/Company';
import './styles/motobond.css';

export default function PublicSite() {
  return <CatalogData><div className="mb-public" id="top">
    <Navbar />
    <main id="main" tabIndex={-1}>
      <Routes>
        <Route index element={<Home />} />
        <Route path="products" element={<ProductsPage />} />
        <Route path="products/:slug" element={<ProductDetail />} />
        <Route path="industries" element={<IndustriesPage />} />
        <Route path="capabilities" element={<CapabilitiesPage />} />
        <Route path="about" element={<AboutPage />} />
        <Route path="contact" element={<ContactPage />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </main>
    <Footer />
  </div></CatalogData>;
}
