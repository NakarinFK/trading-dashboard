"use client";

import { useMemo } from "react";

type Props = {
  symbol?: string;
  interval?: string;
  height?: number;
  overlayLevels?: {
    entry?: string;
    stopLoss?: string;
    takeProfit?: string;
    side?: string;
    executedAt?: string;
  };
};

export default function TradingViewChart({
  symbol = "BINANCE:BTCUSDT",
  interval = "60",
  height = 420,
  overlayLevels,
}: Props) {
  const src = useMemo(() => {
    const params = new URLSearchParams({
      symbol,
      interval,
      hidetoptoolbar: "0",
      hidesidetoolbar: "0",
      symboledit: "1",
      saveimage: "1",
      toolbarbg: "0b0f14",
      theme: "dark",
      style: "1",
      locale: "en",
      enable_publishing: "0",
      withdateranges: "1",
    });

    return `https://s.tradingview.com/widgetembed/?${params.toString()}`;
  }, [interval, symbol]);

  return (
    <div className="overflow-hidden rounded-lg bg-white/5 ring-1 ring-white/10">
      <div className="flex items-center justify-between border-b border-white/10 px-4 py-3">
        <div className="text-sm font-semibold text-zinc-200">Chart</div>
        <div className="text-xs text-zinc-400">{symbol}</div>
      </div>

      <div style={{ height }} className="relative">
        <iframe
          title="TradingView Chart"
          src={src}
          className="h-full w-full"
          frameBorder={0}
          allowFullScreen
        />

        {overlayLevels?.entry || overlayLevels?.stopLoss || overlayLevels?.takeProfit ? (
          <div className="pointer-events-none absolute left-3 top-3 z-10 w-[260px] rounded-md bg-black/60 p-3 text-xs text-zinc-100 ring-1 ring-white/15 backdrop-blur">
            <div className="flex items-center justify-between">
              <div className="text-[11px] font-semibold text-zinc-200">Levels</div>
              <div className="text-[11px] text-zinc-300">{overlayLevels.side ?? ""}</div>
            </div>
            {overlayLevels.executedAt ? <div className="mt-1 text-[11px] text-zinc-400">{overlayLevels.executedAt}</div> : null}

            <div className="mt-2 grid grid-cols-3 gap-2">
              <div className="rounded bg-white/5 p-2 ring-1 ring-white/10">
                <div className="text-[10px] text-zinc-400">Entry</div>
                <div className="mt-0.5 font-semibold text-zinc-100">{overlayLevels.entry ?? "-"}</div>
              </div>
              <div className="rounded bg-red-500/10 p-2 ring-1 ring-red-500/20">
                <div className="text-[10px] text-red-200/80">SL</div>
                <div className="mt-0.5 font-semibold text-red-100">{overlayLevels.stopLoss ?? "-"}</div>
              </div>
              <div className="rounded bg-emerald-500/10 p-2 ring-1 ring-emerald-500/20">
                <div className="text-[10px] text-emerald-200/80">TP</div>
                <div className="mt-0.5 font-semibold text-emerald-100">{overlayLevels.takeProfit ?? "-"}</div>
              </div>
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}
