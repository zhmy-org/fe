import { useId } from 'react';
import { ShowcaseCityId } from '../data/catalog';

interface FrameSizeThumbProps {
  outerWidthMm: number;
  outerHeightMm: number;
  cityId?: ShowcaseCityId;
}

const SVG_W = 84;
const SVG_H = 62;
const MAX_W = 78;
const MAX_H = 54;
const MIN_SIDE = 22;
const BASE_SCALE = 0.122;

function CityMapArtwork({ cityId }: { cityId: ShowcaseCityId }) {
  switch (cityId) {
    case 'new-york':
      return (
        <>
          {/* Hudson & East Rivers surrounding Manhattan */}
          <rect x="0" y="0" width={SVG_W} height={SVG_H} fill="#3a86c1" />
          {/* NJ & Brooklyn banks */}
          <path d="M0 0 L19 0 L14 62 L0 62 Z" fill="#dcd4c4" />
          <path d="M64 0 L84 0 L84 62 L58 62 C61 42, 65 24, 64 0 Z" fill="#dcd4c4" />
          {/* Manhattan island */}
          <path
            d="M27 0 L57 0 C56 26, 53 46, 48 62 L23 62 C25 40, 26 18, 27 0 Z"
            fill="#efeae0"
          />
          {/* Crisp Midtown street grid */}
          <g stroke="#d1c7b6" strokeWidth="0.75">
            <line x1="25" y1="8" x2="57" y2="8" />
            <line x1="25" y1="15" x2="57" y2="15" />
            <line x1="25" y1="22" x2="56" y2="22" />
            <line x1="24" y1="29" x2="55" y2="29" />
            <line x1="24" y1="36" x2="54" y2="36" />
            <line x1="24" y1="43" x2="53" y2="43" />
            <line x1="23" y1="50" x2="51" y2="50" />
            <line x1="33" y1="0" x2="29" y2="62" />
            <line x1="40" y1="0" x2="36" y2="62" />
            <line x1="47" y1="0" x2="43" y2="62" />
            <line x1="53" y1="0" x2="49" y2="62" />
          </g>
          {/* Central Park */}
          <rect x="34" y="6" width="12" height="14" rx="0.8" fill="#6ea462" />
          {/* Bridges */}
          <g stroke="#e6dfd2" strokeWidth="1.2">
            <line x1="52" y1="41" x2="63" y2="43" />
            <line x1="50" y1="52" x2="61" y2="54" />
            <line x1="15" y1="33" x2="25" y2="34" />
          </g>
          {/* Empire State Building silhouette */}
          <g transform="translate(41, 31.5)">
            <ellipse cx="0" cy="4.2" rx="4.2" ry="2" fill="rgba(239,234,224,0.88)" />
            <path
              d="M0 -10.8 L0.35 -7.5 L0.75 -7.5 L0.75 -5.8 L1.3 -5.8 L1.3 -3.6 L1.9 -3.6 L2.3 0.2 L3.1 0.2 L3.1 4.6 L-3.1 4.6 L-3.1 0.2 L-2.3 0.2 L-1.9 -3.6 L-1.3 -3.6 L-1.3 -5.8 L-0.75 -5.8 L-0.75 -7.5 L-0.35 -7.5 Z"
              fill="#2f2924"
              stroke="#efeae0"
              strokeWidth="0.3"
            />
          </g>
        </>
      );

    case 'tokyo':
      return (
        <>
          {/* Land base */}
          <rect x="0" y="0" width={SVG_W} height={SVG_H} fill="#efeae0" />
          {/* Tokyo Bay on southeast */}
          <path
            d="M52 62 C55 48, 63 38, 72 30 C77 26, 81 24, 84 22 L84 62 Z"
            fill="#3a86c1"
          />
          {/* Imperial Palace gardens & moat */}
          <path
            d="M28 16 C35 12, 46 13, 50 19 C51 24, 46 28, 38 28 C30 28, 25 22, 28 16 Z"
            fill="#72a765"
            stroke="#4e94c8"
            strokeWidth="1.2"
          />
          {/* Shiba Park */}
          <path d="M36 33 L49 32 L51 42 L35 42 Z" fill="#7eb072" opacity="0.9" />
          {/* Radial expressways */}
          <g stroke="#d2c8b6" strokeWidth="0.9" fill="none">
            <path d="M0 18 L84 34" />
            <path d="M0 35 L78 21" />
            <path d="M18 0 L48 62" />
            <path d="M42 0 L34 62" />
            <path d="M62 0 L24 62" />
            <path d="M0 48 L60 44" />
          </g>
          {/* Red & white Tokyo Tower silhouette */}
          <g transform="translate(42, 31.5)">
            <ellipse cx="0" cy="4.4" rx="4.5" ry="2.1" fill="rgba(239,234,224,0.88)" />
            <path
              d="M0 -9.5 L0.65 -5.2 L1.4 -1 L3.3 4.8 L1.8 4.8 C1.2 3.2, -1.2 3.2, -1.8 4.8 L-3.3 4.8 L-1.4 -1 L-0.65 -5.2 Z"
              fill="#c94338"
              stroke="#efeae0"
              strokeWidth="0.35"
              strokeLinejoin="round"
            />
            <rect x="-1.6" y="0" width="3.2" height="1" fill="#ffffff" />
            <rect x="-0.95" y="-4.1" width="1.9" height="0.85" fill="#ffffff" />
          </g>
        </>
      );

    case 'rio':
      return (
        <>
          {/* Atlantic Ocean & Guanabara Bay */}
          <rect x="0" y="0" width={SVG_W} height={SVG_H} fill="#2e83bd" />
          {/* Lush Rio coastline & mountain peninsula */}
          <path
            d="M0 0 L84 0 L84 22 C73 20, 66 28, 60 35 C55 41, 46 37, 39 42 C30 48, 17 51, 0 49 Z"
            fill="#efeae0"
          />
          {/* Copacabana golden beach strip */}
          <path
            d="M0 47.5 C16 49.5, 29 46.5, 38 40.5 C46 35.5, 55 39.5, 60 33.5"
            fill="none"
            stroke="#e6cf9b"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
          {/* Tijuca & Corcovado green peaks */}
          <path
            d="M6 12 C18 4, 34 8, 44 19 C50 25, 43 34, 31 35 C18 36, 4 25, 6 12 Z"
            fill="#6ca360"
          />
          {/* Sugarloaf green mound */}
          <ellipse cx="64" cy="24" rx="7" ry="5" fill="#639a57" />
          {/* Streets */}
          <g stroke="#d2c8b6" strokeWidth="0.8" fill="none">
            <path d="M0 38 L52 34" />
            <path d="M18 48 L48 16" />
            <path d="M46 0 L62 28" />
            <path d="M62 0 L84 18" />
          </g>
          {/* Christ the Redeemer silhouette */}
          <g transform="translate(42, 30.5)">
            <ellipse cx="0" cy="4.8" rx="4.5" ry="2.2" fill="rgba(239,234,224,0.88)" />
            <path
              d="M-3.4 4.8 L-2 1.2 L2 1.2 L3.4 4.8 Z"
              fill="#6a6359"
            />
            <rect x="-1.1" y="-5.2" width="2.2" height="6.6" rx="0.4" fill="#2f2924" />
            <rect x="-5.4" y="-4.1" width="10.8" height="1.7" rx="0.5" fill="#2f2924" />
            <circle cx="0" cy="-6.3" r="1.25" fill="#2f2924" />
          </g>
        </>
      );

    case 'sydney':
      return (
        <>
          {/* Land base */}
          <rect x="0" y="0" width={SVG_W} height={SVG_H} fill="#efeae0" />
          {/* Sydney Harbour water inlet */}
          <path
            d="M0 24 C14 21, 28 24, 42 20 C54 16, 68 12, 84 14 L84 44 C70 40, 58 32, 46 34 C34 36, 20 43, 0 38 Z"
            fill="#3081bc"
          />
          {/* Royal Botanic Gardens */}
          <path
            d="M44 35 C54 33, 63 39, 61 49 C58 55, 47 54, 42 46 Z"
            fill="#73a966"
          />
          {/* North Shore park */}
          <ellipse cx="22" cy="14" rx="10" ry="5" fill="#7eb072" opacity="0.85" />
          {/* Street grid */}
          <g stroke="#d2c8b6" strokeWidth="0.8" fill="none">
            <path d="M12 0 L28 62" />
            <path d="M36 35 L28 62" />
            <path d="M0 50 L48 56" />
            <path d="M36 0 L48 18" />
            <path d="M58 0 L72 15" />
          </g>
          {/* Harbour Bridge arch */}
          <path
            d="M27 29 C30 22, 36 22, 39 29"
            fill="none"
            stroke="#5a6066"
            strokeWidth="1.6"
          />
          <line x1="25" y1="29" x2="41" y2="29" stroke="#e5dfd2" strokeWidth="1.5" />
          {/* Iconic white Sydney Opera House sails */}
          <g transform="translate(46, 31.5)">
            <ellipse cx="0" cy="3.6" rx="6.8" ry="2.2" fill="rgba(239,234,224,0.88)" />
            <path d="M-6 3.5 L-3.6 -3.8 L-0.4 3.5 Z" fill="#ffffff" stroke="#2f2924" strokeWidth="0.5" strokeLinejoin="round" />
            <path d="M-2.4 3.5 L0.8 -5.8 L4.1 3.5 Z" fill="#ffffff" stroke="#2f2924" strokeWidth="0.5" strokeLinejoin="round" />
            <path d="M2 3.5 L4.6 -2.4 L6.7 3.5 Z" fill="#ffffff" stroke="#2f2924" strokeWidth="0.5" strokeLinejoin="round" />
            <rect x="-6.4" y="3.1" width="13.4" height="1.4" rx="0.3" fill="#2f2924" />
          </g>
        </>
      );

    case 'cairo':
      return (
        <>
          {/* Warm desert-city base */}
          <rect x="0" y="0" width={SVG_W} height={SVG_H} fill="#eddcc2" />
          {/* Winding Nile River */}
          <path
            d="M52 -2 C50 14, 57 26, 52 40 C48 51, 51 58, 53 64"
            fill="none"
            stroke="#3a86c1"
            strokeWidth="8.5"
            strokeLinecap="round"
          />
          {/* Gezira Island */}
          <ellipse cx="52.5" cy="27" rx="2.6" ry="8.5" fill="#79aa6b" />
          {/* Nile bridges */}
          <g stroke="#e5dfd2" strokeWidth="1.2">
            <line x1="46" y1="21" x2="59" y2="21" />
            <line x1="46" y1="33" x2="59" y2="33" />
          </g>
          {/* City avenues */}
          <g stroke="#cbb696" strokeWidth="0.85" fill="none">
            <path d="M0 16 L84 18" />
            <path d="M0 32 L46 32" />
            <path d="M60 32 L84 30" />
            <path d="M0 48 L84 44" />
            <path d="M18 0 L14 62" />
            <path d="M72 0 L76 62" />
          </g>
          {/* Three Great Pyramids of Giza silhouettes */}
          <g transform="translate(33, 32)">
            <ellipse cx="0" cy="4.2" rx="11.5" ry="2.8" fill="rgba(237,220,194,0.88)" />
            <path d="M-11 4.2 L-6.2 -2.6 L-1.4 4.2 Z" fill="#8f673e" stroke="#2f2924" strokeWidth="0.45" />
            <path d="M-5.5 4.2 L1.4 -6.6 L8.3 4.2 Z" fill="#b4834e" stroke="#2f2924" strokeWidth="0.5" />
            <path d="M4.2 4.2 L8.2 -1.2 L12.2 4.2 Z" fill="#8f673e" stroke="#2f2924" strokeWidth="0.45" />
            <path d="M1.4 -6.6 L8.3 4.2 L2.5 4.2 Z" fill="rgba(47,41,36,0.22)" />
          </g>
        </>
      );

    case 'paris':
    default:
      return (
        <>
          {/* Ivory land base */}
          <rect x="0" y="0" width={SVG_W} height={SVG_H} fill="#efeae0" />
          {/* Outer Haussmann parks (visible on larger frames) */}
          <ellipse cx="14" cy="14" rx="10" ry="7" fill="#82b174" opacity="0.85" />
          <ellipse cx="72" cy="48" rx="9" ry="6" fill="#82b174" opacity="0.85" />
          <rect x="64" y="10" width="12" height="8" rx="2" fill="#82b174" opacity="0.72" />
          {/* Trocadero gardens */}
          <path d="M27 14 L38 20 L34 26 L23 20 Z" fill="#78aa6c" />
          {/* Champ de Mars */}
          <path d="M40.5 31.5 L45.5 29.5 L57 44 L50 48.5 Z" fill="#78aa6c" />
          {/* Esplanade des Invalides */}
          <path d="M57 25 L66 28 L61 40 L52 36.5 Z" fill="#78aa6c" opacity="0.92" />
          {/* Haussmann avenues & street grid */}
          <g stroke="#d2c8b6" strokeWidth="0.9" fill="none">
            <path d="M0 10 L84 44" />
            <path d="M0 24 L84 58" />
            <path d="M6 0 L62 62" />
            <path d="M22 0 L78 62" />
            <path d="M40 0 L84 49" />
            <path d="M0 44 L84 14" />
            <path d="M0 58 L84 28" />
            <path d="M18 62 L58 0" />
            <path d="M36 62 L76 0" />
            <path d="M0 31 L84 31" opacity="0.55" />
            <path d="M42 0 L42 62" opacity="0.45" />
          </g>
          {/* Winding Seine river */}
          <path
            d="M-2 52 C12 44, 24 34, 34 26 C44 18, 56 17, 70 15 C76 14, 82 11, 86 8"
            fill="none"
            stroke="#3b87c2"
            strokeWidth="4.2"
            strokeLinecap="round"
          />
          {/* Bridges */}
          <g stroke="#e5dfd2" strokeWidth="1.2">
            <line x1="20" y1="34" x2="25" y2="39" />
            <line x1="34" y1="22" x2="39.5" y2="27.5" />
            <line x1="49" y1="16" x2="51.5" y2="23" />
            <line x1="65" y1="12.5" x2="66.5" y2="19.5" />
          </g>
          {/* Eiffel Tower silhouette */}
          <g transform="translate(42, 31.5)">
            <ellipse cx="0" cy="4.2" rx="4.6" ry="2.2" fill="rgba(239,234,224,0.85)" />
            <path
              d="M0 -8.5 L0.55 -6.2 L1.05 -3 L1.8 0.5 L3.7 4.8 L2.1 4.8 C1.6 3.1, -1.6 3.1, -2.1 4.8 L-3.7 4.8 L-1.8 0.5 L-1.05 -3 L-0.55 -6.2 Z"
              fill="#2f2924"
              stroke="#efeae0"
              strokeWidth="0.35"
              strokeLinejoin="round"
            />
            <rect x="-2.15" y="0.2" width="4.3" height="0.85" rx="0.25" fill="#1e1a16" />
            <rect x="-1.4" y="-3.1" width="2.8" height="0.7" rx="0.2" fill="#1e1a16" />
            <line x1="0" y1="-8.2" x2="0" y2="-10.6" stroke="#2f2924" strokeWidth="0.8" strokeLinecap="round" />
          </g>
        </>
      );
  }
}

