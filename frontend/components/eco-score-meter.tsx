"use client";

import { ecoGrade } from "@/lib/utils";

export function EcoScoreMeter({ score, size = "md" }: { score: number; size?: "sm" | "md" | "lg" }) {
  const pct = Math.min(100, Math.max(0, score));
  const grade = ecoGrade(pct);
  const circumference = 2 * Math.PI * 40;
  const strokeDashoffset = circumference - (pct / 100) * circumference;

  const sizes = {
    sm: { w: 56, text: "text-sm", grade: "text-[10px]" },
    md: { w: 80, text: "text-lg", grade: "text-xs" },
    lg: { w: 110, text: "text-2xl", grade: "text-sm" },
  };
  const s = sizes[size];

  const color =
    pct >= 70 ? "stroke-emerald-500" : pct >= 50 ? "stroke-yellow-500" : "stroke-red-500";

  return (
    <div className="relative inline-flex items-center justify-center" style={{ width: s.w, height: s.w }}>
      <svg viewBox="0 0 100 100" className="absolute inset-0 -rotate-90">
        <circle
          cx="50" cy="50" r="40"
          className="fill-none stroke-border"
          strokeWidth="6"
        />
        <circle
          cx="50" cy="50" r="40"
          className={`fill-none ${color} transition-all duration-1000 ease-out`}
          strokeWidth="6"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
        />
      </svg>
      <div className="text-center">
        <div className={`font-extrabold ${s.text} leading-none`}>{Math.round(pct)}</div>
        <div className={`font-bold text-muted-foreground ${s.grade} mt-0.5`}>{grade}</div>
      </div>
    </div>
  );
}
