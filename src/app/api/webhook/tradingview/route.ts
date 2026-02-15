import { NextResponse } from "next/server";

import { prisma } from "@/lib/prisma";

export const runtime = "nodejs";

type TradingViewWebhookPayload = {
  assetClass: "CRYPTO" | "STOCK" | "GOLD";
  tradeType: "SPOT" | "OPTION";
  symbol: string;
  side: "BUY" | "SELL";
  quantity: string | number;
  price: string | number;
  stopLoss?: string | number;
  takeProfit?: string | number;
  fees?: string | number;
  currency?: string;
  executedAt?: string;
  notes?: string;
  source?: string;
  optionRight?: "CALL" | "PUT";
  strike?: string | number;
  expiry?: string;
  premium?: string | number;
  multiplier?: string | number;
};

export async function POST(req: Request) {
  const body = (await req.json()) as TradingViewWebhookPayload;

  if (!body.symbol || !body.side || !body.tradeType || !body.assetClass) {
    return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
  }

  const executedAt = new Date(body.executedAt ?? new Date().toISOString());
  if (Number.isNaN(executedAt.getTime())) {
    return NextResponse.json({ error: "Invalid executedAt" }, { status: 400 });
  }

  const trade = await prisma.trade.create({
    data: {
      executedAt,
      assetClass: body.assetClass,
      tradeType: body.tradeType,
      symbol: body.symbol,
      side: body.side,
      quantity: String(body.quantity),
      price: String(body.price),
      stopLoss: body.stopLoss == null ? undefined : String(body.stopLoss),
      takeProfit: body.takeProfit == null ? undefined : String(body.takeProfit),
      fees: body.fees == null ? "0" : String(body.fees),
      currency: body.currency,
      notes: body.notes,
      source: body.source ?? "tradingview",
      optionRight: body.optionRight,
      strike: body.strike == null ? undefined : String(body.strike),
      expiry: body.expiry == null ? undefined : new Date(body.expiry),
      premium: body.premium == null ? undefined : String(body.premium),
      multiplier: body.multiplier == null ? undefined : String(body.multiplier),
    } as any,
  });

  return NextResponse.json({ ok: true, trade }, { status: 201 });
}
