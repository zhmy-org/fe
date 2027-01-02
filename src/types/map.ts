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
export type StudioTab = 'area' | 'map' | 'frame';
export type FrameStyleId = 'classic' | 'slim' | 'shadowbox' | 'matte-black' | 'matte-white';
export type EngravingStyle = 'bezel-bottom' | 'plaque-brass' | 'plaque-wood' | 'none';
export type EngravingFont = 'modern' | 'serif' | 'mono';

export interface FrameStyleOption {
  id: FrameStyleId;
  nameSr: string;
  nameEn: string;
  descSr: string;
  descEn: string;
  isWood: boolean;
  solidHex?: string;
  borderScale: number;
  depthScale: number;
  priceDeltaRsd: number;
}

export interface MapRoutePoint {
  lat: number;
  lng: number;
}

export interface MapRoute {
  points: MapRoutePoint[];
  color: string;
  widthMm: number;
  heightMm: number;
  label?: string;
}

export interface RouteDraftState {
  fullPoints: MapRoutePoint[];
  trimStartPct: number;
  trimEndPct: number;
  color: string;
  widthMm: number;
  heightMm: number;
  enabled: boolean;
  label?: string;
  distanceKm: number;
}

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
  frameStyleId: FrameStyleId;
  engravingStyle: EngravingStyle;
  engravingFont: EngravingFont;
  route?: MapRoute;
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
    route?: Tier1PreviewLayer;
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
  frameStyleId?: FrameStyleId;
  engravingStyle?: EngravingStyle;
  engravingFont?: EngravingFont;
  route?: MapRoute;
}

export interface OrderItem {
  id: string;
  createdAt: string;
  title: string;
  subtitle: string;
  mode: MapMode;
  frameSizeLabel: string;
  woodFinishLabel: string;
  materialLabel: string;
  bounds: GeoBounds;
  priceRsd: number;
  dimensionsMm: string;
  mapConfig: MapPreviewRequest;
}

export interface AdminOrderItem {
  id: string;
  title: string;
  subtitle: string;
  mode: MapMode;
  frameSizeLabel: string;
  woodFinishLabel: string;
  materialLabel: string;
  dimensionsMm: string;
  priceRsd: number;
  mapConfig: MapPreviewRequest;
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
