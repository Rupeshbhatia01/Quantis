"use client";

import React, { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeftRight, Info, Plus, Trash2 } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import {
  api,
  getStoredToken,
  PortfolioDetail,
  PortfolioSummary,
  UserProfile,
} from "@/lib/api";

function formatMoney(value: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value);
}

export default function PortfolioPage() {
  const router = useRouter();
  const [user, setUser] = useState<UserProfile | null>(null);
  const [portfolios, setPortfolios] = useState<PortfolioSummary[]>([]);
  const [selected, setSelected] = useState<PortfolioDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [showCreatePortfolio, setShowCreatePortfolio] = useState(false);
  const [newPortfolioName, setNewPortfolioName] = useState("");
  const [newPortfolioDesc, setNewPortfolioDesc] = useState("");

  const [showAddHolding, setShowAddHolding] = useState(false);
  const [symbol, setSymbol] = useState("");
  const [assetType, setAssetType] = useState("Stock");
  const [quantity, setQuantity] = useState("");
  const [avgCost, setAvgCost] = useState("");
  const [currentPrice, setCurrentPrice] = useState("");

  const [showTxModal, setShowTxModal] = useState(false);
  const [txSymbol, setTxSymbol] = useState("");
  const [txType, setTxType] = useState<"BUY" | "SELL">("BUY");
  const [txQty, setTxQty] = useState("");
  const [txPrice, setTxPrice] = useState("");
  const [txNotes, setTxNotes] = useState("");

  const loadPortfolios = useCallback(async (preferredId?: number) => {
    const list = await api.listPortfolios();
    setPortfolios(list);
    if (list.length === 0) {
      setSelected(null);
      return;
    }
    const targetId =
      preferredId && list.some((p) => p.id === preferredId) ? preferredId : list[0].id;
    const detail = await api.getPortfolio(targetId);
    setSelected(detail);
  }, []);

  useEffect(() => {
    const token = getStoredToken();
    if (!token) {
      router.replace("/login");
      return;
    }

    Promise.all([api.me(), loadPortfolios()])
      .then(([profile]) => setUser(profile))
      .catch((err) => {
        if (err instanceof Error && err.message.includes("401")) {
          router.replace("/login");
        } else {
          setError(err instanceof Error ? err.message : "Failed to load portfolios.");
        }
      })
      .finally(() => setLoading(false));
  }, [router, loadPortfolios]);

  const handleSelectPortfolio = async (id: number) => {
    setError(null);
    try {
      const detail = await api.getPortfolio(id);
      setSelected(detail);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load portfolio.");
    }
  };

  const handleCreatePortfolio = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    try {
      const created = await api.createPortfolio({
        name: newPortfolioName,
        description: newPortfolioDesc,
      });
      setNewPortfolioName("");
      setNewPortfolioDesc("");
      setShowCreatePortfolio(false);
      await loadPortfolios(created.id);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create portfolio.");
    }
  };

  const handleAddHolding = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selected) return;
    setError(null);
    try {
      const updated = await api.addHolding(selected.id, {
        symbol,
        asset_type: assetType,
        quantity: Number(quantity),
        average_cost: Number(avgCost),
        current_price: currentPrice ? Number(currentPrice) : null,
      });
      setSelected(updated);
      setSymbol("");
      setQuantity("");
      setAvgCost("");
      setCurrentPrice("");
      setShowAddHolding(false);
      await loadPortfolios(selected.id);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to add holding.");
    }
  };

  const handleDeleteHolding = async (holdingId: number) => {
    if (!selected) return;
    setError(null);
    try {
      const updated = await api.deleteHolding(selected.id, holdingId);
      setSelected(updated);
      await loadPortfolios(selected.id);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to remove holding.");
    }
  };

  const handleRecordTransaction = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selected) return;
    setError(null);
    try {
      const updated = await api.recordTransaction(selected.id, {
        symbol: txSymbol,
        transaction_type: txType,
        quantity: Number(txQty),
        price: Number(txPrice),
        notes: txNotes,
      });
      setSelected(updated);
      setTxSymbol("");
      setTxQty("");
      setTxPrice("");
      setTxNotes("");
      setShowTxModal(false);
      await loadPortfolios(selected.id);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to record transaction.");
    }
  };

  return (
    <AppShell userName={user?.full_name} userEmail={user?.email}>
      <div className="max-w-6xl mx-auto space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-semibold text-white">Portfolio Management</h1>
            <p className="text-sm text-slate-400 mt-1">
              Track holdings, cost basis, unrealized &amp; realized P&amp;L, and allocation weights.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              onClick={() => setShowCreatePortfolio((v) => !v)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-700 bg-slate-900 text-slate-200 text-xs font-medium hover:bg-slate-800 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              New Portfolio
            </button>
            {selected && (
              <>
                <button
                  onClick={() => setShowTxModal(true)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-cyan-500/40 bg-cyan-500/10 text-cyan-300 text-xs font-medium hover:bg-cyan-500/20 cursor-pointer"
                >
                  <ArrowLeftRight className="w-3.5 h-3.5" />
                  Buy / Sell
                </button>
                <button
                  onClick={() => setShowAddHolding(true)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-gradient-to-r from-cyan-500 to-emerald-500 text-slate-950 text-xs font-semibold hover:brightness-110 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Add Holding
                </button>
              </>
            )}
          </div>
        </div>

        {error && (
          <div className="rounded-lg border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-sm text-rose-300">
            {error}
          </div>
        )}

        {showCreatePortfolio && (
          <form
            onSubmit={handleCreatePortfolio}
            className="rounded-xl border border-slate-800 bg-[#0c142a] p-5 grid grid-cols-1 sm:grid-cols-3 gap-4 items-end"
          >
            <div>
              <label className="block text-xs text-slate-400 mb-1">Portfolio Name</label>
              <input
                type="text"
                required
                value={newPortfolioName}
                onChange={(e) => setNewPortfolioName(e.target.value)}
                placeholder="Core Growth"
                className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-white focus:border-cyan-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs text-slate-400 mb-1">Description (optional)</label>
              <input
                type="text"
                value={newPortfolioDesc}
                onChange={(e) => setNewPortfolioDesc(e.target.value)}
                placeholder="Long-term US equities & ETFs"
                className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-white focus:border-cyan-500 focus:outline-none"
              />
            </div>
            <div className="flex gap-2">
              <button
                type="submit"
                className="px-4 py-2 rounded-lg bg-cyan-500 text-slate-950 text-xs font-semibold hover:bg-cyan-400 cursor-pointer"
              >
                Create
              </button>
              <button
                type="button"
                onClick={() => setShowCreatePortfolio(false)}
                className="px-4 py-2 rounded-lg border border-slate-700 text-slate-300 text-xs hover:bg-slate-800 cursor-pointer"
              >
                Cancel
              </button>
            </div>
          </form>
        )}

        {loading ? (
          <div className="text-sm text-slate-400">Loading portfolios...</div>
        ) : portfolios.length === 0 ? (
          <div className="rounded-2xl border border-slate-800 bg-[#0c142a] p-10 text-center">
            <h2 className="text-lg font-semibold text-white">No portfolios yet</h2>
            <p className="text-sm text-slate-400 mt-2">
              Create your first portfolio to start tracking holdings, returns, and allocation.
            </p>
            <button
              onClick={() => setShowCreatePortfolio(true)}
              className="mt-5 inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-gradient-to-r from-cyan-500 to-emerald-500 text-slate-950 text-sm font-semibold cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              Create Portfolio
            </button>
          </div>
        ) : (
          selected && (
            <>
              <div className="flex flex-wrap gap-2">
                {portfolios.map((p) => (
                  <button
                    key={p.id}
                    onClick={() => handleSelectPortfolio(p.id)}
                    className={`px-3.5 py-1.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                      p.id === selected.id
                        ? "bg-cyan-500/15 border-cyan-500/40 text-cyan-300"
                        : "bg-slate-900/70 border-slate-800 text-slate-400 hover:text-white"
                    }`}
                  >
                    {p.name}
                  </button>
                ))}
              </div>

              {selected.uses_demo_prices && (
                <div className="flex items-center gap-2.5 rounded-lg border border-amber-500/30 bg-amber-500/10 px-4 py-2.5 text-xs text-amber-200">
                  <Info className="w-4 h-4 shrink-0 text-amber-400" />
                  <span>
                    One or more holdings are valued using <strong>demo reference prices</strong>{" "}
                    because no custom market price was specified.
                  </span>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="rounded-xl border border-slate-800 bg-[#0c142a] p-5">
                  <p className="text-xs text-slate-400 uppercase tracking-wider">Portfolio Value</p>
                  <p className="mt-2 text-2xl font-semibold font-mono text-white">
                    {formatMoney(selected.portfolio_value)}
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    {selected.holdings_count} holding(s)
                  </p>
                </div>
                <div className="rounded-xl border border-slate-800 bg-[#0c142a] p-5">
                  <p className="text-xs text-slate-400 uppercase tracking-wider">Total Invested</p>
                  <p className="mt-2 text-2xl font-semibold font-mono text-white">
                    {formatMoney(selected.total_invested)}
                  </p>
                  <p className="mt-1 text-xs text-slate-500">Cost basis</p>
                </div>
                <div className="rounded-xl border border-slate-800 bg-[#0c142a] p-5">
                  <p className="text-xs text-slate-400 uppercase tracking-wider">Unrealized P&amp;L</p>
                  <p
                    className={`mt-2 text-2xl font-semibold font-mono ${
                      selected.unrealized_pnl >= 0 ? "text-emerald-400" : "text-rose-400"
                    }`}
                  >
                    {formatMoney(selected.unrealized_pnl)}
                  </p>
                  <p className="mt-1 text-xs text-slate-400">
                    {selected.unrealized_return_pct >= 0 ? "+" : ""}
                    {selected.unrealized_return_pct.toFixed(2)}%
                  </p>
                </div>
                <div className="rounded-xl border border-slate-800 bg-[#0c142a] p-5">
                  <p className="text-xs text-slate-400 uppercase tracking-wider">Realized P&amp;L</p>
                  <p
                    className={`mt-2 text-2xl font-semibold font-mono ${
                      selected.realized_pnl >= 0 ? "text-emerald-400" : "text-rose-400"
                    }`}
                  >
                    {formatMoney(selected.realized_pnl)}
                  </p>
                  <p className="mt-1 text-xs text-slate-500">From closed sales</p>
                </div>
              </div>

              <div className="rounded-xl border border-slate-800 bg-[#0c142a] overflow-hidden">
                <div className="px-5 py-4 border-b border-slate-800 flex items-center justify-between">
                  <h2 className="text-sm font-semibold text-white">Holdings</h2>
                  <span className="text-xs text-slate-400">{selected.holdings.length} positions</span>
                </div>
                {selected.holdings.length === 0 ? (
                  <div className="p-8 text-center text-sm text-slate-400">
                    No holdings yet. Click <strong>Add Holding</strong> to add your first position.
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-slate-900/70 text-slate-400 uppercase">
                        <tr>
                          <th className="px-4 py-3">Symbol</th>
                          <th className="px-4 py-3">Type</th>
                          <th className="px-4 py-3 text-right">Qty</th>
                          <th className="px-4 py-3 text-right">Avg Cost</th>
                          <th className="px-4 py-3 text-right">Price</th>
                          <th className="px-4 py-3 text-right">Value</th>
                          <th className="px-4 py-3 text-right">Unrealized P&amp;L</th>
                          <th className="px-4 py-3 text-right">Weight</th>
                          <th className="px-4 py-3 text-right">Action</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-800/80">
                        {selected.holdings.map((h) => (
                          <tr key={h.id} className="hover:bg-slate-800/30">
                            <td className="px-4 py-3">
                              <div className="font-semibold text-white">{h.symbol}</div>
                              <div className="text-[11px] text-slate-400">{h.name}</div>
                            </td>
                            <td className="px-4 py-3 text-slate-300">{h.asset_type}</td>
                            <td className="px-4 py-3 text-right font-mono text-slate-200">
                              {h.quantity}
                            </td>
                            <td className="px-4 py-3 text-right font-mono text-slate-300">
                              {formatMoney(h.average_cost)}
                            </td>
                            <td className="px-4 py-3 text-right font-mono text-slate-200">
                              {formatMoney(h.current_price)}
                              {h.is_demo_price && (
                                <span className="ml-1 text-[10px] text-amber-400">(Demo)</span>
                              )}
                            </td>
                            <td className="px-4 py-3 text-right font-mono text-white">
                              {formatMoney(h.market_value)}
                            </td>
                            <td
                              className={`px-4 py-3 text-right font-mono ${
                                h.unrealized_pnl >= 0 ? "text-emerald-400" : "text-rose-400"
                              }`}
                            >
                              {formatMoney(h.unrealized_pnl)} ({h.unrealized_pnl_pct.toFixed(1)}%)
                            </td>
                            <td className="px-4 py-3 text-right font-mono text-cyan-300">
                              {h.weight_pct.toFixed(1)}%
                            </td>
                            <td className="px-4 py-3 text-right">
                              <button
                                onClick={() => handleDeleteHolding(h.id)}
                                className="p-1.5 text-slate-400 hover:text-rose-400 cursor-pointer"
                                aria-label={`Remove ${h.symbol}`}
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="rounded-xl border border-slate-800 bg-[#0c142a] p-5 space-y-3">
                  <h2 className="text-sm font-semibold text-white">Asset Allocation</h2>
                  {selected.asset_allocation.length === 0 ? (
                    <p className="text-xs text-slate-400">No allocation data yet.</p>
                  ) : (
                    selected.asset_allocation.map((item) => (
                      <div key={item.asset_type} className="space-y-1">
                        <div className="flex justify-between text-xs">
                          <span className="text-slate-300">{item.asset_type}</span>
                          <span className="font-mono text-slate-200">
                            {formatMoney(item.market_value)} ({item.weight_pct.toFixed(1)}%)
                          </span>
                        </div>
                        <div className="h-2 rounded-full bg-slate-800 overflow-hidden">
                          <div
                            className="h-full bg-gradient-to-r from-cyan-500 to-emerald-500"
                            style={{ width: `${Math.min(100, item.weight_pct)}%` }}
                          />
                        </div>
                      </div>
                    ))
                  )}
                </div>

                <div className="rounded-xl border border-slate-800 bg-[#0c142a] p-5 space-y-3">
                  <h2 className="text-sm font-semibold text-white">Recent Transactions</h2>
                  {selected.transactions.length === 0 ? (
                    <p className="text-xs text-slate-400">No transactions recorded yet.</p>
                  ) : (
                    <div className="space-y-2 max-h-60 overflow-y-auto">
                      {selected.transactions.slice(0, 10).map((tx) => (
                        <div
                          key={tx.id}
                          className="flex items-center justify-between text-xs border-b border-slate-800/70 pb-2"
                        >
                          <div>
                            <span
                              className={`inline-block px-1.5 py-0.5 rounded font-semibold mr-2 ${
                                tx.transaction_type === "BUY"
                                  ? "bg-emerald-500/15 text-emerald-300"
                                  : "bg-rose-500/15 text-rose-300"
                              }`}
                            >
                              {tx.transaction_type}
                            </span>
                            <span className="font-semibold text-white">{tx.symbol}</span>
                            <span className="text-slate-400 ml-2">
                              {tx.quantity} @ {formatMoney(tx.price)}
                            </span>
                          </div>
                          <span className="text-[11px] text-slate-500">
                            {new Date(tx.executed_at).toLocaleDateString()}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </>
          )
        )}

        {showAddHolding && (
          <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4">
            <form
              onSubmit={handleAddHolding}
              className="w-full max-w-md rounded-2xl border border-slate-800 bg-[#0a1128] p-6 space-y-4"
            >
              <h2 className="text-lg font-semibold text-white">Add Holding</h2>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs text-slate-400 mb-1">Symbol</label>
                  <input
                    type="text"
                    required
                    value={symbol}
                    onChange={(e) => setSymbol(e.target.value)}
                    placeholder="AAPL"
                    className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-white uppercase"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-400 mb-1">Asset Type</label>
                  <select
                    value={assetType}
                    onChange={(e) => setAssetType(e.target.value)}
                    className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-white"
                  >
                    <option value="Stock">Stock</option>
                    <option value="ETF">ETF</option>
                    <option value="Bond">Bond</option>
                    <option value="Crypto">Crypto</option>
                    <option value="Cash">Cash</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs text-slate-400 mb-1">Quantity</label>
                  <input
                    type="number"
                    step="any"
                    min="0.0001"
                    required
                    value={quantity}
                    onChange={(e) => setQuantity(e.target.value)}
                    placeholder="10"
                    className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-400 mb-1">Average Cost ($)</label>
                  <input
                    type="number"
                    step="any"
                    min="0"
                    required
                    value={avgCost}
                    onChange={(e) => setAvgCost(e.target.value)}
                    placeholder="185.00"
                    className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-white"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs text-slate-400 mb-1">
                  Current Price (optional — uses demo reference if blank)
                </label>
                <input
                  type="number"
                  step="any"
                  min="0"
                  value={currentPrice}
                  onChange={(e) => setCurrentPrice(e.target.value)}
                  placeholder="Leave blank for demo price"
                  className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-white"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddHolding(false)}
                  className="px-4 py-2 rounded-lg border border-slate-700 text-xs text-slate-300 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-cyan-500 text-slate-950 text-xs font-semibold cursor-pointer"
                >
                  Save Holding
                </button>
              </div>
            </form>
          </div>
        )}

        {showTxModal && (
          <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4">
            <form
              onSubmit={handleRecordTransaction}
              className="w-full max-w-md rounded-2xl border border-slate-800 bg-[#0a1128] p-6 space-y-4"
            >
              <h2 className="text-lg font-semibold text-white">Record Transaction</h2>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs text-slate-400 mb-1">Type</label>
                  <select
                    value={txType}
                    onChange={(e) => setTxType(e.target.value as "BUY" | "SELL")}
                    className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-white"
                  >
                    <option value="BUY">BUY</option>
                    <option value="SELL">SELL</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs text-slate-400 mb-1">Symbol</label>
                  <input
                    type="text"
                    required
                    value={txSymbol}
                    onChange={(e) => setTxSymbol(e.target.value)}
                    placeholder="AAPL"
                    className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-white uppercase"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs text-slate-400 mb-1">Quantity</label>
                  <input
                    type="number"
                    step="any"
                    min="0.0001"
                    required
                    value={txQty}
                    onChange={(e) => setTxQty(e.target.value)}
                    className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-400 mb-1">Execution Price ($)</label>
                  <input
                    type="number"
                    step="any"
                    min="0"
                    required
                    value={txPrice}
                    onChange={(e) => setTxPrice(e.target.value)}
                    className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-white"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs text-slate-400 mb-1">Notes (optional)</label>
                <input
                  type="text"
                  value={txNotes}
                  onChange={(e) => setTxNotes(e.target.value)}
                  placeholder="Trimming position"
                  className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-white"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowTxModal(false)}
                  className="px-4 py-2 rounded-lg border border-slate-700 text-xs text-slate-300 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-cyan-500 text-slate-950 text-xs font-semibold cursor-pointer"
                >
                  Submit Transaction
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    </AppShell>
  );
}
