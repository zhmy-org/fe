import {
  AdminOrder,
  AdminStatusSummary,
  AuthUser,
  Currency,
  MapPreviewRequest,
  OrderCounts,
  OrderItem,
  OrderStatus,
  PbnFormatId,
  PbnFrameOption,
  PbnOrientation,
  PbnPresetsResponse,
  PbnPreviewResponse,
  PbnStyle,
  PbnTier,
  PrintabilityReport,
  Tier1PreviewResponse,
} from '../types/map';

const API_BASE = (
  (import.meta.env.VITE_API_BASE_URL as string | undefined) ?? ''
).replace(/\/$/, '');

export class ApiError extends Error {
  constructor(
    public readonly status: number,
    message: string
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

async function readErrorMessage(res: Response): Promise<string> {
  try {
    const data = (await res.json()) as { error?: string };
    if (data && typeof data.error === 'string') return data.error;
  } catch {
    // Non-JSON error body
  }
  return `Request failed (${res.status})`;
}

export async function fetchCurrentUser(): Promise<AuthUser | null> {
  const res = await fetch(`${API_BASE}/api/v1/auth/me`, {
    method: 'GET',
    credentials: 'include',
    headers: { Accept: 'application/json' },
  });
  if (res.status === 401) return null;
  if (!res.ok) {
    throw new ApiError(res.status, await readErrorMessage(res));
  }
  const data = (await res.json()) as { user: AuthUser };
  return data.user;
}

export async function registerUser(input: {
  name: string;
  email: string;
  password: string;
}): Promise<AuthUser> {
  const res = await fetch(`${API_BASE}/api/v1/auth/register`, {
    method: 'POST',
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    body: JSON.stringify(input),
  });
  if (!res.ok) {
    throw new ApiError(res.status, await readErrorMessage(res));
  }
  const data = (await res.json()) as { user: AuthUser };
  return data.user;
}

export async function loginUser(input: {
  email: string;
  password: string;
}): Promise<AuthUser> {
  const res = await fetch(`${API_BASE}/api/v1/auth/login`, {
    method: 'POST',
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    body: JSON.stringify(input),
  });
  if (!res.ok) {
    throw new ApiError(res.status, await readErrorMessage(res));
  }
  const data = (await res.json()) as { user: AuthUser };
  return data.user;
}

export async function logoutUser(): Promise<void> {
  const res = await fetch(`${API_BASE}/api/v1/auth/logout`, {
    method: 'POST',
    credentials: 'include',
  });
  if (!res.ok && res.status !== 204 && res.status !== 401) {
    throw new ApiError(res.status, await readErrorMessage(res));
  }
}

export async function fetchTier1Preview(
  payload: MapPreviewRequest,
  signal?: AbortSignal
): Promise<Tier1PreviewResponse> {
  const res = await fetch(`${API_BASE}/api/v1/maps/preview`, {
    method: 'POST',
    credentials: 'include',
    signal,
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    throw new ApiError(res.status, await readErrorMessage(res));
  }
  return (await res.json()) as Tier1PreviewResponse;
}

export interface SearchPlaceDto {
  displayName: string;
  shortName: string;
  lat: number;
  lng: number;
  boundingBox?: [number, number, number, number];
}

export async function searchPlacesApi(query: string): Promise<SearchPlaceDto[]> {
  const res = await fetch(
    `${API_BASE}/api/v1/maps/search?q=${encodeURIComponent(query)}`,
    {
      method: 'GET',
      credentials: 'include',
      headers: { Accept: 'application/json' },
    }
  );
  if (!res.ok) {
    throw new ApiError(res.status, await readErrorMessage(res));
  }
  const data = (await res.json()) as { results: SearchPlaceDto[] };
  return data.results ?? [];
}

export async function createOrderApi(input: {
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  shippingAddress: string;
  customerNote: string;
  currency: Currency;
  items: OrderItem[];
}): Promise<AdminOrder> {
  const res = await fetch(`${API_BASE}/api/v1/orders`, {
    method: 'POST',
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    body: JSON.stringify({
      ...input,
      items: input.items.map((item) => ({
        title: item.title,
        subtitle: item.subtitle,
        mode: item.mode,
        frameSizeLabel: item.frameSizeLabel,
        woodFinishLabel: item.woodFinishLabel,
        materialLabel: item.materialLabel,
        dimensionsMm: item.dimensionsMm,
        priceRsd: Math.round(item.priceRsd),
        mapConfig: item.mapConfig,
      })),
    }),
  });
  if (!res.ok) {
    throw new ApiError(res.status, await readErrorMessage(res));
  }
  const data = (await res.json()) as { order: AdminOrder };
  return data.order;
}

export async function listAdminOrdersApi(params?: {
  status?: OrderStatus | 'ALL';
  q?: string;
}): Promise<{ orders: AdminOrder[]; counts: OrderCounts }> {
  const sp = new URLSearchParams();
  if (params?.status && params.status !== 'ALL') sp.set('status', params.status);
  if (params?.q?.trim()) sp.set('q', params.q.trim());
  const qs = sp.toString();
  const res = await fetch(`${API_BASE}/api/v1/admin/orders${qs ? `?${qs}` : ''}`, {
    method: 'GET',
    credentials: 'include',
    headers: { Accept: 'application/json' },
  });
  if (!res.ok) {
    throw new ApiError(res.status, await readErrorMessage(res));
  }
  return (await res.json()) as { orders: AdminOrder[]; counts: OrderCounts };
}

export async function getAdminOrderApi(id: string): Promise<{
  order: AdminOrder;
  allowedNextStatuses: OrderStatus[];
}> {
  const res = await fetch(`${API_BASE}/api/v1/admin/orders/${encodeURIComponent(id)}`, {
    method: 'GET',
    credentials: 'include',
    headers: { Accept: 'application/json' },
  });
  if (!res.ok) {
    throw new ApiError(res.status, await readErrorMessage(res));
  }
  return (await res.json()) as { order: AdminOrder; allowedNextStatuses: OrderStatus[] };
}

export async function transitionOrderStatusApi(input: {
  id: string;
  toStatus: OrderStatus;
  note?: string;
  trackingCode?: string;
}): Promise<{ order: AdminOrder; allowedNextStatuses: OrderStatus[] }> {
  const res = await fetch(
    `${API_BASE}/api/v1/admin/orders/${encodeURIComponent(input.id)}/status`,
    {
      method: 'PATCH',
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify({
        toStatus: input.toStatus,
        note: input.note,
        trackingCode: input.trackingCode,
      }),
    }
  );
  if (!res.ok) {
    throw new ApiError(res.status, await readErrorMessage(res));
  }
  return (await res.json()) as { order: AdminOrder; allowedNextStatuses: OrderStatus[] };
}

export async function getAdminStatusApi(): Promise<AdminStatusSummary> {
  const res = await fetch(`${API_BASE}/api/v1/admin/status`, {
    method: 'GET',
    credentials: 'include',
    headers: { Accept: 'application/json' },
  });
  if (!res.ok) {
    throw new ApiError(res.status, await readErrorMessage(res));
  }
  return (await res.json()) as AdminStatusSummary;
}

export async function checkAdminPrintabilityApi(
  payload: MapPreviewRequest
): Promise<PrintabilityReport> {
  const res = await fetch(`${API_BASE}/api/v1/admin/maps/printability`, {
    method: 'POST',
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    throw new ApiError(res.status, await readErrorMessage(res));
  }
  const data = (await res.json()) as { printability: PrintabilityReport };
  return data.printability;
}

export async function downloadAdminExportApi(
  payload: MapPreviewRequest,
  format: '3mf' | 'x2d-layers' | 'stl' | 'pins-stl' | 'png' | 'svg' | 'json'
): Promise<string> {
  const res = await fetch(`${API_BASE}/api/v1/admin/maps/export`, {
    method: 'POST',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ ...payload, format }),
  });
  if (!res.ok) {
    throw new ApiError(res.status, await readErrorMessage(res));
  }

  const disp = res.headers.get('content-disposition') ?? '';
  const match = disp.match(/filename="([^"]+)"/);
  const filename = match?.[1] ?? `zmi-map.${format}`;

  const blob = await res.blob();
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  return filename;
}

export async function fetchPbnPresets(): Promise<PbnPresetsResponse> {
  const res = await fetch(`${API_BASE}/api/v1/pbn/presets`, {
    method: 'GET',
    headers: { Accept: 'application/json' },
  });
  if (!res.ok) {
    throw new ApiError(res.status, await readErrorMessage(res));
  }
  return (await res.json()) as PbnPresetsResponse;
}

export async function fetchPbnPreview(
  payload: {
    presetId?: string;
    imageBase64?: string;
    formatId?: PbnFormatId;
    frameOption?: PbnFrameOption;
    tier: PbnTier;
    style?: PbnStyle;
    simplifyBackground?: boolean;
    orient?: PbnOrientation;
    cropOffsetX?: number;
    cropOffsetY?: number;
    showTint?: boolean;
  },
  signal?: AbortSignal
): Promise<PbnPreviewResponse> {
  const res = await fetch(`${API_BASE}/api/v1/pbn/preview`, {
    method: 'POST',
    credentials: 'include',
    signal,
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    throw new ApiError(res.status, await readErrorMessage(res));
  }
  return (await res.json()) as PbnPreviewResponse;
}
