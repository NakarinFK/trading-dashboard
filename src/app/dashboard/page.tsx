import Link from "next/link";

import { prisma } from "@/lib/prisma";
import DashboardChartPanel from "@/components/DashboardChartPanel";

export const runtime = "nodejs";

export default async function DashboardPage() {
  const [tradeCount, recentTradesRaw] = await Promise.all([
    prisma.trade.count(),
    prisma.trade.findMany({ orderBy: { executedAt: "desc" }, take: 10 }),
  ]);

  type TradeRow = Awaited<ReturnType<typeof prisma.trade.findMany>>[number];
  const recentTrades = recentTradesRaw as TradeRow[];

  return (
    <div className="mx-auto max-w-5xl p-6 text-zinc-100">
      <div className="mb-6">
        <DashboardChartPanel />
      </div>

      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Trading Dashboard</h1>
        <div className="flex gap-3">
          <Link
            className="rounded-md bg-white/10 px-3 py-2 text-sm font-medium text-white ring-1 ring-white/15 hover:bg-white/15"
            href="/trades/new"
          >
            New Trade
          </Link>
          <Link
            className="rounded-md px-3 py-2 text-sm font-medium text-zinc-100 ring-1 ring-white/15 hover:bg-white/5"
            href="/trades"
          >
            View Trades
          </Link>
        </div>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-lg bg-white/5 p-4 ring-1 ring-white/10">
          <div className="text-sm text-zinc-300">Total trades</div>
          <div className="mt-2 text-3xl font-semibold">{tradeCount}</div>
        </div>
        <div className="rounded-lg bg-white/5 p-4 ring-1 ring-white/10">
          <div className="text-sm text-zinc-300">Assets</div>
          <div className="mt-2 text-sm text-zinc-200">Crypto / Stocks / Gold</div>
        </div>
        <div className="rounded-lg bg-white/5 p-4 ring-1 ring-white/10">
          <div className="text-sm text-zinc-300">Modes</div>
          <div className="mt-2 text-sm text-zinc-200">Spot / Options (single-leg)</div>
        </div>
      </div>

      <div className="mt-8">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold">Recent trades</h2>
          <Link className="text-sm font-medium text-zinc-200 underline" href="/trades">
            All trades
          </Link>
        </div>

        <div className="mt-3 overflow-hidden rounded-lg bg-white/5 ring-1 ring-white/10">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-white/10 bg-white/5 text-zinc-200">
              <tr>
                <th className="px-4 py-3">Time</th>
                <th className="px-4 py-3">Symbol</th>
                <th className="px-4 py-3">Type</th>
                <th className="px-4 py-3">Side</th>
                <th className="px-4 py-3">Qty</th>
                <th className="px-4 py-3">Price</th>
              </tr>
            </thead>
            <tbody>
              {recentTrades.map((t) => (
                <tr key={t.id} className="border-b border-white/10 last:border-b-0">
                  <td className="px-4 py-3">{t.executedAt.toISOString()}</td>
                  <td className="px-4 py-3 font-medium">{t.symbol}</td>
                  <td className="px-4 py-3">{t.tradeType}</td>
                  <td className="px-4 py-3">{t.side}</td>
                  <td className="px-4 py-3">{t.quantity.toString()}</td>
                  <td className="px-4 py-3">{t.price.toString()}</td>
                </tr>
              ))}
              {recentTrades.length === 0 ? (
                <tr>
                  <td className="px-4 py-8 text-center text-zinc-300" colSpan={6}>
                    No trades yet.
                  </td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
