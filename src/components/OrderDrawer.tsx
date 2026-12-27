import { useState } from 'react';
import { Check, CheckCircle2, Copy, Loader2, Trash2, X } from 'lucide-react';
import { AuthUser, Currency, OrderItem } from '../types/map';
import { Dictionary, formatPrice } from '../i18n/translations';
import { createOrderApi } from '../services/api';

interface OrderDrawerProps {
  open: boolean;
  t: Dictionary;
  currency: Currency;
  user: AuthUser | null;
  items: OrderItem[];
  onClose: () => void;
  onRemove: (id: string) => void;
  onOrderCreated: (orderNumber: string) => void;
}

export function OrderDrawer({
  open,
  t,
  currency,
  user,
  items,
  onClose,
  onRemove,
  onOrderCreated,
}: OrderDrawerProps) {
  const [copied, setCopied] = useState(false);
  const [customerName, setCustomerName] = useState(user?.name ?? '');
  const [customerEmail, setCustomerEmail] = useState(user?.email ?? '');
  const [customerPhone, setCustomerPhone] = useState('');
  const [shippingAddress, setShippingAddress] = useState('');
  const [customerNote, setCustomerNote] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [createdOrderNumber, setCreatedOrderNumber] = useState<string | null>(null);

  if (!open) return null;

  const totalRsd = items.reduce((sum, item) => sum + item.priceRsd, 0);

  const handleCopy = async () => {
    const lines = [
      'žmi_radionica — Porudžbina 3D Mape',
      '----------------------------------',
      ...items.map(
        (it, i) =>
          `${i + 1}. ${it.title}${it.subtitle ? ` (${it.subtitle})` : ''} | ${it.mode.toUpperCase()} | ${it.frameSizeLabel} | ${it.woodFinishLabel} | ${it.materialLabel} | ${it.dimensionsMm} | ${formatPrice(it.priceRsd, currency)}`
      ),
      '----------------------------------',
      `${t.drawerTotal}: ${formatPrice(totalRsd, currency)}`,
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
      const order = await createOrderApi({
        customerName: (customerName || user?.name || '').trim(),
        customerEmail: (customerEmail || user?.email || '').trim(),
        customerPhone: customerPhone.trim(),
        shippingAddress: shippingAddress.trim(),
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
                {items.map((item) => (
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
                      {(item.mapConfig.markers?.length ?? 0) > 0 && (
                        <span className="order-sub">
                          {t.markersLabel}: {item.mapConfig.markers?.length}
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
                ))}
              </ul>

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
                <input
                  type="text"
                  required
                  minLength={5}
                  value={shippingAddress}
                  onChange={(e) => setShippingAddress(e.target.value)}
                  placeholder={t.checkoutAddressPlaceholder}
                />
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
            <div className="drawer-total-row">
              <span>{t.drawerTotal}</span>
              <strong>{formatPrice(totalRsd, currency)}</strong>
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
