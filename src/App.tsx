import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AdminExportFormat,
  AuthUser,
  Currency,
  FabricationSettings,
  GeoBounds,
  Language,
  MapLayers,
  MapPreset,
  OrderItem,
  PrintabilityReport,
} from './types/map';
import { translations } from './i18n/translations';
import {
  MAP_PRESETS,
  RELIEF_MATERIALS,
  WOOD_FINISHES,
  resolveFrameSize,
} from './data/catalog';
import {
  ApiError,
  checkAdminPrintabilityApi,
  downloadAdminExportApi,
  fetchCurrentUser,
  fetchTier1Preview,
  logoutUser,
} from './services/api';
import {
  DecodedPreviewModel,
  decodeTier1Preview,
} from './services/previewDecoder';
import { Header } from './components/Header';
import { MapSelector } from './components/MapSelector';
import { Preview3D } from './components/Preview3D';
import { ConfigPanel } from './components/ConfigPanel';
import { OrderSummaryBar } from './components/OrderSummaryBar';
import { GuestStudioGate } from './components/GuestStudioGate';
import { AuthModal } from './components/AuthModal';
import { OrderDrawer } from './components/OrderDrawer';
import { AdminPortal } from './components/AdminPortal';
import { PaintByNumbersStudio } from './components/PaintByNumbersStudio';

const INITIAL_BOUNDS: GeoBounds = {
  north: 44.828,
  south: 44.812,
  east: 20.466,
  west: 20.442,
};

const INITIAL_SETTINGS: FabricationSettings = {
  mode: 'city',
  frameSizeId: '25x25',
  woodFinishId: 'oak',
  reliefMaterialId: 'pla-ivory',
  baseThicknessMm: 1.8,
  maxReliefHeightMm: 16,
  exaggeration: 1.8,
  smoothing: 1,
  buildingScale: 1.0,
  plaqueTitle: 'BEOGRAD — KALEMEGDAN',
  plaqueSubtitle: '44.82° N · 20.45° E',
  showFrame: true,
  wireframe: false,
  layers: {
    elevation: true,
    water: true,
    greenery: true,
    roads: true,
    buildings: true,
  },
  colorStyle: 'natural',
  waterCutout: true,
  markers: [],
  customPlatesX: 3,
  customPlatesY: 2,
  markerMount: 'socket',
  mapProvider: 'hybrid',
  filamentColorCount: 6,
  baseColorHex: '#efeae0',
  waterColorHex: '#1767a3',
  roadColorHex: '#5e646c',
  buildingColorHex: '#9ea4ac',
  greeneryColorHex: '#5a8f54',
  detailsColorHex: '#9ca49b',
};

