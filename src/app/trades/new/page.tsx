"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";

type TradeType = "SPOT" | "OPTION";

type FormState = {
  executedAt: string;
  assetClass: "CRYPTO" | "STOCK" | "GOLD";
  tradeType: TradeType;
  symbol: string;
  side: "BUY" | "SELL";
  quantity: string;
  price: string;
  stopLoss: string;
  takeProfit: string;
  fees: string;
  currency: string;
  notes: string;
  optionRight: "CALL" | "PUT";
  strike: string;
  expiry: string;
  premium: string;
  multiplier: string;
};

export default function NewTradePage() {
  const router = useRouter();
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [form, setForm] = useState<FormState>({
    executedAt: new Date().toISOString().slice(0, 16),
    assetClass: "CRYPTO",
    tradeType: "SPOT",
    symbol: "BTCUSDT",
    side: "BUY",
    quantity: "1",
    price: "0",
    stopLoss: "",
    takeProfit: "",
    fees: "0",
    currency: "USD",
    notes: "",
    optionRight: "CALL",
    strike: "",
    expiry: "",
    premium: "",
    multiplier: "100",
  });

  const isOption = form.tradeType === "OPTION";

  const payload = useMemo(() => {
    const base: Record<string, unknown> = {
      executedAt: new Date(form.executedAt).toISOString(),
      assetClass: form.assetClass,
      tradeType: form.tradeType,
      symbol: form.symbol,
      side: form.side,
      quantity: form.quantity,
      price: form.price,
      stopLoss: form.stopLoss || undefined,
      takeProfit: form.takeProfit || undefined,
      fees: form.fees,
      currency: form.currency,
      notes: form.notes || undefined,
      source: "manual",
    };

    if (isOption) {
      base.optionRight = form.optionRight;
      base.strike = form.strike;
      base.expiry = form.expiry ? new Date(form.expiry).toISOString() : undefined;
      base.premium = form.premium;
      base.multiplier = form.multiplier;
    }

    return base;
  }, [form, isOption]);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);

    const res = await fetch("/api/trades", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    if (!res.ok) {
      const data = (await res.json().catch(() => null)) as { error?: string } | null;
      setError(data?.error ?? "Failed to save");
      setSaving(false);
      return;
    }

    router.push("/trades");
  }

  return (
    <div className="mx-auto max-w-3xl p-6 text-zinc-100">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">New Trade</h1>
        <div className="flex gap-3">
          <Link
            className="rounded-md px-3 py-2 text-sm font-medium text-zinc-100 ring-1 ring-white/15 hover:bg-white/5"
            href="/trades"
          >
            Trades
          </Link>
          <Link
            className="rounded-md px-3 py-2 text-sm font-medium text-zinc-100 ring-1 ring-white/15 hover:bg-white/5"
            href="/dashboard"
          >
            Dashboard
          </Link>
        </div>
      </div>

      <form onSubmit={onSubmit} className="mt-6 space-y-6 rounded-lg bg-white/5 p-6 ring-1 ring-white/10">
        {error ? (
          <div className="rounded-md bg-red-500/10 p-3 text-sm text-red-200 ring-1 ring-red-500/20">
            {error}
          </div>
        ) : null}

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <label className="space-y-1">
            <div className="text-sm font-medium text-zinc-200">Executed At</div>
            <input
              className="w-full rounded-md bg-black/20 px-3 py-2 text-zinc-100 ring-1 ring-white/10 placeholder:text-zinc-500 focus:outline-none focus:ring-2 focus:ring-white/20"
              type="datetime-local"
              value={form.executedAt}
              onChange={(e) => setForm((f) => ({ ...f, executedAt: e.target.value }))}
              required
            />
          </label>

          <label className="space-y-1">
            <div className="text-sm font-medium text-zinc-200">Asset Class</div>
            <select
              className="w-full rounded-md bg-black/20 px-3 py-2 text-zinc-100 ring-1 ring-white/10 focus:outline-none focus:ring-2 focus:ring-white/20"
              value={form.assetClass}
              onChange={(e) => setForm((f) => ({ ...f, assetClass: e.target.value as FormState["assetClass"] }))}
            >
              <option value="CRYPTO">CRYPTO</option>
              <option value="STOCK">STOCK</option>
              <option value="GOLD">GOLD</option>
            </select>
          </label>

          <label className="space-y-1">
            <div className="text-sm font-medium text-zinc-200">Trade Type</div>
            <select
              className="w-full rounded-md bg-black/20 px-3 py-2 text-zinc-100 ring-1 ring-white/10 focus:outline-none focus:ring-2 focus:ring-white/20"
              value={form.tradeType}
              onChange={(e) => setForm((f) => ({ ...f, tradeType: e.target.value as TradeType }))}
            >
              <option value="SPOT">SPOT</option>
              <option value="OPTION">OPTION</option>
            </select>
          </label>

          <label className="space-y-1">
            <div className="text-sm font-medium text-zinc-200">Side</div>
            <select
              className="w-full rounded-md bg-black/20 px-3 py-2 text-zinc-100 ring-1 ring-white/10 focus:outline-none focus:ring-2 focus:ring-white/20"
              value={form.side}
              onChange={(e) => setForm((f) => ({ ...f, side: e.target.value as FormState["side"] }))}
            >
              <option value="BUY">BUY</option>
              <option value="SELL">SELL</option>
            </select>
          </label>

          <label className="space-y-1 sm:col-span-2">
            <div className="text-sm font-medium text-zinc-200">Symbol</div>
            <input
              className="w-full rounded-md bg-black/20 px-3 py-2 text-zinc-100 ring-1 ring-white/10 placeholder:text-zinc-500 focus:outline-none focus:ring-2 focus:ring-white/20"
              value={form.symbol}
              onChange={(e) => setForm((f) => ({ ...f, symbol: e.target.value }))}
              required
            />
          </label>

          <label className="space-y-1">
            <div className="text-sm font-medium text-zinc-200">Quantity</div>
            <input
              className="w-full rounded-md bg-black/20 px-3 py-2 text-zinc-100 ring-1 ring-white/10 placeholder:text-zinc-500 focus:outline-none focus:ring-2 focus:ring-white/20"
              value={form.quantity}
              onChange={(e) => setForm((f) => ({ ...f, quantity: e.target.value }))}
              required
            />
          </label>

          <label className="space-y-1">
            <div className="text-sm font-medium text-zinc-200">Price</div>
            <input
              className="w-full rounded-md bg-black/20 px-3 py-2 text-zinc-100 ring-1 ring-white/10 placeholder:text-zinc-500 focus:outline-none focus:ring-2 focus:ring-white/20"
              value={form.price}
              onChange={(e) => setForm((f) => ({ ...f, price: e.target.value }))}
              required
            />
          </label>

          <label className="space-y-1">
            <div className="text-sm font-medium text-zinc-200">Stop Loss</div>
            <input
              className="w-full rounded-md bg-black/20 px-3 py-2 text-zinc-100 ring-1 ring-white/10 placeholder:text-zinc-500 focus:outline-none focus:ring-2 focus:ring-white/20"
              value={form.stopLoss}
              onChange={(e) => setForm((f) => ({ ...f, stopLoss: e.target.value }))}
              placeholder="Optional"
            />
          </label>

          <label className="space-y-1">
            <div className="text-sm font-medium text-zinc-200">Take Profit</div>
            <input
              className="w-full rounded-md bg-black/20 px-3 py-2 text-zinc-100 ring-1 ring-white/10 placeholder:text-zinc-500 focus:outline-none focus:ring-2 focus:ring-white/20"
              value={form.takeProfit}
              onChange={(e) => setForm((f) => ({ ...f, takeProfit: e.target.value }))}
              placeholder="Optional"
            />
          </label>

          <label className="space-y-1">
            <div className="text-sm font-medium text-zinc-200">Fees</div>
            <input
              className="w-full rounded-md bg-black/20 px-3 py-2 text-zinc-100 ring-1 ring-white/10 placeholder:text-zinc-500 focus:outline-none focus:ring-2 focus:ring-white/20"
              value={form.fees}
              onChange={(e) => setForm((f) => ({ ...f, fees: e.target.value }))}
            />
          </label>

          <label className="space-y-1">
            <div className="text-sm font-medium text-zinc-200">Currency</div>
            <input
              className="w-full rounded-md bg-black/20 px-3 py-2 text-zinc-100 ring-1 ring-white/10 placeholder:text-zinc-500 focus:outline-none focus:ring-2 focus:ring-white/20"
              value={form.currency}
              onChange={(e) => setForm((f) => ({ ...f, currency: e.target.value }))}
            />
          </label>

          <label className="space-y-1 sm:col-span-2">
            <div className="text-sm font-medium text-zinc-200">Notes</div>
            <textarea
              className="w-full rounded-md bg-black/20 px-3 py-2 text-zinc-100 ring-1 ring-white/10 placeholder:text-zinc-500 focus:outline-none focus:ring-2 focus:ring-white/20"
              value={form.notes}
              onChange={(e) => setForm((f) => ({ ...f, notes: e.target.value }))}
              rows={3}
            />
          </label>
        </div>

        {isOption ? (
          <div className="rounded-lg bg-white/5 p-4 ring-1 ring-white/10">
            <div className="mb-3 text-sm font-semibold text-zinc-200">Option fields</div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <label className="space-y-1">
                <div className="text-sm font-medium text-zinc-200">Right</div>
                <select
                  className="w-full rounded-md bg-black/20 px-3 py-2 text-zinc-100 ring-1 ring-white/10 focus:outline-none focus:ring-2 focus:ring-white/20"
                  value={form.optionRight}
                  onChange={(e) => setForm((f) => ({ ...f, optionRight: e.target.value as FormState["optionRight"] }))}
                >
                  <option value="CALL">CALL</option>
                  <option value="PUT">PUT</option>
                </select>
              </label>

              <label className="space-y-1">
                <div className="text-sm font-medium text-zinc-200">Strike</div>
                <input
                  className="w-full rounded-md bg-black/20 px-3 py-2 text-zinc-100 ring-1 ring-white/10 placeholder:text-zinc-500 focus:outline-none focus:ring-2 focus:ring-white/20"
                  value={form.strike}
                  onChange={(e) => setForm((f) => ({ ...f, strike: e.target.value }))}
                />
              </label>

              <label className="space-y-1">
                <div className="text-sm font-medium text-zinc-200">Expiry</div>
                <input
                  className="w-full rounded-md bg-black/20 px-3 py-2 text-zinc-100 ring-1 ring-white/10 focus:outline-none focus:ring-2 focus:ring-white/20"
                  type="date"
                  value={form.expiry}
                  onChange={(e) => setForm((f) => ({ ...f, expiry: e.target.value }))}
                />
              </label>

              <label className="space-y-1">
                <div className="text-sm font-medium text-zinc-200">Premium</div>
                <input
                  className="w-full rounded-md bg-black/20 px-3 py-2 text-zinc-100 ring-1 ring-white/10 placeholder:text-zinc-500 focus:outline-none focus:ring-2 focus:ring-white/20"
                  value={form.premium}
                  onChange={(e) => setForm((f) => ({ ...f, premium: e.target.value }))}
                />
              </label>

              <label className="space-y-1">
                <div className="text-sm font-medium text-zinc-200">Multiplier</div>
                <input
                  className="w-full rounded-md bg-black/20 px-3 py-2 text-zinc-100 ring-1 ring-white/10 placeholder:text-zinc-500 focus:outline-none focus:ring-2 focus:ring-white/20"
                  value={form.multiplier}
                  onChange={(e) => setForm((f) => ({ ...f, multiplier: e.target.value }))}
                />
              </label>
            </div>
          </div>
        ) : null}

        <div className="flex items-center justify-end">
          <button
            disabled={saving}
            className="rounded-md bg-white/10 px-4 py-2 text-sm font-medium text-white ring-1 ring-white/15 hover:bg-white/15 disabled:opacity-60"
            type="submit"
          >
            {saving ? "Saving..." : "Save"}
          </button>
        </div>
      </form>
    </div>
  );
}
