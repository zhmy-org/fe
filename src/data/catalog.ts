import {
  FrameSize,
  FrameStyleOption,
  GeoBounds,
  MapPreset,
  MarkerSocketSpec,
  ReliefMaterial,
  WoodFinish,
} from '../types/map';

export const X2D_TILE_MM = 190;

const LEGACY_FRAME_ALIASES: Record<string, string> = {
  '20x20': '24x14',
  '24x15': '24x14',
  '30x30': '25x25',
  '30x40': '44x25',
  '54x30': '44x25',
  '40x50': '44x44',
  '54x54': '44x44',
};

export const FRAME_SIZES: FrameSize[] = [
  {
    id: '14x14',
    labelSr: '14.5 × 14.5 cm (Mini Sto XS)',
    labelEn: '14.5 × 14.5 cm (Mini Desk XS)',
    outerWidthMm: 145,
    outerHeightMm: 145,
    innerWidthMm: 95,
    innerHeightMm: 95,
    borderMm: 25,
    depthMm: 24,
    priceRsd: 2600,
    platesX: 1,
    platesY: 1,
  },
  {
    id: '24x14',
    labelSr: '24 × 14.5 cm (Sto S)',
    labelEn: '24 × 14.5 cm (Desk S)',
    outerWidthMm: 240,
    outerHeightMm: 145,
    innerWidthMm: 190,
    innerHeightMm: 95,
    borderMm: 25,
    depthMm: 26,
    priceRsd: 3900,
    platesX: 1,
    platesY: 1,
  },
  {
    id: '25x25',
    labelSr: '25 × 25 cm (X2D M)',
    labelEn: '25 × 25 cm (X2D M)',
    outerWidthMm: 250,
    outerHeightMm: 250,
    innerWidthMm: 190,
    innerHeightMm: 190,
    borderMm: 30,
    depthMm: 30,
    priceRsd: 7500,
    platesX: 1,
    platesY: 1,
  },
  {
    id: '44x25',
    labelSr: '44 × 25 cm (Panorama · 2 ploče)',
    labelEn: '44 × 25 cm (Panorama · 2 plates)',
    outerWidthMm: 440,
    outerHeightMm: 250,
    innerWidthMm: 380,
    innerHeightMm: 190,
    borderMm: 30,
    depthMm: 32,
    priceRsd: 13500,
    platesX: 2,
    platesY: 1,
  },
  {
    id: '44x44',
    labelSr: '44 × 44 cm (Galerija · 4 ploče)',
    labelEn: '44 × 44 cm (Gallery · 4 plates)',
    outerWidthMm: 440,
    outerHeightMm: 440,
    innerWidthMm: 380,
    innerHeightMm: 380,
    borderMm: 30,
    depthMm: 34,
    priceRsd: 24500,
    platesX: 2,
    platesY: 2,
  },
  {
    id: 'custom',
    labelSr: 'Prilagođeno (3×2 ploče)',
    labelEn: 'Custom (3×2 plates)',
    outerWidthMm: 630,
    outerHeightMm: 440,
    innerWidthMm: 570,
    innerHeightMm: 380,
    borderMm: 30,
    depthMm: 34,
    priceRsd: 39000,
    platesX: 3,
    platesY: 2,
    isCustom: true,
  },
];

function clampInt(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, Math.round(value)));
}

export function resolveFrameSize(
  id: string,
  customPlatesX?: number,
  customPlatesY?: number
): FrameSize {
  if (id === 'custom') {
    const cols = clampInt(customPlatesX ?? 3, 1, 8);
    const rows = clampInt(customPlatesY ?? 2, 1, 8);
    const innerWidthMm = cols * X2D_TILE_MM;
    const innerHeightMm = rows * X2D_TILE_MM;
    const plateCount = cols * rows;
    const borderMm = plateCount >= 9 ? 40 : 30;
    const outerWidthMm = innerWidthMm + borderMm * 2;
    const outerHeightMm = innerHeightMm + borderMm * 2;
    const depthMm = plateCount >= 9 ? 40 : 34;
    const priceRsd = plateCount * 6200 + 1800;
    const outerWcm = outerWidthMm / 10;
    const outerHcm = outerHeightMm / 10;
    return {
      id: 'custom',
      labelSr: `${outerWcm} × ${outerHcm} cm (${cols}×${rows} ploča)`,
      labelEn: `${outerWcm} × ${outerHcm} cm (${cols}×${rows} plates)`,
      outerWidthMm,
      outerHeightMm,
      innerWidthMm,
      innerHeightMm,
      borderMm,
      depthMm,
      priceRsd,
      platesX: cols,
      platesY: rows,
      isCustom: true,
    };
  }

  const normalizedId = LEGACY_FRAME_ALIASES[id] ?? id;
  return FRAME_SIZES.find((f) => f.id === normalizedId) ?? FRAME_SIZES[2];
}

