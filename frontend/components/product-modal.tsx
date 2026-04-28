"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ExternalLink, Heart, Leaf, ShoppingBag, Star, X } from "lucide-react";
import type { Recommendation } from "@/types/api";
import { getSimilar } from "@/lib/api";
import { formatPrice, ecoGrade, cn } from "@/lib/utils";
import { EcoScoreMeter } from "@/components/eco-score-meter";
import { Button } from "@/components/ui/button";

interface ProductModalProps {
  product: Recommendation | null;
  onClose: () => void;
}

export function ProductModal({ product, onClose }: ProductModalProps) {
  const [similar, setSimilar] = useState<Recommendation[]>([]);

  useEffect(() => {
    if (product) {
      getSimilar(product.id, 6).then(setSimilar).catch(() => setSimilar([]));
      // Save to recently viewed
      const recent: Recommendation[] = JSON.parse(localStorage.getItem("ecosmart_recent") ?? "[]");
      const filtered = recent.filter(p => p.id !== product.id);
      localStorage.setItem("ecosmart_recent", JSON.stringify([product, ...filtered].slice(0, 10)));
    }
  }, [product]);

  if (!product) return null;

  const eco = Math.round(product.eco_score);
  const signals = product.sustainability_signals?.matches ?? [];

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/40 backdrop-blur-sm p-4 pt-20"
        onClick={onClose}
      >
        <motion.div
          initial={{ opacity: 0, y: 40, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 40, scale: 0.96 }}
          transition={{ type: "spring", duration: 0.5 }}
          className="w-full max-w-3xl rounded-2xl border border-border bg-card shadow-2xl"
          onClick={e => e.stopPropagation()}
        >
          {/* Header */}
          <div className="relative h-56 overflow-hidden rounded-t-2xl bg-gradient-to-br from-primary/10 to-accent/10">
            {product.image_url ? (
              <img src={product.image_url} alt={product.title} className="h-full w-full object-cover" />
            ) : (
              <div className="flex h-full w-full items-center justify-center">
                <ShoppingBag className="h-16 w-16 text-muted-foreground/20" />
              </div>
            )}
            <button
              onClick={onClose}
              className="absolute right-4 top-4 flex h-10 w-10 items-center justify-center rounded-full bg-white/90 text-foreground shadow-lg transition hover:bg-white dark:bg-card/90"
            >
              <X className="h-5 w-5" />
            </button>
            <div className="absolute bottom-4 left-4">
              <span className={cn("eco-badge", eco >= 70 ? "eco-badge-green" : "eco-badge-amber")}>
                <Leaf className="h-3 w-3" /> {ecoGrade(eco)} — Eco Score {eco}
              </span>
            </div>
          </div>

          {/* Body */}
          <div className="p-6">
            <div className="flex items-start gap-6">
              <div className="flex-1 min-w-0">
                <p className="text-xs font-bold uppercase tracking-widest text-primary">{product.category}</p>
                <h2 className="mt-1 text-xl font-extrabold leading-tight">{product.title}</h2>

                <div className="mt-3 flex flex-wrap items-center gap-4">
                  <span className="text-2xl font-extrabold">{formatPrice(product.price)}</span>
                  {product.rating && (
                    <span className="flex items-center gap-1 text-sm text-muted-foreground">
                      <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                      {product.rating.toFixed(1)} ({product.review_count.toLocaleString()})
                    </span>
                  )}
                </div>
              </div>
              <EcoScoreMeter score={eco} size="lg" />
            </div>

            {/* Description */}
            {product.description && (
              <p className="mt-4 text-sm leading-relaxed text-muted-foreground">{product.description}</p>
            )}

            {/* Sustainability Signals */}
            {signals.length > 0 && (
              <div className="mt-5">
                <h3 className="text-sm font-bold">Sustainability Signals</h3>
                <div className="mt-2 flex flex-wrap gap-2">
                  {signals.map((s: string) => (
                    <span key={s} className="eco-badge eco-badge-green">
                      {s.replace(/_/g, " ")}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Why Recommended */}
            {product.why_recommended?.length > 0 && (
              <div className="mt-5">
                <h3 className="text-sm font-bold">Why We Recommend This</h3>
                <ul className="mt-2 space-y-1">
                  {product.why_recommended.map((reason, i) => (
                    <li key={i} className="flex items-start gap-2 text-sm text-muted-foreground">
                      <Leaf className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary" />
                      {reason}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Actions */}
            <div className="mt-6 flex flex-wrap gap-3">
              {product.product_url && (
                <Button variant="default" onClick={() => window.open(product.product_url!, "_blank")}>
                  <ExternalLink className="h-4 w-4" /> View Source
                </Button>
              )}
              <Button variant="outline">
                <Heart className="h-4 w-4" /> Wishlist
              </Button>
            </div>

            {/* Similar Products */}
            {similar.length > 0 && (
              <div className="mt-8 border-t border-border pt-6">
                <h3 className="text-sm font-bold">Similar Eco Products</h3>
                <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3">
                  {similar.slice(0, 6).map((s) => (
                    <div key={s.id} className="rounded-xl border border-border bg-muted/30 p-3">
                      <p className="line-clamp-2 text-xs font-semibold">{s.title}</p>
                      <div className="mt-1.5 flex items-center justify-between text-xs text-muted-foreground">
                        <span>{formatPrice(s.price)}</span>
                        <span className="font-bold text-primary">{Math.round(s.eco_score)}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
