export type Language = 'sr' | 'en';
export type Currency = 'RSD' | 'EUR';
export type MapMode = 'terrain' | 'city';
export type MapProvider = 'hybrid' | 'overpass' | 'overture';
export type ColorStyle = 'material' | 'natural';
export type FilamentColorCount = 1 | 2 | 3 | 4 | 5 | 6 | 7;
export type PrinterProfile = 'x2d' | 'p3c';
export type AdminExportFormat = '3mf' | 'x2d-layers' | 'stl' | 'pins-stl' | 'json';
export type UserRole = 'CUSTOMER' | 'OPERATOR' | 'ADMIN';
export type MarkerIconId = 'pin' | 'home' | 'heart' | 'star' | 'flag' | 'anchor';
export type MarkerMount = 'socket' | 'raised';

export interface MarkerSocketSpec {
  tier: 'small' | 'large';
  pegDiameterMm: number;
  holeDiameterMm: number;
  pegLengthMm: number;
}

export interface MapMarker {
  id: string;
  icon: MarkerIconId;
  lat: number;
  lng: number;
  color: string;
  sizeMm: number;
  heightMm: number;
  label?: string;
}

export type OrderStatus =
  | 'NEW'
  | 'CONFIRMED'
  | 'READY_FOR_FABRICATION'
  | 'IN_FABRICATION'
  | 'PACKED'
  | 'SHIPPED'
  | 'DELIVERED'
  | 'CANCELLED';

export interface AuthUser {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  createdAt: string;
}

export interface MapLayers {
  elevation: boolean;
  water: boolean;
  greenery: boolean;
  roads: boolean;
  buildings: boolean;
}

export interface GeoBounds {
  north: number;
  south: number;
  east: number;
  west: number;
}

export interface FrameSize {
  id: string;
  labelSr: string;
  labelEn: string;
  /** Outer wooden frame dimensions in mm */
  outerWidthMm: number;
  outerHeightMm: number;
  /** Inner 3D map insert dimensions in mm (display & frame proportions) */
  innerWidthMm: number;
  innerHeightMm: number;
  /** Frame border width in mm */
  borderMm: number;
  /** Frame depth in mm */
  depthMm: number;
  /** Base price in Serbian Dinars (RSD) */
  priceRsd: number;
  platesX?: number;
  platesY?: number;
  isCustom?: boolean;
}

export interface WoodFinish {
  id: string;
  nameSr: string;
  nameEn: string;
  hex: string;
  grainHex: string;
  priceDeltaRsd: number;
}

export interface ReliefMaterial {
  id: string;
  nameSr: string;
  nameEn: string;
  process: '3d-print' | 'cnc';
  hex: string;
  waterHex: string;
  roadHex: string;
  parkHex: string;
  roughness: number;
  priceDeltaRsd: number;
}

export interface MapPreset {
  id: string;
  nameSr: string;
  nameEn: string;
  subtitle: string;
  mode: MapMode;
  center: [number, number]; // [lat, lng]
  zoom: number;
}

export interface FabricationSettings {
  mode: MapMode;
  frameSizeId: string;
  woodFinishId: string;
  reliefMaterialId: string;
  /** Base plate thickness in mm */
  baseThicknessMm: number;
  /** Maximum relief height above base plate in mm */
  maxReliefHeightMm: number;
  /** Vertical exaggeration factor for terrain */
  exaggeration: number;
  /** Smoothing passes for terrain mesh (0-4) */
  smoothing: number;
  /** Building height scale for city mode */
  buildingScale: number;
  /** Custom plaque title */
  plaqueTitle: string;
  /** Custom plaque subtitle (e.g. coordinates or dedication) */
  plaqueSubtitle: string;
  /** Show wooden frame in 3D viewport */
  showFrame: boolean;
  /** Wireframe inspection mode */
  wireframe: boolean;
  /** Option A: unified layer toggles combining elevation + OSM city features */
  layers: MapLayers;
  /** Color mode: single filament/wood material vs natural/thematic painted preview */
  colorStyle: ColorStyle;
  /** When true, cut water areas through so a glossy backing layer sits beneath */
  waterCutout: boolean;
  /** Custom predefined POI icon markers placed on the map (max 5) */
  markers: MapMarker[];
  customPlatesX?: number;
  customPlatesY?: number;
  markerMount?: MarkerMount;
  mapProvider?: MapProvider;
  filamentColorCount: FilamentColorCount;
  baseColorHex: string;
  waterColorHex: string;
  roadColorHex: string;
  buildingColorHex: string;
  greeneryColorHex: string;
  detailsColorHex: string;
}

