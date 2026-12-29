import look1 from './photos/1 (1).png';
import look2 from './photos/1 (2).png';
import look3 from './photos/1 (3).png';
import look4 from './photos/1 (4).png';
import look5 from './photos/1 (5).png';

import { C, P } from './art';

const fromPiece = (pieceIdx, colorIdx = 0, idOverride) => {
  const p = P[pieceIdx];
  const color = p.colors[colorIdx];
  return {
    id: idOverride || `${p.id}-${color.toLowerCase().replace(/\s+/g, '-')}`,
    category: p.isBottom ? 'Bottom' : 'Top',
    name: p.name,
    color,
    colorHex: C[color],
    price: p.price,
    thumb: p.photo[0],
    thumbCrop: 'contain',
    ...(p.frontScale > 1 ? { thumbScale: p.frontScale } : {}),
    ...(p.filters?.[colorIdx] ? { filter: p.filters[colorIdx] } : {}),
    sizes: ['S', 'M', 'L', 'XL'],
  };
};

/**
 * Modular lookbook dataset for the "Shop the Look" editorial showcase.
 * Swap image imports/URLs or extend items here without touching UI components.
 */
export const LOOKS = [
  {
    id: 'look-01',
    number: '01',
    title: 'Oxblood & Olive Tailoring',
    subtitle: 'Fine-gauge knit paired with relaxed double-pleat wool.',
    modelImage: look1,
    hotspots: [
      { id: 'top', x: 50, y: 34, label: 'Knit Henley' },
      { id: 'bottom', x: 51, y: 63, label: 'Wool Trousers' },
    ],
    items: [
      fromPiece(0, 0, 'henly-oxblood'),
      fromPiece(4, 1, 'pleated-olive'),
    ],
  },
  {
    id: 'look-02',
    number: '02',
    title: 'Midnight & Warm Sand',
    subtitle: 'Seamless merino crewneck balanced by fluid wide trousers.',
    modelImage: look3,
    hotspots: [
      { id: 'top', x: 50, y: 33, label: 'Slim Knit Tee' },
      { id: 'bottom', x: 50, y: 64, label: 'Tailored Trousers' },
    ],
    items: [
      fromPiece(2, 0, 'slim-navy'),
      fromPiece(4, 0, 'tailored-sand'),
    ],
  },
  {
    id: 'look-03',
    number: '03',
    title: 'Chalk & Studio Fleece',
    subtitle: '310 GSM boxy jersey over heavyweight loopback sweatpants.',
    modelImage: look4,
    hotspots: [
      { id: 'top', x: 50, y: 35, label: 'Boxy Tee' },
      { id: 'bottom', x: 50, y: 65, label: 'Loopback Sweatpants' },
    ],
    items: [
      fromPiece(1, 0, 'boxy-chalk-03'),
      fromPiece(3, 0, 'sweat-heather'),
    ],
  },
  {
    id: 'look-04',
    number: '04',
    title: 'Oxblood & Charcoal Drape',
    subtitle: 'Tucked knit proportion with high-waisted wide charcoal wool.',
    modelImage: look2,
    hotspots: [
      { id: 'top', x: 50, y: 32, label: 'Knit Henley' },
      { id: 'bottom', x: 50, y: 61, label: 'Charcoal Trousers' },
    ],
    items: [
      fromPiece(0, 0, 'henly-oxblood-04'),
      fromPiece(4, 2, 'pleated-charcoal'),
    ],
  },
  {
    id: 'look-05',
    number: '05',
    title: 'Monochrome Studio Uniform',
    subtitle: 'Dropped-shoulder chalk tee anchored by carbon fleece.',
    modelImage: look5,
    hotspots: [
      { id: 'top', x: 50, y: 35, label: 'Boxy Tee' },
      { id: 'bottom', x: 50, y: 65, label: 'Carbon Sweatpants' },
    ],
    items: [
      fromPiece(1, 0, 'boxy-chalk-05'),
      fromPiece(3, 2, 'sweat-carbon'),
    ],
  },
];
