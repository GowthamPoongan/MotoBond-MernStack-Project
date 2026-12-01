export const defaultContent = {
  intro: 'Automotive adhesive tapes bond, seal, mask and protect parts during manufacturing, assembly and repair. Follow a roll down the line to see what each application demands.',
  contact: 'Tell us about the surface, operating conditions and quantity.',
  announcement: ''
};

export const enquiryStatuses = ['New', 'In Progress', 'Contacted', 'Closed'];

export const catalogSeed = story => story.products.map((product, order) => ({
  name: product.title,
  slug: product.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/-$/, ''),
  category: product.code,
  description: product.use,
  applications: [],
  specifications: [],
  images: [],
  color: product.color,
  order,
  status: 'active'
}));
