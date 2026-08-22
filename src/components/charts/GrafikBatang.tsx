"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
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
}

/** Grafik batang reusable (Recharts) dengan kartu glass. */
export default function GrafikBatang({
  judul,
  data,
  tipe = "angka",
  warna = "#6366F1",
  tinggi = 260,
}: GrafikBatangProps) {
  const formatNilai = (n: number) => {
    if (tipe === "rupiah") return formatRupiahClient(n);
    return n.toLocaleString("id-ID");
  };
  return (
    <GlassCard className="animate__animated animate__fadeInUp animate__faster p-5">
      <h3 className="mb-4 font-heading text-base font-semibold">{judul}</h3>
      <div style={{ width: "100%", height: tinggi }}>
        <ResponsiveContainer>
          <BarChart data={data} margin={{ top: 4, right: 4, bottom: 0, left: -14 }}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} opacity={0.15} />
            <XAxis
              dataKey="label"
              tick={{ fontSize: 11 }}
              tickLine={false}
              axisLine={false}
            />
            <YAxis
              tick={{ fontSize: 11 }}
              tickLine={false}
              axisLine={false}
              tickFormatter={(v: number) =>
                v >= 1_000_000 ? `${Math.round(v / 1_000_000)}jt` : v >= 1000 ? `${Math.round(v / 1000)}rb` : String(v)
              }
              allowDecimals={false}
            />
            <Tooltip
              cursor={{ fill: "rgba(99,102,241,0.08)" }}
              contentStyle={{
                borderRadius: 12,
                border: "none",
                boxShadow: "0 8px 30px rgba(0,0,0,.15)",
                fontSize: 12,
              }}
              formatter={(value: number) => [
                formatNilai(value),
                "Total",
              ]}
            />
            <Bar dataKey="nilai" radius={[6, 6, 0, 0]}>
              {data.map((_, i) => (
                <Cell key={i} fill={warna} opacity={i === data.length - 1 ? 1 : 0.55 + (0.45 * i) / Math.max(data.length - 1, 1)} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </GlassCard>
  );
}