export function getMarkerSocketSpec(frame: FrameSize): MarkerSocketSpec {
  if (Math.max(frame.innerWidthMm, frame.innerHeightMm) >= 360) {
    return {
      tier: 'large',
      pegDiameterMm: 4.0,
      holeDiameterMm: 4.35,
      pegLengthMm: 4.5,
    };
  }
  return {
    tier: 'small',
    pegDiameterMm: 3.0,
    holeDiameterMm: 3.35,
    pegLengthMm: 3.5,
  };
}

export function computeMaxCitySpanKm(frame: {
  innerWidthMm: number;
  innerHeightMm: number;
}): number {
  const longestMm = Math.max(frame.innerWidthMm, frame.innerHeightMm);
  // ~5.0 km per 190 mm X2D plate (~26 m/mm on a 0.4 mm nozzle), clamped to [2.8, 20.0] km
  const raw = (longestMm / 190) * 5.0;
  return Math.round(Math.min(20.0, Math.max(2.8, raw)) * 10) / 10;
}

export interface FilamentAccentColor {
  id: string;
  nameSr: string;
  nameEn: string;
  hex: string;
}

export const FILAMENT_ACCENT_COLORS: FilamentAccentColor[] = [
  { id: 'ivory', nameSr: 'Mat Slonovača', nameEn: 'Matte Ivory', hex: '#efeae0' },
  { id: 'sand', nameSr: 'Topli Pesak', nameEn: 'Warm Sand', hex: '#dfd2bc' },
  { id: 'stone', nameSr: 'Svetlo Siva', nameEn: 'Light Stone', hex: '#9ea4ac' },
  { id: 'slate', nameSr: 'Tamno Siva', nameEn: 'Slate Grey', hex: '#5e646c' },
  { id: 'charcoal', nameSr: 'Antracit', nameEn: 'Charcoal', hex: '#2c3035' },
  { id: 'sage', nameSr: 'Park Zelena', nameEn: 'Park Green', hex: '#5a8f54' },
  { id: 'pine', nameSr: 'Bor Zelena', nameEn: 'Pine Green', hex: '#395744' },
  { id: 'gold', nameSr: 'Zlatna', nameEn: 'Gold', hex: '#cfa247' },
  { id: 'terracotta', nameSr: 'Terakota', nameEn: 'Terracotta', hex: '#c85a32' },
  { id: 'bordeaux', nameSr: 'Bordo', nameEn: 'Bordeaux', hex: '#b53831' },
];

export const WATER_COLORS: FilamentAccentColor[] = [
  { id: 'adriatic', nameSr: 'Jadransko Plava', nameEn: 'Adriatic Blue', hex: '#1767a3' },
  { id: 'river', nameSr: 'Rečno Plava', nameEn: 'River Blue', hex: '#2a7ab8' },
  { id: 'navy', nameSr: 'Duboka Teget', nameEn: 'Deep Navy', hex: '#1c3c5c' },
  { id: 'teal', nameSr: 'Tirkizna', nameEn: 'Turquoise Teal', hex: '#1f8a8c' },
  { id: 'sky', nameSr: 'Svetlo Plava', nameEn: 'Sky Blue', hex: '#6baed6' },
  { id: 'dark-slate', nameSr: 'Tamni Škriljac', nameEn: 'Dark Slate', hex: '#2b3a44' },
  { id: 'oak-back', nameSr: 'Podloga Hrast', nameEn: 'Oak Backing', hex: '#b98d5c' },
];

export const NATURAL_COLOR_PRESET = {
  baseColorHex: '#efeae0',
  waterColorHex: '#1767a3',
  greeneryColorHex: '#5a8f54',
  roadColorHex: '#5e646c',
  buildingColorHex: '#9ea4ac',
  detailsColorHex: '#9ca49b',
} as const;

