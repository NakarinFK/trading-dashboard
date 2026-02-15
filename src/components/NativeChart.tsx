"use client";

import type {
  CandlestickData,
  IChartApi,
  ISeriesApi,
  LineData,
  Time,
  UTCTimestamp,
} from "lightweight-charts";
import { createChart } from "lightweight-charts";
import { useEffect, useMemo, useRef, useState } from "react";

type Props = {
  symbol: string;
  interval: string;
  height?: number;
};

type TrendlineDrawing = {
  id: string;
  type: "trendline";
  a: { time: UTCTimestamp; value: number };
  b: { time: UTCTimestamp; value: number };
};

type ZoneDrawing = {
  id: string;
  type: "zone";
  fromTime: UTCTimestamp;
  toTime: UTCTimestamp;
  top: number;
  bottom: number;
};

type Drawing = TrendlineDrawing | ZoneDrawing;

type KlineRow = [
  number,
  string,
  string,
  string,
  string,
  string,
  number,
  string,
  number,
  string,
  string,
  string,
];

function normalizeBinanceSymbol(symbol: string) {
  const s = symbol.trim();
  const idx = s.indexOf(":");
  return (idx >= 0 ? s.slice(idx + 1) : s).toUpperCase();
}

function drawingsKey(symbol: string, interval: string) {
  return `native_drawings:${normalizeBinanceSymbol(symbol)}:${interval}`;
}

function safeParseDrawings(raw: string | null): Drawing[] {
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed as Drawing[];
  } catch {
    return [];
  }
}

function uid() {
  return `${Date.now().toString(16)}${Math.random().toString(16).slice(2)}`;
}

