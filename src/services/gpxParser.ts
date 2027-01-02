import { MapRoutePoint } from '../types/map';

function haversineKm(a: MapRoutePoint, b: MapRoutePoint): number {
  const R = 6371;
  const dLat = ((b.lat - a.lat) * Math.PI) / 180;
  const dLng = ((b.lng - a.lng) * Math.PI) / 180;
  const lat1 = (a.lat * Math.PI) / 180;
  const lat2 = (b.lat * Math.PI) / 180;
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.min(1, Math.sqrt(h)));
}

export function computePolylineDistanceKm(points: MapRoutePoint[]): number {
  if (points.length < 2) return 0;
  let total = 0;
  for (let i = 0; i < points.length - 1; i++) {
    total += haversineKm(points[i], points[i + 1]);
  }
  return Number(total.toFixed(2));
}

export function downsampleRoutePoints(
  pts: MapRoutePoint[],
  maxPts = 250
): MapRoutePoint[] {
  if (pts.length <= maxPts) return pts;
  const out: MapRoutePoint[] = [];
  const step = (pts.length - 1) / (maxPts - 1);
  for (let i = 0; i < maxPts - 1; i++) {
    out.push(pts[Math.round(i * step)]);
  }
  out.push(pts[pts.length - 1]);
  return out;
}

export function sliceRouteByPercent(
  fullPoints: MapRoutePoint[],
  trimStartPct: number,
  trimEndPct: number
): MapRoutePoint[] {
  if (fullPoints.length < 2) return fullPoints;
  const s = Math.max(0, Math.min(95, trimStartPct)) / 100;
  const e = Math.max(s + 0.05, Math.min(1, trimEndPct / 100));
  if (s <= 0 && e >= 1) return fullPoints;
  const lastIdx = fullPoints.length - 1;
  const i0 = Math.floor(s * lastIdx);
  const i1 = Math.max(i0 + 1, Math.ceil(e * lastIdx));
  return fullPoints.slice(i0, i1 + 1);
}

export function parseGpxPoints(xmlText: string): {
  points: MapRoutePoint[];
  name?: string;
} {
  const parser = new DOMParser();
  const doc = parser.parseFromString(xmlText, 'application/xml');
  const parserErr = doc.querySelector('parsererror');
  if (parserErr) {
    throw new Error('Invalid GPX XML file');
  }

  const nameEl = doc.querySelector('trk > name, rte > name, metadata > name');
  const name = nameEl?.textContent?.trim() || undefined;

  let nodes = Array.from(doc.getElementsByTagName('trkpt'));
  if (nodes.length < 2) {
    nodes = Array.from(doc.getElementsByTagName('rtept'));
  }

  const raw: MapRoutePoint[] = [];
  for (const el of nodes) {
    const lat = parseFloat(el.getAttribute('lat') ?? '');
    const lng = parseFloat(el.getAttribute('lon') ?? '');
    if (Number.isFinite(lat) && Number.isFinite(lng) && Math.abs(lat) <= 85 && Math.abs(lng) <= 180) {
      raw.push({ lat: Number(lat.toFixed(6)), lng: Number(lng.toFixed(6)) });
    }
  }

  if (raw.length < 2) {
    throw new Error('No track or route points found in GPX');
  }

  return {
    points: downsampleRoutePoints(raw, 250),
    name,
  };
}