export interface Tier1PreviewLayer {
  vertexCount: number;
  positionsBase64: string;
  colorsBase64?: string;
}

export interface Tier1PreviewStats {
  previewTriangles: number;
  gridWidth: number;
  gridHeight: number;
  sourceLabel: string;
  buildingCount: number;
  roadCount: number;
  minElevM?: number;
  maxElevM?: number;
}

export interface Tier1PreviewResponse {
  tier: 1;
  openShell: true;
  unitBounds: {
    width: number;
    height: number;
    maxZ: number;
  };
  hasWaterCutout: boolean;
  waterCutoutCells: number;
  isFallback: boolean;
  estimatedPriceRsd: number;
  stats: Tier1PreviewStats;
  layers: {
    base: Tier1PreviewLayer;
    water: Tier1PreviewLayer;
    parks: Tier1PreviewLayer;
    details?: Tier1PreviewLayer;
    roads: Tier1PreviewLayer;
    buildings: Tier1PreviewLayer;
    markers?: Tier1PreviewLayer;
  };
}

export interface MapPreviewRequest {
  bounds: GeoBounds;
  mode: MapMode;
  frameSizeId: string;
  woodFinishId: string;
  reliefMaterialId: string;
  baseThicknessMm: number;
  maxReliefHeightMm: number;
  exaggeration: number;
  smoothing: number;
  buildingScale: number;
  plaqueTitle: string;
  plaqueSubtitle: string;
  layers: MapLayers;
  colorStyle: ColorStyle;
  waterCutout: boolean;
  markers?: MapMarker[];
  customPlatesX?: number;
  customPlatesY?: number;
  markerMount?: MarkerMount;
  mapProvider?: MapProvider;
  filamentColorCount?: FilamentColorCount;
  baseColorHex?: string;
  waterColorHex?: string;
  roadColorHex?: string;
  buildingColorHex?: string;
  greeneryColorHex?: string;
  detailsColorHex?: string;
}

export interface OrderItem {
  id: string;
  createdAt: string;
  title: string;
  subtitle: string;
  mode: MapMode | 'paint-by-numbers';
  frameSizeLabel: string;
  woodFinishLabel: string;
  materialLabel: string;
  bounds: GeoBounds;
  priceRsd: number;
  dimensionsMm: string;
  mapConfig?: MapPreviewRequest | Record<string, unknown>;
}

export interface AdminOrderItem {
  id: string;
  title: string;
  subtitle: string;
  mode: MapMode | 'paint-by-numbers';
  frameSizeLabel: string;
  woodFinishLabel: string;
  materialLabel: string;
  dimensionsMm: string;
  priceRsd: number;
  mapConfig?: MapPreviewRequest | Record<string, unknown>;
}

export interface OrderStatusEvent {
  id: string;
  fromStatus: OrderStatus | null;
  toStatus: OrderStatus;
  actorEmail: string;
  note: string;
  createdAt: string;
}

export interface AdminOrder {
  id: string;
  orderNumber: string;
  status: OrderStatus;
  userId: string | null;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  shippingAddress: string;
  customerNote: string;
  currency: Currency;
  totalRsd: number;
  trackingCode: string | null;
  createdAt: string;
  updatedAt: string;
  items: AdminOrderItem[];
  statusEvents: OrderStatusEvent[];
}

export type OrderCounts = Record<OrderStatus | 'ALL', number>;

export interface AdminStatusSummary {
  service: string;
  store: string;
  uptimeSec: number;
  counts: OrderCounts;
  jobPrepWorker: {
    status: string;
    note: string;
  };
}

export interface PrintabilityReport {
  isSupportFreeNonBridge: boolean;
  totalTriangles: number;
  minZMm: number;
  maxZMm: number;
  nonBridgeOverhangTriangles: number;
  bridgeOverhangTriangles: number;
  hasBridgeSpansOverCutout: boolean;
  warnings: string[];
}

