export type Product = {
  id: string;
  title: string;
  description: string;
  category: string;
  price: number | null;
  rating: number | null;
  review_count: number;
  image_url: string | null;
  product_url: string | null;
  eco_score: number;
  confidence: number;
  is_eco_friendly: boolean;
  sentiment_score: number | null;
  sustainability_signals: { matches?: string[]; [key: string]: unknown };
  raw: Record<string, unknown>;
};

export type Recommendation = Product & {
  why_recommended: string[];
  similarity: number;
};

export type ProductList = {
  items: Recommendation[];
  total: number;
  categories: string[];
  price_range: { min: number | null; max: number | null };
};

export type Analytics = {
  total_products: number;
  eco_friendly_count: number;
  avg_eco_score: number;
  categories: { name: string; count: number; avgEco: number }[];
  avg_eco_score_by_category: { name: string; count: number; avgEco: number }[];
  price_vs_rating: { price: number; rating: number; ecoScore: number; category: string }[];
  top_sustainable_categories: { name: string; count: number; avgEco: number }[];
  recommendation_confidence: { range: string; count: number }[];
  sustainability_keywords: { name: string; count: number }[];
  carbon_saved_estimate: number;
};

export type AdminStatus = {
  dataset_path: string | null;
  files_loaded: string[];
  rows_loaded: number;
  products_loaded: number;
  columns: string[];
  semantic_ready: boolean;
  tfidf_ready: boolean;
  classifier_ready: boolean;
  classifier_accuracy: number | null;
};

export type EcoScoreResult = {
  eco_score: number;
  grade: string;
  breakdown: Record<string, number>;
};

export type PredictResult = {
  is_eco_friendly: boolean;
  probability: number;
  features_used: Record<string, number>;
};

export type SentimentResult = {
  polarity: number;
  subjectivity: number;
  label: string;
};

export type CompareResult = {
  products: Product[];
  winner_id: string;
  analysis: {
    eco_scores: Record<string, number>;
    ratings: Record<string, number | null>;
    prices: Record<string, number | null>;
    best_eco: string;
    best_value: string;
  };
};

export type TrainResult = {
  status: string;
  accuracy: number;
  features: string[];
  samples_trained: number;
};
