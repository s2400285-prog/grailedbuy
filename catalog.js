'use strict';
// EDIT YOUR PRODUCTS HERE — or use editor.html to upload photos and export a replacement file.
const STORE = {
  demo: false,
  instagram: 'https://www.instagram.com/grailedbuy',
  releaseAnnouncement: 'More curated pieces are coming soon. Stay tuned for the next drop.'
};
const PRODUCTS = [
  {
    id: 'dior-vintage-spell-out-pochette-bag',
    name: 'Dior Vintage Spell out Pochette Bag',
    category: 'bags',
    price: 25000, // PHP
    stock: 1, // One piece only
    isNew: true,
    description: `Vintage Christian Dior
• Good pre-owned condition, with signs of use.
• Production date code: 08-b0-1025 (December 2005, as reported by the seller).
• Measurements: approximately 10 × 5 × 2 (unit not specified).
• Extremely rare Dior charm pochette in buttery-soft navy calfskin, as described by the seller.
• Silver Dior logo charm strap feature.
• Adjustable strap and monogram Trotter lining.
• NGA — independent authentication is highly recommended before purchase.
• Sourced from a thrift store in Japan during a vacation. The bag had minor issues when purchased and has since undergone a professional bag spa to refresh its appearance.`,
    images: [
      'assets/products/shoulder-bag-front.webp',
      'assets/products/shoulder-bag-back.webp',
      'assets/products/shoulder-bag-hardware.webp',
      'assets/products/shoulder-bag-charm.webp',
      'assets/products/shoulder-bag-side.webp',
      'assets/products/shoulder-bag-base.webp',
      'assets/products/shoulder-bag-top.webp',
      // ADD MORE PHOTOS HERE: 'assets/products/my-new-photo.webp',
    ]
  },
  // ADD ANOTHER PRODUCT HERE: copy the example from README.md.
];
// The first uploaded photo is a collection teaser, not a separate sale product.
const UPCOMING = [
  {
    id: 'next-drop', name: 'The Next Drop', category: 'bags',
    price: null, stock: 0, upcoming: true, preview: true,
    images: ['assets/products/coming-soon.webp'],
    description: 'A first look at the upcoming collection. Product details, pricing and release timing have not been announced.'
  }
];
