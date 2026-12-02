import { useParams, Link } from 'react-router-dom';
import { Navbar, Footer } from '../components/Navigation.jsx';
import { Benefits, Performance, AssemblyStory, Introduction } from '../components/Landing.jsx';
import { Contact } from '../components/Catalog.jsx';
import { State, useData } from '../inventory/ui.jsx';
import { defaultContent, catalogSeed } from '../../../shared/content.js';
import { story } from '../../../shared/story.js';
const seed = catalogSeed(story);
function Detail({slug}) {
  const result=useData('/catalog/'+encodeURIComponent(slug));
  const fallback=seed.find(p=>p.slug===slug);
  const product=result.data || (result.error && result.errorStatus!==404 && fallback);
  if (!product) return <section className="section catalog-page"><State resource={result}>{()=>null}</State></section>;
  return <section className="section catalog-page"><p className="eyebrow">{product.category}</p><h1>{product.name}</h1><p>{product.description}</p>
    {product.images?.[0] && <img loading="lazy" src={product.images[0]} width="240" alt={product.name}/>}
    {['applications','specifications'].map(key=>product[key]?.length>0 && <section key={key}><h2>{key==='applications'?'Applications':'Specifications'}</h2><ul>{product[key].map(v=><li key={v}>{v}</li>)}</ul></section>)}
    <p><Link className="button" to={'/?product='+encodeURIComponent(slug)+'#contact'}>Enquire about this tape</Link></p><Link to="/products">Browse all products</Link></section>;
}
export function Company({page}) {
  const {slug}=useParams();
  const products=useData(page==='contact'?'/products':null);
  const content=useData(['contact','industries','about'].includes(page)?'/content':null);
  return <><Navbar/><main className="company-page">
    {page==='detail' && <Detail slug={slug}/>}
    {page==='about' && <section className="section"><p className="eyebrow">ABOUT MOTOBOND INDUSTRIES</p><h1>Automotive adhesive tape supply.</h1><p>Motobond Industries supplies adhesive tape solutions for Tier 1 and Tier 2 automotive suppliers.</p><p>{content.data?.intro||defaultContent.intro}</p><Link className="button" to="/products">Explore products</Link></section>}
    {page==='industries' && <><h1 className="section company-heading">Automotive applications</h1><Introduction description={content.data?.intro||defaultContent.intro}/><AssemblyStory/></>}
    {page==='capabilities' && <><h1 className="section company-heading">Tape capabilities</h1><Benefits/><Performance/></>}
    {page==='contact' && <><h1 className="visually-hidden">Contact Motobond Industries</h1><Contact products={products.data?.items||seed} description={content.data?.contact||defaultContent.contact}/></>}
  </main><Footer/></>;
}
