import { useCallback, useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import {
  Anchor,
  Crosshair,
  Flag,
  Heart,
  Home,
  Loader2,
  MapPin,
  Search,
  Sparkles,
  Star,
  X,
} from 'lucide-react';
import {
  FrameSize,
  GeoBounds,
  Language,
  MapMarker,
  MapMode,
  MapPreset,
  MarkerIconId,
} from '../types/map';
import { Dictionary } from '../i18n/translations';
import { MAP_PRESETS } from '../data/catalog';
import {
  computeBoundsDimensionsKm,
  formatCoordinates,
  GeocodeResult,
  searchPlace,
} from '../services/geocoder';

const MAX_CITY_SPAN_KM = 4.0;
const TERRAIN_MIN_ZOOM = 2;
const MAX_MARKERS = 5;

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

function computeCityMinZoom(map: L.Map, box: HTMLDivElement): number {
  const bRect = box.getBoundingClientRect();
  const maxSidePx = Math.max(bRect.width, bRect.height);
  if (maxSidePx <= 0) return 14;
  const latRad = (map.getCenter().lat * Math.PI) / 180;
  const cosLat = Math.max(0.15, Math.cos(latRad));
  const needed = (maxSidePx * 156.54303392 * cosLat) / MAX_CITY_SPAN_KM;
  return Math.min(
    18,
    Math.max(TERRAIN_MIN_ZOOM, Math.ceil(Math.log2(Math.max(1, needed))))
  );
}

interface MapSelectorProps {
  lang: Language;
  t: Dictionary;
  mode: MapMode;
  enforceCityLimit: boolean;
  frame: FrameSize;
  isGenerating: boolean;
  markers: MapMarker[];
  onMarkersChange: (markers: MapMarker[]) => void;
  onBoundsChange: (bounds: GeoBounds) => void;
  onSelectPreset: (preset: MapPreset) => void;
  onPlacePicked: (title: string, subtitle: string) => void;
  onGenerate: () => void;
}

export function MapSelector({
  lang,
  t,
  mode,
  enforceCityLimit,
  frame,
  isGenerating,
  markers,
  onMarkersChange,
  onBoundsChange,
  onSelectPreset,
  onPlacePicked,
  onGenerate,
}: MapSelectorProps) {
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const frameBoxRef = useRef<HTMLDivElement | null>(null);
  const markerLayerRef = useRef<L.LayerGroup | null>(null);
  const enforceLimitRef = useRef<boolean>(enforceCityLimit);
  enforceLimitRef.current = enforceCityLimit;

  const [query, setQuery] = useState('');
  const [searching, setSearching] = useState(false);
  const [results, setResults] = useState<GeocodeResult[]>([]);
  const [currentBounds, setCurrentBounds] = useState<GeoBounds | null>(null);
  const [activePresetId, setActivePresetId] = useState<string>('beograd');
  const [selectedIcon, setSelectedIcon] = useState<MarkerIconId>('pin');
  const [selectedColor, setSelectedColor] = useState<string>(MARKER_COLORS[0]);
  const [placingMarker, setPlacingMarker] = useState(false);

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

  const syncCityZoomLimit = useCallback((animate = false) => {
    const map = mapRef.current;
    const box = frameBoxRef.current;
    if (!map || !box) return;

    if (enforceLimitRef.current) {
      const nextMinZoom = computeCityMinZoom(map, box);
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
    if (!mapContainerRef.current || mapRef.current) return;

    const initial = MAP_PRESETS.find((p) => p.id === 'beograd') ?? MAP_PRESETS[0];
    const map = L.map(mapContainerRef.current, {
      center: initial.center,
      zoom: initial.zoom,
      zoomControl: true,
      attributionControl: true,
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 18,
      attribution: '&copy; OpenStreetMap contributors',
    }).addTo(map);

    mapRef.current = map;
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

    window.setTimeout(() => {
      map.invalidateSize();
      computeSelectionBounds();
    }, 120);

    return () => {
      map.off('moveend zoomend resize', computeSelectionBounds);
      map.remove();
      mapRef.current = null;
      markerLayerRef.current = null;
    };
  }, [computeSelectionBounds]);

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

  // Recompute selection bounds and enforce city zoom limit whenever enforceCityLimit or frame aspect ratio changes
  useEffect(() => {
    const id = window.setTimeout(() => {
      syncCityZoomLimit(true);
      computeSelectionBounds();
    }, 60);
    return () => window.clearTimeout(id);
  }, [enforceCityLimit, aspectRatio, syncCityZoomLimit, computeSelectionBounds]);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;
    setSearching(true);
    try {
      const found = await searchPlace(query);
      setResults(found);
      if (found.length === 1) {
        pickResult(found[0]);
      }
    } catch {
      setResults([]);
    } finally {
      setSearching(false);
    }
  };

  const pickResult = (res: GeocodeResult) => {
    const map = mapRef.current;
    if (map) {
      const box = frameBoxRef.current;
      const targetZoom = enforceLimitRef.current
        ? box
          ? Math.max(15, computeCityMinZoom(map, box))
          : 15
        : mode === 'city'
          ? 14
          : 12;
      map.setView([res.lat, res.lng], targetZoom, {
        animate: true,
      });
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

  const dims = currentBounds ? computeBoundsDimensionsKm(currentBounds) : null;
  const cityTooWide =
    enforceCityLimit && dims && Math.max(dims.widthKm, dims.heightKm) > 4.2;

  // Compute responsive viewfinder dimensions inside map box
  const boxStyle: React.CSSProperties =
    aspectRatio >= 1
      ? {
          width: '68%',
          aspectRatio: `${frame.innerWidthMm} / ${frame.innerHeightMm}`,
          maxHeight: '78%',
        }
      : {
          height: '76%',
          aspectRatio: `${frame.innerWidthMm} / ${frame.innerHeightMm}`,
          maxWidth: '72%',
        };

  return (
    <div className="panel-card map-selector-card">
      <div className="panel-header">
        <div>
          <h3 className="panel-title">
            <MapPin size={18} />
            <span>{t.step1Title}</span>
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

      {/* Place Search */}
      <div className="map-search-wrap">
        <form onSubmit={handleSearch} className="map-search-form">
          <Search size={16} className="search-icon" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t.searchPlaceholder}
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
                <button type="button" onClick={() => pickResult(r)}>
                  <strong>{r.shortName}</strong>
                  <span>{r.displayName}</span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Curated Presets */}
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

      {/* Leaflet Map with Aspect-Locked Wooden Frame Viewfinder */}
      <div className={`leaflet-stage ${placingMarker ? 'placing-marker' : ''}`}>
        <div ref={mapContainerRef} className="leaflet-canvas" />
        <div className="selection-overlay" aria-hidden="true">
          <div ref={frameBoxRef} className="selection-frame" style={boxStyle}>
            <span className="corner tl" />
            <span className="corner tr" />
            <span className="corner bl" />
            <span className="corner br" />
            <div className="selection-size-tag">
              {frame.innerWidthMm} × {frame.innerHeightMm} mm
            </div>
          </div>
        </div>
      </div>

      {/* Custom POI Icon Markers (SIG-007) */}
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
                  {m.lat.toFixed(4)}, {m.lng.toFixed(4)}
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

      {cityTooWide && <p className="map-hint-warning">{t.cityTooLargeHint}</p>}

      <div className="map-footer-actions">
        <div className="coord-chip">
          {dims
            ? formatCoordinates(dims.centerLat, dims.centerLng)
            : '43.91° N · 19.44° E'}
        </div>
        <button
          type="button"
          className="btn-generate"
          onClick={onGenerate}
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
              <span>{t.generateBtn}</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
}
