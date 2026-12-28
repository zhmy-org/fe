import { ChangeEvent, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  Box,
  Brush,
  CheckCircle2,
  Clock,
  Eye,
  FileText,
  Frame,
  ImagePlus,
  LayoutGrid,
  Loader2,
  MapPin,
  MoveHorizontal,
  MoveVertical,
  Palette,
  ShoppingBag,
  Sparkles,
  SplitSquareHorizontal,
  Truck,
  Upload,
  Wand2,
} from 'lucide-react';
import {
  AuthUser,
  Currency,
  Language,
  OrderItem,
  PbnFormatConfigDto,
  PbnFormatId,
  PbnFrameOption,
  PbnOrientation,
  PbnPresetDto,
  PbnPreviewResponse,
  PbnPromoConfigDto,
  PbnStyle,
  PbnStyleMetaDto,
  PbnTier,
  PbnTierConfigDto,
} from '../types/map';
import { formatPrice } from '../i18n/translations';
import { ApiError, fetchPbnPresets, fetchPbnPreview } from '../services/api';

interface PaintByNumbersStudioProps {
  lang: Language;
  currency: Currency;
  authUser: AuthUser | null;
  onOpenAuth: (mode: 'login' | 'register') => void;
  onAddToOrder: (item: OrderItem) => void;
}

type PreviewTab = 'painted' | 'numbered' | 'compare';

const FORMAT_ORDER: PbnFormatId[] = [
  'a4-21x30',
  'square-30x30',
  'standard-30x40',
  'diptych-2x30x40',
  'triptych-3x30x40',
  'large-40x50',
  'large-50x70',
];

const DEFAULT_PROMO: PbnPromoConfigDto = {
  freeShippingThresholdRsd: 4500,
  standardShippingRsd: 400,
  bundleMinItems: 2,
  bundleDiscountPercent: 10,
  pickupLocationSr: 'Zemun / Novi Beograd',
  pickupLocationEn: 'Zemun / New Belgrade',
};

const DEFAULT_FORMATS: Record<PbnFormatId, PbnFormatConfigDto> = {
  'a4-21x30': {
    id: 'a4-21x30',
    labelSr: '21×30 cm (A4)',
    labelEn: '21×30 cm (A4)',
    badgeSr: 'Poklon / Mali',
    badgeEn: 'Gift / Small',
    descSr: 'Idealan za brz poklon, decu i prvi rad.',
    descEn: 'Great for quick gifts, kids, and first paintings.',
    panelWidthMm: 210,
    panelHeightMm: 300,
    panelCount: 1,
    basePriceRsd: 2900,
    woodenFrameAddOnRsd: 800,
    leadTimeSr: '1–3 radna dana',
    leadTimeEn: '1–3 business days',
    isOutsourcedLarge: false,
    recommendedTier: 'express',
  },
  'square-30x30': {
    id: 'square-30x30',
    labelSr: '30×30 cm (Kvadrat)',
    labelEn: '30×30 cm (Square)',
    badgeSr: 'Portreti i ljubimci',
    badgeEn: 'Portraits & pets',
    descSr: 'Savršena razmera za ljubimce, parove i kvadratne kadrove.',
    descEn: 'Ideal crop for pets, couples, and square photos.',
    panelWidthMm: 300,
    panelHeightMm: 300,
    panelCount: 1,
    basePriceRsd: 3500,
    woodenFrameAddOnRsd: 900,
    leadTimeSr: '1–3 radna dana',
    leadTimeEn: '1–3 business days',
    isOutsourcedLarge: false,
    recommendedTier: 'beginner',
  },
  'standard-30x40': {
    id: 'standard-30x40',
    labelSr: '30×40 cm (Standard)',
    labelEn: '30×40 cm (Standard)',
    badgeSr: 'Najpopularniji',
    badgeEn: 'Bestseller',
    descSr: 'Naš najtraženiji format sa sjajnim balansom veličine i detalja.',
    descEn: 'Our bestselling size with balanced detail and wall presence.',
    panelWidthMm: 300,
    panelHeightMm: 400,
    panelCount: 1,
    basePriceRsd: 3900,
    woodenFrameAddOnRsd: 1000,
    leadTimeSr: '1–3 radna dana',
    leadTimeEn: '1–3 business days',
    isOutsourcedLarge: false,
    recommendedTier: 'beginner',
  },
  'diptych-2x30x40': {
    id: 'diptych-2x30x40',
    labelSr: 'Diptih · 2× 30×40 cm',
    labelEn: 'Diptych · 2× 30×40 cm',
    badgeSr: '2 panela · Ušteda',
    badgeEn: '2 panels · Bundle',
    descSr: 'Velika slika iz 2 spojiva platna (60×40 ili 80×30 cm).',
    descEn: 'Statement artwork split across 2 panels (60×40 or 80×30 cm).',
    panelWidthMm: 300,
    panelHeightMm: 400,
    panelCount: 2,
    basePriceRsd: 6900,
    woodenFrameAddOnRsd: 1800,
    leadTimeSr: '1–3 radna dana',
    leadTimeEn: '1–3 business days',
    isOutsourcedLarge: false,
    recommendedTier: 'advanced',
  },
  'triptych-3x30x40': {
    id: 'triptych-3x30x40',
    labelSr: 'Triptih · 3× 30×40 cm',
    labelEn: 'Triptych · 3× 30×40 cm',
    badgeSr: '3 panela · Ušteda',
    badgeEn: '3 panels · Bundle',
    descSr: 'Panoramski zidni set iz 3 platna (90×40 ili 120×30 cm).',
    descEn: 'Panoramic wall-art set across 3 panels (90×40 or 120×30 cm).',
    panelWidthMm: 300,
    panelHeightMm: 400,
    panelCount: 3,
    basePriceRsd: 9800,
    woodenFrameAddOnRsd: 2600,
    leadTimeSr: '1–3 radna dana',
    leadTimeEn: '1–3 business days',
    isOutsourcedLarge: false,
    recommendedTier: 'advanced',
  },
  'large-40x50': {
    id: 'large-40x50',
    labelSr: '40×50 cm (Veliki)',
    labelEn: '40×50 cm (Large)',
    badgeSr: 'Po narudžbini',
    badgeEn: 'Made to order',
    descSr: 'Veliko platno iz jednog dela (+1–2 dana za pripremu).',
    descEn: 'Large single-piece canvas (+1–2 days preparation).',
    panelWidthMm: 400,
    panelHeightMm: 500,
    panelCount: 1,
    basePriceRsd: 5400,
    woodenFrameAddOnRsd: 1400,
    leadTimeSr: '2–4 radna dana (+1–2 dana)',
    leadTimeEn: '2–4 business days (+1–2 days)',
    isOutsourcedLarge: true,
    recommendedTier: 'advanced',
  },
  'large-50x70': {
    id: 'large-50x70',
    labelSr: '50×70 cm (XL)',
    labelEn: '50×70 cm (XL)',
    badgeSr: 'Po narudžbini',
    badgeEn: 'Made to order',
    descSr: 'Najveće platno iz jednog dela (+1–2 dana za pripremu).',
    descEn: 'Largest single-piece canvas (+1–2 days preparation).',
    panelWidthMm: 500,
    panelHeightMm: 700,
    panelCount: 1,
    basePriceRsd: 6900,
    woodenFrameAddOnRsd: 1900,
    leadTimeSr: '2–4 radna dana (+1–2 dana)',
    leadTimeEn: '2–4 business days (+1–2 days)',
    isOutsourcedLarge: true,
    recommendedTier: 'advanced',
  },
};

