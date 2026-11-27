"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowUpRight, Briefcase, Globe, LineChart, Sparkles, Table2 } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { api, getStoredToken, PortfolioSummary, UserProfile } from "@/lib/api";

function formatMoney(value: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value);
}

export default function DashboardPage() {
  const router = useRouter();
  const [user, setUser] = useState<UserProfile | null>(null);
  const [portfolios, setPortfolios] = useState<PortfolioSummary[]>([]);
  const [watchlistCount, setWatchlistCount] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = getStoredToken();
    if (!token) {
      router.replace("/login");
      return;
    }

    Promise.all([api.me(), api.listPortfolios(), api.listWatchlist()])
      .then(([profile, portfolioList, watchlist]) => {
        setUser(profile);
        setPortfolios(portfolioList);
        setWatchlistCount(watchlist.length);
      })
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

  const totalValue = portfolios.reduce((sum, p) => sum + p.portfolio_value, 0);
  const totalUnrealized = portfolios.reduce((sum, p) => sum + p.unrealized_pnl, 0);

  return (
    <AppShell userName={user?.full_name} userEmail={user?.email}>
      <div className="max-w-6xl mx-auto space-y-8">
        <div>
          <h1 className="text-2xl font-semibold text-white">
            Welcome, {user?.full_name || "Investor"}
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Your Quantis financial intelligence command center.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            {
              label: "Total Portfolio Value",
              value: formatMoney(totalValue),
              sub: `${portfolios.length} portfolio(s)`,
            },
            {
              label: "Unrealized P&L",
              value: formatMoney(totalUnrealized),
              sub: "Across all holdings",
            },
            {
              label: "Watchlist Symbols",
              value: String(watchlistCount),
              sub: "Tracked equities & ETFs",
            },
            {
              label: "Quantis AI",
              value: "Ready",
              sub: "LangGraph integration Day 5",
            },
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
