import { useCallback, useEffect, useState } from 'react';
import {
  ArrowLeft,
  Download,
  Loader2,
  Package,
  RefreshCw,
  Search,
  Server,
  ShieldAlert,
} from 'lucide-react';
import {
  AdminOrder,
  AdminStatusSummary,
  AuthUser,
  Currency,
  OrderStatus,
} from '../types/map';
import { Dictionary, formatPrice } from '../i18n/translations';
import {
  downloadAdminExportApi,
  getAdminOrderApi,
  getAdminStatusApi,
  listAdminOrdersApi,
  transitionOrderStatusApi,
} from '../services/api';

interface AdminPortalProps {
  t: Dictionary;
  currency: Currency;
  user: AuthUser | null;
  onBackToStudio: () => void;
  onOpenAuth: (mode: 'login' | 'register') => void;
}

const FILTER_STATUSES: Array<OrderStatus | 'ALL'> = [
  'ALL',
  'NEW',
  'CONFIRMED',
  'READY_FOR_FABRICATION',
  'IN_FABRICATION',
  'PACKED',
  'SHIPPED',
  'DELIVERED',
  'CANCELLED',
];

export function AdminPortal({
  t,
  currency,
  user,
  onBackToStudio,
  onOpenAuth,
}: AdminPortalProps) {
  const [statusSummary, setStatusSummary] = useState<AdminStatusSummary | null>(null);
  const [orders, setOrders] = useState<AdminOrder[]>([]);
  const [filterStatus, setFilterStatus] = useState<OrderStatus | 'ALL'>('ALL');
  const [searchQ, setSearchQ] = useState('');
  const [selectedOrder, setSelectedOrder] = useState<AdminOrder | null>(null);
  const [allowedNext, setAllowedNext] = useState<OrderStatus[]>([]);
  const [transitionNote, setTransitionNote] = useState('');
  const [trackingCode, setTrackingCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [exportingKey, setExportingKey] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const isStaff = user?.role === 'ADMIN' || user?.role === 'OPERATOR';

  const loadData = useCallback(async () => {
    if (!isStaff) return;
    setLoading(true);
    setErrorMsg(null);
    try {
      const [statusRes, listRes] = await Promise.all([
        getAdminStatusApi(),
        listAdminOrdersApi({ status: filterStatus, q: searchQ }),
      ]);
      setStatusSummary(statusRes);
      setOrders(listRes.orders);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : t.authErrGeneric);
    } finally {
      setLoading(false);
    }
  }, [filterStatus, isStaff, searchQ, t.authErrGeneric]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const selectOrder = async (id: string) => {
    setErrorMsg(null);
    try {
      const res = await getAdminOrderApi(id);
      setSelectedOrder(res.order);
      setAllowedNext(res.allowedNextStatuses);
      setTrackingCode(res.order.trackingCode ?? '');
      setTransitionNote('');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : t.authErrGeneric);
    }
  };

  const handleTransition = async (toStatus: OrderStatus) => {
    if (!selectedOrder) return;
    setErrorMsg(null);
    try {
      const res = await transitionOrderStatusApi({
        id: selectedOrder.id,
        toStatus,
        note: transitionNote,
        trackingCode: trackingCode || undefined,
      });
      setSelectedOrder(res.order);
      setAllowedNext(res.allowedNextStatuses);
      setTransitionNote('');
      setToastMsg(`${res.order.orderNumber} → ${toStatus}`);
      window.setTimeout(() => setToastMsg(null), 3000);
      await loadData();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : t.authErrGeneric);
    }
  };

  const handleExportItem = async (
    orderItemId: string,
    payload: AdminOrder['items'][number]['mapConfig'],
    format: '3mf' | 'x2d-layers' | 'stl' | 'pins-stl' | 'json'
  ) => {
    if (!payload || !('bounds' in payload)) return;
    const key = `${orderItemId}:${format}`;
    setExportingKey(key);
    setErrorMsg(null);
    try {
      const file = await downloadAdminExportApi(payload as Parameters<typeof downloadAdminExportApi>[0], format);
      setToastMsg(`${t.adminDownloaded}: ${file}`);
      window.setTimeout(() => setToastMsg(null), 3500);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : t.authErrGeneric);
    } finally {
      setExportingKey(null);
    }
  };

  if (!user) {
    return (
      <section className="admin-section">
        <div className="container">
          <div className="panel-card admin-guard-card">
            <ShieldAlert size={36} />
            <h2>{t.adminTitle}</h2>
            <p>{t.adminSignInRequired}</p>
            <div className="admin-guard-actions">
              <button
                type="button"
                className="btn-primary"
                onClick={() => onOpenAuth('login')}
              >
                {t.authSignIn}
              </button>
              <button type="button" className="btn-ghost-secondary" onClick={onBackToStudio}>
                <ArrowLeft size={15} />
                <span>{t.adminBackBtn}</span>
              </button>
            </div>
          </div>
        </div>
      </section>
    );
  }

  if (!isStaff) {
    return (
      <section className="admin-section">
        <div className="container">
          <div className="panel-card admin-guard-card">
            <ShieldAlert size={36} />
            <h2>403 — {t.adminForbiddenTitle}</h2>
            <p>{t.adminForbiddenDesc}</p>
            <button type="button" className="btn-primary" onClick={onBackToStudio}>
              <ArrowLeft size={15} />
              <span>{t.adminBackBtn}</span>
            </button>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="admin-section">
      <div className="container">
        <div className="admin-header-row">
          <div>
            <span className="eyebrow">{user.role} · žmi_radionica</span>
            <h2>{t.adminTitle}</h2>
          </div>
          <div className="admin-header-actions">
            <button type="button" className="tool-chip" onClick={() => void loadData()}>
              <RefreshCw size={14} className={loading ? 'spin' : ''} />
              <span>{t.adminRefreshBtn}</span>
            </button>
            <button type="button" className="tool-chip" onClick={onBackToStudio}>
              <ArrowLeft size={14} />
              <span>{t.adminBackBtn}</span>
            </button>
          </div>
        </div>

        {toastMsg && <div className="admin-toast">{toastMsg}</div>}
        {errorMsg && <div className="preview-error-banner">{errorMsg}</div>}

        {statusSummary && (
          <div className="admin-kpi-grid">
            <div className="panel-card admin-kpi-card">
              <span className="stat-label">
                <Server size={13} /> {t.adminBackendStatus}
              </span>
              <strong>{statusSummary.service.toUpperCase()} · {statusSummary.store}</strong>
              <small>{statusSummary.jobPrepWorker.status}</small>
            </div>
            <div className="panel-card admin-kpi-card">
              <span className="stat-label">{t.adminOrdersTotal}</span>
              <strong>{statusSummary.counts.ALL}</strong>
              <small>NEW: {statusSummary.counts.NEW}</small>
            </div>
            <div className="panel-card admin-kpi-card">
              <span className="stat-label">{t.adminInProduction}</span>
              <strong>
                {statusSummary.counts.READY_FOR_FABRICATION +
                  statusSummary.counts.IN_FABRICATION}
              </strong>
              <small>PACKED: {statusSummary.counts.PACKED}</small>
            </div>
            <div className="panel-card admin-kpi-card">
              <span className="stat-label">{t.adminShipped}</span>
              <strong>{statusSummary.counts.SHIPPED + statusSummary.counts.DELIVERED}</strong>
              <small>CANCELLED: {statusSummary.counts.CANCELLED}</small>
            </div>
          </div>
        )}

        <div className="admin-filters-bar">
          <div className="admin-status-pills">
            {FILTER_STATUSES.map((st) => (
              <button
                key={st}
                type="button"
                className={`tool-chip ${filterStatus === st ? 'active' : ''}`}
                onClick={() => setFilterStatus(st)}
              >
                <span>{st}</span>
                {statusSummary && (
                  <small className="count-pill">{statusSummary.counts[st]}</small>
                )}
              </button>
            ))}
          </div>
          <div className="admin-search-box">
            <Search size={15} />
            <input
              type="text"
              value={searchQ}
              onChange={(e) => setSearchQ(e.target.value)}
              placeholder={t.adminSearchPlaceholder}
            />
          </div>
        </div>

        <div className="admin-workspace-grid">
          <div className="panel-card admin-orders-pane">
            <h3>
              <Package size={17} /> {t.adminOrdersListTitle}
            </h3>
            {orders.length === 0 ? (
              <p className="drawer-empty">{t.adminNoOrders}</p>
            ) : (
              <ul className="admin-order-list">
                {orders.map((ord) => (
                  <li key={ord.id}>
                    <button
                      type="button"
                      className={`admin-order-row ${selectedOrder?.id === ord.id ? 'active' : ''}`}
                      onClick={() => void selectOrder(ord.id)}
                    >
                      <div className="admin-order-row-top">
                        <strong>{ord.orderNumber}</strong>
                        <span className={`status-badge status-${ord.status}`}>
                          {ord.status}
                        </span>
                      </div>
                      <span className="admin-order-customer">{ord.customerName}</span>
                      <div className="admin-order-row-bot">
                        <span>{ord.items.length} item(s)</span>
                        <strong>{formatPrice(ord.totalRsd, currency)}</strong>
                      </div>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="panel-card admin-detail-pane">
            {!selectedOrder ? (
              <p className="drawer-empty">{t.adminSelectOrderHint}</p>
            ) : (
              <>
                <div className="admin-detail-head">
                  <div>
                    <h3>{selectedOrder.orderNumber}</h3>
                    <p className="order-sub">{selectedOrder.customerName} · {selectedOrder.customerEmail} · {selectedOrder.customerPhone}</p>
                    <p className="order-sub">{selectedOrder.shippingAddress}</p>
                    {selectedOrder.customerNote && (
                      <p className="admin-note-box">"{selectedOrder.customerNote}"</p>
                    )}
                  </div>
                  <span className={`status-badge status-${selectedOrder.status}`}>
                    {selectedOrder.status}
                  </span>
                </div>

                <h4>{t.adminItemsTitle}</h4>
                <div className="admin-items-list">
                  {selectedOrder.items.map((item) => {
                    const isPbn = item.mode === 'paint-by-numbers';
                    const markers =
                      item.mapConfig &&
                      'markers' in item.mapConfig &&
                      Array.isArray(item.mapConfig.markers)
                        ? (item.mapConfig.markers as Array<{ icon: string }>)
                        : [];
                    return (
                      <div key={item.id} className="admin-item-card">
                        <div>
                          <strong>{item.title}</strong>
                          {item.subtitle && <span className="order-sub"> ({item.subtitle})</span>}
                          <p className="order-sub">
                            {item.frameSizeLabel} · {item.woodFinishLabel} · {item.materialLabel} · {item.dimensionsMm}
                          </p>
                          {markers.length > 0 && (
                            <p className="order-sub">
                              {t.markersLabel}: {markers.map((m) => m.icon).join(', ')}
                            </p>
                          )}
                        </div>
                        {!isPbn ? (
                          <div className="admin-export-btns">
                            {(['3mf', 'x2d-layers', 'stl', 'json'] as const).map((fmt) => {
                              const k = `${item.id}:${fmt}`;
                              const fmtLabel =
                                fmt === '3mf'
                                  ? 'P3C 3MF'
                                  : fmt === 'x2d-layers'
                                    ? 'X2D ZIP'
                                    : fmt.toUpperCase();
                              return (
                                <button
                                  key={fmt}
                                  type="button"
                                  className={`tool-chip ${fmt === '3mf' || fmt === 'x2d-layers' ? 'active' : ''}`}
                                  disabled={exportingKey === k}
                                  onClick={() => void handleExportItem(item.id, item.mapConfig, fmt)}
                                >
                                  {exportingKey === k ? (
                                    <Loader2 size={13} className="spin" />
                                  ) : (
                                    <Download size={13} />
                                  )}
                                  <span>{fmtLabel}</span>
                                </button>
                              );
                            })}
                          </div>
                        ) : (
                          <span className="order-sub">PBN Kit</span>
                        )}
                      </div>
                    );
                  })}
                </div>

                {allowedNext.length > 0 && (
                  <div className="admin-transition-box">
                    <h4>{t.adminTransitionTitle}</h4>
                    <div className="admin-transition-inputs">
                      <input
                        type="text"
                        value={transitionNote}
                        onChange={(e) => setTransitionNote(e.target.value)}
                        placeholder={t.adminNotePlaceholder}
                      />
                      <input
                        type="text"
                        value={trackingCode}
                        onChange={(e) => setTrackingCode(e.target.value)}
                        placeholder={t.adminTrackingPlaceholder}
                      />
                    </div>
                    <div className="admin-transition-btns">
                      {allowedNext.map((next) => (
                        <button
                          key={next}
                          type="button"
                          className={`tool-chip ${next === 'CANCELLED' ? 'danger' : 'active'}`}
                          onClick={() => void handleTransition(next)}
                        >
                          → {next}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                <h4>{t.adminHistoryTitle}</h4>
                <ul className="admin-history-list">
                  {selectedOrder.statusEvents.map((ev) => (
                    <li key={ev.id}>
                      <strong>{ev.fromStatus ? `${ev.fromStatus} → ${ev.toStatus}` : ev.toStatus}</strong>
                      <span>{ev.actorEmail}</span>
                      <span>{new Date(ev.createdAt).toLocaleString()}</span>
                      {ev.note && <em>{ev.note}</em>}
                    </li>
                  ))}
                </ul>
              </>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
