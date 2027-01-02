import { useCallback, useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import {
  Anchor,
  Bike,
  Car,
  Crosshair,
  Flag,
  Footprints,
  Heart,
  Home,
  Loader2,
  MapPin,
  Maximize2,
  Navigation,
  Route as RouteIcon,
  Search,
  Sparkles,
  Star,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import {
  Currency,
  FabricationSettings,
  FrameSize,
  GeoBounds,
  Language,
  MapMarker,
  MapMode,
  MapPreset,
  MarkerIconId,
  RouteDraftState,
} from '../types/map';
import { Dictionary, formatPrice } from '../i18n/translations';
import {
  FRAME_SIZES,
  MAP_PRESETS,
  ROUTE_COLORS,
  computeMaxCitySpanKm,
  getShowcaseCityForFrame,
  resolveFrameSize,
} from '../data/catalog';
import { FrameSizeThumb } from './FrameSizeThumb';
import {
  computeBoundsDimensionsKm,
  formatCoordinates,
  GeocodeResult,
  searchPlace,
} from '../services/geocoder';
import { fetchRouteApi } from '../services/api';
import {
  computePolylineDistanceKm,
  parseGpxPoints,
  sliceRouteByPercent,
} from '../services/gpxParser';

const TERRAIN_MIN_ZOOM = 2;
const MAX_MARKERS = 5;

type AreaSubMode = 'area' | 'address' | 'pins' | 'route';
type TravelProfile = 'walking' | 'cycling' | 'driving';

const MARKER_ICONS: Array<{ id: MarkerIconId; label: string; symbol: string }> = [
  { id: 'pin', label: 'Pin', symbol: '📍' },
  { id: 'home', label: 'Home', symbol: '⌂' },
  { id: 'heart', label: 'Heart', symbol: '♥' },
  { id: 'star', label: 'Star', symbol: '★' },
  { id: 'flag', label: 'Flag', symbol: '⚑' },
  { id: 'anchor', label: 'Anchor', symbol: '⚓' },
];

const MARKER_COLORS = ['#c83e37', '#d97706', '#1e5aa8', '#15803d', '#1f2328', '#d4a017'];

function MarkerIconGlyph({ id, size = 14 }: { id: MarkerIconId; size?: number }) {
  switch (id) {
    case 'home':
      return <Home size={size} />;
    case 'heart':
      return <Heart size={size} />;
    case 'star':
      return <Star size={size} />;
    case 'flag':
      return <Flag size={size} />;
    case 'anchor':
      return <Anchor size={size} />;
    default:
      return <MapPin size={size} />;
  }
}

function computeCityMinZoom(
  map: L.Map,
  box: HTMLDivElement,
  maxCitySpanKm: number
): number {
  const bRect = box.getBoundingClientRect();
  const maxSidePx = Math.max(bRect.width, bRect.height);
  if (maxSidePx <= 0) return 14;
  const latRad = (map.getCenter().lat * Math.PI) / 180;
  const cosLat = Math.max(0.15, Math.cos(latRad));
  const needed = (maxSidePx * 156.54303392 * cosLat) / Math.max(0.5, maxCitySpanKm);
  return Math.min(
    18,
    Math.max(TERRAIN_MIN_ZOOM, Math.ceil(Math.log2(Math.max(1, needed))))
  );
}

interface MapSelectorProps {
  lang: Language;
  currency: Currency;
  t: Dictionary;
  isVisible: boolean;
  mode: MapMode;
  enforceCityLimit: boolean;
  frame: FrameSize;
  frameSizeId: string;
  customPlatesX?: number;
  customPlatesY?: number;
  isGenerating: boolean;
  markers: MapMarker[];
  routeDraft: RouteDraftState | null;
  onRouteDraftChange: (next: RouteDraftState | null) => void;
  onSettingsChange: (patch: Partial<FabricationSettings>) => void;
  onMarkersChange: (markers: MapMarker[]) => void;
  onBoundsChange: (bounds: GeoBounds) => void;
  onSelectPreset: (preset: MapPreset) => void;
  onPlacePicked: (title: string, subtitle: string) => void;
  onGenerateAndView: () => void;
  onBackToFrame?: () => void;
}

export function MapSelector({
  lang,
  currency,
  t,
  isVisible,
  mode,
  enforceCityLimit,
  frame,
  frameSizeId,
  customPlatesX,
  customPlatesY,
  isGenerating,
  markers,
  routeDraft,
  onRouteDraftChange,
  onSettingsChange,
  onMarkersChange,
  onBoundsChange,
  onSelectPreset,
  onPlacePicked,
  onGenerateAndView,
  onBackToFrame,
}: MapSelectorProps) {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const frameBoxRef = useRef<HTMLDivElement | null>(null);
  const markerLayerRef = useRef<L.LayerGroup | null>(null);
  const routeLayerRef = useRef<L.LayerGroup | null>(null);
  const gpxInputRef = useRef<HTMLInputElement | null>(null);
  const maxCitySpanKm = computeMaxCitySpanKm(frame);
  const maxCitySpanKmRef = useRef<number>(maxCitySpanKm);
  maxCitySpanKmRef.current = maxCitySpanKm;
  const enforceLimitRef = useRef<boolean>(enforceCityLimit);
  enforceLimitRef.current = enforceCityLimit;

  const zoomHintTimerRef = useRef<number | null>(null);
  const [stageSize, setStageSize] = useState<{ w: number; h: number }>({ w: 0, h: 0 });
  const [showZoomHint, setShowZoomHint] = useState(false);
  const [subMode, setSubMode] = useState<AreaSubMode>('area');
  const [query, setQuery] = useState('');
  const [searching, setSearching] = useState(false);
  const [results, setResults] = useState<GeocodeResult[]>([]);
  const [autoPinOnAddress, setAutoPinOnAddress] = useState(true);
  const [currentBounds, setCurrentBounds] = useState<GeoBounds | null>(null);
  const [activePresetId, setActivePresetId] = useState<string>('beograd');
  const [selectedIcon, setSelectedIcon] = useState<MarkerIconId>('pin');
  const [selectedColor, setSelectedColor] = useState<string>(MARKER_COLORS[0]);
  const [placingMarker, setPlacingMarker] = useState(false);

  // Route controls state
  const [routeFromQuery, setRouteFromQuery] = useState('');
  const [routeToQuery, setRouteToQuery] = useState('');
  const [routeFromPoint, setRouteFromPoint] = useState<GeocodeResult | null>(null);
  const [routeToPoint, setRouteToPoint] = useState<GeocodeResult | null>(null);
  const [routeFromResults, setRouteFromResults] = useState<GeocodeResult[]>([]);
  const [routeToResults, setRouteToResults] = useState<GeocodeResult[]>([]);
  const [routeProfile, setRouteProfile] = useState<TravelProfile>('walking');
  const [routingBusy, setRoutingBusy] = useState(false);
  const [routeError, setRouteError] = useState<string | null>(null);

  const placingRef = useRef(placingMarker);
  const iconRef = useRef(selectedIcon);
  const colorRef = useRef(selectedColor);
  const markersRef = useRef(markers);
  const onMarkersChangeRef = useRef(onMarkersChange);
  placingRef.current = placingMarker;
  iconRef.current = selectedIcon;
  colorRef.current = selectedColor;
  markersRef.current = markers;
  onMarkersChangeRef.current = onMarkersChange;

  const aspectRatio = frame.innerWidthMm / frame.innerHeightMm;

  let boxDims: { w: number; h: number } | null = null;
  if (stageSize.w > 0 && stageSize.h > 0) {
    const padX = Math.max(56, Math.round(stageSize.w * 0.11));
    const padY = Math.max(44, Math.round(stageSize.h * 0.11));
    const maxW = Math.max(100, stageSize.w - padX * 2);
    const maxH = Math.max(100, stageSize.h - padY * 2);
    let boxW = maxW;
    let boxH = boxW / aspectRatio;
    if (boxH > maxH) {
      boxH = maxH;
      boxW = boxH * aspectRatio;
    }
    boxDims = {
      w: Math.max(60, Math.round(boxW)),
      h: Math.max(60, Math.round(boxH)),
    };
  }

  const boxW = boxDims?.w ?? 0;
  const boxH = boxDims?.h ?? 0;

  const boxStyle: React.CSSProperties = boxDims
    ? {
        width: `${boxDims.w}px`,
        height: `${boxDims.h}px`,
      }
    : {
        width: '55%',
        height: '55%',
      };

  const syncCityZoomLimit = useCallback((animate = false) => {
    const map = mapRef.current;
    const box = frameBoxRef.current;
    if (!map || !box) return;

    if (enforceLimitRef.current) {
      const nextMinZoom = computeCityMinZoom(map, box, maxCitySpanKmRef.current);
      if (map.getMinZoom() !== nextMinZoom) {
        map.setMinZoom(nextMinZoom);
      }
      if (map.getZoom() < nextMinZoom) {
        map.setZoom(nextMinZoom, { animate });
      }
    } else if (map.getMinZoom() !== TERRAIN_MIN_ZOOM) {
      map.setMinZoom(TERRAIN_MIN_ZOOM);
    }
  }, []);

  const computeSelectionBounds = useCallback(() => {
    const map = mapRef.current;
    const container = mapContainerRef.current;
    const box = frameBoxRef.current;
    if (!map || !container || !box) return;

    syncCityZoomLimit(false);

    const cRect = container.getBoundingClientRect();
    const bRect = box.getBoundingClientRect();
    if (cRect.width === 0 || bRect.width === 0) return;

    const nw = map.containerPointToLatLng(
      L.point(bRect.left - cRect.left, bRect.top - cRect.top)
    );
    const se = map.containerPointToLatLng(
      L.point(bRect.right - cRect.left, bRect.bottom - cRect.top)
    );

    const bounds: GeoBounds = {
      north: nw.lat,
      west: nw.lng,
      south: se.lat,
      east: se.lng,
    };
    setCurrentBounds(bounds);
    onBoundsChange(bounds);
  }, [onBoundsChange, syncCityZoomLimit]);

  // Initialize Leaflet map once
  useEffect(() => {
    const mapContainer = mapContainerRef.current;
    if (!mapContainer || mapRef.current) return;

    const initial = MAP_PRESETS.find((p) => p.id === 'beograd') ?? MAP_PRESETS[0];
    const map = L.map(mapContainer, {
      center: initial.center,
      zoom: initial.zoom,
      zoomControl: true,
      scrollWheelZoom: false,
      attributionControl: true,
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 18,
      attribution: '&copy; OpenStreetMap contributors',
    }).addTo(map);

    mapRef.current = map;
    routeLayerRef.current = L.layerGroup().addTo(map);
    markerLayerRef.current = L.layerGroup().addTo(map);
    map.on('moveend zoomend resize', computeSelectionBounds);
    map.on('click', (ev: L.LeafletMouseEvent) => {
      if (!placingRef.current) return;
      if (markersRef.current.length >= MAX_MARKERS) {
        setPlacingMarker(false);
        return;
      }
      const next: MapMarker = {
        id: `m-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
        icon: iconRef.current,
        lat: Number(ev.latlng.lat.toFixed(6)),
        lng: Number(ev.latlng.lng.toFixed(6)),
        color: colorRef.current,
        sizeMm: 14,
        heightMm: 4.5,
      };
      onMarkersChangeRef.current([...markersRef.current, next]);
      setPlacingMarker(false);
    });

    // Separate page scroll from map zoom: Ctrl/Cmd + wheel or trackpad pinch zooms map;
    // plain wheel / two-finger scroll scrolls the page naturally with a brief hint.
    let wheelAccum = 0;
    let wheelResetTimer: number | null = null;
    let lastZoomAt = 0;

    const handleWheel = (ev: WheelEvent) => {
      if (ev.ctrlKey || ev.metaKey) {
        ev.preventDefault();
        ev.stopPropagation();
        if (zoomHintTimerRef.current !== null) {
          window.clearTimeout(zoomHintTimerRef.current);
          zoomHintTimerRef.current = null;
        }
        setShowZoomHint(false);

        const dy =
          ev.deltaMode === 1
            ? ev.deltaY * 40
            : ev.deltaMode === 2
              ? ev.deltaY * 300
              : ev.deltaY;
        wheelAccum += dy;

        if (wheelResetTimer !== null) window.clearTimeout(wheelResetTimer);
        wheelResetTimer = window.setTimeout(() => {
          wheelAccum = 0;
          wheelResetTimer = null;
        }, 240);

        const now = Date.now();
        if (Math.abs(wheelAccum) >= 40 && now - lastZoomAt >= 140) {
          const delta = wheelAccum < 0 ? 1 : -1;
          const nextZoom = Math.min(
            map.getMaxZoom(),
            Math.max(map.getMinZoom(), map.getZoom() + delta)
          );
          if (nextZoom !== map.getZoom()) {
            map.setZoomAround(map.mouseEventToLatLng(ev), nextZoom, { animate: true });
          }
          wheelAccum = 0;
          lastZoomAt = now;
        }
      } else {
        setShowZoomHint(true);
        if (zoomHintTimerRef.current !== null) {
          window.clearTimeout(zoomHintTimerRef.current);
        }
        zoomHintTimerRef.current = window.setTimeout(() => {
          setShowZoomHint(false);
          zoomHintTimerRef.current = null;
        }, 1800);
      }
    };

    mapContainer.addEventListener('wheel', handleWheel, { passive: false });

    window.setTimeout(() => {
      map.invalidateSize();
      computeSelectionBounds();
    }, 120);

    return () => {
      mapContainer.removeEventListener('wheel', handleWheel);
      if (wheelResetTimer !== null) window.clearTimeout(wheelResetTimer);
      if (zoomHintTimerRef.current !== null) {
        window.clearTimeout(zoomHintTimerRef.current);
        zoomHintTimerRef.current = null;
      }
      map.off('moveend zoomend resize', computeSelectionBounds);
      map.remove();
      mapRef.current = null;
      markerLayerRef.current = null;
      routeLayerRef.current = null;
    };
  }, [computeSelectionBounds]);

  // Measure the Leaflet stage so the aspect-locked viewfinder always fits inside it
  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;

    const measure = () => {
      const w = Math.round(el.clientWidth);
      const h = Math.round(el.clientHeight);
      if (w > 0 && h > 0) {
        setStageSize((prev) => (prev.w === w && prev.h === h ? prev : { w, h }));
      }
    };

    measure();

    if (typeof ResizeObserver === 'undefined') {
      window.addEventListener('resize', measure);
      return () => window.removeEventListener('resize', measure);
    }

    const observer = new ResizeObserver((entries) => {
      const entry = entries[0];
      const w = Math.round(entry ? entry.contentRect.width : el.clientWidth);
      const h = Math.round(entry ? entry.contentRect.height : el.clientHeight);
      if (w > 0 && h > 0) {
        setStageSize((prev) => (prev.w === w && prev.h === h ? prev : { w, h }));
      }
    });

    observer.observe(el);
    return () => observer.disconnect();
  }, [isVisible]);

  // Keep Leaflet tile grid sized cleanly whenever the stage dimensions change
  useEffect(() => {
    if (stageSize.w === 0 || stageSize.h === 0) return;
    mapRef.current?.invalidateSize({ animate: false });
  }, [stageSize.w, stageSize.h]);

  // Invalidate Leaflet container size whenever Tab 1 becomes visible again
  useEffect(() => {
    if (!isVisible) return;
    const timer = window.setTimeout(() => {
      mapRef.current?.invalidateSize();
      computeSelectionBounds();
    }, 60);
    return () => window.clearTimeout(timer);
  }, [isVisible, computeSelectionBounds]);

  // Sync draggable POI markers onto the 2D Leaflet map
  useEffect(() => {
    const group = markerLayerRef.current;
    if (!group) return;
    group.clearLayers();
    markers.forEach((m) => {
      const meta = MARKER_ICONS.find((ic) => ic.id === m.icon) ?? MARKER_ICONS[0];
      const divIcon = L.divIcon({
        className: 'poi-leaflet-icon',
        html: `<span style="background:${m.color}">${meta.symbol}</span>`,
        iconSize: [28, 28],
        iconAnchor: [14, 14],
      });
      const lm = L.marker([m.lat, m.lng], {
        draggable: true,
        icon: divIcon,
        title: `${meta.label} (${m.lat.toFixed(4)}, ${m.lng.toFixed(4)})`,
      });
      lm.on('dragend', () => {
        const pos = lm.getLatLng();
        onMarkersChangeRef.current(
          markersRef.current.map((item) =>
            item.id === m.id
              ? {
                  ...item,
                  lat: Number(pos.lat.toFixed(6)),
                  lng: Number(pos.lng.toFixed(6)),
                }
              : item
          )
        );
      });
      lm.addTo(group);
    });
  }, [markers]);

  // Sync route + trimmed active segment polyline onto Leaflet map
  useEffect(() => {
    const group = routeLayerRef.current;
    if (!group) return;
    group.clearLayers();
    if (!routeDraft || routeDraft.fullPoints.length < 2) return;

    const fullLatLngs: L.LatLngExpression[] = routeDraft.fullPoints.map((p) => [p.lat, p.lng]);
    L.polyline(fullLatLngs, {
      color: routeDraft.color,
      weight: 3,
      opacity: 0.35,
      dashArray: '7 7',
    }).addTo(group);

    const activePts = sliceRouteByPercent(
      routeDraft.fullPoints,
      routeDraft.trimStartPct,
      routeDraft.trimEndPct
    );
    if (activePts.length >= 2) {
      L.polyline(
        activePts.map((p) => [p.lat, p.lng] as L.LatLngExpression),
        {
          color: routeDraft.color,
          weight: 5,
          opacity: 0.92,
        }
      ).addTo(group);

      const start = activePts[0];
      const end = activePts[activePts.length - 1];
      L.circleMarker([start.lat, start.lng], {
        radius: 6,
        color: '#ffffff',
        weight: 2,
        fillColor: '#16a34a',
        fillOpacity: 1,
      }).addTo(group);
      L.circleMarker([end.lat, end.lng], {
        radius: 6,
        color: '#ffffff',
        weight: 2,
        fillColor: '#dc2626',
        fillOpacity: 1,
      }).addTo(group);
    }
  }, [routeDraft]);

  const handlePlaceAtCenter = () => {
    const map = mapRef.current;
    if (!map || markers.length >= MAX_MARKERS) return;
    const c = map.getCenter();
    const next: MapMarker = {
      id: `m-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
      icon: selectedIcon,
      lat: Number(c.lat.toFixed(6)),
      lng: Number(c.lng.toFixed(6)),
      color: selectedColor,
      sizeMm: 14,
      heightMm: 4.5,
    };
    onMarkersChange([...markers, next]);
  };

  const handleRemoveMarker = (id: string) => {
    onMarkersChange(markers.filter((m) => m.id !== id));
  };

  // Recompute selection bounds and enforce city zoom limit whenever enforceCityLimit, maxCitySpanKm, or frame aspect ratio changes
  useEffect(() => {
    const id = window.setTimeout(() => {
      syncCityZoomLimit(true);
      computeSelectionBounds();
    }, 60);
    return () => window.clearTimeout(id);
  }, [enforceCityLimit, aspectRatio, maxCitySpanKm, syncCityZoomLimit, computeSelectionBounds]);

  // Recompute selection bounds cleanly once pixel viewfinder dimensions update
  useEffect(() => {
    if (boxW === 0 || boxH === 0) return;
    const raf = window.requestAnimationFrame(() => {
      syncCityZoomLimit(false);
      computeSelectionBounds();
    });
    return () => window.cancelAnimationFrame(raf);
  }, [boxW, boxH, syncCityZoomLimit, computeSelectionBounds]);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;
    setSearching(true);
    try {
      const found = await searchPlace(query);
      setResults(found);
      if (found.length === 1) {
        pickResult(found[0], subMode === 'address');
      }
    } catch {
      setResults([]);
    } finally {
      setSearching(false);
    }
  };

  const pickResult = (res: GeocodeResult, isExactAddress = false) => {
    const map = mapRef.current;
    if (map) {
      const box = frameBoxRef.current;
      const targetZoom = isExactAddress
        ? 16
        : enforceLimitRef.current
          ? box
            ? Math.max(15, computeCityMinZoom(map, box, maxCitySpanKmRef.current))
            : 15
          : mode === 'city'
            ? 14
            : 12;
      map.setView([res.lat, res.lng], targetZoom, {
        animate: true,
      });
    }
    if (isExactAddress && autoPinOnAddress && markersRef.current.length < MAX_MARKERS) {
      const pin: MapMarker = {
        id: `m-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
        icon: selectedIcon,
        lat: Number(res.lat.toFixed(6)),
        lng: Number(res.lng.toFixed(6)),
        color: selectedColor,
        sizeMm: 14,
        heightMm: 4.5,
        label: res.shortName,
      };
      onMarkersChangeRef.current([...markersRef.current, pin]);
    }
    onPlacePicked(
      res.shortName.toUpperCase(),
      formatCoordinates(res.lat, res.lng)
    );
    setResults([]);
    setActivePresetId('');
  };

  const handlePresetClick = (preset: MapPreset) => {
    setActivePresetId(preset.id);
    onSelectPreset(preset);
    const map = mapRef.current;
    if (map) {
      map.setView(preset.center, preset.zoom, { animate: true });
    }
  };

  const fitMapToPoints = (pts: Array<{ lat: number; lng: number }>) => {
    const map = mapRef.current;
    if (!map || pts.length < 2) return;
    const latLngs = pts.map((p) => L.latLng(p.lat, p.lng));
    const bounds = L.latLngBounds(latLngs);
    const padX =
      boxW > 0 && stageSize.w > 0
        ? Math.max(70, Math.round((stageSize.w - boxW) / 2) + 20)
        : 70;
    const padY =
      boxH > 0 && stageSize.h > 0
        ? Math.max(60, Math.round((stageSize.h - boxH) / 2) + 20)
        : 70;
    map.fitBounds(bounds, { padding: [padX, padY], maxZoom: 17, animate: true });
  };

  const handleSearchRouteEnd = async (which: 'from' | 'to') => {
    const q = (which === 'from' ? routeFromQuery : routeToQuery).trim();
    if (!q) return;
    setRouteError(null);
    try {
      const found = await searchPlace(q);
      if (which === 'from') {
        setRouteFromResults(found);
        if (found.length === 1) {
          setRouteFromPoint(found[0]);
          setRouteFromQuery(found[0].shortName);
          setRouteFromResults([]);
        }
      } else {
        setRouteToResults(found);
        if (found.length === 1) {
          setRouteToPoint(found[0]);
          setRouteToQuery(found[0].shortName);
          setRouteToResults([]);
        }
      }
    } catch {
      setRouteError(t.routeErrorGeneric);
    }
  };

  const handleFindRoute = async () => {
    setRouteError(null);
    setRoutingBusy(true);
    try {
      let from = routeFromPoint;
      let to = routeToPoint;
      if (!from && routeFromQuery.trim()) {
        const found = await searchPlace(routeFromQuery);
        if (found[0]) {
          from = found[0];
          setRouteFromPoint(found[0]);
          setRouteFromQuery(found[0].shortName);
        }
      }
      if (!to && routeToQuery.trim()) {
        const found = await searchPlace(routeToQuery);
        if (found[0]) {
          to = found[0];
          setRouteToPoint(found[0]);
          setRouteToQuery(found[0].shortName);
        }
      }
      if (!from || !to) {
        setRouteError(t.routeErrorGeneric);
        return;
      }

      const res = await fetchRouteApi(
        { lat: from.lat, lng: from.lng },
        { lat: to.lat, lng: to.lng },
        routeProfile
      );
      const draft: RouteDraftState = {
        fullPoints: res.points,
        trimStartPct: 0,
        trimEndPct: 100,
        color: routeDraft?.color ?? ROUTE_COLORS[0].hex,
        widthMm: routeDraft?.widthMm ?? 2.4,
        heightMm: routeDraft?.heightMm ?? 2.3,
        enabled: true,
        label: `${from.shortName} → ${to.shortName}`,
        distanceKm: res.distanceKm,
      };
      onRouteDraftChange(draft);
      fitMapToPoints(res.points);
      onPlacePicked(
        `${from.shortName.split(',')[0]} — ${to.shortName.split(',')[0]}`.toUpperCase().slice(0, 32),
        `${res.distanceKm.toFixed(1)} km · ${formatCoordinates(
          (from.lat + to.lat) / 2,
          (from.lng + to.lng) / 2
        )}`
      );
    } catch {
      setRouteError(t.routeErrorGeneric);
    } finally {
      setRoutingBusy(false);
    }
  };

  const handleGpxUpload = async (ev: React.ChangeEvent<HTMLInputElement>) => {
    const file = ev.target.files?.[0];
    ev.target.value = '';
    if (!file) return;
    setRouteError(null);
    try {
      const text = await file.text();
      const parsed = parseGpxPoints(text);
      const totalKm = computePolylineDistanceKm(parsed.points);
      const draft: RouteDraftState = {
        fullPoints: parsed.points,
        trimStartPct: 0,
        trimEndPct: 100,
        color: routeDraft?.color ?? ROUTE_COLORS[0].hex,
        widthMm: routeDraft?.widthMm ?? 2.4,
        heightMm: routeDraft?.heightMm ?? 2.3,
        enabled: true,
        label: parsed.name ?? file.name.replace(/\.gpx$/i, ''),
        distanceKm: totalKm,
      };
      onRouteDraftChange(draft);
      fitMapToPoints(parsed.points);
      const mid = parsed.points[Math.floor(parsed.points.length / 2)];
      onPlacePicked(
        (draft.label ?? 'GPX ROUTE').toUpperCase().slice(0, 32),
        `${totalKm.toFixed(1)} km · ${formatCoordinates(mid.lat, mid.lng)}`
      );
    } catch {
      setRouteError(t.routeErrorGeneric);
    }
  };

  const dims = currentBounds ? computeBoundsDimensionsKm(currentBounds) : null;
  const cityTooWide =
    enforceCityLimit &&
    dims &&
    Math.max(dims.widthKm, dims.heightKm) > maxCitySpanKm * 1.08;

  const activeRoutePts = routeDraft
    ? sliceRouteByPercent(routeDraft.fullPoints, routeDraft.trimStartPct, routeDraft.trimEndPct)
    : [];
  const activeRouteKm = activeRoutePts.length >= 2 ? computePolylineDistanceKm(activeRoutePts) : 0;

  return (
    <div className="map-selector-grid">
      <div className="panel-card map-selector-main">
        <div className="panel-header">
          <div>
            <h3 className="panel-title">
              <MapPin size={18} />
              <span>{t.tabArea}</span>
            </h3>
          </div>
          {dims && (
            <div className="area-readout">
              <span>{t.areaLabel}:</span>
              <strong>
                {dims.widthKm < 10
                  ? `${dims.widthKm.toFixed(2)} × ${dims.heightKm.toFixed(2)} km`
                  : `${dims.widthKm.toFixed(1)} × ${dims.heightKm.toFixed(1)} km`}
              </strong>
            </div>
          )}
        </div>

        {/* Full-width Leaflet Map with Pronounced Aspect-Locked Viewfinder */}
        <div ref={stageRef} className={`leaflet-stage ${placingMarker ? 'placing-marker' : ''}`}>
          <div ref={mapContainerRef} className="leaflet-canvas" />
          {showZoomHint && (
            <div className="zoom-gesture-toast" role="status">
              {t.zoomGestureHint}
            </div>
          )}
          <div className="selection-overlay" aria-hidden="true">
            <div ref={frameBoxRef} className="selection-frame" style={boxStyle}>
              <span className="corner tl" />
              <span className="corner tr" />
              <span className="corner bl" />
              <span className="corner br" />
              <span className="selection-center-cross" />
              <div className="selection-size-tag">
                {`${(frame.outerWidthMm / 10).toFixed(frame.outerWidthMm % 10 === 0 ? 0 : 1)} × ${(frame.outerHeightMm / 10).toFixed(frame.outerHeightMm % 10 === 0 ? 0 : 1)} cm`}
                {dims
                  ? ` · ${
                      dims.widthKm < 10
                        ? `${dims.widthKm.toFixed(2)} × ${dims.heightKm.toFixed(2)}`
                        : `${dims.widthKm.toFixed(1)} × ${dims.heightKm.toFixed(1)}`
                    } km`
                  : ''}
              </div>
            </div>
          </div>
        </div>

        {cityTooWide && (
          <p className="map-hint-warning">
            {t.cityTooLargeHint.replace('{km}', String(maxCitySpanKm))}
          </p>
        )}

        <div className="map-footer-actions">
          <div className="map-footer-left">
            {onBackToFrame && (
              <button
                type="button"
                className="btn-secondary"
                onClick={onBackToFrame}
              >
                <span>← {t.stepBackToFrame}</span>
              </button>
            )}
            <div className="coord-chip">
              {dims
                ? formatCoordinates(dims.centerLat, dims.centerLng)
                : '43.91° N · 19.44° E'}
            </div>
          </div>
          <button
            type="button"
            className="btn-primary"
            onClick={onGenerateAndView}
            disabled={isGenerating}
          >
            {isGenerating ? (
              <>
                <Loader2 size={17} className="spin" />
                <span>{t.generatingUnified}</span>
              </>
            ) : (
              <>
                <Sparkles size={17} />
                <span>{t.tabMap} →</span>
              </>
            )}
          </button>
        </div>
      </div>

      <div className="panel-card map-selector-side">
      {/* 4 Sub-mode Pills: Area / Exact Address / Pins / Route */}
      <div className="area-mode-pills" role="tablist">
        <button
          type="button"
          className={`area-mode-pill ${subMode === 'area' ? 'active' : ''}`}
          onClick={() => setSubMode('area')}
        >
          <Search size={14} />
          <span>{t.areaModeArea}</span>
        </button>
        <button
          type="button"
          className={`area-mode-pill ${subMode === 'address' ? 'active' : ''}`}
          onClick={() => setSubMode('address')}
        >
          <Home size={14} />
          <span>{t.areaModeAddress}</span>
        </button>
        <button
          type="button"
          className={`area-mode-pill ${subMode === 'pins' ? 'active' : ''}`}
          onClick={() => setSubMode('pins')}
        >
          <MapPin size={14} />
          <span>
            {t.areaModePins}
            {markers.length > 0 ? ` (${markers.length})` : ''}
          </span>
        </button>
        <button
          type="button"
          className={`area-mode-pill ${subMode === 'route' ? 'active' : ''}`}
          onClick={() => setSubMode('route')}
        >
          <RouteIcon size={14} />
          <span>{t.areaModeRoute}</span>
        </button>
      </div>

      {/* Sub-mode Controls Panel */}
      {(subMode === 'area' || subMode === 'address') && (
        <div className="area-subpanel">
          <div className="map-search-wrap">
            <form onSubmit={handleSearch} className="map-search-form">
              <Search size={16} className="search-icon" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={
                  subMode === 'address' ? t.addressSearchPlaceholder : t.searchPlaceholder
                }
                aria-label={t.searchPlaceholder}
              />
              <button type="submit" disabled={searching}>
                {searching ? t.searching : t.searchButton}
              </button>
            </form>

            {results.length > 0 && (
              <ul className="search-results">
                {results.map((r, i) => (
                  <li key={`${r.lat}-${r.lng}-${i}`}>
                    <button type="button" onClick={() => pickResult(r, subMode === 'address')}>
                      <strong>{r.shortName}</strong>
                      <span>{r.displayName}</span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {subMode === 'address' ? (
            <div className="address-options-row">
              <label className="cutout-toggle-label">
                <input
                  type="checkbox"
                  checked={autoPinOnAddress}
                  onChange={(e) => setAutoPinOnAddress(e.target.checked)}
                />
                <span>{t.addressPinAutoBtn}</span>
              </label>
              <span className="cutout-hint">{t.addressHint}</span>
            </div>
          ) : (
            <div className="preset-bar">
              <span className="preset-label">{t.presetsLabel}</span>
              <div className="preset-chips">
                {MAP_PRESETS.map((preset) => (
                  <button
                    key={preset.id}
                    type="button"
                    className={`preset-chip ${activePresetId === preset.id ? 'active' : ''}`}
                    onClick={() => handlePresetClick(preset)}
                  >
                    <span>{lang === 'sr' ? preset.nameSr : preset.nameEn}</span>
                    <small>{preset.mode === 'city' ? '🏙' : '⛰'}</small>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {subMode === 'pins' && (
        <div className="marker-toolbar">
          <div className="marker-toolbar-row">
            <span className="preset-label">
              {t.markersLabel} ({markers.length}/{MAX_MARKERS})
            </span>
            <div className="marker-icon-pills">
              {MARKER_ICONS.map((ic) => (
                <button
                  key={ic.id}
                  type="button"
                  className={`marker-pill ${selectedIcon === ic.id ? 'active' : ''}`}
                  onClick={() => setSelectedIcon(ic.id)}
                  title={ic.label}
                >
                  <MarkerIconGlyph id={ic.id} size={13} />
                  <span>{ic.label}</span>
                </button>
              ))}
            </div>
          </div>
          <div className="marker-toolbar-row">
            <div className="marker-color-dots">
              {MARKER_COLORS.map((hex) => (
                <button
                  key={hex}
                  type="button"
                  className={`marker-color-dot ${selectedColor === hex ? 'active' : ''}`}
                  style={{ backgroundColor: hex }}
                  onClick={() => setSelectedColor(hex)}
                  aria-label={hex}
                />
              ))}
            </div>
            <div className="marker-actions">
              <button
                type="button"
                className={`tool-chip ${placingMarker ? 'active' : ''}`}
                disabled={markers.length >= MAX_MARKERS}
                onClick={() => setPlacingMarker((v) => !v)}
              >
                <MapPin size={13} />
                <span>{placingMarker ? t.markerClickMapHint : t.markerPlaceBtn}</span>
              </button>
              <button
                type="button"
                className="tool-chip"
                disabled={markers.length >= MAX_MARKERS}
                onClick={handlePlaceAtCenter}
              >
                <Crosshair size={13} />
                <span>{t.markerCenterBtn}</span>
              </button>
            </div>
          </div>
          {markers.length > 0 && (
            <div className="marker-placed-list">
              {markers.map((m) => (
                <span key={m.id} className="marker-placed-chip">
                  <span
                    className="marker-placed-swatch"
                    style={{ backgroundColor: m.color }}
                  />
                  <MarkerIconGlyph id={m.icon} size={12} />
                  <span>
                    {m.label ?? `${m.lat.toFixed(4)}, ${m.lng.toFixed(4)}`}
                  </span>
                  <button
                    type="button"
                    className="marker-remove-btn"
                    onClick={() => handleRemoveMarker(m.id)}
                    title={t.drawerRemove}
                  >
                    <X size={12} />
                  </button>
                </span>
              ))}
            </div>
          )}
        </div>
      )}

      {subMode === 'route' && (
        <div className="route-panel">
          <p className="cutout-hint">{t.routeHint}</p>
          <div className="route-inputs-grid">
            <div className="route-field">
              <input
                type="text"
                value={routeFromQuery}
                onChange={(e) => {
                  setRouteFromQuery(e.target.value);
                  setRouteFromPoint(null);
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    void handleSearchRouteEnd('from');
                  }
                }}
                placeholder={t.routeFromPlaceholder}
              />
              {routeFromResults.length > 0 && (
                <ul className="search-results">
                  {routeFromResults.map((r, i) => (
                    <li key={`rf-${i}`}>
                      <button
                        type="button"
                        onClick={() => {
                          setRouteFromPoint(r);
                          setRouteFromQuery(r.shortName);
                          setRouteFromResults([]);
                        }}
                      >
                        <strong>{r.shortName}</strong>
                        <span>{r.displayName}</span>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="route-field">
              <input
                type="text"
                value={routeToQuery}
                onChange={(e) => {
                  setRouteToQuery(e.target.value);
                  setRouteToPoint(null);
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    void handleSearchRouteEnd('to');
                  }
                }}
                placeholder={t.routeToPlaceholder}
              />
              {routeToResults.length > 0 && (
                <ul className="search-results">
                  {routeToResults.map((r, i) => (
                    <li key={`rt-${i}`}>
                      <button
                        type="button"
                        onClick={() => {
                          setRouteToPoint(r);
                          setRouteToQuery(r.shortName);
                          setRouteToResults([]);
                        }}
                      >
                        <strong>{r.shortName}</strong>
                        <span>{r.displayName}</span>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>

          <div className="route-actions-row">
            <div className="route-profile-group">
              <button
                type="button"
                className={`tool-chip ${routeProfile === 'walking' ? 'active' : ''}`}
                onClick={() => setRouteProfile('walking')}
              >
                <Footprints size={13} />
                <span>{t.routeWalk}</span>
              </button>
              <button
                type="button"
                className={`tool-chip ${routeProfile === 'cycling' ? 'active' : ''}`}
                onClick={() => setRouteProfile('cycling')}
              >
                <Bike size={13} />
                <span>{t.routeBike}</span>
              </button>
              <button
                type="button"
                className={`tool-chip ${routeProfile === 'driving' ? 'active' : ''}`}
                onClick={() => setRouteProfile('driving')}
              >
                <Car size={13} />
                <span>{t.routeDrive}</span>
              </button>
            </div>

            <div className="route-cta-group">
              <button
                type="button"
                className="tool-chip active"
                disabled={routingBusy}
                onClick={() => void handleFindRoute()}
              >
                {routingBusy ? <Loader2 size={13} className="spin" /> : <Navigation size={13} />}
                <span>{routingBusy ? t.routeFinding : t.routeFindBtn}</span>
              </button>
              <input
                ref={gpxInputRef}
                type="file"
                accept=".gpx,application/gpx+xml,text/xml"
                style={{ display: 'none' }}
                onChange={(e) => void handleGpxUpload(e)}
              />
              <button
                type="button"
                className="tool-chip"
                onClick={() => gpxInputRef.current?.click()}
              >
                <Upload size={13} />
                <span>{t.routeUploadGpxBtn}</span>
              </button>
            </div>
          </div>

          {routeError && <p className="map-hint-warning">{routeError}</p>}

          {routeDraft && routeDraft.fullPoints.length >= 2 && (
            <div className="route-trim-box">
              <div className="route-trim-header">
                <strong>
                  {routeDraft.label || t.areaModeRoute} · {activeRouteKm.toFixed(2)} /{' '}
                  {routeDraft.distanceKm.toFixed(2)} km
                </strong>
                <div className="route-cta-group">
                  <button
                    type="button"
                    className="tool-chip"
                    onClick={() => fitMapToPoints(activeRoutePts)}
                  >
                    <Maximize2 size={13} />
                    <span>{t.routeFitFrameBtn}</span>
                  </button>
                  <button
                    type="button"
                    className="tool-chip"
                    onClick={() => onRouteDraftChange(null)}
                  >
                    <Trash2 size={13} />
                    <span>{t.routeClearBtn}</span>
                  </button>
                </div>
              </div>

              <div className="route-trim-sliders">
                <div className="slider-row">
                  <div className="slider-head">
                    <label>{t.routeTrimStartLabel}</label>
                    <span>{routeDraft.trimStartPct}%</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={95}
                    step={1}
                    value={routeDraft.trimStartPct}
                    onChange={(e) => {
                      const val = parseInt(e.target.value, 10);
                      onRouteDraftChange({
                        ...routeDraft,
                        trimStartPct: val,
                        trimEndPct: Math.max(routeDraft.trimEndPct, val + 5),
                      });
                    }}
                  />
                </div>
                <div className="slider-row">
                  <div className="slider-head">
                    <label>{t.routeTrimEndLabel}</label>
                    <span>{routeDraft.trimEndPct}%</span>
                  </div>
                  <input
                    type="range"
                    min={5}
                    max={100}
                    step={1}
                    value={routeDraft.trimEndPct}
                    onChange={(e) => {
                      const val = parseInt(e.target.value, 10);
                      onRouteDraftChange({
                        ...routeDraft,
                        trimEndPct: val,
                        trimStartPct: Math.min(routeDraft.trimStartPct, val - 5),
                      });
                    }}
                  />
                </div>
              </div>

              <div className="route-style-row">
                <div className="accent-swatch-row">
                  {ROUTE_COLORS.map((c) => (
                    <button
                      key={`rt-c-${c.id}`}
                      type="button"
                      className={`accent-swatch-btn ${
                        routeDraft.color.toLowerCase() === c.hex.toLowerCase() ? 'active' : ''
                      }`}
                      style={{ backgroundColor: c.hex }}
                      title={lang === 'sr' ? c.nameSr : c.nameEn}
                      onClick={() => onRouteDraftChange({ ...routeDraft, color: c.hex })}
                    />
                  ))}
                </div>
                <label className="cutout-toggle-label">
                  <input
                    type="checkbox"
                    checked={routeDraft.enabled}
                    onChange={(e) =>
                      onRouteDraftChange({ ...routeDraft, enabled: e.target.checked })
                    }
                  />
                  <span>{t.routeShow3dLabel}</span>
                </label>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Always-visible visual Frame Size selector with proportional Paris previews */}
      <div className="frame-size-visual-section">
        <div className="frame-size-visual-head">
          <span className="preset-label">{t.frameSizeLabel}</span>
          <span className="frame-size-active-pill">
            {`${(frame.outerWidthMm / 10).toFixed(frame.outerWidthMm % 10 === 0 ? 0 : 1)} × ${(frame.outerHeightMm / 10).toFixed(frame.outerHeightMm % 10 === 0 ? 0 : 1)} cm`}
          </span>
        </div>
        <div className="frame-size-visual-grid">
          {FRAME_SIZES.map((rawFs) => {
            const fs =
              rawFs.id === 'custom'
                ? resolveFrameSize('custom', customPlatesX, customPlatesY)
                : rawFs;
            const cmW = (fs.outerWidthMm / 10).toFixed(fs.outerWidthMm % 10 === 0 ? 0 : 1);
            const cmH = (fs.outerHeightMm / 10).toFixed(fs.outerHeightMm % 10 === 0 ? 0 : 1);
            const city = getShowcaseCityForFrame(fs.id);
            const cityLabel = lang === 'sr' ? city.nameSr : city.nameEn;
            return (
              <button
                key={fs.id}
                type="button"
                className={`frame-size-visual-btn ${frameSizeId === fs.id ? 'active' : ''}`}
                onClick={() => onSettingsChange({ frameSizeId: fs.id })}
                title={`${lang === 'sr' ? fs.labelSr : fs.labelEn} · ${lang === 'sr' ? city.continentSr : city.continentEn} · ${formatPrice(fs.priceRsd, currency)}`}
              >
                <FrameSizeThumb
                  outerWidthMm={fs.outerWidthMm}
                  outerHeightMm={fs.outerHeightMm}
                  cityId={city.cityId}
                />
                <strong>
                  {cmW}×{cmH} cm
                </strong>
                <span>
                  {cityLabel} · {formatPrice(fs.priceRsd, currency)}
                </span>
              </button>
            );
          })}
        </div>

        {frameSizeId === 'custom' && (
          <div className="custom-plates-box">
            <div className="custom-plates-controls">
              <label>
                <span>{t.customPlatesCols}</span>
                <input
                  type="number"
                  min={1}
                  max={8}
                  value={customPlatesX ?? 3}
                  onChange={(e) =>
                    onSettingsChange({
                      customPlatesX: Math.max(
                        1,
                        Math.min(8, Number(e.target.value) || 1)
                      ),
                    })
                  }
                />
              </label>
              <span className="custom-plates-x">×</span>
              <label>
                <span>{t.customPlatesRows}</span>
                <input
                  type="number"
                  min={1}
                  max={8}
                  value={customPlatesY ?? 2}
                  onChange={(e) =>
                    onSettingsChange({
                      customPlatesY: Math.max(
                        1,
                        Math.min(8, Number(e.target.value) || 1)
                      ),
                    })
                  }
                />
              </label>
            </div>
          </div>
        )}
      </div>
      </div>
    </div>
  );
}
