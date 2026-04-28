import type {
  AdminStatus, Analytics, CompareResult, EcoScoreResult,
  PredictResult, Product, ProductList, Recommendation,
  SentimentResult, TrainResult,
} from "@/types/api";

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(path, {
    ...options,
    headers: { "Content-Type": "application/json", ...options?.headers },
  });
  if (!res.ok) throw new Error(`API ${res.status}: ${res.statusText}`);
  return res.json() as Promise<T>;
}

// ── Products ────────────────────────────────────────────────────────────────
export const getProducts = (params: URLSearchParams) =>
  request<ProductList>(`/api/products?${params}`);

export const getProduct = (id: string) =>
  request<Product>(`/api/product/${id}`);

export const searchProducts = (q: string, limit = 8) =>
  request<Recommendation[]>(`/api/search?q=${encodeURIComponent(q)}&limit=${limit}`);

export const getSimilar = (id: string, limit = 10) =>
  request<Recommendation[]>(`/api/recommend/${id}?limit=${limit}`);

export const getTrending = (limit = 18) =>
  request<Recommendation[]>(`/api/trending?limit=${limit}`);

export const getBudget = (max: number, limit = 24) =>
  request<Recommendation[]>(`/api/budget?max=${max}&limit=${limit}`);

// ── ML Endpoints ────────────────────────────────────────────────────────────
export const predictEco = (data: {
  title: string; description?: string; price?: number;
  rating?: number; review_count?: number;
}) => request<PredictResult>("/api/predict", { method: "POST", body: JSON.stringify(data) });

export const computeEcoScore = (data: {
  carbon_footprint: number; recyclability: number;
  durability: number; reusability: number; price_efficiency: number;
}) => request<EcoScoreResult>("/api/eco-score", { method: "POST", body: JSON.stringify(data) });

export const compareProducts = (ids: string[]) =>
  request<CompareResult>("/api/compare", {
    method: "POST", body: JSON.stringify({ product_ids: ids }),
  });

export const analyzeSentiment = (text: string) =>
  request<SentimentResult>("/api/sentiment", {
    method: "POST", body: JSON.stringify({ text }),
  });

// ── Admin ───────────────────────────────────────────────────────────────────
export const getAnalytics = () =>
  request<Analytics>("/api/analytics");

export const getAdminStatus = () =>
  request<AdminStatus>("/api/admin/status");

export const postAdmin = (path: string) =>
  request<AdminStatus>(path, { method: "POST" });

export const trainModel = () =>
  request<TrainResult>("/api/train-model", { method: "POST" });
