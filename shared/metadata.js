export const publicPages = {
  '/':['Automotive adhesive tapes','Explore tape for vehicle trim, wiring, masking, sealing and surface protection.'],
  '/about':['About','Learn about Motobond Industries and its automotive adhesive tape supply business.'],
  '/products':['Products','Browse tape families and choose a product for your vehicle application.'],
  '/industries':['Industries','Explore six operating conditions affecting tape selection in automotive assembly.'],
  '/capabilities':['Capabilities','Explore trim bonding, surface finishing and attributed manufacturer specifications.'],
  '/contact':['Contact','Send an enquiry about your surface, operating conditions and tape requirements.']
};
export function metadata(path, product) {
  const portal = /^\/(admin|employee)(\/|$)/.test(path);
  const entry=publicPages[path];
  let label=entry?.[0] || 'Page unavailable';
  let description=entry?.[1] || 'Motobond Industries.';
  if (path.startsWith('/products/')) {
    label=product?.name || path.split('/')[2].replaceAll('-',' ');
    description=product?.description || 'Product information and applications for '+label+'.';
  }
  if(portal) {label=(path.startsWith('/admin')?'Admin':'Employee')+' portal';description='Motobond Industries inventory operations.';}
  return {title:path==='/'?'Motobond Industries | Automotive adhesive tapes':label+' | Motobond Industries',description,portal};
}
