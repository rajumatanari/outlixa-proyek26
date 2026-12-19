"use client";

import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import GlassCard from "@/components/ui/GlassCard";

interface TitikGrafik {
  label: string;
  nilai: number;
}

interface GrafikTrenPenjualanProps {
  data: TitikGrafik[];
}

function formatSumbu(nilai: number): string {
  if (nilai >= 1_000_000) return `${Math.round(nilai / 1_000_000)} jt`;
  if (nilai >= 1_000) return `${Math.round(nilai / 1_000)} rb`;
  return String(nilai);
}

function formatRupiah(nilai: number): string {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(nilai);
}

/** Tren omzet 12 bulan dalam kartu laporan dashboard POS. */
export default function GrafikTrenPenjualan({ data }: GrafikTrenPenjualanProps) {
  return (
    <GlassCard className="p-5 sm:p-6">
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <div>
          <h2 className="font-heading text-base font-semibold text-ink dark:text-white">Omzet per bulan</h2>
          <p className="mt-1 text-xs text-ink-soft dark:text-ink-faint">12 bulan terakhir</p>
        </div>
      </div>
      <div className="mt-5 h-[280px] sm:h-[320px]">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: -12 }}>
            <CartesianGrid stroke="var(--chart-grid)" strokeDasharray="3 4" vertical={false} />
            <XAxis
              dataKey="label"
              tick={{ fontSize: 11, fill: "var(--chart-tick)" }}
              tickLine={false}
              axisLine={false}
              dy={8}
            />
            <YAxis
              tick={{ fontSize: 11, fill: "var(--chart-tick)" }}
              tickLine={false}
              axisLine={false}
              tickFormatter={formatSumbu}
              allowDecimals={false}
            />
            <Tooltip
              cursor={{ stroke: "var(--chart-cursor)", strokeDasharray: "3 3" }}
              contentStyle={{
                borderRadius: 10,
                border: "1px solid var(--chart-tooltip-border)",
                background: "var(--chart-tooltip-bg)",
                boxShadow: "0 8px 24px rgba(15, 23, 42, 0.08)",
                fontSize: 12,
                color: "var(--chart-tooltip-text)",
              }}
              formatter={(nilai: number) => [formatRupiah(nilai), "Omzet"]}
            />
            <Line
              type="monotone"
              dataKey="nilai"
              stroke="rgb(var(--c-ink))"
              strokeWidth={2.5}
              dot={false}
              activeDot={{ r: 4, fill: "rgb(var(--c-ink))", stroke: "rgb(var(--c-accent))", strokeWidth: 2 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </GlassCard>
  );
}
