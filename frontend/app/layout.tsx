import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Navbar } from "@/components/navbar";
import "./globals.css";

export const metadata: Metadata = {
  title: "EcoSmart — AI-Powered Eco-Friendly Product Recommender",
  description:
    "Discover sustainable alternatives to everyday products. Powered by ML recommendation engine, fuzzy logic scoring, and NLP sentiment analysis.",
  keywords: ["eco-friendly", "sustainable products", "green shopping", "AI recommendations"],
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
      </head>
      <body className="min-h-screen antialiased">
        <div className="aurora-field" />
        <div className="dots-layer" />
        <Navbar />
        <main>{children}</main>
      </body>
    </html>
  );
}
