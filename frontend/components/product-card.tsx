"use client";

import { motion } from "framer-motion";
import { Heart, Leaf, ShoppingBag, Star } from "lucide-react";
import type { Recommendation } from "@/types/api";
import { cn, formatPrice, ecoGrade } from "@/lib/utils";
import { Card } from "@/components/ui/card";
import { EcoScoreMeter } from "@/components/eco-score-meter";
import { useState } from "react";

interface ProductCardProps {
  product: Recommendation;
  index?: number;
  onCompare?: (id: string) => void;
  onView?: (product: Recommendation) => void;
  compareSelected?: boolean;
}

export function ProductCard({ product, index = 0, onCompare, onView, compareSelected }: ProductCardProps) {
  const [wishlisted, setWishlisted] = useState(false);

  function handleWishlist(e: React.MouseEvent) {
    e.stopPropagation();
    setWishlisted(!wishlisted);
    // Persist to localStorage
    const items: string[] = JSON.parse(localStorage.getItem("ecosmart_wishlist") ?? "[]");
    if (wishlisted) {
      localStorage.setItem("ecosmart_wishlist", JSON.stringify(items.filter(id => id !== product.id)));
    } else {
      localStorage.setItem("ecosmart_wishlist", JSON.stringify([...items, product.id]));
    }
  }

  const eco = Math.round(product.eco_score);
  const grade = ecoGrade(eco);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: Math.min(index * 0.05, 0.3) }}
    >
      <Card
        className={cn(
          "glass card-hover group cursor-pointer overflow-hidden",
          compareSelected && "ring-2 ring-primary"
        )}
        onClick={() => onView?.(product)}
      >
        {/* Image / Fallback */}
        <div className="relative h-44 overflow-hidden bg-gradient-to-br from-primary/5 to-accent/5">
          {product.image_url ? (
            <img
              src={product.image_url}
              alt={product.title}
              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
              loading="lazy"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center">
              <ShoppingBag className="h-12 w-12 text-muted-foreground/30" />
            </div>
          )}

          {/* Eco Badge */}
          <div className="absolute left-3 top-3">
            <span className={cn(
              "eco-badge",
              eco >= 70 ? "eco-badge-green" : "eco-badge-amber"
            )}>
              <Leaf className="h-3 w-3" /> {grade}
            </span>
          </div>

          {/* Wishlist */}
          <button
            onClick={handleWishlist}
            className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full bg-white/80 backdrop-blur-sm transition-all hover:scale-110 dark:bg-card/80"
          >
            <Heart className={cn("h-4 w-4", wishlisted ? "fill-red-500 text-red-500" : "text-muted-foreground")} />
          </button>

          {/* Compare Toggle */}
          {onCompare && (
            <button
              onClick={(e) => { e.stopPropagation(); onCompare(product.id); }}
              className={cn(
                "absolute bottom-3 right-3 rounded-lg px-2.5 py-1 text-xs font-bold transition-all",
                compareSelected
                  ? "bg-primary text-white"
                  : "bg-white/80 text-muted-foreground backdrop-blur-sm hover:bg-primary hover:text-white dark:bg-card/80"
              )}
            >
              {compareSelected ? "✓ Compare" : "+ Compare"}
            </button>
          )}
        </div>

        {/* Content */}
        <div className="p-4">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0 flex-1">
              <p className="text-xs font-semibold uppercase tracking-wider text-primary/70">{product.category}</p>
              <h3 className="mt-1 line-clamp-2 text-sm font-bold leading-snug text-foreground">
                {product.title}
              </h3>
            </div>
            <EcoScoreMeter score={eco} size="sm" />
          </div>

          {/* Rating */}
          <div className="mt-3 flex items-center gap-2 text-xs text-muted-foreground">
            {product.rating && (
              <span className="flex items-center gap-1">
                <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                {product.rating.toFixed(1)}
              </span>
            )}
            {product.review_count > 0 && (
              <span>({product.review_count.toLocaleString()} reviews)</span>
            )}
          </div>

          {/* Price & Why */}
          <div className="mt-3 flex items-end justify-between gap-2">
            <span className="text-lg font-extrabold text-foreground">
              {formatPrice(product.price)}
            </span>
            {product.is_eco_friendly && (
              <span className="eco-badge eco-badge-green text-[10px]">
                <Leaf className="h-2.5 w-2.5" /> Eco
              </span>
            )}
          </div>

          {product.why_recommended?.[0] && (
            <p className="mt-2 line-clamp-1 text-xs text-muted-foreground">
              {product.why_recommended[0]}
            </p>
          )}
        </div>
      </Card>
    </motion.div>
  );
}
