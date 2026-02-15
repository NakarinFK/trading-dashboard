import Link from "next/link";

import { prisma } from "@/lib/prisma";

export const runtime = "nodejs";

export default async function TradesPage() {
  const tradesRaw = await prisma.trade.findMany({ orderBy: { executedAt: "desc" }, take: 500 });

  type TradeRow = Awaited<ReturnType<typeof prisma.trade.findMany>>[number] & {
    stopLoss?: unknown;
    takeProfit?: unknown;
  };
  const trades = tradesRaw as unknown as TradeRow[];

  return (
    <div className="mx-auto max-w-5xl p-6 text-zinc-100">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Trades</h1>
        <div className="flex gap-3">
          <Link
            className="rounded-md bg-white/10 px-3 py-2 text-sm font-medium text-white ring-1 ring-white/15 hover:bg-white/15"
            href="/trades/new"
          >
            New Trade
          </Link>
          <Link
            className="rounded-md px-3 py-2 text-sm font-medium text-zinc-100 ring-1 ring-white/15 hover:bg-white/5"
            href="/dashboard"
          >
            Dashboard
          </Link>
        </div>
      </div>

      <div className="mt-6 overflow-hidden rounded-lg bg-white/5 ring-1 ring-white/10">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-white/10 bg-white/5 text-zinc-200">
            <tr>
              <th className="px-4 py-3">Time</th>
              <th className="px-4 py-3">Asset</th>
              <th className="px-4 py-3">Symbol</th>
              <th className="px-4 py-3">Type</th>
              <th className="px-4 py-3">Side</th>
              <th className="px-4 py-3">Qty</th>
              <th className="px-4 py-3">Price</th>
              <th className="px-4 py-3">SL</th>
              <th className="px-4 py-3">TP</th>
            </tr>
          </thead>
          <tbody>
            {trades.map((t) => (
              <tr key={t.id} className="border-b border-white/10 last:border-b-0">
                <td className="px-4 py-3">{t.executedAt.toISOString()}</td>
                <td className="px-4 py-3">{t.assetClass}</td>
                <td className="px-4 py-3 font-medium">{t.symbol}</td>
                <td className="px-4 py-3">{t.tradeType}</td>
                <td className="px-4 py-3">{t.side}</td>
                <td className="px-4 py-3">{t.quantity.toString()}</td>
                <td className="px-4 py-3">{t.price.toString()}</td>
                <td className="px-4 py-3">{t.stopLoss == null ? "-" : t.stopLoss.toString()}</td>
                <td className="px-4 py-3">{t.takeProfit == null ? "-" : t.takeProfit.toString()}</td>
              </tr>
            ))}
            {trades.length === 0 ? (
              <tr>
                <td className="px-4 py-8 text-center text-zinc-300" colSpan={9}>
                  No trades yet.
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>
    </div>
  );
}
