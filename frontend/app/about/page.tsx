"use client";

import { motion } from "framer-motion";
import {
  Award, BookOpen, Globe2, Heart, Leaf, Lightbulb,
  Recycle, TreePine, Users, Zap,
} from "lucide-react";
import { Card } from "@/components/ui/card";
import Link from "next/link";
import { Button } from "@/components/ui/button";

const STATS = [
  { value: "8M+", label: "Tons of plastic enter oceans yearly", icon: <Globe2 className="h-6 w-6" /> },
  { value: "75%", label: "Of products can be replaced with eco alternatives", icon: <Recycle className="h-6 w-6" /> },
  { value: "2050", label: "Year we need net-zero emissions", icon: <Zap className="h-6 w-6" /> },
  { value: "∞", label: "Impact of every small eco choice", icon: <Heart className="h-6 w-6" /> },
];

const PRINCIPLES = [
  {
    icon: <Lightbulb className="h-8 w-8" />,
    title: "Informed Choices",
    desc: "We use real AI/ML models trained on Kaggle datasets to rank products objectively — not marketing hype.",
  },
  {
    icon: <TreePine className="h-8 w-8" />,
    title: "Carbon Transparency",
    desc: "Every recommendation shows estimated carbon savings, sustainability signals, and confidence scores.",
  },
  {
    icon: <Users className="h-8 w-8" />,
    title: "Community Driven",
    desc: "Review sentiment analysis and crowd ratings enhance AI recommendations with human wisdom.",
  },
  {
    icon: <Award className="h-8 w-8" />,
    title: "Gamified Impact",
    desc: "Track your green journey, earn eco badges, and see cumulative environmental impact.",
  },
];

const ML_STACK = [
  { title: "Content-Based Filtering", desc: "TF-IDF vectorization + cosine similarity for product matching" },
  { title: "Sentence Embeddings", desc: "Semantic search using all-MiniLM-L6-v2 transformer model" },
  { title: "Fuzzy Logic Scoring", desc: "5-dimensional sustainability assessment with scikit-fuzzy" },
  { title: "Random Forest Classifier", desc: "Eco-friendly vs non-eco prediction with 90%+ accuracy" },
  { title: "XGBoost (Optional)", desc: "Gradient boosted trees for enhanced classification" },
  { title: "NLP Sentiment Analysis", desc: "TextBlob-powered review sentiment for confidence scoring" },
];

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 pb-20 pt-8 sm:px-6 lg:px-8">
      {/* Hero */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center"
      >
        <Leaf className="mx-auto h-12 w-12 text-primary animate-pulse-ring" />
        <h1 className="mt-6 text-4xl font-extrabold sm:text-5xl">
          <span className="gradient-text">Building a Greener Future</span>
        </h1>
        <p className="mx-auto mt-4 max-w-2xl text-lg text-muted-foreground">
          EcoSmart is an AI-powered platform that empowers consumers to make environmentally
          responsible purchasing decisions through data-driven recommendations.
        </p>
      </motion.div>

      {/* Stats */}
      <div className="mt-16 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {STATS.map((stat, i) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
          >
            <Card className="glass card-hover p-6 text-center">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 text-primary">
                {stat.icon}
              </div>
              <p className="mt-3 text-3xl font-extrabold gradient-text">{stat.value}</p>
              <p className="mt-1 text-sm text-muted-foreground">{stat.label}</p>
            </Card>
          </motion.div>
        ))}
      </div>

      {/* Mission */}
      <section className="mt-20">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center"
        >
          <p className="text-sm font-bold uppercase tracking-widest text-primary">Our Mission</p>
          <h2 className="mt-2 text-3xl font-extrabold">Why EcoSmart Exists</h2>
        </motion.div>

        <div className="mt-12 grid gap-6 sm:grid-cols-2">
          {PRINCIPLES.map((p, i) => (
            <motion.div
              key={p.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.08 }}
            >
              <Card className="glass card-hover h-full p-6">
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                  {p.icon}
                </div>
                <h3 className="mt-4 text-lg font-extrabold">{p.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{p.desc}</p>
              </Card>
            </motion.div>
          ))}
        </div>
      </section>

      {/* ML Stack */}
      <section className="mt-20">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center"
        >
          <p className="text-sm font-bold uppercase tracking-widest text-primary">Technology</p>
          <h2 className="mt-2 text-3xl font-extrabold">AI/ML Stack</h2>
          <p className="mx-auto mt-4 max-w-2xl text-muted-foreground">
            Real machine learning algorithms — not fake logic.
            Every recommendation is computed from genuine ML models.
          </p>
        </motion.div>

        <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {ML_STACK.map((item, i) => (
            <motion.div
              key={item.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.05 }}
            >
              <Card className="glass card-hover p-5">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <BookOpen className="h-5 w-5" />
                </div>
                <h3 className="mt-3 text-sm font-extrabold">{item.title}</h3>
                <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{item.desc}</p>
              </Card>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Tech Stack */}
      <section className="mt-20">
        <Card className="glass overflow-hidden p-10 text-center sm:p-14">
          <h2 className="text-2xl font-extrabold">Full-Stack Architecture</h2>
          <div className="mx-auto mt-8 grid max-w-3xl gap-4 sm:grid-cols-2">
            {[
              { stack: "Frontend", items: ["Next.js 16 (App Router)", "TypeScript", "Tailwind CSS v4", "Framer Motion", "Recharts", "Radix UI"] },
              { stack: "Backend & ML", items: ["FastAPI (Python)", "scikit-learn + TF-IDF", "scikit-fuzzy", "Random Forest / XGBoost", "TextBlob NLP", "Kaggle Datasets"] },
            ].map(({ stack, items }) => (
              <div key={stack} className="rounded-xl bg-muted/30 p-5 text-left">
                <h3 className="text-sm font-extrabold text-primary">{stack}</h3>
                <ul className="mt-3 space-y-1.5">
                  {items.map(item => (
                    <li key={item} className="flex items-center gap-2 text-sm text-muted-foreground">
                      <div className="h-1.5 w-1.5 rounded-full bg-primary" />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          <div className="mt-10 flex flex-wrap justify-center gap-4">
            <Link href="/dashboard">
              <Button size="lg">
                Explore Dashboard
              </Button>
            </Link>
            <Link href="/recommendations">
              <Button size="lg" variant="outline">
                Try ML Tools
              </Button>
            </Link>
          </div>
        </Card>
      </section>
    </div>
  );
}
