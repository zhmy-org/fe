import { Frame, Type } from 'lucide-react';
import {
  Currency,
  EngravingFont,
  EngravingStyle,
  FabricationSettings,
  Language,
} from '../types/map';
import { Dictionary, formatPrice } from '../i18n/translations';
import {
  FRAME_SIZES,
  FRAME_STYLES,
  WOOD_FINISHES,
  X2D_TILE_MM,
  getShowcaseCityForFrame,
  resolveFrameSize,
} from '../data/catalog';
import { FrameSizeThumb } from './FrameSizeThumb';

interface FrameConfigPanelProps {
  lang: Language;
  currency: Currency;
  t: Dictionary;
  settings: FabricationSettings;
  onChange: (patch: Partial<FabricationSettings>) => void;
}

export function FrameConfigPanel({
  lang,
  currency,
  t,
  settings,
  onChange,
}: FrameConfigPanelProps) {
  const activeStyle =
    FRAME_STYLES.find((s) => s.id === settings.frameStyleId) ?? FRAME_STYLES[0];

  const engravingStyles: Array<{ id: EngravingStyle; label: string }> = [
    { id: 'bezel-bottom', label: t.engravingBezelBottom },
    { id: 'plaque-brass', label: t.engravingPlaqueBrass },
    { id: 'plaque-wood', label: t.engravingPlaqueWood },
    { id: 'none', label: t.engravingNone },
  ];

  const fontOptions: Array<{ id: EngravingFont; label: string; sampleClass: string }> = [
    { id: 'modern', label: t.fontModern, sampleClass: 'font-modern' },
    { id: 'serif', label: t.fontSerif, sampleClass: 'font-serif' },
    { id: 'mono', label: t.fontMono, sampleClass: 'font-mono' },
  ];

  return (
    <div className="panel-card config-panel">
      <div className="panel-header">
        <h3 className="panel-title">
          <Frame size={18} />
          <span>{t.tabFrame}</span>
        </h3>
      </div>

      {/* Frame Size (first, with 6-continent iconic city thumbnails) */}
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
            const city = getShowcaseCityForFrame(fs.id);
            const cmW = (fs.outerWidthMm / 10).toFixed(fs.outerWidthMm % 10 === 0 ? 0 : 1);
            const cmH = (fs.outerHeightMm / 10).toFixed(fs.outerHeightMm % 10 === 0 ? 0 : 1);
            return (
              <button
                key={fs.id}
                type="button"
                className={`size-btn size-btn-visual ${settings.frameSizeId === fs.id ? 'active' : ''}`}
                onClick={() => onChange({ frameSizeId: fs.id })}
                title={`${lang === 'sr' ? fs.labelSr : fs.labelEn} · ${lang === 'sr' ? city.continentSr : city.continentEn}`}
              >
                <FrameSizeThumb
                  outerWidthMm={fs.outerWidthMm}
                  outerHeightMm={fs.outerHeightMm}
                  cityId={city.cityId}
                />
                <strong>
                  {cmW}×{cmH} cm
                </strong>
                <span className="size-meta">
                  {lang === 'sr' ? city.nameSr : city.nameEn} ·{' '}
                  {formatPrice(fs.priceRsd, currency)}
                </span>
              </button>
            );
          })}
        </div>

        {settings.frameSizeId === 'custom' &&
          (() => {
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

      {/* Frame Style / Profile */}
      <div className="field-block">
        <label className="field-label">{t.frameStyleLabel}</label>
        <div className="frame-style-grid">
          {FRAME_STYLES.map((style) => (
            <button
              key={style.id}
              type="button"
              className={`frame-style-card ${settings.frameStyleId === style.id ? 'active' : ''}`}
              onClick={() => onChange({ frameStyleId: style.id })}
            >
              <span
                className="frame-style-swatch"
                style={{
                  borderColor: style.isWood ? '#8c6239' : style.solidHex,
                  borderWidth:
                    style.id === 'slim'
                      ? '2px'
                      : style.id === 'shadowbox'
                        ? '6px'
                        : '4px',
                  boxShadow:
                    style.id === 'shadowbox'
                      ? 'inset 0 2px 5px rgba(0,0,0,0.28)'
                      : 'none',
                }}
              />
              <span className="frame-style-copy">
                <strong>{lang === 'sr' ? style.nameSr : style.nameEn}</strong>
                <small>{lang === 'sr' ? style.descSr : style.descEn}</small>
              </span>
              <span className="frame-style-price">
                {style.priceDeltaRsd > 0
                  ? `+${formatPrice(style.priceDeltaRsd, currency)}`
                  : '✓'}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Wood Species (only for wood-grain frame styles) */}
      {activeStyle.isWood && (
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
      )}

      {/* Engraving Style */}
      <div className="field-block">
        <label className="field-label">{t.engravingStyleLabel}</label>
        <div className="engraving-style-grid">
          {engravingStyles.map((es) => (
            <button
              key={es.id}
              type="button"
              className={`mode-btn ${settings.engravingStyle === es.id ? 'active' : ''}`}
              onClick={() => onChange({ engravingStyle: es.id })}
            >
              <strong>{es.label}</strong>
            </button>
          ))}
        </div>
      </div>

      {/* Engraving Font & Text */}
      {settings.engravingStyle !== 'none' && (
        <>
          <div className="field-block">
            <label className="field-label">
              <Type size={13} style={{ display: 'inline', marginRight: 5 }} />
              {t.engravingFontLabel}
            </label>
            <div className="engraving-font-row">
              {fontOptions.map((fo) => (
                <button
                  key={fo.id}
                  type="button"
                  className={`mode-btn ${fo.sampleClass} ${
                    settings.engravingFont === fo.id ? 'active' : ''
                  }`}
                  onClick={() => onChange({ engravingFont: fo.id })}
                >
                  <strong>{fo.label}</strong>
                </button>
              ))}
            </div>
          </div>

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
        </>
      )}
    </div>
  );
}
