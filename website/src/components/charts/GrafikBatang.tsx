"use client";

import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import GlassCard from "@/components/ui/GlassCard";

export interface DataGrafik {
  label: string;
  nilai: number;
}

function formatRupiahClient(n: number): string {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(n);
}

interface GrafikBatangProps {
  judul: string;
  data: DataGrafik[];
  /** Format nilai tooltip: rupiah / angka / apa-adanya */
  tipe?: "rupiah" | "angka";
  warna?: string;
  tinggi?: number;
  keterangan?: string;
}

/** Grafik batang reusable (Recharts). */
export default function GrafikBatang({
  judul,
  data,
  tipe = "angka",
  warna = "rgb(var(--c-ink))",
  tinggi = 260,
  keterangan,
}: GrafikBatangProps) {
  const formatNilai = (n: number) => {
    if (tipe === "rupiah") return formatRupiahClient(n);
    return n.toLocaleString("id-ID");
  };
  return (
    <GlassCard className="p-5 sm:p-6">
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <h3 className="font-heading text-base font-semibold text-ink dark:text-white">{judul}</h3>
        {keterangan && <p className="text-xs text-ink-soft dark:text-ink-faint">{keterangan}</p>}
      </div>
      <div className="mt-5" style={{ width: "100%", height: tinggi }}>
        <ResponsiveContainer>
          <BarChart data={data} margin={{ top: 4, right: 4, bottom: 0, left: -14 }}>
            <CartesianGrid stroke="var(--chart-grid)" strokeDasharray="3 3" vertical={false} />
            <XAxis
              dataKey="label"
              tick={{ fontSize: 11, fill: "var(--chart-tick)" }}
              tickLine={false}
              axisLine={false}
            />
            <YAxis
              tick={{ fontSize: 11, fill: "var(--chart-tick)" }}
              tickLine={false}
              axisLine={false}
              tickFormatter={(v: number) =>
                v >= 1_000_000
                  ? `${Math.round(v / 1_000_000)}jt`
                  : v >= 1000
                    ? `${Math.round(v / 1000)}rb`
                    : String(v)
              }
              allowDecimals={false}
            />
            <Tooltip
              cursor={{ fill: "rgba(185,255,102,0.18)" }}
              contentStyle={{
                borderRadius: 12,
                border: "1px solid var(--chart-tooltip-border)",
                background: "var(--chart-tooltip-bg)",
                boxShadow: "0 14px 34px -16px rgba(25,26,35,0.24)",
                fontSize: 12,
                color: "var(--chart-tooltip-text)",
              }}
              formatter={(value: number) => [formatNilai(value), "Total"]}
            />
            <Bar dataKey="nilai" fill={warna} radius={[4, 4, 0, 0]} maxBarSize={44} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </GlassCard>
  );
}
