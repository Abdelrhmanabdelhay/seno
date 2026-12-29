import henlyFront from './photos/henly-front.png';
import henlySide from './photos/henly-side.png';
import oversizeFront from './photos/oversize-front.png';
import oversizeSide from './photos/oversize-side.png';
import slimFront from './photos/slim-front.png';
import slimSide from './photos/slim-side.png';

export const C = {
  Oxblood: '#5d1d24',
  Espresso: '#46312a',
  Charcoal: '#2d2b2c',
  Chalk: '#ebe7e1',
  Sand: '#cfc3b4',
  Slate: '#4a4e54',
  Midnight: '#1e2738',
  Onyx: '#1c1c1e',
  Forest: '#24362e',
};

export const P = [
  {
    id: 'henly',
    index: '01',
    name: 'Mercerized Knit Henley',
    subtitle: 'Three-button fine-gauge jersey',
    fabric: '16GG Combed Cotton · 240 GSM',
    fit: 'Tailored silhouette with tonal horn buttons',
    price: 135,
    colors: ['Oxblood', 'Espresso', 'Charcoal'],
    filters: [
      '',
      'sepia(0.32) hue-rotate(-8deg) saturate(0.72) brightness(0.76) contrast(1.06)',
      'saturate(0.14) brightness(0.72) contrast(1.12)',
    ],
    side: [henlySide],
    photo: [henlyFront],
    sideScale: 1,
    sideShiftX: -2.2,
    hookX: 50,
  },
  {
    id: 'oversize',
    index: '02',
    name: 'Heavyweight Boxy Tee',
    subtitle: 'Dropped-shoulder studio jersey',
    fabric: 'Organic Loopback Cotton · 310 GSM',
    fit: 'Relaxed architectural drape with wide rib collar',
    price: 95,
    colors: ['Chalk', 'Sand', 'Slate'],
    filters: [
      '',
      'sepia(0.24) saturate(0.68) brightness(0.92) contrast(1.02)',
      'brightness(0.46) saturate(0.18) contrast(1.14)',
    ],
    side: [oversizeSide],
    photo: [oversizeFront],
    sideScale: 0.885,
    sideShiftX: -2.2,
    hookX: 50,
  },
  {
    id: 'slim',
    index: '03',
    name: 'Fine-Gauge Knit Tee',
    subtitle: 'Seamless-ribbed merino blend',
    fabric: '18GG Extra-Fine Merino · 215 GSM',
    fit: 'Clean contoured shoulder with ribbed hem',
    price: 120,
    colors: ['Midnight', 'Onyx', 'Forest'],
    filters: [
      '',
      'saturate(0.12) brightness(0.72) contrast(1.14)',
      'hue-rotate(-52deg) saturate(0.72) brightness(0.94) contrast(1.06)',
    ],
    side: [slimSide],
    photo: [slimFront],
    sideScale: 0.885,
    sideShiftX: -2.4,
    hookX: 50,
  },
];
