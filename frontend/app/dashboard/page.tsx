"use client";

import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import {
  BarChart3, Filter, Leaf, RefreshCcw, Search,
  SlidersHorizontal, Sparkles, TrendingUp,
} from "lucide-react";
import {
  Bar, BarChart, CartesianGrid, ResponsiveContainer,
  Scatter, ScatterChart, Tooltip, XAxis, YAxis,
} from "recharts";
import {
  getAdminStatus, getAnalytics, getBudget,
  getProducts, getTrending,
} from "@/lib/api";
import type { AdminStatus, Analytics, ProductList, Recommendation } from "@/types/api";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { ProductCard } from "@/components/product-card";
import { ProductModal } from "@/components/product-modal";
import { formatPrice } from "@/lib/utils";

export default function DashboardPage() {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("");
  const [sort, setSort] = useState("relevance");
  const [budget, setBudget] = useState("");
  const [products, setProducts] = useState<ProductList | null>(null);
  const [trending, setTrending] = useState<Recommendation[]>([]);
  const [analytics, setAnalytics] = useState<Analytics | null>(null);
  const [admin, setAdmin] = useState<AdminStatus | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [selectedProduct, setSelectedProduct] = useState<Recommendation | null>(null);
  const [compareIds, setCompareIds] = useState<Set<string>>(new Set());

  const params = useMemo(() => {
    const p = new URLSearchParams({ q: query, sort, limit: "24" });
    if (category) p.set("category", category);
    return p;
  }, [query, category, sort]);

  useEffect(() => {
    setLoading(true);
    setError("");
    Promise.all([getProducts(params), getTrending(), getAnalytics(), getAdminStatus()])
      .then(([prod, trend, anal, adm]) => {
        setProducts(prod);
        setTrending(trend);
        setAnalytics(anal);
        setAdmin(adm);
      })
      .catch(() => setError("Backend not reachable. Start FastAPI on port 8000."))
      .finally(() => setLoading(false));
  }, [params]);

  async function runBudget() {
    const max = Number(budget);
    if (!Number.isFinite(max) || max <= 0) return;
    const items = await getBudget(max);
    setProducts(cur => cur && { ...cur, items });
  }

  function toggleCompare(id: string) {
    setCompareIds(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else if (next.size < 4) next.add(id);
      return next;
    });
  }

  return (
    <div className="mx-auto max-w-7xl px-4 pb-20 pt-8 sm:px-6 lg:px-8">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-8"
      >
        <p className="text-sm font-bold uppercase tracking-widest text-primary">Dashboard</p>
        <h1 className="mt-1 text-3xl font-extrabold">Eco Product Intelligence</h1>
        <p className="mt-2 text-muted-foreground">
          Search, filter, and discover AI-ranked sustainable alternatives.
        </p>
      </motion.div>

      <div className="grid gap-6 lg:grid-cols-[280px_1fr]">
        {/* ── Sidebar ──────────────────────────────────────────────────── */}
        <motion.aside
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.1 }}
          className="glass h-fit rounded-2xl p-5"
        >
          <div className="mb-5 flex items-center gap-2 font-bold">
            <SlidersHorizontal className="h-5 w-5 text-primary" /> Filters
          </div>

          <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Category</label>
          <select
            className="mt-2 h-11 w-full rounded-xl border border-border bg-card/80 px-3 text-sm"
            value={category}
            onChange={e => setCategory(e.target.value)}
          >
            <option value="">All Categories</option>
            {products?.categories.map(c => <option key={c} value={c}>{c}</option>)}
          </select>

          <label className="mt-5 block text-xs font-bold uppercase tracking-wider text-muted-foreground">Ranking</label>
          <select
            className="mt-2 h-11 w-full rounded-xl border border-border bg-card/80 px-3 text-sm"
            value={sort}
            onChange={e => setSort(e.target.value)}
          >
            <option value="relevance">Relevance</option>
            <option value="eco">Eco Score</option>
            <option value="price_asc">Price: Low → High</option>
            <option value="rating">Rating</option>
            <option value="value">Best Value</option>
          </select>

          <label className="mt-5 block text-xs font-bold uppercase tracking-wider text-muted-foreground">Budget</label>
          <div className="mt-2 flex gap-2">
            <Input value={budget} onChange={e => setBudget(e.target.value)} placeholder="₹ max" inputMode="numeric" />
            <Button size="sm" onClick={runBudget}>Go</Button>
          </div>

          {/* Dataset Status */}
          <div className="mt-6 rounded-xl bg-muted/50 p-4 text-sm">
            <p className="font-bold text-foreground">System Status</p>
            <p className="mt-1 text-muted-foreground">{admin?.products_loaded ?? 0} products</p>
            <p className="text-muted-foreground">TF-IDF: {admin?.tfidf_ready ? "✓ Ready" : "⏳ Building"}</p>
            <p className="text-muted-foreground">Classifier: {admin?.classifier_ready ? "✓ Ready" : "⏳ Pending"}</p>
          </div>

          {/* Quick Stats */}
          {analytics && (
            <div className="mt-4 grid grid-cols-2 gap-2">
              <div className="rounded-xl bg-primary/10 p-3 text-center">
                <p className="text-lg font-extrabold text-primary">{analytics.eco_friendly_count}</p>
                <p className="text-[10px] font-semibold text-muted-foreground">Eco Products</p>
              </div>
              <div className="rounded-xl bg-accent/10 p-3 text-center">
                <p className="text-lg font-extrabold text-accent">{analytics.avg_eco_score}</p>
                <p className="text-[10px] font-semibold text-muted-foreground">Avg Score</p>
              </div>
            </div>
          )}
        </motion.aside>

        {/* ── Main Content ─────────────────────────────────────────────── */}
        <div className="space-y-8">
          {/* Search Bar */}
          <Card className="glass p-4">
            <div className="flex flex-col gap-3 sm:flex-row">
              <div className="relative flex-1">
                <Search className="absolute left-4 top-3.5 h-5 w-5 text-muted-foreground" />
                <Input
                  className="pl-11"
                  value={query}
                  onChange={e => setQuery(e.target.value)}
                  placeholder="Search eco products... bottles, organic cotton, recycled bags..."
                />
              </div>
              <Button>
                <Sparkles className="h-4 w-4" /> AI Rank
              </Button>
            </div>
            {products?.categories?.length ? (
              <div className="mt-3 flex flex-wrap gap-2">
                {products.categories.slice(0, 8).map(c => (
                  <button
                    key={c}
                    className="rounded-lg border border-border bg-card/80 px-3 py-1.5 text-xs font-semibold text-muted-foreground transition-all hover:border-primary hover:text-primary"
                    onClick={() => setCategory(c)}
                  >
                    {c}
                  </button>
                ))}
              </div>
            ) : null}
          </Card>

          {/* Error */}
          {error && (
            <Card className="border-amber-300 bg-amber-50 p-4 text-sm font-semibold text-amber-900 dark:border-amber-600 dark:bg-amber-900/20 dark:text-amber-300">
              {error}
            </Card>
          )}

          {/* Products Grid */}
          <section>
            <div className="mb-4 flex items-end justify-between gap-3">
              <div>
                <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Recommendations</p>
                <h2 className="text-2xl font-extrabold">AI-Ranked Eco Picks</h2>
              </div>
              <p className="text-sm text-muted-foreground">
                {loading ? "Loading..." : `${products?.total ?? 0} products`}
              </p>
            </div>
            <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {products?.items.map((p, i) => (
                <ProductCard
                  key={p.id}
                  product={p}
                  index={i}
                  onView={setSelectedProduct}
                  onCompare={toggleCompare}
                  compareSelected={compareIds.has(p.id)}
                />
              ))}
            </div>
          </section>

          {/* Analytics Charts */}
          <section className="grid gap-5 lg:grid-cols-3">
            <Card className="glass p-5 lg:col-span-2">
              <div className="mb-4 flex items-center gap-2 font-bold">
                <BarChart3 className="h-5 w-5 text-primary" /> Avg Eco Score by Category
              </div>
              <div className="h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={analytics?.avg_eco_score_by_category?.slice(0, 8) ?? []}>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" />
                    <XAxis dataKey="name" tick={{ fontSize: 11 }} interval={0} angle={-18} textAnchor="end" height={70} />
                    <YAxis />
                    <Tooltip />
                    <Bar dataKey="avgEco" fill="var(--primary)" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </Card>

            <Card className="glass p-5">
              <div className="mb-4 flex items-center gap-2 font-bold">
                <TrendingUp className="h-5 w-5 text-primary" /> Trending Eco
              </div>
              <div className="space-y-3">
                {trending.slice(0, 5).map(t => (
                  <div
                    key={t.id}
                    className="cursor-pointer rounded-xl bg-muted/50 p-3 transition-all hover:bg-muted"
                    onClick={() => setSelectedProduct(t)}
                  >
                    <p className="line-clamp-1 text-sm font-bold">{t.title}</p>
                    <p className="text-xs text-muted-foreground">
                      {formatPrice(t.price)} · {Math.round(t.eco_score)} eco
                    </p>
                  </div>
                ))}
              </div>
            </Card>
          </section>

          {/* Scatter Plot */}
          <Card className="glass p-5">
            <div className="mb-4 flex items-center gap-2 font-bold">
              <BarChart3 className="h-5 w-5 text-primary" /> Price vs Rating Intelligence
            </div>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <ScatterChart>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" />
                  <XAxis dataKey="price" name="Price" />
                  <YAxis dataKey="rating" name="Rating" />
                  <Tooltip cursor={{ strokeDasharray: "3 3" }} />
                  <Scatter data={analytics?.price_vs_rating ?? []} fill="var(--accent)" />
                </ScatterChart>
              </ResponsiveContainer>
            </div>
          </Card>
        </div>
      </div>

      {/* Product Modal */}
      <ProductModal product={selectedProduct} onClose={() => setSelectedProduct(null)} />
    </div>
  );
}
