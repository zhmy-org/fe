import { useState } from 'react';
import {
  Building2,
  ChevronDown,
  ChevronUp,
  Droplets,
  Mountain,
  Palette,
  Route,
  Sliders,
  Trees,
  Wrench,
} from 'lucide-react';
import {
  Currency,
  FabricationSettings,
  Language,
  MapLayers,
} from '../types/map';
import { Dictionary, formatPrice } from '../i18n/translations';
import {
  FILAMENT_ACCENT_COLORS,
  FRAME_SIZES,
  NATURAL_COLOR_PRESET,
  WATER_COLORS,
  WOOD_FINISHES,
  X2D_TILE_MM,
  resolveFrameSize,
} from '../data/catalog';

interface ConfigPanelProps {
  lang: Language;
  currency: Currency;
  t: Dictionary;
  settings: FabricationSettings;
  onChange: (patch: Partial<FabricationSettings>) => void;
  onToggleLayer: (key: keyof MapLayers) => void;
}

export function ConfigPanel({
  lang,
  currency,
  t,
  settings,
  onChange,
  onToggleLayer,
}: ConfigPanelProps) {
  const [makerOpen, setMakerOpen] = useState(false);

  return (
    <div className="panel-card config-panel">
      <div className="panel-header">
        <h3 className="panel-title">
          <Sliders size={18} />
          <span>{t.step3Title}</span>
        </h3>
      </div>

      {/* Option A: Unified Map Layers */}
      <div className="field-block">
        <label className="field-label">{t.layersLabel}</label>
        <div className="layer-chips">
          <button
            type="button"
            className={`layer-chip ${settings.layers.elevation ? 'active' : ''}`}
            onClick={() => onToggleLayer('elevation')}
          >
            <Mountain size={14} />
            <span>{t.layerElevation}</span>
          </button>
          <button
            type="button"
            className={`layer-chip ${settings.layers.water ? 'active' : ''}`}
            onClick={() => onToggleLayer('water')}
          >
            <Droplets size={14} />
            <span>{t.layerWater}</span>
          </button>
          <button
            type="button"
            className={`layer-chip ${settings.layers.greenery ? 'active' : ''}`}
            onClick={() => onToggleLayer('greenery')}
          >
            <Trees size={14} />
            <span>{t.layerGreenery}</span>
          </button>
          <button
            type="button"
            className={`layer-chip ${settings.layers.roads ? 'active' : ''}`}
            onClick={() => onToggleLayer('roads')}
          >
            <Route size={14} />
            <span>{t.layerRoads}</span>
          </button>
          <button
            type="button"
            className={`layer-chip ${settings.layers.buildings ? 'active' : ''}`}
            onClick={() => onToggleLayer('buildings')}
          >
            <Building2 size={14} />
            <span>{t.layerBuildings}</span>
          </button>
        </div>

        {settings.layers.water && (
          <div className="cutout-toggle-row">
            <label className="cutout-toggle-label">
              <input
                type="checkbox"
                checked={settings.waterCutout}
                onChange={(e) => onChange({ waterCutout: e.target.checked })}
              />
              <span>{t.waterCutoutLabel}</span>
            </label>
            <p className="cutout-hint">{t.waterCutoutHint}</p>
          </div>
        )}
      </div>

      {/* Direct Per-Layer Map Colors (X2D grouped layers / P3C up to 7 colors) + Natural Preset */}
      <div className="field-block">
        <label className="field-label">{t.colorStyleLabel}</label>
        <div className="color-style-row">
          <button
            type="button"
            className={`mode-btn ${settings.colorStyle === 'natural' ? 'active' : ''}`}
            onClick={() =>
              onChange({
                colorStyle: 'natural',
                ...NATURAL_COLOR_PRESET,
              })
            }
          >
            <Palette size={14} />
            <strong>{t.colorStyleNatural}</strong>
          </button>
          <button
            type="button"
            className={`mode-btn ${settings.colorStyle === 'material' ? 'active' : ''}`}
            onClick={() => onChange({ colorStyle: 'material' })}
          >
            <strong>{t.colorStyleCustom}</strong>
          </button>
        </div>

        {/* Base / Terrain Color (replaces legacy Material / CNC list) */}
        <div className="accent-picker-block">
          <span className="accent-picker-label">{t.baseColorLabel}</span>
          <div className="accent-swatch-row">
            {FILAMENT_ACCENT_COLORS.map((c) => (
              <button
                key={`base-${c.id}`}
                type="button"
                className={`accent-swatch-btn ${
                  settings.baseColorHex.toLowerCase() === c.hex.toLowerCase() ? 'active' : ''
                }`}
                style={{ backgroundColor: c.hex }}
                title={lang === 'sr' ? c.nameSr : c.nameEn}
                onClick={() => onChange({ colorStyle: 'material', baseColorHex: c.hex })}
              />
            ))}
          </div>
        </div>

        {/* Water Color (applies to BOTH cutout backing sheet AND solid printed water) */}
        {settings.layers.water && (
          <div className="accent-picker-block">
            <span className="accent-picker-label">
              {settings.waterCutout ? t.waterColorLabelCutout : t.waterColorLabelSolid}
            </span>
            <div className="accent-swatch-row">
              {WATER_COLORS.map((c) => (
                <button
                  key={`water-${c.id}`}
                  type="button"
                  className={`accent-swatch-btn ${
                    settings.waterColorHex.toLowerCase() === c.hex.toLowerCase() ? 'active' : ''
                  }`}
                  style={{ backgroundColor: c.hex }}
                  title={lang === 'sr' ? c.nameSr : c.nameEn}
                  onClick={() => onChange({ waterColorHex: c.hex })}
                />
              ))}
            </div>
          </div>
        )}

        {/* Greenery / Parks Color */}
        {settings.layers.greenery && (
          <div className="accent-picker-block">
            <span className="accent-picker-label">{t.greeneryColorLabel}</span>
            <div className="accent-swatch-row">
              {FILAMENT_ACCENT_COLORS.map((c) => (
                <button
                  key={`green-${c.id}`}
                  type="button"
                  className={`accent-swatch-btn ${
                    settings.greeneryColorHex.toLowerCase() === c.hex.toLowerCase() ? 'active' : ''
                  }`}
                  style={{ backgroundColor: c.hex }}
                  title={lang === 'sr' ? c.nameSr : c.nameEn}
                  onClick={() => onChange({ colorStyle: 'material', greeneryColorHex: c.hex })}
                />
              ))}
            </div>
          </div>
        )}

        {/* Roads Color */}
        {settings.layers.roads && (
          <div className="accent-picker-block">
            <span className="accent-picker-label">{t.roadColorLabel}</span>
            <div className="accent-swatch-row">
              {FILAMENT_ACCENT_COLORS.map((c) => (
                <button
                  key={`road-${c.id}`}
                  type="button"
                  className={`accent-swatch-btn ${
                    settings.roadColorHex.toLowerCase() === c.hex.toLowerCase() ? 'active' : ''
                  }`}
                  style={{ backgroundColor: c.hex }}
                  title={lang === 'sr' ? c.nameSr : c.nameEn}
                  onClick={() => onChange({ colorStyle: 'material', roadColorHex: c.hex })}
                />
              ))}
            </div>
          </div>
        )}

        {/* Buildings Color */}
        {settings.layers.buildings && (
          <div className="accent-picker-block">
            <span className="accent-picker-label">{t.buildingColorLabel}</span>
            <div className="accent-swatch-row">
              {FILAMENT_ACCENT_COLORS.map((c) => (
                <button
                  key={`bldg-${c.id}`}
                  type="button"
                  className={`accent-swatch-btn ${
                    settings.buildingColorHex.toLowerCase() === c.hex.toLowerCase() ? 'active' : ''
                  }`}
                  style={{ backgroundColor: c.hex }}
                  title={lang === 'sr' ? c.nameSr : c.nameEn}
                  onClick={() => onChange({ colorStyle: 'material', buildingColorHex: c.hex })}
                />
              ))}
            </div>
          </div>
        )}

        {/* Details Color (6th P3C color — plazas, piers, pools, rails, walls) */}
        <div className="accent-picker-block">
          <span className="accent-picker-label">{t.detailsColorLabel}</span>
          <div className="accent-swatch-row">
            {FILAMENT_ACCENT_COLORS.map((c) => (
              <button
                key={`detail-${c.id}`}
                type="button"
                className={`accent-swatch-btn ${
                  settings.detailsColorHex.toLowerCase() === c.hex.toLowerCase() ? 'active' : ''
                }`}
                style={{ backgroundColor: c.hex }}
                title={lang === 'sr' ? c.nameSr : c.nameEn}
                onClick={() => onChange({ colorStyle: 'material', detailsColorHex: c.hex })}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Frame Size */}
      <div className="field-block">
        <label className="field-label">{t.frameSizeLabel}</label>
        <div className="size-grid">
          {FRAME_SIZES.map((rawFs) => {
            const fs =
              rawFs.id === 'custom'
                ? resolveFrameSize(
                    'custom',
                    settings.customPlatesX,
                    settings.customPlatesY
                  )
                : rawFs;
            return (
              <button
                key={fs.id}
                type="button"
                className={`size-btn ${settings.frameSizeId === fs.id ? 'active' : ''}`}
                onClick={() => onChange({ frameSizeId: fs.id })}
              >
                <strong>{lang === 'sr' ? fs.labelSr : fs.labelEn}</strong>
                <span className="size-meta">
                  {fs.innerWidthMm}×{fs.innerHeightMm} mm ·{' '}
                  {formatPrice(fs.priceRsd, currency)}
                </span>
              </button>
            );
          })}
        </div>

        {settings.frameSizeId === 'custom' && (() => {
          const cf = resolveFrameSize(
            'custom',
            settings.customPlatesX,
            settings.customPlatesY
          );
          const cols = cf.platesX ?? 3;
          const rows = cf.platesY ?? 2;
          return (
            <div className="custom-plates-box">
              <div className="custom-plates-controls">
                <label>
                  <span>{t.customPlatesCols}</span>
                  <input
                    type="number"
                    min={1}
                    max={8}
                    value={cols}
                    onChange={(e) =>
                      onChange({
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
                    value={rows}
                    onChange={(e) =>
                      onChange({
                        customPlatesY: Math.max(
                          1,
                          Math.min(8, Number(e.target.value) || 1)
                        ),
                      })
                    }
                  />
                </label>
              </div>
              <p className="custom-plates-summary">
                {cols * rows}× X2D ({X2D_TILE_MM} mm) · {t.customPlatesInsert}:{' '}
                {cf.innerWidthMm / 10}×{cf.innerHeightMm / 10} cm ·{' '}
                {t.customPlatesOuter}: {cf.outerWidthMm / 10}×
                {cf.outerHeightMm / 10} cm ·{' '}
                <strong>{formatPrice(cf.priceRsd, currency)}</strong>
              </p>
            </div>
          );
        })()}
      </div>

      {/* Wood Species */}
      <div className="field-block">
        <label className="field-label">{t.woodFinishLabel}</label>
        <div className="swatch-row">
          {WOOD_FINISHES.map((w) => (
            <button
              key={w.id}
              type="button"
              className={`swatch-btn ${settings.woodFinishId === w.id ? 'active' : ''}`}
              onClick={() => onChange({ woodFinishId: w.id })}
            >
              <span
                className="swatch-dot"
                style={{
                  background: `linear-gradient(135deg, ${w.hex}, ${w.grainHex})`,
                }}
              />
              <span className="swatch-name">
                {lang === 'sr' ? w.nameSr : w.nameEn}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Custom Frame Engraving */}
      <div className="field-block">
        <label className="field-label">{t.engravingLabel}</label>
        <div className="engraving-inputs">
          <input
            type="text"
            maxLength={32}
            value={settings.plaqueTitle}
            onChange={(e) => onChange({ plaqueTitle: e.target.value })}
            placeholder={t.plaqueTitlePlaceholder}
          />
          <input
            type="text"
            maxLength={48}
            value={settings.plaqueSubtitle}
            onChange={(e) => onChange({ plaqueSubtitle: e.target.value })}
            placeholder={t.plaqueSubtitlePlaceholder}
          />
        </div>
      </div>

      {/* Optional Relief Parameters (collapsed by default; clamped to backend Zod bounds) */}
      <div className="maker-accordion">
        <button
          type="button"
          className="maker-toggle"
          onClick={() => setMakerOpen((o) => !o)}
        >
          <span className="maker-toggle-left">
            <Wrench size={15} />
            <span>{t.makerSettingsToggle}</span>
          </span>
          {makerOpen ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
        </button>

        {makerOpen && (
          <div className="maker-sliders">
            <div className="slider-row">
              <div className="slider-head">
                <label>{t.baseThickness}</label>
                <span>{settings.baseThicknessMm.toFixed(1)} mm</span>
              </div>
              <input
                type="range"
                min={1.2}
                max={8}
                step={0.2}
                value={settings.baseThicknessMm}
                onChange={(e) =>
                  onChange({ baseThicknessMm: parseFloat(e.target.value) })
                }
              />
            </div>

            <div className="slider-row">
              <div className="slider-head">
                <label>{t.maxReliefHeight}</label>
                <span>{settings.maxReliefHeightMm.toFixed(0)} mm</span>
              </div>
              <input
                type="range"
                min={6}
                max={30}
                step={1}
                value={settings.maxReliefHeightMm}
                onChange={(e) =>
                  onChange({ maxReliefHeightMm: parseFloat(e.target.value) })
                }
              />
            </div>

            {settings.layers.elevation && (
              <>
                <div className="slider-row">
                  <div className="slider-head">
                    <label>{t.exaggeration}</label>
                    <span>{settings.exaggeration.toFixed(1)}×</span>
                  </div>
                  <input
                    type="range"
                    min={1}
                    max={4}
                    step={0.1}
                    value={settings.exaggeration}
                    onChange={(e) =>
                      onChange({ exaggeration: parseFloat(e.target.value) })
                    }
                  />
                </div>

                <div className="slider-row">
                  <div className="slider-head">
                    <label>{t.smoothing}</label>
                    <span>{settings.smoothing}</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={4}
                    step={1}
                    value={settings.smoothing}
                    onChange={(e) =>
                      onChange({ smoothing: parseInt(e.target.value, 10) })
                    }
                  />
                </div>
              </>
            )}

            {settings.layers.buildings && (
              <div className="slider-row">
                <div className="slider-head">
                  <label>{t.buildingHeight}</label>
                  <span>{settings.buildingScale.toFixed(1)}×</span>
                </div>
                <input
                  type="range"
                  min={0.5}
                  max={2.4}
                  step={0.1}
                  value={settings.buildingScale}
                  onChange={(e) =>
                    onChange({ buildingScale: parseFloat(e.target.value) })
                  }
                />
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