export default function App() {
  const [lang, setLang] = useState<Language>('sr');
  const [currency, setCurrency] = useState<Currency>('RSD');
  const [settings, setSettings] = useState<FabricationSettings>(INITIAL_SETTINGS);

  const [authUser, setAuthUser] = useState<AuthUser | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authModalMode, setAuthModalMode] = useState<'login' | 'register'>('register');

  const [isGenerating, setIsGenerating] = useState(false);
  const [previewModel, setPreviewModel] = useState<DecodedPreviewModel | null>(null);
  const [previewError, setPreviewError] = useState<string | null>(null);

  const [orders, setOrders] = useState<OrderItem[]>([]);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [activeView, setActiveView] = useState<'store' | 'admin'>(() =>
    typeof window !== 'undefined' && window.location.pathname.startsWith('/admin')
      ? 'admin'
      : 'store'
  );
  const [activeStudio, setActiveStudio] = useState<'maps' | 'pbn'>(() =>
    typeof window !== 'undefined' && window.location.hash === '#paint-by-numbers'
      ? 'pbn'
      : 'maps'
  );

  useEffect(() => {
    const syncHash = () => {
      if (window.location.hash === '#paint-by-numbers') {
        setActiveStudio('pbn');
      } else if (window.location.hash === '#studio') {
        setActiveStudio('maps');
      }
    };
    window.addEventListener('hashchange', syncHash);
    return () => window.removeEventListener('hashchange', syncHash);
  }, []);
  const [exportingFormat, setExportingFormat] = useState<AdminExportFormat | null>(null);
  const [checkingPrintability, setCheckingPrintability] = useState(false);
  const [printabilityReport, setPrintabilityReport] = useState<PrintabilityReport | null>(null);

  const boundsRef = useRef<GeoBounds>(INITIAL_BOUNDS);
  const lastGeneratedBoundsRef = useRef<GeoBounds>(INITIAL_BOUNDS);
  const activeAbortRef = useRef<AbortController | null>(null);
  const settingsRef = useRef<FabricationSettings>(INITIAL_SETTINGS);
  const lastFetchedUserIdRef = useRef<string | null>(null);
  const prevFrameSizeIdRef = useRef<string>(INITIAL_SETTINGS.frameSizeId);
  settingsRef.current = settings;

  const t = translations[lang];

  const frame = useMemo(
    () =>
      resolveFrameSize(
        settings.frameSizeId,
        settings.customPlatesX,
        settings.customPlatesY
      ),
    [settings.frameSizeId, settings.customPlatesX, settings.customPlatesY]
  );

  const wood = useMemo(
    () =>
      WOOD_FINISHES.find((w) => w.id === settings.woodFinishId) ??
      WOOD_FINISHES[0],
    [settings.woodFinishId]
  );

  const material = useMemo(
    () =>
      RELIEF_MATERIALS.find((m) => m.id === settings.reliefMaterialId) ??
      RELIEF_MATERIALS[0],
    [settings.reliefMaterialId]
  );

  const totalPriceRsd =
    previewModel?.estimatedPriceRsd ??
    frame.priceRsd + wood.priceDeltaRsd + material.priceDeltaRsd;

  const handleBoundsChange = useCallback((next: GeoBounds) => {
    boundsRef.current = next;
  }, []);

  // Dispose Three.js geometries whenever previewModel changes or unmounts
  useEffect(() => {
    return () => {
      previewModel?.allGeometries.forEach((g) => g.dispose());
    };
  }, [previewModel]);

  // Check current session once on mount without triggering any map requests for guests
  useEffect(() => {
    let active = true;
    fetchCurrentUser()
      .then((user) => {
        if (active) setAuthUser(user);
      })
      .catch(() => {
        if (active) setAuthUser(null);
      })
      .finally(() => {
        if (active) setAuthLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const requestPreview = useCallback(
    async (
      overrideBounds?: GeoBounds,
      overrideSettings?: FabricationSettings
    ) => {
      activeAbortRef.current?.abort();
      const controller = new AbortController();
      activeAbortRef.current = controller;

      const s = overrideSettings ?? settingsRef.current;
      const activeBounds = overrideBounds ?? boundsRef.current;
      lastGeneratedBoundsRef.current = activeBounds;

      setIsGenerating(true);
      setPreviewError(null);
      setPrintabilityReport(null);
      try {
        const res = await fetchTier1Preview(
          {
            bounds: activeBounds,
            mode: s.mode,
            frameSizeId: s.frameSizeId,
            woodFinishId: s.woodFinishId,
            reliefMaterialId: s.reliefMaterialId,
            baseThicknessMm: s.baseThicknessMm,
            maxReliefHeightMm: s.maxReliefHeightMm,
            exaggeration: s.exaggeration,
            smoothing: s.smoothing,
            buildingScale: s.buildingScale,
            plaqueTitle: s.plaqueTitle,
            plaqueSubtitle: s.plaqueSubtitle,
            layers: s.layers,
            colorStyle: s.colorStyle,
            waterCutout: s.waterCutout,
            markers: s.markers,
            customPlatesX: s.customPlatesX,
            customPlatesY: s.customPlatesY,
            markerMount: s.markerMount,
            mapProvider: s.mapProvider,
            filamentColorCount: s.filamentColorCount,
            roadColorHex: s.roadColorHex,
            buildingColorHex: s.buildingColorHex,
            greeneryColorHex: s.greeneryColorHex,
          },
          controller.signal
        );
        if (controller.signal.aborted) return;
        const decoded = decodeTier1Preview(res);
        setPreviewModel(decoded);
      } catch (err) {
        if (controller.signal.aborted) return;
        if (err instanceof ApiError && err.status === 401) {
          setAuthUser(null);
          setPreviewModel(null);
          setPreviewError(t.previewErrSession);
          setAuthModalMode('login');
          setAuthModalOpen(true);
        } else if (err instanceof ApiError && err.status === 429) {
          setPreviewError(t.previewErrRateLimit);
        } else {
          setPreviewError(t.previewErrGeneric);
        }
      } finally {
        if (activeAbortRef.current === controller) {
          setIsGenerating(false);
        }
      }
    },
    [t.previewErrGeneric, t.previewErrRateLimit, t.previewErrSession]
  );

  // Trigger initial protected preview when a user signs in (and clean up on sign-out)
  useEffect(() => {
    if (!authUser) {
      lastFetchedUserIdRef.current = null;
      activeAbortRef.current?.abort();
      setPreviewModel(null);
      setPreviewError(null);
      setIsGenerating(false);
      return;
    }
    if (lastFetchedUserIdRef.current === authUser.id) return;
    lastFetchedUserIdRef.current = authUser.id;
    const timer = window.setTimeout(() => {
      void requestPreview(boundsRef.current, settingsRef.current);
    }, 280);
    return () => window.clearTimeout(timer);
  }, [authUser, requestPreview]);

  // Debounced Tier 1 preview refresh when geometry-affecting settings change
  const geometrySignature = useMemo(
    () =>
      JSON.stringify({
        frameSizeId: settings.frameSizeId,
        customPlatesX: settings.customPlatesX,
        customPlatesY: settings.customPlatesY,
        mapProvider: settings.mapProvider,
        layers: settings.layers,
        waterCutout: settings.waterCutout,
        baseThicknessMm: settings.baseThicknessMm,
        maxReliefHeightMm: settings.maxReliefHeightMm,
        exaggeration: settings.exaggeration,
        smoothing: settings.smoothing,
        buildingScale: settings.buildingScale,
        markers: settings.markers,
      }),
    [
      settings.baseThicknessMm,
      settings.buildingScale,
      settings.customPlatesX,
      settings.customPlatesY,
      settings.exaggeration,
      settings.frameSizeId,
      settings.layers,
      settings.mapProvider,
      settings.markers,
      settings.maxReliefHeightMm,
      settings.smoothing,
      settings.waterCutout,
    ]
  );

  const prevSignatureRef = useRef<string>(geometrySignature);
  useEffect(() => {
    if (!authUser) {
      prevSignatureRef.current = geometrySignature;
      prevFrameSizeIdRef.current = settings.frameSizeId;
      return;
    }
    if (prevSignatureRef.current === geometrySignature) return;
    const frameChanged = prevFrameSizeIdRef.current !== settings.frameSizeId;
    prevSignatureRef.current = geometrySignature;
    prevFrameSizeIdRef.current = settings.frameSizeId;

    const timer = window.setTimeout(() => {
      const targetBounds = frameChanged
        ? boundsRef.current
        : lastGeneratedBoundsRef.current;
      void requestPreview(targetBounds, settingsRef.current);
    }, 350);
    return () => window.clearTimeout(timer);
  }, [authUser, geometrySignature, requestPreview, settings.frameSizeId]);

  const updateSettings = (patch: Partial<FabricationSettings>) => {
    setSettings((prev) => ({ ...prev, ...patch }));
  };

  const handleToggleLayer = (key: keyof MapLayers) => {
    setSettings((prev) => {
      const nextVal = !prev.layers[key];
      const nextLayers = { ...prev.layers, [key]: nextVal };
      const nextMode = nextLayers.buildings ? 'city' : 'terrain';
      return { ...prev, mode: nextMode, layers: nextLayers };
    });
  };

  const handleSelectPreset = (preset: MapPreset) => {
    const isCity = preset.mode === 'city';
    const nextSettings: FabricationSettings = {
      ...settingsRef.current,
      mode: preset.mode,
      layers: {
        ...settingsRef.current.layers,
        elevation: true,
        water: true,
        greenery: true,
        roads: true,
        buildings: isCity,
      },
      plaqueTitle: (lang === 'sr' ? preset.nameSr : preset.nameEn).toUpperCase(),
      plaqueSubtitle: preset.subtitle,
    };
    setSettings(nextSettings);
    prevSignatureRef.current = JSON.stringify({
      frameSizeId: nextSettings.frameSizeId,
      customPlatesX: nextSettings.customPlatesX,
      customPlatesY: nextSettings.customPlatesY,
      layers: nextSettings.layers,
      waterCutout: nextSettings.waterCutout,
      baseThicknessMm: nextSettings.baseThicknessMm,
      maxReliefHeightMm: nextSettings.maxReliefHeightMm,
      exaggeration: nextSettings.exaggeration,
      smoothing: nextSettings.smoothing,
      buildingScale: nextSettings.buildingScale,
      markers: nextSettings.markers,
    });
  };

  const handlePlacePicked = (title: string, subtitle: string) => {
    setSettings((prev) => ({
      ...prev,
      plaqueTitle: title,
      plaqueSubtitle: subtitle,
    }));
  };

  const handleOpenAuth = (mode: 'login' | 'register') => {
    setAuthModalMode(mode);
    setAuthModalOpen(true);
  };

  const handleLogout = async () => {
    try {
      await logoutUser();
    } catch {
      // Clear local session state regardless
    }
    setAuthUser(null);
  };

  const handleAddToOrder = () => {
    const mapConfig = {
      bounds: lastGeneratedBoundsRef.current,
      mode: settings.mode,
      frameSizeId: settings.frameSizeId,
      woodFinishId: settings.woodFinishId,
      reliefMaterialId: settings.reliefMaterialId,
      baseThicknessMm: settings.baseThicknessMm,
      maxReliefHeightMm: settings.maxReliefHeightMm,
      exaggeration: settings.exaggeration,
      smoothing: settings.smoothing,
      buildingScale: settings.buildingScale,
      plaqueTitle: settings.plaqueTitle,
      plaqueSubtitle: settings.plaqueSubtitle,
      layers: settings.layers,
      colorStyle: settings.colorStyle,
      waterCutout: settings.waterCutout,
      markers: settings.markers,
      customPlatesX: settings.customPlatesX,
      customPlatesY: settings.customPlatesY,
      markerMount: settings.markerMount,
      mapProvider: settings.mapProvider,
      filamentColorCount: settings.filamentColorCount,
      baseColorHex: settings.baseColorHex,
      waterColorHex: settings.waterColorHex,
      roadColorHex: settings.roadColorHex,
      buildingColorHex: settings.buildingColorHex,
      greeneryColorHex: settings.greeneryColorHex,
      detailsColorHex: settings.detailsColorHex,
    };
    const colorSummaryLabel =
      settings.colorStyle === 'natural'
        ? t.colorStyleNatural
        : t.colorStyleCustom;
    const item: OrderItem = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      createdAt: new Date().toISOString(),
      title: settings.plaqueTitle || MAP_PRESETS[0].nameSr,
      subtitle: settings.plaqueSubtitle,
      mode: settings.mode,
      frameSizeLabel: lang === 'sr' ? frame.labelSr : frame.labelEn,
      woodFinishLabel: lang === 'sr' ? wood.nameSr : wood.nameEn,
      materialLabel: colorSummaryLabel,
      bounds: lastGeneratedBoundsRef.current,
      priceRsd: totalPriceRsd,
      dimensionsMm: `${frame.innerWidthMm}×${frame.innerHeightMm} mm (ram ${frame.outerWidthMm}×${frame.outerHeightMm} mm)`,
      mapConfig,
    };
    setOrders((prev) => [item, ...prev]);
  };

  const handleToggleView = (view: 'store' | 'admin') => {
    setActiveView(view);
    if (typeof window !== 'undefined') {
      window.history.replaceState({}, '', view === 'admin' ? '/admin' : '/');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const buildCurrentMapPayload = () => ({
    bounds: lastGeneratedBoundsRef.current,
    mode: settings.mode,
    frameSizeId: settings.frameSizeId,
    woodFinishId: settings.woodFinishId,
    reliefMaterialId: settings.reliefMaterialId,
    baseThicknessMm: settings.baseThicknessMm,
    maxReliefHeightMm: settings.maxReliefHeightMm,
    exaggeration: settings.exaggeration,
    smoothing: settings.smoothing,
    buildingScale: settings.buildingScale,
    plaqueTitle: settings.plaqueTitle,
    plaqueSubtitle: settings.plaqueSubtitle,
    layers: settings.layers,
    colorStyle: settings.colorStyle,
    waterCutout: settings.waterCutout,
    markers: settings.markers,
    customPlatesX: settings.customPlatesX,
    customPlatesY: settings.customPlatesY,
    markerMount: settings.markerMount,
    mapProvider: settings.mapProvider,
    filamentColorCount: settings.filamentColorCount,
    baseColorHex: settings.baseColorHex,
    waterColorHex: settings.waterColorHex,
    roadColorHex: settings.roadColorHex,
    buildingColorHex: settings.buildingColorHex,
    greeneryColorHex: settings.greeneryColorHex,
    detailsColorHex: settings.detailsColorHex,
  });

  const handleQuickAdminExport = async (format: AdminExportFormat) => {
    setExportingFormat(format);
    setPreviewError(null);
    try {
      await downloadAdminExportApi(buildCurrentMapPayload(), format);
    } catch (err) {
      setPreviewError(err instanceof Error ? err.message : t.previewErrGeneric);
    } finally {
      setExportingFormat(null);
    }
  };

  const handleCheckPrintability = async () => {
    setCheckingPrintability(true);
    setPreviewError(null);
    try {
      const report = await checkAdminPrintabilityApi(buildCurrentMapPayload());
      setPrintabilityReport(report);
    } catch (err) {
      setPreviewError(err instanceof Error ? err.message : t.previewErrGeneric);
    } finally {
      setCheckingPrintability(false);
    }
  };

  const canAdminExport =
    authUser?.role === 'ADMIN' || authUser?.role === 'OPERATOR';

  const summaryLine = `${lang === 'sr' ? frame.labelSr : frame.labelEn} · ${lang === 'sr' ? wood.nameSr : wood.nameEn} · ${settings.colorStyle === 'natural' ? t.colorStyleNatural : t.colorStyleCustom}`;

  return (
    <div className="app-shell">
      <Header
        lang={lang}
        currency={currency}
        t={t}
        orderCount={orders.length}
        user={authUser}
        activeView={activeView}
        onToggleView={handleToggleView}
        onToggleLang={() => setLang((l) => (l === 'sr' ? 'en' : 'sr'))}
        onToggleCurrency={() =>
          setCurrency((c) => (c === 'RSD' ? 'EUR' : 'RSD'))
        }
        onOpenDrawer={() => setDrawerOpen(true)}
        onOpenAuth={handleOpenAuth}
        onLogout={() => {
          setActiveView('store');
          void handleLogout();
        }}
      />

      {activeView === 'admin' ? (
        <main>
          <AdminPortal
            t={t}
            currency={currency}
            user={authUser}
            onBackToStudio={() => handleToggleView('store')}
            onOpenAuth={handleOpenAuth}
          />
        </main>
      ) : (
      <main>
        <section id="studio" className="studio-section">
          <div id="paint-by-numbers" />
          <div className="container">
            <div className="studio-switcher" role="tablist" aria-label="Workshop Studio Switcher">
              <button
                type="button"
                role="tab"
                aria-selected={activeStudio === 'maps'}
                className={`studio-switch-btn ${activeStudio === 'maps' ? 'is-active' : ''}`}
                onClick={() => setActiveStudio('maps')}
              >
                <span>{lang === 'sr' ? '3D Mape u Ramovima' : '3D Framed Maps'}</span>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeStudio === 'pbn'}
                className={`studio-switch-btn ${activeStudio === 'pbn' ? 'is-active' : ''}`}
                onClick={() => setActiveStudio('pbn')}
              >
                <span>{lang === 'sr' ? 'Slikanje po Brojevima' : 'Paint by Numbers'}</span>
                <em className="studio-new-pill">{lang === 'sr' ? 'NOVO' : 'NEW'}</em>
              </button>
            </div>

            {activeStudio === 'pbn' ? (
              <>
                <div className="section-heading">
                  <span className="eyebrow">
                    {lang === 'sr' ? 'Novi proizvod · žmi_radionica' : 'New Craft Line · žmi_radionica'}
                  </span>
                  <h2>
                    {lang === 'sr'
                      ? 'Slikanje po Brojevima na Platnu'
                      : 'Custom Paint-by-Numbers Canvas Kits'}
                  </h2>
                  <p>
                    {lang === 'sr'
                      ? 'Izaberi motiv Srbije ili ubaci svoju fotografiju — dobijaš zategnuto pamučno platno, zatvorene numerisane posudice sa kvalitetnim akrilnim bojama, četkice i organizator.'
                      : 'Pick a curated Serbia design or drop in your own photo — get a pre-stretched cotton canvas, sealed numbered pots with acrylic paints, brushes, and an organizer tray.'}
                  </p>
                </div>
                <PaintByNumbersStudio
                  lang={lang}
                  currency={currency}
                  authUser={authUser}
                  onOpenAuth={handleOpenAuth}
                  onAddToOrder={(item) => setOrders((prev) => [item, ...prev])}
                />
              </>
            ) : authLoading ? (
              <div className="panel-card studio-loading-card">
                <span>{t.authSubmitting}</span>
              </div>
            ) : !authUser ? (
              <GuestStudioGate
                lang={lang}
                currency={currency}
                t={t}
                onOpenAuth={handleOpenAuth}
              />
            ) : (
              <>
                <div className="studio-layout">
                  <div className="studio-left-col">
                    <MapSelector
                      lang={lang}
                      t={t}
                      mode={settings.mode}
                      enforceCityLimit={settings.layers.buildings}
                      frame={frame}
                      isGenerating={isGenerating}
                      markers={settings.markers}
                      onMarkersChange={(nextMarkers) =>
                        updateSettings({ markers: nextMarkers })
                      }
                      onBoundsChange={handleBoundsChange}
                      onSelectPreset={handleSelectPreset}
                      onPlacePicked={handlePlacePicked}
                      onGenerate={() => void requestPreview()}
                    />

                    <Preview3D
                      t={t}
                      frame={frame}
                      wood={wood}
                      material={material}
                      settings={settings}
                      previewModel={previewModel}
                      isLoading={isGenerating}
                      errorMessage={previewError}
                      canAdminExport={canAdminExport}
                      exportingFormat={exportingFormat}
                      checkingPrintability={checkingPrintability}
                      printabilityReport={printabilityReport}
                      onAdminExport={(fmt) => void handleQuickAdminExport(fmt)}
                      onToggleMarkerMount={() =>
                        updateSettings({
                          markerMount:
                            (settings.markerMount ?? 'socket') === 'socket'
                              ? 'raised'
                              : 'socket',
                        })
                      }
                      onToggleMapProvider={() => {
                        const cur = settings.mapProvider ?? 'hybrid';
                        const next =
                          cur === 'hybrid'
                            ? 'overture'
                            : cur === 'overture'
                              ? 'overpass'
                              : 'hybrid';
                        updateSettings({ mapProvider: next });
                      }}
                      onCheckPrintability={() => void handleCheckPrintability()}
                      onToggleFrame={() =>
                        updateSettings({ showFrame: !settings.showFrame })
                      }
                      onToggleWireframe={() =>
                        updateSettings({ wireframe: !settings.wireframe })
                      }
                      onToggleColorStyle={() =>
                        updateSettings({
                          colorStyle:
                            settings.colorStyle === 'natural'
                              ? 'material'
                              : 'natural',
                        })
                      }
                    />
                  </div>

                  <div className="studio-right-col">
                    <ConfigPanel
                      lang={lang}
                      currency={currency}
                      t={t}
                      settings={settings}
                      onChange={updateSettings}
                      onToggleLayer={handleToggleLayer}
                    />
                  </div>
                </div>

                <OrderSummaryBar
                  t={t}
                  currency={currency}
                  priceRsd={totalPriceRsd}
                  summaryLine={summaryLine}
                  disabled={isGenerating}
                  onAddToOrder={handleAddToOrder}
                />
              </>
            )}
          </div>
        </section>
      </main>
      )}

      <footer className="site-footer">
        <div className="container footer-inner">
          <div>
            <strong>žmi_radionica</strong>
            <p>{t.footerNote}</p>
          </div>
          <span className="footer-copy">{t.footerRights}</span>
        </div>
      </footer>

      <AuthModal
        open={authModalOpen}
        initialMode={authModalMode}
        t={t}
        onClose={() => setAuthModalOpen(false)}
        onAuthenticated={(user) => {
          setAuthUser(user);
          setPreviewError(null);
        }}
      />

      <OrderDrawer
        open={drawerOpen}
        lang={lang}
        t={t}
        currency={currency}
        user={authUser}
        items={orders}
        onClose={() => setDrawerOpen(false)}
        onRemove={(id) =>
          setOrders((prev) => prev.filter((item) => item.id !== id))
        }
        onOrderCreated={() => setOrders([])}
      />
    </div>
  );
}
