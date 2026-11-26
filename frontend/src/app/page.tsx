import Link from "next/link";
import { ArrowRight, BarChart3, Briefcase, Database, ShieldCheck, Sparkles } from "lucide-react";
import { QuantisLogo } from "@/components/QuantisLogo";

const PILLARS = [
  {
    icon: Briefcase,
    title: "Portfolio Intelligence",
    description:
      "Track holdings, cost basis, unrealized P&L, and asset allocation in one unified workspace.",
  },
  {
    icon: BarChart3,
    title: "Market & Analytics",
    description:
      "Explore equities, compare performance, and inspect concentration, volatility, and return metrics.",
  },
  {
    icon: Database,
    title: "CSV Data Analyst",
    description:
      "Upload financial datasets and run safe, deterministic profiling, correlation, and anomaly checks.",
  },
  {
    icon: Sparkles,
    title: "Quantis AI (LangGraph)",
    description:
      "A context-aware AI assistant wired to real backend tools—never fabricated numbers.",
  },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-[#070d1b] text-slate-100 flex flex-col">
      <header className="border-b border-slate-800/80 bg-[#0a1128]/80 backdrop-blur">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          <QuantisLogo />
          <div className="flex items-center gap-3">
            <Link
              href="/login"
              className="px-4 py-2 text-sm font-medium text-slate-300 hover:text-white transition-colors"
            >
              Sign in
            </Link>
            <Link
              href="/register"
              className="px-4 py-2 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-950 text-sm font-semibold transition-colors"
            >
              Get Started
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1">
        <section className="max-w-6xl mx-auto px-6 py-20 lg:py-28">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/30 text-cyan-300 text-xs font-medium mb-6">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>AI-Powered Financial Intelligence</span>
            </div>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-white leading-tight">
              Understand your investments.{" "}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-emerald-400">
                Explore your data.
              </span>{" "}
              Ask Quantis.
            </h1>
            <p className="mt-6 text-lg text-slate-400 leading-relaxed max-w-2xl">
              Quantis combines institutional-grade portfolio analytics, market research, safe CSV
              dataset exploration, and a deeply integrated LangGraph AI assistant in one clean
              platform.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-4">
              <Link
                href="/register"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-cyan-500 to-emerald-500 text-slate-950 font-semibold hover:brightness-110 transition-all"
              >
                <span>Create Free Account</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href="/login"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl border border-slate-700 bg-slate-900/70 text-slate-200 font-medium hover:bg-slate-800 transition-colors"
              >
                <span>Sign in to Workspace</span>
              </Link>
            </div>
          </div>

          <div className="mt-20 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {PILLARS.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="p-6 rounded-2xl border border-slate-800/90 bg-[#0c142a] hover:border-cyan-500/40 transition-colors"
                >
                  <div className="w-10 h-10 rounded-lg bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center text-cyan-400 mb-4">
                    <Icon className="w-5 h-5" />
                  </div>
                  <h2 className="text-base font-semibold text-white">{item.title}</h2>
                  <p className="mt-2 text-sm text-slate-400 leading-relaxed">{item.description}</p>
                </div>
              );
            })}
          </div>
        </section>
      </main>

      <footer className="border-t border-slate-800/80 py-6 text-center text-xs text-slate-500">
        Quantis — AI-Powered Financial Intelligence
      </footer>
    </div>
  );
}
