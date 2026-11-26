"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowUpRight, Briefcase, Globe, LineChart, Sparkles, Table2 } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { api, getStoredToken, UserProfile } from "@/lib/api";

export default function DashboardPage() {
  const router = useRouter();
  const [user, setUser] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = getStoredToken();
    if (!token) {
      router.replace("/login");
      return;
    }

    api
      .me()
      .then((profile) => setUser(profile))
      .catch(() => router.replace("/login"))
      .finally(() => setLoading(false));
  }, [router]);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#070d1b] flex items-center justify-center text-slate-400 text-sm">
        Loading Quantis workspace...
      </div>
    );
  }

  return (
    <AppShell userName={user?.full_name} userEmail={user?.email}>
      <div className="max-w-6xl mx-auto space-y-8">
        <div>
          <h1 className="text-2xl font-semibold text-white">
            Welcome, {user?.full_name || "Investor"}
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Quantis Day 1 Foundation is active. Portfolio, Market, Analytics, Data Analyst, and
            Quantis AI modules will be connected across Days 2–6.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { label: "Portfolio Value", value: "$0.00", sub: "Add holdings in Day 2" },
            { label: "Unrealized P&L", value: "$0.00", sub: "Calculated from cost basis" },
            { label: "Watchlist Symbols", value: "0", sub: "Track equities & ETFs" },
            { label: "Quantis AI", value: "Ready", sub: "LangGraph integration Day 5" },
          ].map((stat) => (
            <div
              key={stat.label}
              className="rounded-xl border border-slate-800/90 bg-[#0c142a] p-5"
            >
              <p className="text-xs font-medium uppercase tracking-wider text-slate-400">
                {stat.label}
              </p>
              <p className="mt-2 text-2xl font-semibold font-mono text-white">{stat.value}</p>
              <p className="mt-1 text-xs text-slate-500">{stat.sub}</p>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[
            {
              title: "Portfolio Management",
              desc: "Manage holdings, transactions, and live/demo valuations.",
              href: "/portfolio",
              icon: Briefcase,
            },
            {
              title: "Market Explorer",
              desc: "Search tickers, inspect quotes, and compare stocks.",
              href: "/market",
              icon: Globe,
            },
            {
              title: "Portfolio Analytics",
              desc: "Inspect asset allocation, concentration, and risk metrics.",
              href: "/analytics",
              icon: LineChart,
            },
            {
              title: "CSV Data Analyst",
              desc: "Upload CSV datasets for automated profiling & correlations.",
              href: "/data-analyst",
              icon: Table2,
            },
          ].map((card) => {
            const Icon = card.icon;
            return (
              <Link
                key={card.title}
                href={card.href}
                className="group rounded-xl border border-slate-800/90 bg-[#0c142a] p-5 flex items-start justify-between hover:border-cyan-500/40 transition-colors"
              >
                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 rounded-lg bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center text-cyan-400 shrink-0">
                    <Icon className="w-5 h-5" />
                  </div>
                  <div>
                    <h2 className="text-sm font-semibold text-white group-hover:text-cyan-300 transition-colors">
                      {card.title}
                    </h2>
                    <p className="mt-1 text-xs text-slate-400">{card.desc}</p>
                  </div>
                </div>
                <ArrowUpRight className="w-4 h-4 text-slate-500 group-hover:text-cyan-400 shrink-0" />
              </Link>
            );
          })}
        </div>

        <div className="rounded-xl border border-cyan-500/30 bg-gradient-to-r from-[#0c1a36] to-[#0b1f2c] p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex items-start gap-3">
            <Sparkles className="w-5 h-5 text-cyan-400 mt-0.5 shrink-0" />
            <div>
              <h3 className="text-sm font-semibold text-white">Quantis AI Assistant</h3>
              <p className="text-xs text-slate-300 mt-1">
                Built with LangGraph and controlled backend tools for portfolio, market, CSV
                analysis, and navigation.
              </p>
            </div>
          </div>
          <Link
            href="/assistant"
            className="inline-flex items-center justify-center px-4 py-2 rounded-lg bg-cyan-500 text-slate-950 text-xs font-semibold hover:bg-cyan-400 transition-colors shrink-0"
          >
            Open Quantis AI
          </Link>
        </div>
      </div>
    </AppShell>
  );
}
