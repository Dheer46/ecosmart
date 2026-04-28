"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Leaf, Search, Sparkles, WandSparkles } from "lucide-react";
import { searchProducts, getTrending, computeEcoScore, predictEco, analyzeSentiment } from "@/lib/api";
import type { Recommendation, EcoScoreResult, PredictResult, SentimentResult } from "@/types/api";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { ProductCard } from "@/components/product-card";
import { ProductModal } from "@/components/product-modal";
import { EcoScoreMeter } from "@/components/eco-score-meter";

export default function RecommendationsPage() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<Recommendation[]>([]);
  const [trending, setTrending] = useState<Recommendation[]>([]);
  const [selected, setSelected] = useState<Recommendation | null>(null);
  const [loading, setLoading] = useState(false);

  // Fuzzy Score Calculator
  const [carbon, setCarbon] = useState(30);
  const [recyclability, setRecyclability] = useState(70);
  const [durability, setDurability] = useState(60);
  const [reusability, setReusability] = useState(80);
  const [priceEff, setPriceEff] = useState(65);
  const [ecoResult, setEcoResult] = useState<EcoScoreResult | null>(null);

  // Predict
  const [predictTitle, setPredictTitle] = useState("");
  const [predictResult, setPredictResult] = useState<PredictResult | null>(null);

  // Sentiment
  const [sentimentText, setSentimentText] = useState("");
  const [sentimentResult, setSentimentResult] = useState<SentimentResult | null>(null);

  useEffect(() => {
    getTrending(12).then(setTrending).catch(() => {});
  }, []);

  async function doSearch() {
    if (!query.trim()) return;
    setLoading(true);
    const res = await searchProducts(query, 24).catch(() => []);
    setResults(res);
    setLoading(false);
  }

  async function doEcoScore() {
    const res = await computeEcoScore({
      carbon_footprint: carbon,
      recyclability,
      durability,
      reusability,
      price_efficiency: priceEff,
    });
    setEcoResult(res);
  }

  async function doPredict() {
    if (!predictTitle.trim()) return;
    const res = await predictEco({ title: predictTitle });
    setPredictResult(res);
  }

  async function doSentiment() {
    if (!sentimentText.trim()) return;
    const res = await analyzeSentiment(sentimentText);
    setSentimentResult(res);
  }

  return (
    <div className="mx-auto max-w-7xl px-4 pb-20 pt-8 sm:px-6 lg:px-8">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
        <p className="text-sm font-bold uppercase tracking-widest text-primary">Recommendations</p>
        <h1 className="mt-1 text-3xl font-extrabold">AI-Powered Eco Alternatives</h1>
        <p className="mt-2 text-muted-foreground">
          Search for any product and get ML-ranked sustainable alternatives.
        </p>
      </motion.div>

      {/* ── Search ─────────────────────────────────────────────────────── */}
      <Card className="glass p-5">
        <div className="flex gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-4 top-3.5 h-5 w-5 text-muted-foreground" />
            <Input
              className="pl-11"
              value={query}
              onChange={e => setQuery(e.target.value)}
              onKeyDown={e => e.key === "Enter" && doSearch()}
              placeholder="plastic bottle → stainless steel, chemical cleaner → natural..."
            />
          </div>
          <Button onClick={doSearch} disabled={loading}>
            <WandSparkles className="h-4 w-4" /> {loading ? "Searching..." : "Find Eco Swap"}
          </Button>
        </div>
      </Card>

      {/* ── Results ────────────────────────────────────────────────────── */}
      {results.length > 0 && (
        <section className="mt-8">
          <h2 className="mb-4 text-xl font-bold">
            <Sparkles className="mr-2 inline h-5 w-5 text-primary" />
            {results.length} eco alternatives found
          </h2>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {results.map((p, i) => (
              <ProductCard key={p.id} product={p} index={i} onView={setSelected} />
            ))}
          </div>
        </section>
      )}

      {/* ── Trending ───────────────────────────────────────────────────── */}
      {results.length === 0 && trending.length > 0 && (
        <section className="mt-8">
          <h2 className="mb-4 text-xl font-bold">
            <Leaf className="mr-2 inline h-5 w-5 text-primary" />
            Trending Eco Products
          </h2>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {trending.map((p, i) => (
              <ProductCard key={p.id} product={p} index={i} onView={setSelected} />
            ))}
          </div>
        </section>
      )}

      {/* ── ML Tools Grid ──────────────────────────────────────────────── */}
      <div className="mt-12 grid gap-6 lg:grid-cols-3">
        {/* Fuzzy Eco Score Calculator */}
        <Card className="glass p-5">
          <h3 className="flex items-center gap-2 text-base font-extrabold">
            <Leaf className="h-5 w-5 text-primary" /> Fuzzy Logic Eco Score
          </h3>
          <p className="mt-1 text-xs text-muted-foreground">Compute sustainability score from 5 dimensions</p>

          <div className="mt-4 space-y-3">
            {[
              { label: "Carbon Footprint", value: carbon, set: setCarbon },
              { label: "Recyclability", value: recyclability, set: setRecyclability },
              { label: "Durability", value: durability, set: setDurability },
              { label: "Reusability", value: reusability, set: setReusability },
              { label: "Price Efficiency", value: priceEff, set: setPriceEff },
            ].map(({ label, value, set }) => (
              <div key={label}>
                <div className="flex justify-between text-xs">
                  <span className="font-semibold">{label}</span>
                  <span className="text-muted-foreground">{value}</span>
                </div>
                <input
                  type="range" min={0} max={100} value={value}
                  onChange={e => set(Number(e.target.value))}
                  className="mt-1 w-full accent-emerald-500"
                />
              </div>
            ))}
          </div>

          <Button className="mt-4 w-full" onClick={doEcoScore}>
            Compute Score
          </Button>

          {ecoResult && (
            <div className="mt-4 flex items-center gap-4">
              <EcoScoreMeter score={ecoResult.eco_score} size="md" />
              <div>
                <p className="text-2xl font-extrabold">{ecoResult.grade}</p>
                <p className="text-xs text-muted-foreground">Fuzzy Inference Result</p>
              </div>
            </div>
          )}
        </Card>

        {/* ML Predict */}
        <Card className="glass p-5">
          <h3 className="flex items-center gap-2 text-base font-extrabold">
            <Sparkles className="h-5 w-5 text-primary" /> ML Classifier
          </h3>
          <p className="mt-1 text-xs text-muted-foreground">Predict if a product is eco-friendly</p>

          <Input
            className="mt-4"
            value={predictTitle}
            onChange={e => setPredictTitle(e.target.value)}
            placeholder="Enter product name..."
          />
          <Button className="mt-3 w-full" onClick={doPredict}>
            Predict Eco-Friendliness
          </Button>

          {predictResult && (
            <div className="mt-4 rounded-xl bg-muted/50 p-4">
              <div className="flex items-center gap-3">
                <div className={`flex h-10 w-10 items-center justify-center rounded-full ${
                  predictResult.is_eco_friendly ? "bg-emerald-100 text-emerald-600 dark:bg-emerald-900/30 dark:text-emerald-400" : "bg-red-100 text-red-600 dark:bg-red-900/30 dark:text-red-400"
                }`}>
                  <Leaf className="h-5 w-5" />
                </div>
                <div>
                  <p className="font-bold">
                    {predictResult.is_eco_friendly ? "Eco-Friendly ✓" : "Not Eco-Friendly ✗"}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Confidence: {(predictResult.probability * 100).toFixed(1)}%
                  </p>
                </div>
              </div>
            </div>
          )}
        </Card>

        {/* Sentiment Analysis */}
        <Card className="glass p-5">
          <h3 className="flex items-center gap-2 text-base font-extrabold">
            <WandSparkles className="h-5 w-5 text-primary" /> Sentiment Analysis
          </h3>
          <p className="mt-1 text-xs text-muted-foreground">NLP analysis on product reviews</p>

          <textarea
            className="mt-4 min-h-24 w-full rounded-xl border border-border bg-card/80 p-3 text-sm outline-none focus:border-primary"
            value={sentimentText}
            onChange={e => setSentimentText(e.target.value)}
            placeholder="Paste a product review..."
          />
          <Button className="mt-3 w-full" onClick={doSentiment}>
            Analyze Sentiment
          </Button>

          {sentimentResult && (
            <div className="mt-4 rounded-xl bg-muted/50 p-4">
              <p className="font-bold capitalize">{sentimentResult.label}</p>
              <div className="mt-2 grid grid-cols-2 gap-2 text-xs">
                <div>
                  <span className="text-muted-foreground">Polarity</span>
                  <p className="font-bold">{sentimentResult.polarity.toFixed(3)}</p>
                </div>
                <div>
                  <span className="text-muted-foreground">Subjectivity</span>
                  <p className="font-bold">{sentimentResult.subjectivity.toFixed(3)}</p>
                </div>
              </div>
            </div>
          )}
        </Card>
      </div>

      <ProductModal product={selected} onClose={() => setSelected(null)} />
    </div>
  );
}
