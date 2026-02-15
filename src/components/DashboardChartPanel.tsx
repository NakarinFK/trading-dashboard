"use client";

import { useEffect, useMemo, useState } from "react";

import TradingViewChart from "@/components/TradingViewChart";

type OverlayLevels = {
  entry?: string;
  stopLoss?: string;
  takeProfit?: string;
  side?: string;
  executedAt?: string;
};

type TradeApiRow = {
  executedAt?: string;
  side?: string;
  price?: string;
  stopLoss?: string;
  takeProfit?: string;
};

export default function DashboardChartPanel() {
  const symbol = "BINANCE:BTCUSDT";
  const interval = "60";

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [levels, setLevels] = useState<OverlayLevels | undefined>(undefined);

  const normalizedSymbol = useMemo(() => {
    if (!symbol) return "";
    return symbol;
  }, [symbol]);

  useEffect(() => {
    if (!normalizedSymbol) {
      setLevels(undefined);
      return;
    }

    let cancelled = false;
    setLoading(true);
    setError(null);

    const timeout = setTimeout(() => {
      fetch(`/api/trades?symbol=${encodeURIComponent(normalizedSymbol)}&take=1`, {
        method: "GET",
        headers: { Accept: "application/json" },
      })
        .then(async (res) => {
          if (!res.ok) {
            throw new Error("Failed to fetch trades");
          }
          return (await res.json()) as { trades?: TradeApiRow[] };
        })
        .then((data) => {
          if (cancelled) return;
          const t = data.trades?.[0];
          if (!t) {
            setLevels(undefined);
            setLoading(false);
            return;
          }

          setLevels({
            entry: t.price,
            stopLoss: t.stopLoss,
            takeProfit: t.takeProfit,
            side: t.side,
            executedAt: t.executedAt,
          });
          setLoading(false);
        })
        .catch((e: unknown) => {
          if (cancelled) return;
          setError(e instanceof Error ? e.message : "Failed to fetch");
          setLoading(false);
        });
    }, 250);

    return () => {
      cancelled = true;
      clearTimeout(timeout);
    };
  }, [normalizedSymbol]);

  return (
    <div>
      <TradingViewChart symbol={normalizedSymbol} interval={interval} height={420} overlayLevels={levels} />
      <div className="mt-2 text-right text-xs text-zinc-500">
        {loading ? "Loading levels..." : error ? error : levels ? "" : ""}
      </div>
    </div>
  );
}