export const ROUTE_COLORS: FilamentAccentColor[] = [
  { id: 'crimson', nameSr: 'Crvena', nameEn: 'Crimson Red', hex: '#e11d48' },
  { id: 'orange', nameSr: 'Narandžasta', nameEn: 'Trail Orange', hex: '#ea580c' },
  { id: 'amber', nameSr: 'Ćilibar Zlatna', nameEn: 'Amber Gold', hex: '#d97706' },
  { id: 'emerald', nameSr: 'Smaragd Zelena', nameEn: 'Emerald', hex: '#16a34a' },
  { id: 'cobalt', nameSr: 'Kobalt Plava', nameEn: 'Cobalt Blue', hex: '#2563eb' },
  { id: 'violet', nameSr: 'Ljubičasta', nameEn: 'Violet', hex: '#7c3aed' },
];

export const FRAME_STYLES: FrameStyleOption[] = [
  {
    id: 'classic',
    nameSr: 'Klasični drveni',
    nameEn: 'Classic Wood',
    descSr: 'Standardni profil od masivnog drveta',
    descEn: 'Balanced solid-wood mitered bezel',
    isWood: true,
    borderScale: 1.0,
    depthScale: 1.0,
    priceDeltaRsd: 0,
  },
  {
    id: 'slim',
    nameSr: 'Tanki moderni',
    nameEn: 'Slim Modern',
    descSr: 'Uzak, minimalistički okvir',
    descEn: 'Minimal narrow wooden gallery edge',
    isWood: true,
    borderScale: 0.58,
    depthScale: 1.0,
    priceDeltaRsd: 0,
  },
  {
    id: 'shadowbox',
    nameSr: 'Duboki shadowbox',
    nameEn: 'Deep Shadowbox',
    descSr: 'Extra dubok ram za izražen reljef',
    descEn: 'Extra-deep display box for tall relief',
    isWood: true,
    borderScale: 0.92,
    depthScale: 1.5,
    priceDeltaRsd: 1500,
  },
  {
    id: 'matte-black',
    nameSr: 'Mat crni',
    nameEn: 'Matte Black',
    descSr: 'Satin crni galerijski završni sloj',
    descEn: 'Sleek satin charcoal gallery frame',
    isWood: false,
    solidHex: '#1e2022',
    borderScale: 0.85,
    depthScale: 1.0,
    priceDeltaRsd: 600,
  },
  {
    id: 'matte-white',
    nameSr: 'Mat beli',
    nameEn: 'Matte White',
    descSr: 'Čist beli skandinavski ram',
    descEn: 'Clean satin off-white Nordic frame',
    isWood: false,
    solidHex: '#f3f1ec',
    borderScale: 0.85,
    depthScale: 1.0,
    priceDeltaRsd: 600,
  },
];

export const WOOD_FINISHES: WoodFinish[] = [
  {
    id: 'oak',
    nameSr: 'Prirodni Hrast',
    nameEn: 'Natural Oak',
    hex: '#b98d5c',
    grainHex: '#946b3e',
    priceDeltaRsd: 0,
  },
  {
    id: 'walnut',
    nameSr: 'Tamni Orah',
    nameEn: 'Dark Walnut',
    hex: '#5d3e28',
    grainHex: '#3f2818',
    priceDeltaRsd: 1200,
  },
  {
    id: 'ash',
    nameSr: 'Svetli Jasen',
    nameEn: 'Nordic Ash',
    hex: '#d9c09c',
    grainHex: '#bca079',
    priceDeltaRsd: 400,
  },
  {
    id: 'charcoal',
    nameSr: 'Crni Paljeni Jasen',
    nameEn: 'Charcoal Stained Ash',
    hex: '#2b2a29',
    grainHex: '#1b1a19',
    priceDeltaRsd: 900,
  },
];

export const RELIEF_MATERIALS: ReliefMaterial[] = [
  {
    id: 'pla-ivory',
    nameSr: 'Mat Slonovača (3D PLA)',
    nameEn: 'Matte Ivory (3D PLA)',
    process: '3d-print',
    hex: '#efeae0',
    waterHex: '#7fa4b3',
    roadHex: '#d9d1c3',
    parkHex: '#9eb49a',
    roughness: 0.78,
    priceDeltaRsd: 0,
  },
  {
    id: 'pla-sand',
    nameSr: 'Topli Pesak (3D PLA)',
    nameEn: 'Warm Sand (3D PLA)',
    process: '3d-print',
    hex: '#dfd2bc',
    waterHex: '#6c95a6',
    roadHex: '#cbbba0',
    parkHex: '#8da685',
    roughness: 0.8,
    priceDeltaRsd: 0,
  },
  {
    id: 'pla-sage',
    nameSr: 'Šumska Žalfija (3D PLA)',
    nameEn: 'Forest Sage (3D PLA)',
    process: '3d-print',
    hex: '#4f6d5a',
    waterHex: '#2f4e5c',
    roadHex: '#6a8775',
    parkHex: '#3f5a49',
    roughness: 0.75,
    priceDeltaRsd: 300,
  },
  {
    id: 'pla-slate',
    nameSr: 'Antracit Kamen (3D PLA)',
    nameEn: 'Slate Charcoal (3D PLA)',
    process: '3d-print',
    hex: '#3b4046',
    waterHex: '#23303a',
    roadHex: '#525860',
    parkHex: '#35453d',
    roughness: 0.72,
    priceDeltaRsd: 300,
  },
];

