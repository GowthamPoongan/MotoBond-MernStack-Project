import { createContext, useContext } from 'react';
import { catalogSeed, defaultContent } from '../../../shared/content.js';
import { story } from '../../../shared/story.js';
import { useData } from '../inventory/ui.jsx';
import { products as illustrations } from './content/site';

const defaults = catalogSeed(story);
const CatalogContext = createContext(null);
function present(record) {
  const art = illustrations.find(item => item.slug === record.slug);
  return {
    roll: illustrations[0].roll, adhesive: illustrations[0].adhesive,
    checks: [], uses: [], ...art, ...record,
    tint: record.color || art?.tint || '#eef4ef',
    objective: art?.objective || record.name,
    application: art?.application || record.category,
    where: record.description,
    summary: record.description,
  };
}
export function CatalogData({children}) {
  const catalog = useData('/products');
  const content = useData('/content');
  return <CatalogContext.Provider value={{
    products: (catalog.data?.items ?? defaults).map(present),
    copy: content.data ?? defaultContent,
  }}>{children}</CatalogContext.Provider>;
}
export function usePublicCatalog() {
  return useContext(CatalogContext);
}
export function usePublicProduct(slug) {
  const result = useData(slug ? '/catalog/' + encodeURIComponent(slug) : null);
  return {
    product: result.data ? present(result.data) : null,
    pending: Boolean(slug && !result.data && !result.error),
    error: result.errorStatus === 404 ? null : result.error,
    retry: result.reload,
  };
}