export type PbnTier = 'express' | 'beginner' | 'advanced';
export type PbnStyle = 'natural' | 'graphite-noir' | 'cartoon' | 'artistic';
export type PbnOrientation = 'auto' | 'portrait' | 'landscape';
export type PbnFormatId =
  | 'a4-21x30'
  | 'square-30x30'
  | 'standard-30x40'
  | 'diptych-2x30x40'
  | 'triptych-3x30x40'
  | 'large-40x50'
  | 'large-50x70';
export type PbnFrameOption = 'stretched-only' | 'wooden-frame';

export interface PbnFormatConfigDto {
  id: PbnFormatId;
  labelSr: string;
  labelEn: string;
  badgeSr: string;
  badgeEn: string;
  descSr: string;
  descEn: string;
  panelWidthMm: number;
  panelHeightMm: number;
  panelCount: number;
  basePriceRsd: number;
  woodenFrameAddOnRsd: number;
  leadTimeSr: string;
  leadTimeEn: string;
  isOutsourcedLarge: boolean;
  recommendedTier: PbnTier;
}

export interface PbnPromoConfigDto {
  freeShippingThresholdRsd: number;
  standardShippingRsd: number;
  bundleMinItems: number;
  bundleDiscountPercent: number;
  pickupLocationSr: string;
  pickupLocationEn: string;
}

export interface PbnStyleMetaDto {
  id: PbnStyle;
  labelSr: string;
  labelEn: string;
  descSr: string;
  descEn: string;
}

export interface PbnPresetDto {
  id: string;
  titleSr: string;
  titleEn: string;
  descSr: string;
  descEn: string;
  recommendedTier: PbnTier;
  thumbnailDataUrl: string | null;
}

export interface PbnTierConfigDto {
  id: PbnTier;
  labelSr: string;
  labelEn: string;
  paintTimeSr: string;
  paintTimeEn: string;
  widthMm: number;
  heightMm: number;
  colorCount: number;
  defaultSpeckMm: number;
  brushes: string[];
  priceRsd: number;
  priceDeltaRsd: number;
}

export interface PbnPresetsResponse {
  presets: PbnPresetDto[];
  formats: Record<PbnFormatId, PbnFormatConfigDto>;
  tiers: Record<PbnTier, PbnTierConfigDto>;
  styles: PbnStyleMetaDto[];
  promo: PbnPromoConfigDto;
  paletteName: string;
}

export interface PbnPreviewPot {
  potNumber: number;
  bottleId: string;
  brandCode: string;
  nameEn: string;
  nameSr: string;
  hex: string;
  opacity: string;
  coatsHint: string;
  luminanceGroup: string;
  areaPercent: number;
  areaCm2: number;
  estimatedMl: number;
  pots3mlCount: number;
}

export interface PbnCropMetaDto {
  canPanX: boolean;
  canPanY: boolean;
  cropOffsetX: number;
  cropOffsetY: number;
  cropBoxNorm: { x: number; y: number; w: number; h: number };
}

export interface PbnPreviewResponse {
  formatId: PbnFormatId;
  frameOption: PbnFrameOption;
  panelCount: number;
  panelMm: { width: number; height: number };
  leadTimeSr: string;
  leadTimeEn: string;
  isOutsourcedLarge: boolean;
  effectiveOrientation: 'portrait' | 'landscape' | 'square';
  cropMeta: PbnCropMetaDto;
  fullSourcePreviewDataUrl: string;
  tier: PbnTier;
  style: PbnStyle;
  simplifyBackground: boolean;
  canvasMm: { width: number; height: number };
  estimatedPriceRsd: number;
  brushesIncluded: string[];
  sourceResolutionPx: { width: number; height: number; status: string };
  contrastSpanL: number;
  totalRegions: number;
  labeledRegions: number;
  skippedTinyRegions: number;
  mergedSpecks: number;
  deduplicatedOutlinePaths: number;
  originalPreviewDataUrl: string;
  paintedPreviewDataUrl: string;
  lineArtPreviewDataUrl: string;
  pots: PbnPreviewPot[];
}
