import { NextResponse } from "next/server";

export const runtime = "nodejs";

function toBinanceInterval(interval: string | null): string {
  const raw = (interval ?? "60").toUpperCase();
  if (raw === "D" || raw === "1D") return "1d";
  if (raw === "W" || raw === "1W") return "1w";
  if (raw === "M" || raw === "1M") return "1M";

  const asNumber = Number(raw);
  if (!Number.isFinite(asNumber)) return "1h";

  if (asNumber === 1) return "1m";
  if (asNumber === 3) return "3m";
  if (asNumber === 5) return "5m";
  if (asNumber === 15) return "15m";
  if (asNumber === 30) return "30m";
  if (asNumber === 60) return "1h";
  if (asNumber === 120) return "2h";
  if (asNumber === 240) return "4h";

  return "1h";
}

export async function GET(req: Request) {
  const url = new URL(req.url);
  const symbol = (url.searchParams.get("symbol") ?? "BTCUSDT").toUpperCase();
  const interval = toBinanceInterval(url.searchParams.get("interval"));

  const limitRaw = url.searchParams.get("limit");
  const limit = limitRaw == null ? 500 : Math.max(10, Math.min(1000, Number(limitRaw)));

  const endpoint = new URL("https://api.binance.com/api/v3/klines");
  endpoint.searchParams.set("symbol", symbol);
  endpoint.searchParams.set("interval", interval);
  endpoint.searchParams.set("limit", String(Number.isFinite(limit) ? limit : 500));

  const res = await fetch(endpoint.toString(), {
    method: "GET",
    headers: {
      Accept: "application/json",
    },
    cache: "no-store",
  });

  if (!res.ok) {
    return NextResponse.json({ error: "Failed to fetch klines" }, { status: 502 });
  }

  const data = (await res.json()) as unknown;
  return NextResponse.json({ symbol, interval, data });
}
