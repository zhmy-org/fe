import { useState } from 'react';
import {
  Check,
  CheckCircle2,
  Copy,
  Loader2,
  MapPin,
  Trash2,
  Truck,
  X,
} from 'lucide-react';
import { AuthUser, Currency, Language, OrderItem } from '../types/map';
import { Dictionary, formatPrice } from '../i18n/translations';
import { createOrderApi } from '../services/api';

interface OrderDrawerProps {
  open: boolean;
  lang: Language;
  t: Dictionary;
  currency: Currency;
  user: AuthUser | null;
  items: OrderItem[];
  onClose: () => void;
  onRemove: (id: string) => void;
  onOrderCreated: (orderNumber: string) => void;
}

const FREE_SHIPPING_THRESHOLD_RSD = 4500;
const STANDARD_SHIPPING_RSD = 400;
const BUNDLE_MIN_ITEMS = 2;
const BUNDLE_DISCOUNT_PERCENT = 10;

export function OrderDrawer({
  open,
  lang,
  t,
  currency,
  user,
  items,
  onClose,
  onRemove,
  onOrderCreated,
}: OrderDrawerProps) {
  const [copied, setCopied] = useState(false);
  const [deliveryMethod, setDeliveryMethod] = useState<'courier' | 'pickup'>('courier');
  const [customerName, setCustomerName] = useState(user?.name ?? '');
  const [customerEmail, setCustomerEmail] = useState(user?.email ?? '');
  const [customerPhone, setCustomerPhone] = useState('');
  const [shippingAddress, setShippingAddress] = useState('');
  const [customerNote, setCustomerNote] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [createdOrderNumber, setCreatedOrderNumber] = useState<string | null>(null);

  const sr = lang === 'sr';

  if (!open) return null;

  const subtotalRsd = items.reduce((sum, item) => sum + item.priceRsd, 0);
  const hasBundleDiscount = items.length >= BUNDLE_MIN_ITEMS;
  const bundleDiscountRsd = hasBundleDiscount
    ? Math.round((subtotalRsd * BUNDLE_DISCOUNT_PERCENT) / 100)
    : 0;
  const afterDiscountRsd = Math.max(0, subtotalRsd - bundleDiscountRsd);
  const freeShippingUnlocked = afterDiscountRsd >= FREE_SHIPPING_THRESHOLD_RSD;
  const remainingForFreeRsd = Math.max(0, FREE_SHIPPING_THRESHOLD_RSD - afterDiscountRsd);
  const freeShipProgress = Math.min(
    100,
    Math.round((afterDiscountRsd / FREE_SHIPPING_THRESHOLD_RSD) * 100)
  );
  const shippingRsd =
    deliveryMethod === 'pickup' || freeShippingUnlocked ? 0 : STANDARD_SHIPPING_RSD;
  const grandTotalRsd = afterDiscountRsd + shippingRsd;

  const handleCopy = async () => {
    const deliveryLine =
      deliveryMethod === 'pickup'
        ? sr
          ? 'Lično preuzimanje (Zemun / Novi Beograd) — Besplatno'
          : 'Local pickup (Zemun / New Belgrade) — Free'
        : `${sr ? 'Kurirska dostava (Srbija)' : 'Courier delivery (Serbia)'} — ${
            shippingRsd === 0 ? (sr ? 'Besplatno' : 'Free') : formatPrice(shippingRsd, currency)
          }`;

    const lines = [
      'žmi_radionica — Porudžbina',
      '----------------------------------',
      ...items.map(
        (it, i) =>
          `${i + 1}. ${it.title}${it.subtitle ? ` (${it.subtitle})` : ''} | ${it.frameSizeLabel} | ${it.woodFinishLabel} | ${it.materialLabel} | ${it.dimensionsMm} | ${formatPrice(it.priceRsd, currency)}`
      ),
      '----------------------------------',
      `${sr ? 'Međuzbir' : 'Subtotal'}: ${formatPrice(subtotalRsd, currency)}`,
      ...(hasBundleDiscount
        ? [
            `${sr ? `Popust za ${BUNDLE_MIN_ITEMS}+ seta (−${BUNDLE_DISCOUNT_PERCENT}%)` : `Bundle discount (${BUNDLE_MIN_ITEMS}+ items, −${BUNDLE_DISCOUNT_PERCENT}%)`}: −${formatPrice(bundleDiscountRsd, currency)}`,
          ]
        : []),
      `${sr ? 'Preuzimanje' : 'Delivery'}: ${deliveryLine}`,
      `${t.drawerTotal}: ${formatPrice(grandTotalRsd, currency)}`,
    ];
    try {
      await navigator.clipboard.writeText(lines.join('\n'));
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard fallback ignored
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSubmitting(true);
    try {
      const resolvedAddress =
        deliveryMethod === 'pickup'
          ? sr
            ? 'Lično preuzimanje — Zemun / Novi Beograd'
            : 'Local pickup — Zemun / New Belgrade'
          : shippingAddress.trim();

      const order = await createOrderApi({
        customerName: (customerName || user?.name || '').trim(),
        customerEmail: (customerEmail || user?.email || '').trim(),
        customerPhone: customerPhone.trim(),
        shippingAddress: resolvedAddress,
        customerNote: customerNote.trim(),
        currency,
        items,
      });
      setCreatedOrderNumber(order.orderNumber);
      onOrderCreated(order.orderNumber);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : t.authErrGeneric);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="drawer-backdrop" onClick={onClose}>
      <aside
        className="order-drawer"
        onClick={(e) => e.stopPropagation()}
        aria-label={t.drawerTitle}
      >
        <div className="drawer-head">
          <h3>{t.drawerTitle}</h3>
          <button type="button" className="icon-close" onClick={onClose}>
            <X size={18} />
          </button>
        </div>

        <div className="drawer-body">
          {createdOrderNumber ? (
            <div className="order-success-box">
              <CheckCircle2 size={34} />
              <strong>{t.orderSuccessTitle}</strong>
              <p>{t.orderSuccessDesc}</p>
              <div className="order-number-badge">{createdOrderNumber}</div>
              <button
                type="button"
                className="btn-primary full"
                onClick={() => {
                  setCreatedOrderNumber(null);
                  onClose();
                }}
              >
                {t.orderCloseBtn}
              </button>
            </div>
          ) : items.length === 0 ? (
            <p className="drawer-empty">{t.drawerEmpty}</p>
          ) : (
            <>
              <ul className="order-list">
                {items.map((item) => {
                  const markerCount =
                    item.mapConfig && 'markers' in item.mapConfig && Array.isArray(item.mapConfig.markers)
                      ? item.mapConfig.markers.length
                      : 0;
                  return (
                    <li key={item.id} className="order-item">
                      <div className="order-item-main">
                        <strong>{item.title}</strong>
                        {item.subtitle && (
                          <span className="order-sub">{item.subtitle}</span>
                        )}
                        <div className="order-meta">
                          <span>{item.frameSizeLabel}</span>
                          <span>·</span>
                          <span>{item.woodFinishLabel}</span>
                          <span>·</span>
                          <span>{item.materialLabel}</span>
                        </div>
                        {markerCount > 0 && (
                          <span className="order-sub">
                            {t.markersLabel}: {markerCount}
                          </span>
                        )}
                      </div>
                      <div className="order-item-right">
                        <strong>{formatPrice(item.priceRsd, currency)}</strong>
                        <button
                          type="button"
                          className="btn-remove"
                          onClick={() => onRemove(item.id)}
                          title={t.drawerRemove}
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </li>
                  );
                })}
              </ul>

              <div
                className="drawer-delivery-toggle"
                role="radiogroup"
                aria-label={sr ? 'Način dostave' : 'Delivery method'}
              >
                <button
                  type="button"
                  role="radio"
                  aria-checked={deliveryMethod === 'courier'}
                  className={deliveryMethod === 'courier' ? 'is-active' : ''}
                  onClick={() => setDeliveryMethod('courier')}
                >
                  <Truck size={14} />
                  <span>{sr ? 'Kurirska dostava (Srbija)' : 'Courier delivery (Serbia)'}</span>
                </button>
                <button
                  type="button"
                  role="radio"
                  aria-checked={deliveryMethod === 'pickup'}
                  className={deliveryMethod === 'pickup' ? 'is-active' : ''}
                  onClick={() => setDeliveryMethod('pickup')}
                >
                  <MapPin size={14} />
                  <span>
                    {sr
                      ? 'Lično preuzimanje (Zemun / Novi Beograd)'
                      : 'Local pickup (Zemun / New Belgrade)'}
                  </span>
                </button>
              </div>

              <form id="checkout-order-form" className="checkout-form" onSubmit={handleSubmit}>
                <h4>{t.checkoutTitle}</h4>
                <input
                  type="text"
                  required
                  minLength={2}
                  value={customerName || user?.name || ''}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder={t.checkoutNamePlaceholder}
                />
                <input
                  type="email"
                  required
                  value={customerEmail || user?.email || ''}
                  onChange={(e) => setCustomerEmail(e.target.value)}
                  placeholder={t.authEmailPlaceholder}
                />
                <input
                  type="tel"
                  required
                  minLength={5}
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  placeholder={t.checkoutPhonePlaceholder}
                />
                {deliveryMethod === 'courier' && (
                  <input
                    type="text"
                    required
                    minLength={5}
                    value={shippingAddress}
                    onChange={(e) => setShippingAddress(e.target.value)}
                    placeholder={t.checkoutAddressPlaceholder}
                  />
                )}
                <textarea
                  rows={2}
                  maxLength={500}
                  value={customerNote}
                  onChange={(e) => setCustomerNote(e.target.value)}
                  placeholder={t.checkoutNotePlaceholder}
                />
                {errorMsg && <p className="auth-error">{errorMsg}</p>}
              </form>
            </>
          )}
        </div>

        {!createdOrderNumber && items.length > 0 && (
          <div className="drawer-footer">
            {deliveryMethod === 'courier' && (
              <div className={`drawer-promo-bar ${freeShippingUnlocked ? 'is-unlocked' : ''}`}>
                <div className="drawer-promo-text">
                  {freeShippingUnlocked ? (
                    <strong>
                      {sr ? '✓ Besplatna dostava uključena!' : '✓ Free shipping unlocked!'}
                    </strong>
                  ) : (
                    <span>
                      {sr
                        ? `Dodaj još ${formatPrice(remainingForFreeRsd, currency)} za besplatnu dostavu`
                        : `Add ${formatPrice(remainingForFreeRsd, currency)} more for free shipping`}
                    </span>
                  )}
                </div>
                <div className="drawer-promo-track">
                  <div className="drawer-promo-fill" style={{ width: `${freeShipProgress}%` }} />
                </div>
              </div>
            )}

            <div className="drawer-summary-lines">
              <div className="drawer-summary-line">
                <span>{sr ? 'Međuzbir' : 'Subtotal'}</span>
                <span>{formatPrice(subtotalRsd, currency)}</span>
              </div>
              {hasBundleDiscount && (
                <div className="drawer-summary-line drawer-discount-row">
                  <span>
                    {sr
                      ? `Popust za ${BUNDLE_MIN_ITEMS}+ seta (−${BUNDLE_DISCOUNT_PERCENT}%)`
                      : `Bundle discount (${BUNDLE_MIN_ITEMS}+ items, −${BUNDLE_DISCOUNT_PERCENT}%)`}
                  </span>
                  <span>−{formatPrice(bundleDiscountRsd, currency)}</span>
                </div>
              )}
              <div className="drawer-summary-line">
                <span>
                  {deliveryMethod === 'pickup'
                    ? sr
                      ? 'Lično preuzimanje'
                      : 'Local pickup'
                    : sr
                      ? 'Dostava'
                      : 'Shipping'}
                </span>
                <span>
                  {shippingRsd === 0
                    ? sr
                      ? 'Besplatno'
                      : 'Free'
                    : formatPrice(shippingRsd, currency)}
                </span>
              </div>
            </div>

            <div className="drawer-total-row">
              <span>{t.drawerTotal}</span>
              <strong>{formatPrice(grandTotalRsd, currency)}</strong>
            </div>
            <button
              type="submit"
              form="checkout-order-form"
              className="btn-primary full"
              disabled={submitting}
            >
              {submitting ? <Loader2 size={16} className="spin" /> : <Check size={16} />}
              <span>{submitting ? t.authSubmitting : t.checkoutSubmitBtn}</span>
            </button>
            <button
              type="button"
              className="btn-ghost-secondary full"
              onClick={handleCopy}
            >
              {copied ? <Check size={15} /> : <Copy size={15} />}
              <span>{copied ? t.drawerCopied : t.drawerCopyOrder}</span>
            </button>
          </div>
        )}
      </aside>
    </div>
  );
}