export const MAP_PRESETS: MapPreset[] = [
  {
    id: 'tara',
    nameSr: 'Planina Tara',
    nameEn: 'Tara Mountain',
    subtitle: '43.91° N · 19.44° E',
    mode: 'terrain',
    center: [43.912, 19.445],
    zoom: 12,
  },
  {
    id: 'beograd',
    nameSr: 'Beograd — Kalemegdan',
    nameEn: 'Belgrade — Kalemegdan',
    subtitle: '44.82° N · 20.45° E',
    mode: 'city',
    center: [44.8206, 20.4535],
    zoom: 15,
  },
  {
    id: 'kopaonik',
    nameSr: 'Kopaonik',
    nameEn: 'Kopaonik Peak',
    subtitle: '43.28° N · 20.81° E',
    mode: 'terrain',
    center: [43.283, 20.812],
    zoom: 12,
  },
  {
    id: 'novi-sad',
    nameSr: 'Novi Sad — Centar',
    nameEn: 'Novi Sad — Old Town',
    subtitle: '45.25° N · 19.85° E',
    mode: 'city',
    center: [45.2548, 19.845],
    zoom: 15,
  },
  {
    id: 'uvac',
    nameSr: 'Kanjon Uvca',
    nameEn: 'Uvac Meanders',
    subtitle: '43.36° N · 19.96° E',
    mode: 'terrain',
    center: [43.356, 19.965],
    zoom: 13,
  },
  {
    id: 'durmitor',
    nameSr: 'Durmitor',
    nameEn: 'Durmitor Massif',
    subtitle: '43.13° N · 19.04° E',
    mode: 'terrain',
    center: [43.132, 19.042],
    zoom: 12,
  },
];

export interface WorkshopCategory {
  id: string;
  status: 'active' | 'soon';
  titleSr: string;
  titleEn: string;
  descSr: string;
  descEn: string;
  tagSr: string;
  tagEn: string;
  accent: string;
}

export const WORKSHOP_CATEGORIES: WorkshopCategory[] = [
  {
    id: 'maps',
    status: 'active',
    titleSr: '3D Mape u Drvenim Ramovima',
    titleEn: 'Framed 3D Printed Maps',
    descSr: 'Topografski reljefi i gradske mape po tvojoj želji, u ramovima od masivnog hrasta, oraha ili jasena.',
    descEn: 'Custom topographic reliefs and city street maps set inside hand-finished solid oak, walnut, or ash frames.',
    tagSr: 'Konfigurator aktivan',
    tagEn: 'Studio Live',
    accent: '#2d4739',
  },
  {
    id: 'toys',
    status: 'soon',
    titleSr: 'Drvene i 3D Edukativne Igračke',
    titleEn: 'Wooden & 3D Printed Toys',
    descSr: 'Slagalice, zupčanici, taktilne igračke i figurice bezbedne za decu — spoj prirodnog drveta i 3D štampe.',
    descEn: 'Child-safe puzzles, mechanical gears, sensory blocks, and figurines blending natural wood with 3D printing.',
    tagSr: 'U pripremi',
    tagEn: 'Next Release',
    accent: '#c06c45',
  },
  {
    id: 'prints',
    status: 'soon',
    titleSr: '3D Štampa po Meri',
    titleEn: 'Custom 3D Prints & Decor',
    descSr: 'Lampe, držači, organizatori za radni sto i personalizovani pokloni štampani u mat i drvenim filamentima.',
    descEn: 'Ambient lamps, desk organizers, architectural planters, and personalized gifts in matte & wood-filled PLA.',
    tagSr: 'U pripremi',
    tagEn: 'Next Release',
    accent: '#5d6b56',
  },
  {
    id: 'furniture',
    status: 'soon',
    titleSr: 'Dečiji Nameštaj po Meri',
    titleEn: 'Custom Kids Furniture',
    descSr: 'Montesori police, tornjevi za učenje, stolovi i stolice od špera i punog drveta sa CNC zaobljenim ivicama.',
    descEn: 'Montessori bookshelves, learning towers, desks, and chairs CNC-milled from birch ply and solid wood.',
    tagSr: 'U pripremi',
    tagEn: 'Next Release',
    accent: '#8a623c',
  },
];