const DEFAULT_TIERS: Record<PbnTier, PbnTierConfigDto> = {
  express: {
    id: 'express',
    labelSr: 'Brzi set · 6 boja',
    labelEn: 'Express · 6 colors',
    paintTimeSr: '~1–2 sata',
    paintTimeEn: '~1–2 hrs',
    widthMm: 300,
    heightMm: 400,
    colorCount: 6,
    defaultSpeckMm: 3.0,
    brushes: ['#4/#6 medium', '#0/#1 detail'],
    priceRsd: 3500,
    priceDeltaRsd: -400,
  },
  beginner: {
    id: 'beginner',
    labelSr: 'Početni · 12 boja',
    labelEn: 'Beginner · 12 colors',
    paintTimeSr: '~3–5 sati',
    paintTimeEn: '~3–5 hrs',
    widthMm: 300,
    heightMm: 400,
    colorCount: 12,
    defaultSpeckMm: 2.0,
    brushes: ['#4/#6 medium', '#0/#1 detail'],
    priceRsd: 3900,
    priceDeltaRsd: 0,
  },
  advanced: {
    id: 'advanced',
    labelSr: 'Napredni · 24 boje',
    labelEn: 'Advanced · 24 colors',
    paintTimeSr: '~8–14 sati',
    paintTimeEn: '~8–14 hrs',
    widthMm: 300,
    heightMm: 400,
    colorCount: 24,
    defaultSpeckMm: 1.5,
    brushes: ['#4/#6 medium', '#0/#1 detail'],
    priceRsd: 4400,
    priceDeltaRsd: 500,
  },
};

const DEFAULT_STYLES: PbnStyleMetaDto[] = [
  {
    id: 'natural',
    labelSr: 'Prirodne boje',
    labelEn: 'Real Colors',
    descSr: 'Stvarne boje tvoje slike sa čistom podelom zona.',
    descEn: 'True real colors from your photo with clean paint zones.',
  },
  {
    id: 'graphite-noir',
    labelSr: 'Crno-belo / Grafit',
    labelEn: 'Black & White',
    descSr: 'Klasični crno-beli i grafitni tonovi od bele do crne.',
    descEn: 'Classic B&W charcoal ramp from white to black.',
  },
  {
    id: 'cartoon',
    labelSr: 'Crtani stil',
    labelEn: 'Cartoon Style',
    descSr: 'Prvo pretvara sliku u crtani stil sa konturama, zatim deli boje.',
    descEn: 'Converts image to cartoon with bold lines first, then divides colors.',
  },
  {
    id: 'artistic',
    labelSr: 'Umetnički / Ulje',
    labelEn: 'Artistic Painting',
    descSr: 'Prvo stvara efekat ulja na platnu potezima četke, zatim deli boje.',
    descEn: 'Applies oil-brushstroke effect first, then splits into paint zones.',
  },
];

function PanelSeams({ panelCount }: { panelCount: number }) {
  if (panelCount <= 1) return null;
  return (
    <div className="pbn-panel-seams" aria-hidden="true">
      {Array.from({ length: panelCount - 1 }, (_, i) => (
        <span
          key={i}
          className="pbn-panel-seam"
          style={{ left: `${((i + 1) / panelCount) * 100}%` }}
        />
      ))}
    </div>
  );
}

