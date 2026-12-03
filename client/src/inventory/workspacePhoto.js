import { productPhotos } from '../public-site/productPhotos.js';

const families = { BOND:'double-sided-acrylic-foam-tape', WRAP:'wire-harness-tape', MASK:'automotive-masking-tape', SEAL:'sealing-damping-tapes', PROTECT:'surface-protection-films' };
export function workspacePhoto(product) {
  const exact = productPhotos(product);
  if (exact.roll) return exact.card;
  const slug = families[product.category];
  const family = slug && productPhotos({ slug });
  if (family?.roll) return { src: family.roll, label:'Tape family photo' };
  return family?.card || exact.card;
}