export type ShowcaseCityId =
  | 'tokyo'
  | 'new-york'
  | 'paris'
  | 'rio'
  | 'sydney'
  | 'cairo';

export interface FrameShowcaseCity {
  frameSizeId: string;
  cityId: ShowcaseCityId;
  nameSr: string;
  nameEn: string;
  continentSr: string;
  continentEn: string;
  plaqueTitle: string;
  plaqueSubtitle: string;
  lat: number;
  lng: number;
}

export const FRAME_SHOWCASE_CITIES: Record<string, FrameShowcaseCity> = {
  '14x14': {
    frameSizeId: '14x14',
    cityId: 'tokyo',
    nameSr: 'Tokio',
    nameEn: 'Tokyo',
    continentSr: 'Azija',
    continentEn: 'Asia',
    plaqueTitle: 'TOKYO — MINATO',
    plaqueSubtitle: '35.66° N · 139.75° E',
    lat: 35.6586,
    lng: 139.7454,
  },
  '24x14': {
    frameSizeId: '24x14',
    cityId: 'new-york',
    nameSr: 'Njujork',
    nameEn: 'New York',
    continentSr: 'Severna Amerika',
    continentEn: 'North America',
    plaqueTitle: 'NEW YORK — MANHATTAN',
    plaqueSubtitle: '40.75° N · 73.99° W',
    lat: 40.7484,
    lng: -73.9857,
  },
  '25x25': {
    frameSizeId: '25x25',
    cityId: 'paris',
    nameSr: 'Pariz',
    nameEn: 'Paris',
    continentSr: 'Evropa',
    continentEn: 'Europe',
    plaqueTitle: 'PARIS — TOUR EIFFEL',
    plaqueSubtitle: '48.86° N · 2.29° E',
    lat: 48.8584,
    lng: 2.2945,
  },
  '44x25': {
    frameSizeId: '44x25',
    cityId: 'rio',
    nameSr: 'Rio',
    nameEn: 'Rio de Janeiro',
    continentSr: 'Južna Amerika',
    continentEn: 'South America',
    plaqueTitle: 'RIO DE JANEIRO',
    plaqueSubtitle: '22.95° S · 43.18° W',
    lat: -22.9519,
    lng: -43.176,
  },
  '44x44': {
    frameSizeId: '44x44',
    cityId: 'sydney',
    nameSr: 'Sidnej',
    nameEn: 'Sydney',
    continentSr: 'Okeanija',
    continentEn: 'Oceania',
    plaqueTitle: 'SYDNEY HARBOUR',
    plaqueSubtitle: '33.86° S · 151.22° E',
    lat: -33.8568,
    lng: 151.2153,
  },
  custom: {
    frameSizeId: 'custom',
    cityId: 'cairo',
    nameSr: 'Kairo',
    nameEn: 'Cairo',
    continentSr: 'Afrika',
    continentEn: 'Africa',
    plaqueTitle: 'CAIRO — NILE & GEZIRA',
    plaqueSubtitle: '30.05° N · 31.22° E',
    lat: 30.0459,
    lng: 31.2243,
  },
};

export function getShowcaseCityForFrame(frameSizeId: string): FrameShowcaseCity {
  return FRAME_SHOWCASE_CITIES[frameSizeId] ?? FRAME_SHOWCASE_CITIES['25x25'];
}

export function buildShowcaseBounds(frame: FrameSize): GeoBounds {
  const city = getShowcaseCityForFrame(frame.id);
  const aspect = frame.innerWidthMm / Math.max(1, frame.innerHeightMm);
  const maxSpanKm = Math.min(
    2.6,
    Math.max(1.1, Math.max(frame.innerWidthMm, frame.innerHeightMm) / 140)
  );
  const widthKm = aspect >= 1 ? maxSpanKm : maxSpanKm * aspect;
  const heightKm = aspect >= 1 ? maxSpanKm / aspect : maxSpanKm;

  const kmPerDegLat = 111.32;
  const kmPerDegLng = Math.max(20, 111.32 * Math.cos((city.lat * Math.PI) / 180));

  const halfLat = heightKm / 2 / kmPerDegLat;
  const halfLng = widthKm / 2 / kmPerDegLng;

  return {
    north: city.lat + halfLat,
    south: city.lat - halfLat,
    east: city.lng + halfLng,
    west: city.lng - halfLng,
  };
}