export function PaintByNumbersStudio({
  lang,
  currency,
  authUser,
  onOpenAuth,
  onAddToOrder,
}: PaintByNumbersStudioProps) {
  const sr = lang === 'sr';

  const [presets, setPresets] = useState<PbnPresetDto[]>([]);
  const [formats, setFormats] = useState<Record<PbnFormatId, PbnFormatConfigDto>>(DEFAULT_FORMATS);
  const [tiers, setTiers] = useState<Record<PbnTier, PbnTierConfigDto>>(DEFAULT_TIERS);
  const [styles, setStyles] = useState<PbnStyleMetaDto[]>(DEFAULT_STYLES);
  const [promo, setPromo] = useState<PbnPromoConfigDto>(DEFAULT_PROMO);

  const [selectedPresetId, setSelectedPresetId] = useState<string>('belgrade-kalemegdan');
  const [sourceMode, setSourceMode] = useState<'preset' | 'upload'>('preset');

  const [uploadedName, setUploadedName] = useState<string | null>(null);
  const [uploadedDataUrl, setUploadedDataUrl] = useState<string | null>(null);
  const [uploadedDims, setUploadedDims] = useState<{ w: number; h: number } | null>(null);
  const [copyrightOk, setCopyrightOk] = useState(false);

  const [formatId, setFormatId] = useState<PbnFormatId>('standard-30x40');
  const [frameOption, setFrameOption] = useState<PbnFrameOption>('stretched-only');
  const [orient, setOrient] = useState<PbnOrientation>('auto');
  const [cropOffsetX, setCropOffsetX] = useState(0.5);
  const [cropOffsetY, setCropOffsetY] = useState(0.5);
  const [tier, setTier] = useState<PbnTier>('beginner');
  const [style, setStyle] = useState<PbnStyle>('natural');
  const [simplifyBackground, setSimplifyBackground] = useState(false);
  const [showTint, setShowTint] = useState(true);
  const [previewTab, setPreviewTab] = useState<PreviewTab>('painted');

  const [preview, setPreview] = useState<PbnPreviewResponse | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [addedFlash, setAddedFlash] = useState(false);

  const abortRef = useRef<AbortController | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const cropThumbRef = useRef<HTMLDivElement | null>(null);
  const draggingCropRef = useRef(false);

  useEffect(() => {
    let active = true;
    fetchPbnPresets()
      .then((res) => {
        if (!active) return;
        setPresets(res.presets);
        if (res.formats) setFormats(res.formats);
        setTiers(res.tiers);
        if (Array.isArray(res.styles) && res.styles.length > 0) {
          setStyles(res.styles);
        }
        if (res.promo) setPromo(res.promo);
      })
      .catch(() => {
        // Fallback defaults keep configurator responsive
      });
    return () => {
      active = false;
    };
  }, []);

  const loadPreview = useCallback(async () => {
    if (sourceMode === 'upload' && (!uploadedDataUrl || !authUser)) {
      return;
    }
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    setIsLoading(true);
    setError(null);
    try {
      const payload =
        sourceMode === 'upload' && uploadedDataUrl
          ? {
              imageBase64: uploadedDataUrl,
              formatId,
              frameOption,
              orient,
              cropOffsetX,
              cropOffsetY,
              tier,
              style,
              simplifyBackground,
              showTint,
            }
          : {
              presetId: selectedPresetId,
              formatId,
              frameOption,
              orient,
              cropOffsetX,
              cropOffsetY,
              tier,
              style,
              simplifyBackground,
              showTint,
            };

      const res = await fetchPbnPreview(payload, controller.signal);
      if (controller.signal.aborted) return;
      setPreview(res);
    } catch (err) {
      if (controller.signal.aborted) return;
      if (err instanceof ApiError && err.status === 401) {
        setError(
          sr
            ? 'Prijavi se da bi generisao pregled za sopstvenu fotografiju.'
            : 'Please sign in to preview your own photo.'
        );
      } else {
        setError(
          err instanceof Error
            ? err.message
            : sr
              ? 'Greška pri generisanju pregleda platna.'
              : 'Failed to generate canvas preview.'
        );
      }
    } finally {
      if (abortRef.current === controller) {
        setIsLoading(false);
      }
    }
  }, [
    authUser,
    cropOffsetX,
    cropOffsetY,
    formatId,
    frameOption,
    orient,
    selectedPresetId,
    showTint,
    simplifyBackground,
    sourceMode,
    sr,
    style,
    tier,
    uploadedDataUrl,
  ]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void loadPreview();
    }, 220);
    return () => window.clearTimeout(timer);
  }, [loadPreview]);

  const activeFormatCfg = formats[formatId] ?? DEFAULT_FORMATS['standard-30x40'];
  const activeTierCfg = tiers[tier];
  const isSquareFormat = formatId === 'square-30x30';
  const fallbackPriceRsd = Math.max(
    1900,
    activeFormatCfg.basePriceRsd +
      activeTierCfg.priceDeltaRsd +
      (frameOption === 'wooden-frame' ? activeFormatCfg.woodenFrameAddOnRsd : 0)
  );
  const priceRsd = preview?.estimatedPriceRsd ?? fallbackPriceRsd;
  const remainingForFreeRsd = Math.max(0, promo.freeShippingThresholdRsd - priceRsd);
  const activePanelCount = preview?.panelCount ?? activeFormatCfg.panelCount;
  const frameClass = frameOption === 'wooden-frame' ? 'is-framed' : 'is-stretched';
  const colorCount = preview?.pots.length ?? activeTierCfg.colorCount;
  const totalPots =
    preview?.pots.reduce((sum, p) => sum + p.pots3mlCount, 0) ?? colorCount;
  const extraPots = Math.max(0, totalPots - colorCount);

  const canvasWidthCm = preview ? Math.round(preview.canvasMm.width / 10) : Math.round((activeFormatCfg.panelWidthMm * activeFormatCfg.panelCount) / 10);
  const canvasHeightCm = preview ? Math.round(preview.canvasMm.height / 10) : Math.round(activeFormatCfg.panelHeightMm / 10);
  const panelWidthCm = preview ? Math.round(preview.panelMm.width / 10) : Math.round(activeFormatCfg.panelWidthMm / 10);
  const previewMaxWidthPx = Math.round(Math.min(620, Math.max(220, 120 + canvasWidthCm * 6.5)));
  const widthRulerLabel =
    activePanelCount > 1
      ? `${activePanelCount}× ${panelWidthCm} cm (${canvasWidthCm} cm)`
      : `${canvasWidthCm} cm`;
  const heightRulerLabel = `${canvasHeightCm} cm`;

  const activePreset = useMemo(
    () => presets.find((p) => p.id === selectedPresetId) ?? null,
    [presets, selectedPresetId]
  );

  const activeStyleMeta = useMemo(
    () => styles.find((s) => s.id === style) ?? styles[0],
    [style, styles]
  );

  const resolutionBadge = useMemo(() => {
    if (!uploadedDims) return null;
    const minSide = Math.min(uploadedDims.w, uploadedDims.h);
    const maxSide = Math.max(uploadedDims.w, uploadedDims.h);
    const optimal = minSide >= 1200 && maxSide >= 1600;
    return {
      optimal,
      text: optimal
        ? sr
          ? `Odlična rezolucija (${uploadedDims.w}×${uploadedDims.h} px)`
          : `Optimal resolution (${uploadedDims.w}×${uploadedDims.h} px)`
        : sr
          ? `Niska rezolucija (${uploadedDims.w}×${uploadedDims.h} px) — preporuka 1500×2000+`
          : `Low resolution (${uploadedDims.w}×${uploadedDims.h} px) — aim for 1500×2000+`,
    };
  }, [sr, uploadedDims]);

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!/^image\/(jpeg|png|webp)$/.test(file.type)) {
      setError(
        sr ? 'Podržani su JPG, PNG i WebP fajlovi.' : 'Please choose a JPG, PNG, or WebP image.'
      );
      return;
    }
    if (file.size > 15 * 1024 * 1024) {
      setError(sr ? 'Maksimalna veličina slike je 15 MB.' : 'Maximum photo size is 15 MB.');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = String(reader.result ?? '');
      setUploadedName(file.name);
      setUploadedDataUrl(dataUrl);
      setSourceMode('upload');
      setCropOffsetX(0.5);
      setCropOffsetY(0.5);
      setError(null);

      const img = new Image();
      img.onload = () => setUploadedDims({ w: img.naturalWidth, h: img.naturalHeight });
      img.src = dataUrl;
    };
    reader.readAsDataURL(file);
  };

  const handleOrder = () => {
    const title =
      sourceMode === 'upload' && uploadedName
        ? `PBN: ${uploadedName.replace(/\.[^.]+$/, '')}`
        : `PBN: ${sr ? activePreset?.titleSr ?? 'Kalemegdan' : activePreset?.titleEn ?? 'Kalemegdan'}`;

    const canvasPrintLabel = showTint
      ? sr
        ? 'Pastelna pomoć'
        : 'Guided Pastel'
      : sr
        ? 'Klasično'
        : 'Classic';

    const dimsLabel = preview
      ? preview.panelCount > 1
        ? `${preview.panelCount}× ${preview.panelMm.width}×${preview.panelMm.height} mm`
        : `${preview.canvasMm.width}×${preview.canvasMm.height} mm`
      : activeFormatCfg.panelCount > 1
        ? `${activeFormatCfg.panelCount}× ${activeFormatCfg.panelWidthMm}×${activeFormatCfg.panelHeightMm} mm`
        : `${activeFormatCfg.panelWidthMm}×${activeFormatCfg.panelHeightMm} mm`;

    const item: OrderItem = {
      id: `pbn-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      createdAt: new Date().toISOString(),
      title,
      subtitle: `${sr ? activeTierCfg.labelSr : activeTierCfg.labelEn} · ${sr ? activeStyleMeta.labelSr : activeStyleMeta.labelEn} · ${canvasPrintLabel}${simplifyBackground ? (sr ? ' · Uprošćena pozadina' : ' · Simplified bg') : ''}`,
      mode: 'paint-by-numbers',
      frameSizeLabel: sr ? activeFormatCfg.labelSr : activeFormatCfg.labelEn,
      woodFinishLabel:
        frameOption === 'wooden-frame'
          ? sr
            ? 'Sa drvenim ramom'
            : 'With wooden frame'
          : sr
            ? 'Bez rama (zategnuto platno)'
            : 'No frame (stretched canvas)',
      materialLabel: sr
        ? `${colorCount} akrilnih boja`
        : `${colorCount} acrylic colors`,
      bounds: { north: 0, south: 0, east: 0, west: 0 },
      priceRsd,
      dimensionsMm: dimsLabel,
    };
    onAddToOrder(item);
    setAddedFlash(true);
    window.setTimeout(() => setAddedFlash(false), 1800);
  };

  const uploadBlocked = sourceMode === 'upload' && !copyrightOk;
  const cropMeta = preview?.cropMeta ?? null;
  const showCropBar = Boolean(cropMeta && (cropMeta.canPanX || cropMeta.canPanY));

  const updateCropFromClientPos = useCallback(
    (clientX: number, clientY: number) => {
      const el = cropThumbRef.current;
      if (!el || !cropMeta) return;
      const rect = el.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      if (cropMeta.canPanX) {
        const w = cropMeta.cropBoxNorm.w;
        const maxLeft = Math.max(0.001, 1 - w);
        const relX = (clientX - rect.left) / rect.width;
        const next = Math.max(0, Math.min(1, (relX - w / 2) / maxLeft));
        setCropOffsetX(Math.round(next * 50) / 50);
      }
      if (cropMeta.canPanY) {
        const h = cropMeta.cropBoxNorm.h;
        const maxTop = Math.max(0.001, 1 - h);
        const relY = (clientY - rect.top) / rect.height;
        const next = Math.max(0, Math.min(1, (relY - h / 2) / maxTop));
        setCropOffsetY(Math.round(next * 50) / 50);
      }
    },
    [cropMeta]
  );

  const liveCropLeftPct = cropMeta
    ? cropMeta.canPanX
      ? cropOffsetX * Math.max(0, 1 - cropMeta.cropBoxNorm.w) * 100
      : 0
    : 0;
  const liveCropTopPct = cropMeta
    ? cropMeta.canPanY
      ? cropOffsetY * Math.max(0, 1 - cropMeta.cropBoxNorm.h) * 100
      : 0
    : 0;

  return (
    <div className="pbn-layout">
      <div className="pbn-left-col">
        {/* Curated Serbia Gallery + Drop Photo */}
        <div className="panel-card pbn-card">
          <div className="pbn-card-head">
            <div>
              <h3>
                <Sparkles size={17} />
                <span>
                  {sr
                    ? 'Odaberi motiv Srbije ili ubaci svoju sliku'
                    : 'Choose a Serbia Design or Drop Your Photo'}
                </span>
              </h3>
              <p>
                {sr
                  ? 'Prave fotografije Srbije pretvorene u numerisane zone sa kvalitetnim akrilnim bojama.'
                  : 'Real photographs of Serbia converted into numbered zones with acrylic paints.'}
              </p>
            </div>
          </div>

          <div className="pbn-preset-grid">
            {presets.map((preset) => {
              const active = sourceMode === 'preset' && selectedPresetId === preset.id;
              return (
                <button
                  key={preset.id}
                  type="button"
                  className={`pbn-preset-card ${active ? 'is-active' : ''}`}
                  onClick={() => {
                    setSourceMode('preset');
                    setSelectedPresetId(preset.id);
                    setCropOffsetX(0.5);
                    setCropOffsetY(0.5);
                    setError(null);
                  }}
                >
                  <div className="pbn-preset-thumb">
                    {preset.thumbnailDataUrl ? (
                      <img
                        src={preset.thumbnailDataUrl}
                        alt={sr ? preset.titleSr : preset.titleEn}
                      />
                    ) : (
                      <ImagePlus size={22} />
                    )}
                  </div>
                  <strong>{sr ? preset.titleSr : preset.titleEn}</strong>
                  <span>{sr ? preset.descSr : preset.descEn}</span>
                </button>
              );
            })}
          </div>

          {/* Photo Input + Quality Tips */}
          <div className="pbn-upload-box">
            <div className="pbn-upload-main">
              <div className="pbn-upload-copy">
                <strong>
                  <Upload size={15} />
                  <span>{sr ? 'Ubaci svoju fotografiju' : 'Add Your Own Photo'}</span>
                </strong>
                <p>
                  {sr
                    ? 'JPG, PNG ili WebP (do 15 MB). Dobijaš pregled odmah; fajl za štampu ostaje zaštićen u radionici.'
                    : 'JPG, PNG, or WebP (up to 15 MB). Instant preview; print production file stays private in the workshop.'}
                </p>
              </div>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                hidden
                onChange={handleFileChange}
              />
              {authUser ? (
                <button
                  type="button"
                  className="btn-secondary pbn-upload-btn"
                  onClick={() => fileInputRef.current?.click()}
                >
                  <ImagePlus size={16} />
                  <span>
                    {uploadedName
                      ? uploadedName.slice(0, 20)
                      : sr
                        ? 'Izaberi sliku'
                        : 'Select Photo'}
                  </span>
                </button>
              ) : (
                <button
                  type="button"
                  className="btn-secondary pbn-upload-btn"
                  onClick={() => onOpenAuth('login')}
                >
                  <span>{sr ? 'Prijavi se za svoju sliku' : 'Sign In for Your Photo'}</span>
                </button>
              )}
            </div>

            {resolutionBadge && (
              <div className={`pbn-res-badge ${resolutionBadge.optimal ? 'is-ok' : 'is-warn'}`}>
                {resolutionBadge.optimal ? (
                  <CheckCircle2 size={14} />
                ) : (
                  <AlertTriangle size={14} />
                )}
                <span>{resolutionBadge.text}</span>
              </div>
            )}

            <ul className="pbn-tips-list">
              <li>
                {sr
                  ? 'Brzi set (6 boja): ~1–2 sata slikanja za brz i efektan rad.'
                  : 'Express (6 colors): ~1–2 hrs for a fast, rewarding painting.'}
              </li>
              <li>
                {sr
                  ? 'Glavni motiv treba da zauzima 60–80% kadra.'
                  : 'Keep the main subject filling 60–80% of the frame.'}
              </li>
              <li>
                {sr
                  ? 'Ako je pozadina bučna, uključi opciju „Uprosti pozadinu”.'
                  : 'If the background is busy, toggle “Simplify Background”.'}
              </li>
              <li>
                {sr
                  ? 'Preporučena rezolucija: 1500×2000 do 3000×4000 px.'
                  : 'Ideal photo resolution: 1500×2000 up to 3000×4000 px.'}
              </li>
            </ul>

            {sourceMode === 'upload' && (
              <label className="pbn-consent-row">
                <input
                  type="checkbox"
                  checked={copyrightOk}
                  onChange={(e) => setCopyrightOk(e.target.checked)}
                />
                <span>
                  {sr
                    ? 'Potvrđujem da imam prava / dozvolu za korišćenje ove fotografije.'
                    : 'I confirm I hold copyright/permission to use this photo.'}
                </span>
              </label>
            )}
          </div>
        </div>

        {/* Live Canvas Preview Stage */}
        <div className="panel-card pbn-card">
          <div className="pbn-stage-toolbar">
            <div className="pbn-mode-tabs" role="tablist">
              <button
                type="button"
                role="tab"
                aria-selected={previewTab === 'painted'}
                className={previewTab === 'painted' ? 'active' : ''}
                onClick={() => setPreviewTab('painted')}
              >
                <Palette size={15} />
                <span>{sr ? 'Naslikani pregled' : 'Painted Preview'}</span>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={previewTab === 'numbered'}
                className={previewTab === 'numbered' ? 'active' : ''}
                onClick={() => setPreviewTab('numbered')}
              >
                <Eye size={15} />
                <span>{sr ? 'Platno sa brojevima' : 'Numbered Canvas'}</span>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={previewTab === 'compare'}
                className={previewTab === 'compare' ? 'active' : ''}
                onClick={() => setPreviewTab('compare')}
              >
                <SplitSquareHorizontal size={15} />
                <span>{sr ? 'Uporedi' : 'Compare'}</span>
              </button>
            </div>

            <div className="pbn-toolbar-controls">
              <div className="pbn-seg-control" role="group" aria-label={sr ? 'Izbor rama' : 'Frame option'}>
                <button
                  type="button"
                  className={frameOption === 'stretched-only' ? 'is-active' : ''}
                  onClick={() => setFrameOption('stretched-only')}
                >
                  {sr ? 'Bez rama' : 'No frame'}
                </button>
                <button
                  type="button"
                  className={frameOption === 'wooden-frame' ? 'is-active' : ''}
                  onClick={() => setFrameOption('wooden-frame')}
                >
                  {sr ? 'Sa ramom' : 'With frame'}
                </button>
              </div>

              <div className="pbn-seg-control" role="group" aria-label={sr ? 'Stil štampe platna' : 'Canvas print style'}>
                <button
                  type="button"
                  className={!showTint ? 'is-active' : ''}
                  onClick={() => setShowTint(false)}
                >
                  {sr ? 'Klasično (belo platno)' : 'Classic (white)'}
                </button>
                <button
                  type="button"
                  className={showTint ? 'is-active' : ''}
                  onClick={() => setShowTint(true)}
                >
                  {sr ? 'Pastelna pomoć (14%)' : 'Guided Pastel (14%)'}
                </button>
              </div>

              {!isSquareFormat && (
                <div className="pbn-seg-control" role="group" aria-label={sr ? 'Orijentacija platna' : 'Canvas orientation'}>
                  {(['auto', 'portrait', 'landscape'] as PbnOrientation[]).map((o) => (
                    <button
                      key={o}
                      type="button"
                      className={orient === o ? 'is-active' : ''}
                      onClick={() => setOrient(o)}
                    >
                      {o === 'auto'
                        ? 'Auto'
                        : o === 'portrait'
                          ? sr
                            ? 'Uspravno'
                            : 'Portrait'
                          : sr
                            ? 'Položeno'
                            : 'Landscape'}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          {error && <div className="pbn-error-banner">{error}</div>}

          {showCropBar && cropMeta && preview?.fullSourcePreviewDataUrl && (
            <div className="pbn-crop-bar">
              <div
                ref={cropThumbRef}
                className="pbn-crop-thumb-wrap"
                role="application"
                aria-label={sr ? 'Izaberi deo slike za štampu' : 'Pick crop area'}
                onPointerDown={(e) => {
                  draggingCropRef.current = true;
                  e.currentTarget.setPointerCapture(e.pointerId);
                  updateCropFromClientPos(e.clientX, e.clientY);
                }}
                onPointerMove={(e) => {
                  if (!draggingCropRef.current) return;
                  updateCropFromClientPos(e.clientX, e.clientY);
                }}
                onPointerUp={() => {
                  draggingCropRef.current = false;
                }}
                onPointerCancel={() => {
                  draggingCropRef.current = false;
                }}
              >
                <img
                  src={preview.fullSourcePreviewDataUrl}
                  alt={sr ? 'Cela slika — prevuci okvir' : 'Full photo — drag crop frame'}
                  draggable={false}
                />
                <div
                  className="pbn-crop-window"
                  style={{
                    left: `${liveCropLeftPct}%`,
                    top: `${liveCropTopPct}%`,
                    width: `${cropMeta.cropBoxNorm.w * 100}%`,
                    height: `${cropMeta.cropBoxNorm.h * 100}%`,
                  }}
                >
                  <span className="pbn-crop-drag-pill" aria-hidden="true">
                    {cropMeta.canPanX ? (
                      <MoveHorizontal size={14} />
                    ) : (
                      <MoveVertical size={14} />
                    )}
                  </span>
                </div>
              </div>

              <div className="pbn-crop-controls">
                <strong>
                  {cropMeta.canPanX
                    ? sr
                      ? 'Prevuci okvir levo ↔ desno'
                      : 'Drag frame left ↔ right'
                    : sr
                      ? 'Prevuci okvir gore ↕ dole'
                      : 'Drag frame top ↕ bottom'}
                </strong>
                <div className="pbn-crop-foot">
                  <span>
                    {sr
                      ? 'Povuci beli okvir direktno na slici da izabereš kadar.'
                      : 'Drag the white frame directly on the photo to pick your crop.'}
                  </span>
                  <button
                    type="button"
                    className="pbn-crop-reset"
                    onClick={() => {
                      setCropOffsetX(0.5);
                      setCropOffsetY(0.5);
                    }}
                  >
                    {sr ? 'Centriraj' : 'Center'}
                  </button>
                </div>
              </div>
            </div>
          )}

          <div className="pbn-stage-viewport">
            {isLoading && (
              <div className="pbn-loading-overlay">
                <Loader2 size={24} className="spin" />
                <span>
                  {sr
                    ? 'Generišem zone i paletu boja...'
                    : 'Generating zones & color palette...'}
                </span>
              </div>
            )}

            {preview && previewTab === 'painted' && (
              <div
                className="pbn-sized-stage"
                style={{ maxWidth: `${previewMaxWidthPx}px` }}
              >
                <div className="pbn-dim-ruler-h" aria-label={sr ? `Širina ${widthRulerLabel}` : `Width ${widthRulerLabel}`}>
                  <span>{widthRulerLabel}</span>
                </div>
                <div className="pbn-sized-row">
                  <div
                    className={`pbn-canvas-frame ${frameClass} ${activePanelCount > 1 ? 'is-multipanel' : ''}`}
                  >
                    <img
                      src={preview.paintedPreviewDataUrl}
                      alt={sr ? 'Naslikani pregled platna' : 'Painted canvas preview'}
                    />
                    <PanelSeams panelCount={activePanelCount} />
                  </div>
                  <div className="pbn-dim-ruler-v" aria-label={sr ? `Visina ${heightRulerLabel}` : `Height ${heightRulerLabel}`}>
                    <span>{heightRulerLabel}</span>
                  </div>
                </div>
              </div>
            )}

            {preview && previewTab === 'numbered' && (
              <div
                className="pbn-sized-stage"
                style={{ maxWidth: `${previewMaxWidthPx}px` }}
              >
                <div className="pbn-dim-ruler-h" aria-label={sr ? `Širina ${widthRulerLabel}` : `Width ${widthRulerLabel}`}>
                  <span>{widthRulerLabel}</span>
                </div>
                <div className="pbn-sized-row">
                  <div
                    className={`pbn-canvas-frame ${frameClass} ${activePanelCount > 1 ? 'is-multipanel' : ''}`}
                  >
                    <img
                      src={preview.lineArtPreviewDataUrl}
                      alt={sr ? 'Platno sa brojevima' : 'Numbered canvas preview'}
                    />
                    <PanelSeams panelCount={activePanelCount} />
                  </div>
                  <div className="pbn-dim-ruler-v" aria-label={sr ? `Visina ${heightRulerLabel}` : `Height ${heightRulerLabel}`}>
                    <span>{heightRulerLabel}</span>
                  </div>
                </div>
              </div>
            )}

            {preview && previewTab === 'compare' && (
              <div className="pbn-compare-grid">
                <figure className={`pbn-canvas-frame ${frameClass}`}>
                  <img
                    src={preview.originalPreviewDataUrl}
                    alt={sr ? 'Originalna slika' : 'Original photo'}
                  />
                  <PanelSeams panelCount={activePanelCount} />
                  <figcaption>{sr ? 'Originalna slika' : 'Original'}</figcaption>
                </figure>
                <figure className={`pbn-canvas-frame ${frameClass}`}>
                  <img
                    src={preview.paintedPreviewDataUrl}
                    alt={sr ? 'Naslikani pregled' : 'Painted preview'}
                  />
                  <PanelSeams panelCount={activePanelCount} />
                  <figcaption>{sr ? 'Naslikano' : 'Painted'}</figcaption>
                </figure>
                <figure className={`pbn-canvas-frame ${frameClass}`}>
                  <img
                    src={preview.lineArtPreviewDataUrl}
                    alt={sr ? 'Platno sa brojevima' : 'Numbered canvas'}
                  />
                  <PanelSeams panelCount={activePanelCount} />
                  <figcaption>{sr ? 'Šablon sa brojevima' : 'Template'}</figcaption>
                </figure>
              </div>
            )}
          </div>

          {/* Visual Top-Down Paint Pots Palette */}
          {preview && (
            <div className="pbn-palette-section">
              <div className="pbn-palette-head">
                <strong>
                  {sr
                    ? `Paleta boja (${colorCount} boja)`
                    : `Color Palette (${colorCount} colors)`}
                </strong>
              </div>
              <div className="pbn-pots-grid" role="list" aria-label={sr ? 'Paleta boja' : 'Color palette'}>
                {preview.pots.map((pot) => {
                  const isLight =
                    pot.luminanceGroup === 'highlight' || pot.luminanceGroup === 'light';
                  return (
                    <div
                      key={pot.bottleId}
                      role="listitem"
                      className="pbn-pot-visual"
                      title={sr ? `Boja #${pot.potNumber}` : `Color #${pot.potNumber}`}
                      aria-label={
                        sr
                          ? `Boja #${pot.potNumber}${pot.pots3mlCount > 1 ? `, ${pot.pots3mlCount} posudice` : ''}`
                          : `Color #${pot.potNumber}${pot.pots3mlCount > 1 ? `, ${pot.pots3mlCount} pots` : ''}`
                      }
                    >
                      <span
                        className="pbn-pot-fill"
                        style={{
                          backgroundColor: pot.hex,
                          color: isLight ? '#1e2420' : '#ffffff',
                        }}
                      >
                        <span className="pbn-pot-number">{pot.potNumber}</span>
                      </span>
                      {pot.pots3mlCount > 1 && (
                        <em className="pbn-pot-count-badge">×{pot.pots3mlCount}</em>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Right Column: Configuration & Order */}
      <div className="pbn-right-col">
        <div className="panel-card pbn-config-card">
          {/* 1. Format platna */}
          <div className="pbn-config-block">
            <h4>{sr ? '1. Format platna' : '1. Canvas Size'}</h4>
            <select
              className="pbn-format-select"
              aria-label={sr ? 'Format platna' : 'Canvas Size'}
              value={formatId}
              onChange={(e) => setFormatId(e.target.value as PbnFormatId)}
            >
              {FORMAT_ORDER.map((id) => {
                const cfg = formats[id];
                if (!cfg) return null;
                return (
                  <option key={id} value={id}>
                    {sr ? cfg.labelSr : cfg.labelEn}
                  </option>
                );
              })}
            </select>
          </div>

          {/* 2. Složenost i broj boja (dropdown) */}
          <div className="pbn-config-block">
            <h4>{sr ? '2. Složenost i broj boja' : '2. Complexity & Colors'}</h4>
            <select
              className="pbn-format-select"
              aria-label={sr ? 'Složenost i broj boja' : 'Complexity & Colors'}
              value={tier}
              onChange={(e) => setTier(e.target.value as PbnTier)}
            >
              {(['express', 'beginner', 'advanced'] as PbnTier[]).map((id) => {
                const cfg = tiers[id];
                return (
                  <option key={id} value={id}>
                    {sr
                      ? `${cfg.labelSr} (${cfg.paintTimeSr})`
                      : `${cfg.labelEn} (${cfg.paintTimeEn})`}
                  </option>
                );
              })}
            </select>
          </div>

          {/* 3. Izbor rama */}
          <div className="pbn-config-block">
            <h4>{sr ? '3. Izbor rama' : '3. Frame Option'}</h4>
            <div className="pbn-mount-grid">
              <button
                type="button"
                className={`pbn-mount-card ${frameOption === 'stretched-only' ? 'is-active' : ''}`}
                onClick={() => setFrameOption('stretched-only')}
              >
                <strong>{sr ? 'Bez rama' : 'No frame'}</strong>
                <span>
                  {sr
                    ? 'Zategnuto platno, čiste bele ivice, spremno za kačenje.'
                    : 'Stretched canvas, clean white edges, ready to hang.'}
                </span>
              </button>
              <button
                type="button"
                className={`pbn-mount-card ${frameOption === 'wooden-frame' ? 'is-active' : ''}`}
                onClick={() => setFrameOption('wooden-frame')}
              >
                <strong>{sr ? 'Sa drvenim ramom' : 'With wooden frame'}</strong>
                <span>
                  {sr
                    ? 'Spoljašnji drveni ram (breza / čamovina).'
                    : 'Wooden outer display frame (birch / pine).'}
                </span>
              </button>
            </div>
          </div>

          {/* 4. Stil slike */}
          <div className="pbn-config-block">
            <h4>{sr ? '4. Stil slike' : '4. Image Style'}</h4>
            <p className="pbn-helper">
              {sr
                ? 'Prirodne boje čuvaju stvarne tonove slike; Crtani i Umetnički prvo stilizuju fotografiju.'
                : 'Real Colors keeps your photo’s true hues; Cartoon & Artistic stylize the image first.'}
            </p>
            <div className="pbn-style-grid">
              {styles.map((s) => {
                const active = style === s.id;
                return (
                  <button
                    key={s.id}
                    type="button"
                    className={`pbn-style-card ${active ? 'is-active' : ''}`}
                    onClick={() => setStyle(s.id)}
                  >
                    <strong>{sr ? s.labelSr : s.labelEn}</strong>
                    <span>{sr ? s.descSr : s.descEn}</span>
                  </button>
                );
              })}
            </div>

            <label className={`pbn-strip-toggle ${simplifyBackground ? 'is-on' : ''}`}>
              <input
                type="checkbox"
                checked={simplifyBackground}
                onChange={(e) => setSimplifyBackground(e.target.checked)}
              />
              <div className="pbn-strip-copy">
                <strong>
                  <Wand2 size={14} />
                  <span>
                    {sr
                      ? 'Uprosti pozadinu (fokus na portret)'
                      : 'Simplify Background (Portrait Focus)'}
                  </span>
                </strong>
                <span>
                  {sr
                    ? 'Pozadina preuzima smirene tonove iz palete glavnog motiva, tako da sve boje idu na detalje portreta.'
                    : 'Background reuses calm tones from the subject’s palette so every color goes to portrait detail.'}
                </span>
              </div>
            </label>
          </div>

          {/* Šta je uključeno u set */}
          <div className="pbn-config-block pbn-kit-summary">
            <h4>{sr ? 'Šta je uključeno u set' : 'What’s in Your Kit'}</h4>
            <ul>
              <li>
                <Frame size={14} />
                <span>
                  {sr
                    ? 'Zategnuto 100% pamučno platno (250–280 g/m²) sa vodootpornom štampom jasnih kontura i svetlosivih brojeva'
                    : 'Pre-stretched 100% cotton canvas (250–280 g/m²) with waterproof crisp outlines & light-gray numbers'}
                </span>
              </li>
              <li>
                <Palette size={14} />
                <span>
                  {sr
                    ? `${colorCount} akrilnih boja u numerisanim posudicama${extraPots > 0 ? ` (+${extraPots} dodatne za veće površine)` : ''}`
                    : `${colorCount} acrylic colors in numbered pots${extraPots > 0 ? ` (+${extraPots} extra for large areas)` : ''}`}
                </span>
              </li>
              <li>
                <Brush size={14} />
                <span>
                  {sr ? '2 četkice (2 veličine)' : '2 brushes (2 sizes)'}
                </span>
              </li>
              <li>
                <LayoutGrid size={14} />
                <span>
                  {sr
                    ? 'Organizator za posudice sa bojama'
                    : 'Paint-pot organizer tray'}
                </span>
              </li>
              <li>
                <FileText size={14} />
                <span>
                  {sr
                    ? 'Štampani A4 referentni list + prikaz gotove slike'
                    : 'Printed A4 color/number reference sheet + finished painting preview'}
                </span>
              </li>
              {frameOption === 'wooden-frame' && (
                <li>
                  <Frame size={14} />
                  <span>
                    {sr
                      ? 'Spoljašnji drveni ram (breza / čamovina)'
                      : 'Wooden outer display frame (birch / pine)'}
                  </span>
                </li>
              )}
              <li>
                <Box size={14} />
                <span>
                  {sr
                    ? 'Zaštitna kartonska kutija za slanje'
                    : 'Protective rigid cardboard shipping box'}
                </span>
              </li>
            </ul>
          </div>

          {/* Rok izrade i dostava */}
          <div className="pbn-shipping-box">
            <div>
              <Clock size={14} />
              <span>
                <strong>{sr ? 'Rok izrade:' : 'Lead time:'}</strong>{' '}
                {sr ? activeFormatCfg.leadTimeSr : activeFormatCfg.leadTimeEn}
              </span>
            </div>
            <div>
              <Truck size={14} />
              <span>
                {sr
                  ? `Kurirska dostava 1–2 radna dana · Besplatna preko ${formatPrice(promo.freeShippingThresholdRsd, currency)}`
                  : `Courier 1–2 business days · Free over ${formatPrice(promo.freeShippingThresholdRsd, currency)}`}
              </span>
            </div>
            <div>
              <MapPin size={14} />
              <span>
                {sr
                  ? `Lično preuzimanje: ${promo.pickupLocationSr} · ${promo.bundleDiscountPercent}% popust na ${promo.bundleMinItems}+ seta`
                  : `Local pickup: ${promo.pickupLocationEn} · ${promo.bundleDiscountPercent}% off ${promo.bundleMinItems}+ kits`}
              </span>
            </div>
          </div>

          <div className="pbn-order-footer">
            <div className="pbn-price-row">
              <span>{sr ? 'Ukupna cena seta' : 'Kit total price'}</span>
              <strong>{formatPrice(priceRsd, currency)}</strong>
            </div>
            <div className={`pbn-free-ship-pill ${remainingForFreeRsd === 0 ? 'is-unlocked' : ''}`}>
              {remainingForFreeRsd === 0
                ? sr
                  ? '✓ Besplatna dostava uključena!'
                  : '✓ Free shipping unlocked!'
                : sr
                  ? `Dodaj još ${formatPrice(remainingForFreeRsd, currency)} za besplatnu dostavu`
                  : `Add ${formatPrice(remainingForFreeRsd, currency)} more for free shipping`}
            </div>
            <button
              type="button"
              className="btn-primary full"
              disabled={isLoading || uploadBlocked || !preview}
              onClick={handleOrder}
            >
              <ShoppingBag size={16} />
              <span>
                {addedFlash
                  ? sr
                    ? 'Dodato u porudžbinu!'
                    : 'Added to Order!'
                  : sr
                    ? 'Dodaj set u porudžbinu'
                    : 'Add Kit to Order'}
              </span>
            </button>
            <small className="pbn-footnote">
              {sr
                ? 'Ručna priprema u Beogradu · Spremno za slikanje čim stigne'
                : 'Hand-packed in Belgrade · Ready to paint out of the box'}
            </small>
          </div>
        </div>
      </div>
    </div>
  );
}
