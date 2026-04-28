"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { ArrowLeftRight, Crown, Leaf, Search, Star, Trophy } from "lucide-react";
import { compareProducts, searchProducts } from "@/lib/api";
import type { CompareResult, Recommendation } from "@/types/api";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { EcoScoreMeter } from "@/components/eco-score-meter";
import { formatPrice, cn } from "@/lib/utils";

export default function ComparePage() {
  const [searchQ, setSearchQ] = useState("");
  const [searchResults, setSearchResults] = useState<Recommendation[]>([]);
  const [selected, setSelected] = useState<Recommendation[]>([]);
  const [result, setResult] = useState<CompareResult | null>(null);
  const [loading, setLoading] = useState(false);

  async function doSearch() {
    if (!searchQ.trim()) return;
    const res = await searchProducts(searchQ, 12);
    setSearchResults(res);
  }

  function toggleSelect(product: Recommendation) {
    setSelected(prev => {
      const exists = prev.find(p => p.id === product.id);
      if (exists) return prev.filter(p => p.id !== product.id);
      if (prev.length >= 4) return prev;
      return [...prev, product];
    });
    setResult(null);
  }

  async function doCompare() {
    if (selected.length < 2) return;
    setLoading(true);
    try {
      const res = await compareProducts(selected.map(p => p.id));
      setResult(res);
    } catch { /* ignore */ }
    setLoading(false);
  }

  return (
    <div className="mx-auto max-w-7xl px-4 pb-20 pt-8 sm:px-6 lg:px-8">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
        <p className="text-sm font-bold uppercase tracking-widest text-primary">Compare</p>
        <h1 className="mt-1 text-3xl font-extrabold">Side-by-Side Comparison</h1>
        <p className="mt-2 text-muted-foreground">
          Select 2–4 products to compare their eco-friendliness, price, and ratings.
        </p>
      </motion.div>

      {/* Search */}
      <Card className="glass p-5">
        <div className="flex gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-4 top-3.5 h-5 w-5 text-muted-foreground" />
            <Input
              className="pl-11"
              value={searchQ}
              onChange={e => setSearchQ(e.target.value)}
              onKeyDown={e => e.key === "Enter" && doSearch()}
              placeholder="Search products to compare..."
            />
          </div>
          <Button onClick={doSearch}>
            <Search className="h-4 w-4" /> Search
          </Button>
        </div>
      </Card>

      {/* Search Results */}
      {searchResults.length > 0 && (
        <div className="mt-6">
          <p className="mb-3 text-sm font-bold text-muted-foreground">
            Click to select (max 4). Selected: {selected.length}/4
          </p>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {searchResults.map(p => {
              const isSelected = selected.some(s => s.id === p.id);
              return (
                <Card
                  key={p.id}
                  className={cn(
                    "glass cursor-pointer p-4 transition-all",
                    isSelected ? "ring-2 ring-primary" : "hover:border-primary/50"
                  )}
                  onClick={() => toggleSelect(p)}
                >
                  <p className="line-clamp-2 text-sm font-bold">{p.title}</p>
                  <div className="mt-2 flex items-center justify-between text-xs text-muted-foreground">
                    <span>{formatPrice(p.price)}</span>
                    <span className="font-bold text-primary">{Math.round(p.eco_score)} eco</span>
                  </div>
                  {isSelected && (
                    <div className="mt-2 text-center text-xs font-bold text-primary">✓ Selected</div>
                  )}
                </Card>
              );
            })}
          </div>
        </div>
      )}

      {/* Compare Button */}
      {selected.length >= 2 && (
        <div className="mt-6 text-center">
          <Button size="lg" onClick={doCompare} disabled={loading}>
            <ArrowLeftRight className="h-4 w-4" />
            {loading ? "Comparing..." : `Compare ${selected.length} Products`}
          </Button>
        </div>
      )}

      {/* Comparison Result */}
      {result && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-8"
        >
          <div className="grid gap-6" style={{ gridTemplateColumns: `repeat(${result.products.length}, 1fr)` }}>
            {result.products.map(p => {
              const isWinner = p.id === result.winner_id;
              const isBestValue = p.id === result.analysis.best_value;
              return (
                <Card key={p.id} className={cn(
                  "glass relative overflow-hidden p-6",
                  isWinner && "ring-2 ring-primary"
                )}>
                  {isWinner && (
                    <div className="absolute right-0 top-0 rounded-bl-xl bg-primary px-3 py-1.5">
                      <Crown className="h-4 w-4 text-primary-foreground" />
                    </div>
                  )}

                  <div className="flex justify-center">
                    <EcoScoreMeter score={p.eco_score} size="lg" />
                  </div>

                  <h3 className="mt-4 line-clamp-2 text-center text-sm font-extrabold">{p.title}</h3>
                  <p className="mt-1 text-center text-xs text-primary font-semibold">{p.category}</p>

                  <div className="mt-4 space-y-3">
                    <div className="flex items-center justify-between rounded-lg bg-muted/50 p-2.5">
                      <span className="text-xs text-muted-foreground">Price</span>
                      <span className="text-sm font-bold">{formatPrice(p.price)}</span>
                    </div>
                    <div className="flex items-center justify-between rounded-lg bg-muted/50 p-2.5">
                      <span className="text-xs text-muted-foreground">Rating</span>
                      <span className="flex items-center gap-1 text-sm font-bold">
                        <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                        {p.rating?.toFixed(1) ?? "N/A"}
                      </span>
                    </div>
                    <div className="flex items-center justify-between rounded-lg bg-muted/50 p-2.5">
                      <span className="text-xs text-muted-foreground">Eco Score</span>
                      <span className="text-sm font-bold text-primary">{Math.round(p.eco_score)}/100</span>
                    </div>
                    <div className="flex items-center justify-between rounded-lg bg-muted/50 p-2.5">
                      <span className="text-xs text-muted-foreground">Reviews</span>
                      <span className="text-sm font-bold">{p.review_count.toLocaleString()}</span>
                    </div>
                  </div>

                  {/* Badges */}
                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {isWinner && (
                      <span className="eco-badge eco-badge-green">
                        <Trophy className="h-3 w-3" /> Best Eco
                      </span>
                    )}
                    {isBestValue && (
                      <span className="eco-badge eco-badge-amber">
                        <Leaf className="h-3 w-3" /> Best Value
                      </span>
                    )}
                    {p.is_eco_friendly && (
                      <span className="eco-badge eco-badge-green">
                        <Leaf className="h-3 w-3" /> Eco
                      </span>
                    )}
                  </div>
                </Card>
              );
            })}
          </div>
        </motion.div>
      )}
    </div>
  );
}
