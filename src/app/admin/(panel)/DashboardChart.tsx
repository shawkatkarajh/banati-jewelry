"use client";

import { CartesianGrid, Legend, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import type { DayPoint } from "@/lib/analytics";

export default function DashboardChart({ data, labels, locale }: { data: DayPoint[]; labels: { visitors: string; whatsapp: string }; locale: "ar" | "en" }) {
  const fmt = new Intl.DateTimeFormat(locale === "ar" ? "ar-LB" : "en-GB", { day: "numeric", month: "short", timeZone: "UTC" });
  const rows = data.map((d) => ({ ...d, label: fmt.format(new Date(`${d.day}T00:00:00Z`)) }));
  return (
    <div className="h-64 w-full" dir="ltr">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={rows} margin={{ top: 8, right: 12, bottom: 0, left: -18 }}>
          <CartesianGrid stroke="#C9A96E" strokeOpacity={0.2} vertical={false} />
          <XAxis dataKey="label" tick={{ fontSize: 11, fill: "#4A4341" }} tickLine={false} axisLine={false} interval="preserveStartEnd" minTickGap={16} />
          <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: "#4A4341" }} tickLine={false} axisLine={false} />
          <Tooltip contentStyle={{ borderRadius: 12, border: "1px solid rgba(201,169,110,0.4)", fontSize: 12 }} />
          <Legend wrapperStyle={{ fontSize: 12 }} />
          <Line type="monotone" dataKey="visitors" name={labels.visitors} stroke="#9C7B43" strokeWidth={2.5} dot={false} />
          <Line type="monotone" dataKey="whatsapp" name={labels.whatsapp} stroke="#25D366" strokeWidth={2.5} dot={false} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
