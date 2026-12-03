import { Contact } from '../../../components/Catalog.jsx';
import { usePublicCatalog } from '../../CatalogData';

export function Enquiry({ product, as }) {
  const { products, copy } = usePublicCatalog();
  return <Contact products={products} description={copy.contact} product={product} heading={as} redesigned />;
}