export default function NativeChart({ symbol, interval, height = 420 }: Props) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const chartRef = useRef<IChartApi | null>(null);
  const candleRef = useRef<ISeriesApi<"Candlestick"> | null>(null);

  const lineSeriesRef = useRef<Map<string, ISeriesApi<"Line">>>(new Map());

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [tool, setTool] = useState<"cursor" | "trendline" | "zone">("cursor");
  const [pendingPoint, setPendingPoint] = useState<{ time: UTCTimestamp; value: number } | null>(null);

  const [drawings, setDrawings] = useState<Drawing[]>(() => {
    if (typeof window === "undefined") return [];
    return safeParseDrawings(window.localStorage.getItem(drawingsKey(symbol, interval)));
  });

  const binanceSymbol = useMemo(() => normalizeBinanceSymbol(symbol), [symbol]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    setDrawings(safeParseDrawings(window.localStorage.getItem(drawingsKey(symbol, interval))));
    setPendingPoint(null);
  }, [symbol, interval]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    window.localStorage.setItem(drawingsKey(symbol, interval), JSON.stringify(drawings));
  }, [drawings, symbol, interval]);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const chart = createChart(el, {
      autoSize: true,
      height,
      layout: {
        background: { color: "rgba(255,255,255,0.03)" },
        textColor: "rgba(244,244,245,0.85)",
      },
      grid: {
        vertLines: { color: "rgba(255,255,255,0.06)" },
        horzLines: { color: "rgba(255,255,255,0.06)" },
      },
      timeScale: {
        borderColor: "rgba(255,255,255,0.10)",
      },
      rightPriceScale: {
        borderColor: "rgba(255,255,255,0.10)",
      },
      crosshair: {
        vertLine: { color: "rgba(255,255,255,0.18)", width: 1 },
        horzLine: { color: "rgba(255,255,255,0.18)", width: 1 },
      },
    });

    const candle = chart.addCandlestickSeries({
      upColor: "#22c55e",
      downColor: "#ef4444",
      borderVisible: false,
      wickUpColor: "#22c55e",
      wickDownColor: "#ef4444",
    });

    chartRef.current = chart;
    candleRef.current = candle;

    return () => {
      lineSeriesRef.current.forEach((s) => {
        try {
          chart.removeSeries(s);
        } catch {
          return;
        }
      });
      lineSeriesRef.current.clear();

      candleRef.current = null;
      chartRef.current = null;
      chart.remove();
    };
  }, [height]);

  useEffect(() => {
    const chart = chartRef.current;
    const candle = candleRef.current;
    if (!chart || !candle) return;

    const chartApi = chart;

    function clearDrawingsSeries() {
      lineSeriesRef.current.forEach((s) => {
        try {
          chartApi.removeSeries(s);
        } catch {
          return;
        }
      });
      lineSeriesRef.current.clear();
    }

    function normalizeLineData(data: LineData[]): LineData[] {
      const sorted = [...data].sort((a, b) => {
        const at = Number(a.time as any);
        const bt = Number(b.time as any);
        return at - bt;
      });

      const out: LineData[] = [];
      const seen = new Set<number>();
      for (const p of sorted) {
        const t = Number(p.time as any);
        if (!Number.isFinite(t)) continue;
        if (seen.has(t)) continue;
        seen.add(t);
        out.push(p);
      }
      return out;
    }

    function addLine(id: string, data: LineData[], color: string, width = 2, style: number = 0) {
      const s = chartApi.addLineSeries({
        color,
        lineWidth: width as any,
        lineStyle: style as any,
        lastValueVisible: false,
        priceLineVisible: false,
      });
      s.setData(normalizeLineData(data));
      lineSeriesRef.current.set(id, s);
    }

    clearDrawingsSeries();

    for (const d of drawings) {
      if (d.type === "trendline") {
        addLine(
          d.id,
          [
            { time: d.a.time as unknown as Time, value: d.a.value },
            { time: d.b.time as unknown as Time, value: d.b.value },
          ],
          "rgba(59,130,246,0.95)",
          2,
          0,
        );
      }

      if (d.type === "zone") {
        const from = Math.min(d.fromTime, d.toTime);
        const to = Math.max(d.fromTime, d.toTime);
        const top = Math.max(d.top, d.bottom);
        const bottom = Math.min(d.top, d.bottom);

        addLine(
          `${d.id}:top`,
          [
            { time: from as unknown as Time, value: top },
            { time: to as unknown as Time, value: top },
          ],
          "rgba(16,185,129,0.85)",
          2,
          2,
        );

        addLine(
          `${d.id}:bottom`,
          [
            { time: from as unknown as Time, value: bottom },
            { time: to as unknown as Time, value: bottom },
          ],
          "rgba(16,185,129,0.85)",
          2,
          2,
        );

        addLine(
          `${d.id}:left`,
          [
            { time: from as unknown as Time, value: bottom },
            { time: from as unknown as Time, value: top },
          ],
          "rgba(16,185,129,0.55)",
          1,
          2,
        );

        addLine(
          `${d.id}:right`,
          [
            { time: to as unknown as Time, value: bottom },
            { time: to as unknown as Time, value: top },
          ],
          "rgba(16,185,129,0.55)",
          1,
          2,
        );
      }
    }
  }, [drawings]);

  useEffect(() => {
    const chart = chartRef.current;
    const candle = candleRef.current;
    if (!chart || !candle) return;

    const handler = (param: any) => {
      if (!param?.point || param?.time == null) return;
      if (tool === "cursor") return;

      const time = param.time as UTCTimestamp;
      const price = candle.coordinateToPrice(param.point.y);
      if (price == null) return;

      if (tool === "trendline") {
        if (!pendingPoint) {
          setPendingPoint({ time, value: price });
          return;
        }
        const d: TrendlineDrawing = {
          id: uid(),
          type: "trendline",
          a: pendingPoint,
          b: { time, value: price },
        };
        setDrawings((prev) => [d, ...prev]);
        setPendingPoint(null);
        return;
      }

      if (tool === "zone") {
        if (!pendingPoint) {
          setPendingPoint({ time, value: price });
          return;
        }

        const d: ZoneDrawing = {
          id: uid(),
          type: "zone",
          fromTime: pendingPoint.time,
          toTime: time,
          top: Math.max(pendingPoint.value, price),
          bottom: Math.min(pendingPoint.value, price),
        };
        setDrawings((prev) => [d, ...prev]);
        setPendingPoint(null);
      }
    };

    chart.subscribeClick(handler);
    return () => {
      chart.unsubscribeClick(handler);
    };
  }, [pendingPoint, tool]);

  useEffect(() => {
    const candle = candleRef.current;
    if (!candle) return;

    setLoading(true);
    setError(null);

    fetch(`/api/market/binance/klines?symbol=${encodeURIComponent(binanceSymbol)}&interval=${encodeURIComponent(interval)}&limit=500`, {
      method: "GET",
      headers: { Accept: "application/json" },
    })
      .then(async (res) => {
        if (!res.ok) throw new Error("Failed to fetch market data");
        return (await res.json()) as { data?: KlineRow[] };
      })
      .then((payload) => {
        const raw = payload.data;
        if (!Array.isArray(raw)) throw new Error("Invalid data");

        const seriesData: CandlestickData[] = raw
          .map((row) => {
            const openTime = row[0];
            const open = Number(row[1]);
            const high = Number(row[2]);
            const low = Number(row[3]);
            const close = Number(row[4]);

            const time = Math.floor(openTime / 1000) as UTCTimestamp;
            if (![open, high, low, close].every((v) => Number.isFinite(v))) return null;

            return {
              time: time as unknown as Time,
              open,
              high,
              low,
              close,
            } satisfies CandlestickData;
          })
          .filter((x): x is CandlestickData => x != null);

        candle.setData(seriesData);
        setLoading(false);
      })
      .catch((e: unknown) => {
        setError(e instanceof Error ? e.message : "Failed to load");
        setLoading(false);
      });
  }, [binanceSymbol, interval]);

  const statusText = useMemo(() => {
    if (error) return error;
    if (loading) return "Loading OHLCV...";
    if (tool === "cursor") return "Cursor";
    if (pendingPoint) return "Select second point";
    return tool === "trendline" ? "Trendline: select first point" : "Zone: select first corner";
  }, [error, loading, pendingPoint, tool]);

  return (
    <div className="overflow-hidden rounded-lg bg-white/5 ring-1 ring-white/10">
      <div className="flex flex-col gap-3 border-b border-white/10 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="text-sm font-semibold text-zinc-200">Native Chart</div>
          <div className="text-xs text-zinc-400">{binanceSymbol}</div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setTool("cursor");
              setPendingPoint(null);
            }}
            className={`rounded-md px-3 py-1.5 text-xs font-medium ring-1 ring-white/15 ${
              tool === "cursor" ? "bg-white/10 text-white" : "text-zinc-200 hover:bg-white/5"
            }`}
          >
            Cursor
          </button>
          <button
            type="button"
            onClick={() => {
              setTool("trendline");
              setPendingPoint(null);
            }}
            className={`rounded-md px-3 py-1.5 text-xs font-medium ring-1 ring-white/15 ${
              tool === "trendline" ? "bg-white/10 text-white" : "text-zinc-200 hover:bg-white/5"
            }`}
          >
            Trendline
          </button>
          <button
            type="button"
            onClick={() => {
              setTool("zone");
              setPendingPoint(null);
            }}
            className={`rounded-md px-3 py-1.5 text-xs font-medium ring-1 ring-white/15 ${
              tool === "zone" ? "bg-white/10 text-white" : "text-zinc-200 hover:bg-white/5"
            }`}
          >
            Zone
          </button>

          <button
            type="button"
            onClick={() => {
              setDrawings([]);
              setPendingPoint(null);
            }}
            className="rounded-md px-3 py-1.5 text-xs font-medium text-zinc-200 ring-1 ring-white/15 hover:bg-white/5"
          >
            Clear
          </button>

          <div className="text-xs text-zinc-400">{statusText}</div>
        </div>
      </div>

      <div ref={containerRef} style={{ height }} />
    </div>
  );
}
