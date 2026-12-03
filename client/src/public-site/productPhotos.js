// Add only approved photos to photo-shots. See docs/product-photography.md.
const approved = import.meta.glob('./photo-shots/*.{webp,jpg,jpeg,png}', { eager: true, import: 'default', query: '?url' });
const representatives = {
  'double-sided-acrylic-foam-tape': 'bond',
  'wire-harness-tape': 'wrap',
  'automotive-masking-tape': 'mask',
  'sealing-damping-tapes': 'seal',
  'surface-protection-films': 'protect',
};

function shot(slug, kind) {
  for (const extension of ['webp', 'jpg', 'jpeg', 'png']) {
    const src = approved['./photo-shots/' + slug + '-' + kind + '.' + extension];
    if (src) return src;
  }
}

export function productPhotos(product) {
  const { slug, images = [] } = product;
  const roll = shot(slug, 'roll');
  const material = shot(slug, 'material');
  const application = shot(slug, 'application');
  const representative = representatives[slug];
  return {
    card: roll ? { src: roll, label: 'Product photo' }
      : images[0] ? { src: images[0], label: 'Catalogue image' }
      : representative ? { src: '/assets/motobond/' + representative + '.webp', label: 'Representative illustration' }
      : undefined,
    roll,
    application: application || images[1],
    applicationLabel: application ? 'Application photo' : 'Catalogue image',
    material: material || images[2],
    materialLabel: material ? 'Material photo' : 'Catalogue image',
  };
}