export function FrameSizeThumb({
  outerWidthMm,
  outerHeightMm,
  cityId = 'paris',
}: FrameSizeThumbProps) {
  const rawId = useId();
  const clipId = `city-frame-${cityId}-${rawId.replace(/[^a-zA-Z0-9_-]/g, '')}`;

  let w = Math.max(1, outerWidthMm) * BASE_SCALE;
  let h = Math.max(1, outerHeightMm) * BASE_SCALE;

  if (w > MAX_W || h > MAX_H) {
    const down = Math.min(MAX_W / w, MAX_H / h);
    w *= down;
    h *= down;
  }

  const shortSide = Math.min(w, h);
  if (shortSide < MIN_SIDE) {
    const up = MIN_SIDE / shortSide;
    w *= up;
    h *= up;
    if (w > MAX_W || h > MAX_H) {
      const clamp = Math.min(MAX_W / w, MAX_H / h);
      w *= clamp;
      h *= clamp;
    }
  }

  const x = (SVG_W - w) / 2;
  const y = (SVG_H - h) / 2;
  const border = w >= 46 || h >= 46 ? 3.4 : 2.8;
  const ix = x + border;
  const iy = y + border;
  const iw = Math.max(8, w - border * 2);
  const ih = Math.max(8, h - border * 2);

  return (
    <svg
      className="frame-size-thumb"
      viewBox={`0 0 ${SVG_W} ${SVG_H}`}
      aria-hidden="true"
    >
      <defs>
        <clipPath id={clipId}>
          <rect x={ix} y={iy} width={iw} height={ih} rx="0.5" />
        </clipPath>
      </defs>

      <rect
        x={x + 1.2}
        y={y + 1.8}
        width={w}
        height={h}
        rx="1.8"
        fill="rgba(30, 24, 18, 0.16)"
      />

      <rect
        x={x}
        y={y}
        width={w}
        height={h}
        rx="1.6"
        fill="#b57d47"
        stroke="#7c5129"
        strokeWidth="0.9"
      />

      <g clipPath={`url(#${clipId})`}>
        <CityMapArtwork cityId={cityId} />
      </g>

      <rect
        x={ix}
        y={iy}
        width={iw}
        height={ih}
        rx="0.5"
        fill="none"
        stroke="rgba(40, 28, 18, 0.32)"
        strokeWidth="0.7"
      />
    </svg>
  );
}
