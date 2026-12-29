"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { monthLabel } from "@/lib/utils";

const STATUS_COLORS = {
  pending: "#f59e0b",
  accepted: "#10b981",
  rejected: "#ef4444",
  cancelled: "#9ca3af",
  approved: "#10b981",
  inactive: "#9ca3af",
};

export function OrdersBarChart({ data = [] }) {
  const shaped = data.map((d) => ({
    ...d,
    month: monthLabel(d.month),
  }));
  return (
    <div className="h-64 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={shaped} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#f3e3d3" />
          <XAxis dataKey="month" tick={{ fontSize: 12 }} stroke="#a1a1aa" />
          <YAxis allowDecimals={false} tick={{ fontSize: 12 }} stroke="#a1a1aa" />
          <Tooltip
            contentStyle={{
              borderRadius: 12,
              border: "1px solid #fed7aa",
              fontSize: 12,
            }}
          />
          <Bar dataKey="orders" fill="#ef4444" radius={[6, 6, 0, 0]} maxBarSize={38} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export function RevenueLineChart({ data = [] }) {
  const shaped = data.map((d) => ({
    ...d,
    month: monthLabel(d.month),
  }));
  return (
    <div className="h-64 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={shaped} margin={{ top: 8, right: 12, left: -8, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#f3e3d3" />
          <XAxis dataKey="month" tick={{ fontSize: 12 }} stroke="#a1a1aa" />
          <YAxis tick={{ fontSize: 12 }} stroke="#a1a1aa" />
          <Tooltip
            formatter={(value) => [`$${Number(value).toFixed(2)}`, "Revenue"]}
            contentStyle={{
              borderRadius: 12,
              border: "1px solid #fed7aa",
              fontSize: 12,
            }}
          />
          <Line
            type="monotone"
            dataKey="revenue"
            stroke="#f97316"
            strokeWidth={3}
            dot={{ r: 4, fill: "#f97316" }}
            activeDot={{ r: 6 }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

export function StatusPieChart({ data = [], nameKey = "status", valueKey = "count" }) {
  const shaped = data
    .filter((d) => Number(d[valueKey]) > 0)
    .map((d) => ({ ...d, name: d[nameKey] }));
  if (!shaped.length) {
    return (
      <div className="flex h-64 items-center justify-center text-sm text-zinc-400">
        No data yet
      </div>
    );
  }
  return (
    <div className="h-64 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={shaped}
            dataKey={valueKey}
            nameKey="name"
            cx="50%"
            cy="50%"
            innerRadius={50}
            outerRadius={86}
            paddingAngle={3}
            label={({ name, value }) => `${name}: ${value}`}
          >
            {shaped.map((entry) => (
              <Cell
                key={entry.name}
                fill={STATUS_COLORS[entry.name] || "#f97316"}
              />
            ))}
          </Pie>
          <Tooltip />
          <Legend />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}
