const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api/v1";

export interface UserProfile {
  id: number;
  email: string;
  full_name: string;
  is_active: boolean;
  created_at: string;
}

export interface AuthResponse {
  access_token: string;
  token_type: string;
  user: UserProfile;
}

export interface Holding {
  id: number;
  portfolio_id: number;
  symbol: string;
  name: string;
  asset_type: string;
  quantity: number;
  average_cost: number;
  current_price: number;
  is_demo_price: boolean;
  cost_basis: number;
  market_value: number;
  unrealized_pnl: number;
  unrealized_pnl_pct: number;
  weight_pct: number;
  created_at: string;
}

export interface Transaction {
  id: number;
  portfolio_id: number;
  symbol: string;
  transaction_type: "BUY" | "SELL";
  quantity: number;
  price: number;
  notes: string;
  executed_at: string;
}

export interface AssetAllocationItem {
  asset_type: string;
  market_value: number;
  weight_pct: number;
}

export interface PortfolioSummary {
  id: number;
  name: string;
  description: string;
  currency: string;
  holdings_count: number;
  total_invested: number;
  portfolio_value: number;
  unrealized_pnl: number;
  unrealized_return_pct: number;
  realized_pnl: number;
  uses_demo_prices: boolean;
  created_at: string;
}

export interface PortfolioDetail extends PortfolioSummary {
  holdings: Holding[];
  asset_allocation: AssetAllocationItem[];
  transactions: Transaction[];
}

export interface WatchlistItem {
  id: number;
  symbol: string;
  name: string;
  current_price: number;
  is_demo_price: boolean;
  target_price: number | null;
  notes: string;
  created_at: string;
}

export function getStoredToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem("quantis_token");
}

export function setStoredToken(token: string): void {
  if (typeof window !== "undefined") {
    localStorage.setItem("quantis_token", token);
  }
}

export function clearStoredToken(): void {
  if (typeof window !== "undefined") {
    localStorage.removeItem("quantis_token");
  }
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = getStoredToken();
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(options.headers as Record<string, string> | undefined),
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const res = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers,
  });

  if (!res.ok) {
    let message = `Request failed (${res.status})`;
    try {
      const body = await res.json();
      if (body?.detail) message = String(body.detail);
    } catch {
      // ignore JSON parse errors
    }
    throw new Error(message);
  }

  if (res.status === 204) {
    return undefined as T;
  }

  return (await res.json()) as T;
}

export const api = {
  health: () => request<{ status: string; service: string; tagline: string }>("/health"),
  register: (payload: { email: string; full_name: string; password: string }) =>
    request<AuthResponse>("/auth/register", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  login: (payload: { email: string; password: string }) =>
    request<AuthResponse>("/auth/login", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  me: () => request<UserProfile>("/auth/me"),

  listPortfolios: () => request<PortfolioSummary[]>("/portfolios"),
  createPortfolio: (payload: { name: string; description?: string; currency?: string }) =>
    request<PortfolioDetail>("/portfolios", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  getPortfolio: (portfolioId: number) => request<PortfolioDetail>(`/portfolios/${portfolioId}`),
  deletePortfolio: (portfolioId: number) =>
    request<void>(`/portfolios/${portfolioId}`, { method: "DELETE" }),
  addHolding: (
    portfolioId: number,
    payload: {
      symbol: string;
      name?: string;
      asset_type: string;
      quantity: number;
      average_cost: number;
      current_price?: number | null;
    }
  ) =>
    request<PortfolioDetail>(`/portfolios/${portfolioId}/holdings`, {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  deleteHolding: (portfolioId: number, holdingId: number) =>
    request<PortfolioDetail>(`/portfolios/${portfolioId}/holdings/${holdingId}`, {
      method: "DELETE",
    }),
  recordTransaction: (
    portfolioId: number,
    payload: {
      symbol: string;
      transaction_type: "BUY" | "SELL";
      quantity: number;
      price: number;
      notes?: string;
    }
  ) =>
    request<PortfolioDetail>(`/portfolios/${portfolioId}/transactions`, {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  listWatchlist: () => request<WatchlistItem[]>("/watchlist"),
  addWatchlistItem: (payload: {
    symbol: string;
    name?: string;
    target_price?: number | null;
    notes?: string;
  }) =>
    request<WatchlistItem>("/watchlist", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  deleteWatchlistItem: (itemId: number) =>
    request<void>(`/watchlist/${itemId}`, { method: "DELETE" }),
};
