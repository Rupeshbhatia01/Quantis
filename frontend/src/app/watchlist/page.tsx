"use client";

import React, { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, Trash2 } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { api, getStoredToken, UserProfile, WatchlistItem } from "@/lib/api";

export default function WatchlistPage() {
  const router = useRouter();
  const [user, setUser] = useState<UserProfile | null>(null);
  const [items, setItems] = useState<WatchlistItem[]>([]);
  const [symbol, setSymbol] = useState("");
  const [targetPrice, setTargetPrice] = useState("");
  const [notes, setNotes] = useState("");
  const [error, setError] = useState<string | null>(null);

  const loadWatchlist = useCallback(async () => {
    const data = await api.listWatchlist();
    setItems(data);
  }, []);

  useEffect(() => {
    const token = getStoredToken();
    if (!token) {
      router.replace("/login");
      return;
    }

    Promise.all([api.me(), loadWatchlist()])
      .then(([profile]) => setUser(profile))
      .catch(() => router.replace("/login"));
  }, [router, loadWatchlist]);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    try {
      await api.addWatchlistItem({
        symbol,
        target_price: targetPrice ? Number(targetPrice) : null,
        notes,
      });
      setSymbol("");
      setTargetPrice("");
      setNotes("");
      await loadWatchlist();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to add watchlist item.");
    }
  };

  const handleDelete = async (id: number) => {
    setError(null);
    try {
      await api.deleteWatchlistItem(id);
      await loadWatchlist();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to remove watchlist item.");
    }
  };

  return (
    <AppShell userName={user?.full_name} userEmail={user?.email}>
      <div className="max-w-5xl mx-auto space-y-6">
        <div>
          <h1 className="text-2xl font-semibold text-white">Watchlist</h1>
          <p className="text-sm text-slate-400 mt-1">
            Monitor target tickers, reference prices, and entry price alerts.
          </p>
        </div>

        {error && (
          <div className="rounded-lg border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-sm text-rose-300">
            {error}
          </div>
        )}

        <form
          onSubmit={handleAdd}
          className="rounded-xl border border-slate-800 bg-[#0c142a] p-5 grid grid-cols-1 sm:grid-cols-4 gap-3 items-end"
        >
          <div>
            <label className="block text-xs text-slate-400 mb-1">Symbol</label>
            <input
              type="text"
              required
              value={symbol}
              onChange={(e) => setSymbol(e.target.value)}
              placeholder="NVDA"
              className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-white uppercase"
            />
          </div>
          <div>
            <label className="block text-xs text-slate-400 mb-1">Target Price ($)</label>
            <input
              type="number"
              step="any"
              min="0"
              value={targetPrice}
              onChange={(e) => setTargetPrice(e.target.value)}
              placeholder="130.00"
              className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-white"
            />
          </div>
          <div>
            <label className="block text-xs text-slate-400 mb-1">Notes</label>
            <input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="AI hardware leader"
              className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-white"
            />
          </div>
          <button
            type="submit"
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg bg-gradient-to-r from-cyan-500 to-emerald-500 text-slate-950 text-xs font-semibold hover:brightness-110 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Add to Watchlist
          </button>
        </form>

        <div className="rounded-xl border border-slate-800 bg-[#0c142a] overflow-hidden">
          {items.length === 0 ? (
            <div className="p-8 text-center text-sm text-slate-400">
              Your watchlist is empty. Add a symbol above (e.g. AAPL, NVDA, SPY).
            </div>
          ) : (
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-900/70 text-slate-400 uppercase">
                <tr>
                  <th className="px-4 py-3">Symbol</th>
                  <th className="px-4 py-3 text-right">Ref. Price</th>
                  <th className="px-4 py-3 text-right">Target Price</th>
                  <th className="px-4 py-3">Notes</th>
                  <th className="px-4 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/80">
                {items.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-800/30">
                    <td className="px-4 py-3">
                      <div className="font-semibold text-white">{item.symbol}</div>
                      <div className="text-[11px] text-slate-400">{item.name}</div>
                    </td>
                    <td className="px-4 py-3 text-right font-mono text-white">
                      ${item.current_price.toFixed(2)}
                      {item.is_demo_price && (
                        <span className="ml-1 text-[10px] text-amber-400">(Demo)</span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-right font-mono text-cyan-300">
                      {item.target_price !== null ? `$${item.target_price.toFixed(2)}` : "—"}
                    </td>
                    <td className="px-4 py-3 text-slate-300">{item.notes || "—"}</td>
                    <td className="px-4 py-3 text-right">
                      <button
                        onClick={() => handleDelete(item.id)}
                        className="p-1.5 text-slate-400 hover:text-rose-400 cursor-pointer"
                        aria-label={`Remove ${item.symbol}`}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </AppShell>
  );
}
