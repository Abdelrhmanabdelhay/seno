import cobaltSide from './photos/cobalt-side.webp';
import creamPoloSide from './photos/cream-polo-side.webp';
import creamPoloFront from './photos/cream-polo-front.webp';
import leatherSide from './photos/leather-side.webp';
import suedeSide from './photos/suede-side.webp';
import oliveSide from './photos/olive-side.webp';

export const C = {
  Cobalt: '#243c7a',
  Ivory: '#ebe3d5',
  Charcoal: '#332e2c',
  Espresso: '#46332c',
  Black: '#1b1a1a',
  Cognac: '#844b2c',
  Taupe: '#85786c',
  Sage: '#7c826b',
  Stone: '#c6bfb2',
};

export const P = [
  {
    name: 'Cobalt Knit Overshirt',
    subtitle: 'Fine-gauge merino wool',
    price: 145,
    type: 'knit',
    colors: ['Cobalt', 'Charcoal', 'Sage'],
    filters: ['', 'saturate(0.12) brightness(0.68) contrast(1.1)', 'hue-rotate(-135deg) saturate(0.32) brightness(1.08)'],
    side: [cobaltSide],
    photo: [],
    hookX: 50,
  },
  {
    name: 'Ivory Knit Polo',
    subtitle: 'Short-sleeve combed cotton',
    price: 110,
    type: 'polo',
    colors: ['Ivory', 'Sage', 'Charcoal'],
    filters: ['', 'sepia(0.34) hue-rotate(42deg) saturate(0.75) brightness(0.74)', 'saturate(0.15) brightness(0.34) contrast(1.22)'],
    side: [creamPoloSide],
    photo: [creamPoloFront],
    hookX: 49,
  },
  {
    name: 'Charcoal Leather Jacket',
    subtitle: 'Supple glazed calfskin',
    price: 320,
    type: 'jacket',
    colors: ['Charcoal', 'Espresso', 'Black'],
    filters: ['', 'sepia(0.28) saturate(1.25) brightness(0.95)', 'saturate(0.15) brightness(0.72) contrast(1.18)'],
    side: [leatherSide],
    photo: [],
    hookX: 49,
  },
  {
    name: 'Cognac Suede Overshirt',
    subtitle: 'Brushed Italian goat suede',
    price: 240,
    type: 'overshirt',
    colors: ['Cognac', 'Taupe', 'Charcoal'],
    filters: ['', 'saturate(0.35) brightness(1.08) contrast(0.96)', 'saturate(0.14) brightness(0.56) contrast(1.15)'],
    side: [suedeSide],
    photo: [],
    hookX: 50,
  },
  {
    name: 'Sage Knit Polo',
    subtitle: 'Long-sleeve lightweight merino',
    price: 125,
    type: 'knit',
    colors: ['Sage', 'Charcoal', 'Stone'],
    filters: ['', 'saturate(0.15) brightness(0.54) contrast(1.16)', 'saturate(0.22) brightness(1.26) contrast(0.94)'],
    side: [oliveSide],
    photo: [],
    hookX: 49,
  },
];
