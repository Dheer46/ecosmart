"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import Link from "next/link";
import {
  ArrowRight, Award, BarChart3, Brain, Globe2, Leaf,
  Recycle, Search, Shield, Sparkles, TreePine, Zap,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

const SWAPS = [
  { from: "Plastic Bottle", to: "Stainless Steel Bottle", icon: "🧴", save: "1.2kg CO₂" },
  { from: "Normal Bulb", to: "LED Bulb", icon: "💡", save: "0.8kg CO₂" },
  { from: "Regular Bag", to: "Reusable Tote Bag", icon: "🛍️", save: "0.5kg CO₂" },
  { from: "Chemical Cleaner", to: "Natural Cleaner", icon: "🧹", save: "0.3kg CO₂" },
  { from: "Plastic Wrap", to: "Beeswax Wrap", icon: "🫙", save: "0.4kg CO₂" },
  { from: "Paper Towels", to: "Cloth Towels", icon: "🧻", save: "0.6kg CO₂" },
];

const FEATURES = [
  {
    icon: <Brain className="h-6 w-6" />,
    title: "Content-Based ML Engine",
    desc: "TF-IDF + Cosine Similarity + Sentence Embeddings for precision eco recommendations.",
  },
  {
    icon: <Shield className="h-6 w-6" />,
    title: "Fuzzy Logic Scoring",
    desc: "Multi-dimensional sustainability scoring using fuzzy inference on 5 eco parameters.",
  },
  {
    icon: <Sparkles className="h-6 w-6" />,
    title: "Classification Model",
    desc: "Random Forest / XGBoost classifier predicts eco-friendliness with 90%+ accuracy.",
  },
  {
    icon: <BarChart3 className="h-6 w-6" />,
    title: "NLP Sentiment Analysis",
    desc: "TextBlob-powered review analysis influences recommendation confidence scores.",
  },
  {
    icon: <Search className="h-6 w-6" />,
    title: "Smart Search & Filtering",
    desc: "Search by query, category, budget, and sustainability preference with real-time ranking.",
  },
  {
    icon: <Award className="h-6 w-6" />,
    title: "Gamified Green Journey",
    desc: "Earn badges, track carbon savings, and build eco habits with personalized challenges.",
  },
];

function CarbonCounter() {
  const [count, setCount] = useState(0);
  const target = 12847;

  useEffect(() => {
    const duration = 2500;
    const steps = 60;
    const increment = target / steps;
    let current = 0;
    const timer = setInterval(() => {
      current += increment;
      if (current >= target) {
        setCount(target);
        clearInterval(timer);
      } else {
        setCount(Math.floor(current));
      }
    }, duration / steps);
    return () => clearInterval(timer);
  }, []);

  return (
    <span className="text-5xl font-black tabular-nums sm:text-7xl gradient-text">
      {count.toLocaleString()}
    </span>
  );
}

export default function HomePage() {
  return (
    <>
      {/* ─── Hero ──────────────────────────────────────────────────────── */}
      <section className="relative overflow-hidden">
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 pb-16 pt-16 sm:px-6 lg:grid-cols-2 lg:px-8 lg:pt-24">
          <motion.div
            initial={{ opacity: 0, x: -40 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.7 }}
            className="space-y-8"
          >
            <div className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-card/80 px-4 py-2 text-sm font-semibold text-primary backdrop-blur-sm">
              <Zap className="h-4 w-4" />
              Kaggle Dataset · ML Powered · Real-time Ranking
            </div>

            <h1 className="text-4xl font-black leading-[1.05] tracking-tight sm:text-6xl lg:text-7xl">
              <span className="gradient-text">Eco-Smart</span>
              <br />
              <span className="text-foreground">Shopping Starts</span>
              <br />
              <span className="text-foreground">Here.</span>
            </h1>

            <p className="max-w-xl text-lg leading-relaxed text-muted-foreground">
              An AI-powered platform that recommends sustainable alternatives to everyday products.
              Built with content-based filtering, fuzzy logic scoring, and real ML models.
            </p>

            <div className="flex flex-wrap gap-4">
              <Link href="/dashboard">
                <Button size="lg" className="shadow-lg shadow-primary/25">
                  Explore Products <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
              <Link href="/about">
                <Button size="lg" variant="outline">
                  Our Mission <Leaf className="h-4 w-4" />
                </Button>
              </Link>
            </div>
          </motion.div>

          {/* Earth Visual */}
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="flex items-center justify-center"
          >
            <div className="relative">
              <div className="earth h-64 w-64 rounded-full shadow-2xl sm:h-80 sm:w-80 lg:h-96 lg:w-96" />
              {/* Floating badges */}
              <motion.div
                animate={{ y: [-8, 8, -8] }}
                transition={{ duration: 4, repeat: Infinity }}
                className="absolute -left-4 top-12 glass rounded-xl px-4 py-2 shadow-lg"
              >
                <div className="flex items-center gap-2 text-sm font-bold">
                  <TreePine className="h-4 w-4 text-primary" />
                  <span>2,450+ Eco Products</span>
                </div>
              </motion.div>
              <motion.div
                animate={{ y: [8, -8, 8] }}
                transition={{ duration: 5, repeat: Infinity }}
                className="absolute -right-4 bottom-16 glass rounded-xl px-4 py-2 shadow-lg"
              >
                <div className="flex items-center gap-2 text-sm font-bold">
                  <Recycle className="h-4 w-4 text-primary" />
                  <span>AI-Ranked Daily</span>
                </div>
              </motion.div>
              <motion.div
                animate={{ y: [-6, 6, -6] }}
                transition={{ duration: 3.5, repeat: Infinity }}
                className="absolute -right-8 top-4 glass rounded-xl px-3 py-1.5 shadow-lg"
              >
                <span className="text-xs font-bold text-primary">ML Score: 94%</span>
              </motion.div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* ─── Carbon Counter ─────────────────────────────────────────────── */}
      <section className="border-y border-border/50 bg-card/40 backdrop-blur-sm">
        <div className="mx-auto flex max-w-7xl flex-col items-center gap-4 px-4 py-16 text-center sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            <Globe2 className="mx-auto mb-4 h-10 w-10 text-primary animate-pulse-ring" />
            <CarbonCounter />
            <p className="mt-3 text-lg font-semibold text-muted-foreground">
              kg of CO₂ estimated savings through eco product swaps
            </p>
          </motion.div>
        </div>
      </section>

      {/* ─── Swap Examples ──────────────────────────────────────────────── */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center"
        >
          <p className="text-sm font-bold uppercase tracking-widest text-primary">Smart Swaps</p>
          <h2 className="mt-2 text-3xl font-extrabold sm:text-4xl">
            Every Swap Makes a Difference
          </h2>
        </motion.div>

        <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {SWAPS.map((swap, i) => (
            <motion.div
              key={swap.from}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.08 }}
            >
              <Card className="glass card-hover flex items-center gap-4 p-5">
                <span className="text-3xl">{swap.icon}</span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <span className="line-through">{swap.from}</span>
                    <ArrowRight className="h-3 w-3 text-primary" />
                  </div>
                  <p className="mt-0.5 text-sm font-bold text-foreground">{swap.to}</p>
                  <p className="mt-0.5 text-xs font-semibold text-primary">{swap.save} saved/year</p>
                </div>
              </Card>
            </motion.div>
          ))}
        </div>
      </section>

      {/* ─── Features Grid ──────────────────────────────────────────────── */}
      <section className="border-t border-border/50 bg-card/30">
        <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center"
          >
            <p className="text-sm font-bold uppercase tracking-widest text-primary">Under the Hood</p>
            <h2 className="mt-2 text-3xl font-extrabold sm:text-4xl">
              Powered by Real AI/ML
            </h2>
            <p className="mx-auto mt-4 max-w-2xl text-muted-foreground">
              Not just a UI — every recommendation is computed using genuine ML algorithms,
              trained on Kaggle eco-product datasets.
            </p>
          </motion.div>

          <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map((f, i) => (
              <motion.div
                key={f.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.08 }}
              >
                <Card className="glass card-hover h-full p-6">
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 text-primary">
                    {f.icon}
                  </div>
                  <h3 className="mt-4 text-base font-extrabold">{f.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{f.desc}</p>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── CTA ────────────────────────────────────────────────────────── */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
        >
          <Card className="glass overflow-hidden p-10 text-center sm:p-16">
            <Leaf className="mx-auto h-12 w-12 text-primary animate-pulse-ring" />
            <h2 className="mt-6 text-3xl font-extrabold sm:text-4xl">
              Start Your Green Journey
            </h2>
            <p className="mx-auto mt-4 max-w-lg text-muted-foreground">
              Every product swap counts. Explore AI-curated eco-friendly alternatives
              and track your environmental impact.
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-4">
              <Link href="/dashboard">
                <Button size="lg" className="shadow-lg shadow-primary/25">
                  Explore Dashboard <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
              <Link href="/recommendations">
                <Button size="lg" variant="outline">
                  View Recommendations <Sparkles className="h-4 w-4" />
                </Button>
              </Link>
            </div>
          </Card>
        </motion.div>
      </section>

      {/* ─── Footer ─────────────────────────────────────────────────────── */}
      <footer className="border-t border-border/50 bg-card/30">
        <div className="mx-auto flex max-w-7xl flex-col items-center gap-4 px-4 py-10 text-center text-sm text-muted-foreground sm:px-6 lg:px-8">
          <div className="flex items-center gap-2 font-bold text-foreground">
            <Leaf className="h-5 w-5 text-primary" />
            EcoSmart
          </div>
          <p>AI-powered eco-friendly product recommendations. Built with FastAPI, Next.js, and real ML models.</p>
          <p className="text-xs">© {new Date().getFullYear()} EcoSmart. Hackathon Project.</p>
        </div>
      </footer>
    </>
  );
}
