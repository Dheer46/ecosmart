"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  Activity, Database, FileUp, RefreshCcw, Server,
  Settings, Sparkles, Upload,
} from "lucide-react";
import {
  Bar, BarChart, CartesianGrid, Cell, Pie, PieChart,
  ResponsiveContainer, Tooltip, XAxis, YAxis,
} from "recharts";
import { getAdminStatus, getAnalytics, postAdmin, trainModel } from "@/lib/api";
import type { AdminStatus, Analytics, TrainResult } from "@/types/api";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

const API = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";
const COLORS = ["#22c55e", "#f59e0b", "#ef4444", "#3b82f6", "#8b5cf6", "#ec4899", "#06b6d4", "#84cc16"];

export default function AdminPage() {
  const [admin, setAdmin] = useState<AdminStatus | null>(null);
  const [analytics, setAnalytics] = useState<Analytics | null>(null);
  const [trainResult, setTrainResult] = useState<TrainResult | null>(null);
  const [uploading, setUploading] = useState(false);
  const [training, setTraining] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    Promise.all([getAdminStatus(), getAnalytics()])
      .then(([a, an]) => { setAdmin(a); setAnalytics(an); })
      .catch(() => setError("Backend not reachable."));
  }, []);

  async function handleResync() {
    setSyncing(true);
    try {
      const status = await postAdmin("/api/admin/resync");
      setAdmin(status);
      const an = await getAnalytics();
      setAnalytics(an);
    } catch { setError("Sync failed"); }
    setSyncing(false);
  }

  async function handleRebuild() {
    setSyncing(true);
    try {
      const status = await postAdmin("/api/admin/rebuild-embeddings");
      setAdmin(status);
    } catch { setError("Rebuild failed"); }
    setSyncing(false);
  }

  async function handleTrain() {
    setTraining(true);
    try {
      const res = await trainModel();
      setTrainResult(res);
      const status = await getAdminStatus();
      setAdmin(status);
    } catch { setError("Training failed"); }
    setTraining(false);
  }

  async function handleUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    const form = new FormData();
    form.append("file", file);
    try {
      const res = await fetch(`${API}/api/upload-dataset`, { method: "POST", body: form });
      if (!res.ok) throw new Error("Upload failed");
      const status = await res.json();
      setAdmin(status);
      const an = await getAnalytics();
      setAnalytics(an);
    } catch { setError("Upload failed"); }
    setUploading(false);
  }

  const confidenceData = analytics?.recommendation_confidence ?? [];
  const categoryData = analytics?.categories?.slice(0, 8) ?? [];
  const keywordData = analytics?.sustainability_keywords?.slice(0, 10) ?? [];

  return (
    <div className="mx-auto max-w-7xl px-4 pb-20 pt-8 sm:px-6 lg:px-8">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
        <p className="text-sm font-bold uppercase tracking-widest text-primary">Admin Panel</p>
        <h1 className="mt-1 text-3xl font-extrabold">System Management</h1>
        <p className="mt-2 text-muted-foreground">
          Upload datasets, retrain models, and monitor system health.
        </p>
      </motion.div>

      {error && (
        <Card className="mb-6 border-amber-300 bg-amber-50 p-4 text-sm font-bold text-amber-900 dark:border-amber-600 dark:bg-amber-900/20 dark:text-amber-300">
          {error}
        </Card>
      )}

      {/* ── Status Cards ───────────────────────────────────────────────── */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: "Products Loaded", value: admin?.products_loaded ?? 0, icon: <Database className="h-5 w-5" /> },
          { label: "Rows Processed", value: admin?.rows_loaded ?? 0, icon: <Activity className="h-5 w-5" /> },
          { label: "TF-IDF Engine", value: admin?.tfidf_ready ? "Ready" : "Building", icon: <Server className="h-5 w-5" /> },
          { label: "Classifier", value: admin?.classifier_ready ? `${((admin?.classifier_accuracy ?? 0) * 100).toFixed(1)}% acc` : "Not Trained", icon: <Sparkles className="h-5 w-5" /> },
        ].map(({ label, value, icon }) => (
          <Card key={label} className="glass p-5">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                {icon}
              </div>
              <div>
                <p className="text-xs font-semibold text-muted-foreground">{label}</p>
                <p className="text-lg font-extrabold">{value}</p>
              </div>
            </div>
          </Card>
        ))}
      </div>

      {/* ── Action Buttons ─────────────────────────────────────────────── */}
      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card className="glass p-5">
          <h3 className="flex items-center gap-2 text-sm font-bold">
            <Upload className="h-4 w-4 text-primary" /> Upload Dataset
          </h3>
          <p className="mt-1 text-xs text-muted-foreground">Upload a CSV/XLSX to replace the dataset</p>
          <label className="mt-3 flex cursor-pointer items-center justify-center rounded-xl border-2 border-dashed border-primary/30 bg-primary/5 p-4 text-sm font-semibold text-primary transition hover:border-primary">
            <FileUp className="mr-2 h-4 w-4" />
            {uploading ? "Uploading..." : "Choose File"}
            <input type="file" accept=".csv,.xlsx" className="hidden" onChange={handleUpload} />
          </label>
        </Card>

        <Card className="glass p-5">
          <h3 className="flex items-center gap-2 text-sm font-bold">
            <RefreshCcw className="h-4 w-4 text-primary" /> Re-sync Dataset
          </h3>
          <p className="mt-1 text-xs text-muted-foreground">Re-download from Kaggle & rebuild</p>
          <Button className="mt-3 w-full" onClick={handleResync} disabled={syncing}>
            {syncing ? "Syncing..." : "Re-sync Now"}
          </Button>
        </Card>

        <Card className="glass p-5">
          <h3 className="flex items-center gap-2 text-sm font-bold">
            <Settings className="h-4 w-4 text-primary" /> Rebuild Embeddings
          </h3>
          <p className="mt-1 text-xs text-muted-foreground">Rebuild TF-IDF & semantic vectors</p>
          <Button className="mt-3 w-full" variant="outline" onClick={handleRebuild} disabled={syncing}>
            {syncing ? "Rebuilding..." : "Rebuild ML"}
          </Button>
        </Card>

        <Card className="glass p-5">
          <h3 className="flex items-center gap-2 text-sm font-bold">
            <Sparkles className="h-4 w-4 text-primary" /> Train Classifier
          </h3>
          <p className="mt-1 text-xs text-muted-foreground">Retrain Random Forest / XGBoost model</p>
          <Button className="mt-3 w-full" variant="accent" onClick={handleTrain} disabled={training}>
            {training ? "Training..." : "Train Model"}
          </Button>
          {trainResult && (
            <div className="mt-3 rounded-lg bg-muted/50 p-2 text-xs">
              <p className="font-bold text-primary">Accuracy: {(trainResult.accuracy * 100).toFixed(1)}%</p>
              <p className="text-muted-foreground">{trainResult.samples_trained} samples trained</p>
            </div>
          )}
        </Card>
      </div>

      {/* ── Analytics Charts ───────────────────────────────────────────── */}
      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        {/* Categories Pie */}
        <Card className="glass p-5">
          <h3 className="mb-4 font-bold">Category Distribution</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={categoryData}
                  dataKey="count"
                  nameKey="name"
                  cx="50%" cy="50%"
                  outerRadius={90}
                  label={({ name, percent }: { name: string; percent: number }) =>
                    `${name} (${(percent * 100).toFixed(0)}%)`
                  }
                  labelLine={false}
                >
                  {categoryData.map((_, i) => (
                    <Cell key={i} fill={COLORS[i % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </Card>

        {/* Confidence Distribution */}
        <Card className="glass p-5">
          <h3 className="mb-4 font-bold">Recommendation Confidence</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={confidenceData}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" />
                <XAxis dataKey="range" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="count" fill="var(--primary)" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        {/* Sustainability Keywords */}
        <Card className="glass p-5 lg:col-span-2">
          <h3 className="mb-4 font-bold">Sustainability Keywords</h3>
          <div className="flex flex-wrap gap-2">
            {keywordData.map(kw => (
              <span key={kw.name} className="eco-badge eco-badge-green">
                {kw.name.replace(/_/g, " ")} · {kw.count}
              </span>
            ))}
          </div>
        </Card>
      </div>

      {/* ── Dataset Info ───────────────────────────────────────────────── */}
      {admin?.columns && admin.columns.length > 0 && (
        <Card className="glass mt-8 p-5">
          <h3 className="mb-3 font-bold">Dataset Columns</h3>
          <div className="flex flex-wrap gap-2">
            {admin.columns.map(col => (
              <span key={col} className="rounded-lg bg-muted/50 px-3 py-1.5 text-xs font-semibold">
                {col}
              </span>
            ))}
          </div>
          {admin.dataset_path && (
            <p className="mt-3 text-xs text-muted-foreground">Source: {admin.dataset_path}</p>
          )}
        </Card>
      )}
    </div>
  );
}
