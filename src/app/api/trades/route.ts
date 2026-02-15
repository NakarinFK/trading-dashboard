import { NextResponse } from "next/server";

import { prisma } from "@/lib/prisma";

export const runtime = "nodejs";

export async function GET(req: Request) {
  const url = new URL(req.url);
  const symbol = url.searchParams.get("symbol") ?? undefined;
  const takeRaw = url.searchParams.get("take");
  const take = takeRaw == null ? 200 : Math.max(1, Math.min(500, Number(takeRaw)));

  const trades = await prisma.trade.findMany({
    where: symbol ? { symbol } : undefined,
    orderBy: { executedAt: "desc" },
    take: Number.isFinite(take) ? take : 200,
  });

  return NextResponse.json({ trades });
}

export async function POST(req: Request) {
  const body = (await req.json()) as Record<string, unknown>;

  const executedAt = new Date(String(body.executedAt ?? new Date().toISOString()));
  if (Number.isNaN(executedAt.getTime())) {
    return NextResponse.json({ error: "Invalid executedAt" }, { status: 400 });
  }

  try {
    const trade = await prisma.trade.create({
      data: {
        executedAt,
        assetClass: String(body.assetClass) as never,
        tradeType: String(body.tradeType) as never,
        symbol: String(body.symbol),
        side: String(body.side) as never,
        quantity: String(body.quantity),
        price: String(body.price),
        stopLoss: body.stopLoss == null ? undefined : String(body.stopLoss),
        takeProfit: body.takeProfit == null ? undefined : String(body.takeProfit),
        fees: body.fees == null ? "0" : String(body.fees),
        currency: body.currency == null ? undefined : String(body.currency),
        notes: body.notes == null ? undefined : String(body.notes),
        source: body.source == null ? undefined : String(body.source),
        optionRight: body.optionRight == null ? undefined : (String(body.optionRight) as never),
        strike: body.strike == null ? undefined : String(body.strike),
        expiry: body.expiry == null ? undefined : new Date(String(body.expiry)),
        premium: body.premium == null ? undefined : String(body.premium),
        multiplier: body.multiplier == null ? undefined : String(body.multiplier),
      } as any,
    });

    return NextResponse.json({ trade }, { status: 201 });
  } catch (e) {
    return NextResponse.json({ error: "Failed to create trade" }, { status: 500 });
  }
}
