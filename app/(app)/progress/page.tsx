"use client";

import { useState } from "react";
import { Bar, BarChart, Cell, Pie, PieChart, Rectangle, type RectangleProps, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { AlertTriangle, CheckCircle2, ListTodo, Loader } from "lucide-react";
import { ApiStatus, useApi } from "@/lib/use-api";

type Summary = { total: number; todo: number; in_progress: number; done: number; overdue: number; completion_rate: number };
type Daily = { days: number; total_completed: number; results: { date: string; completed: number }[] };

const DAY_OPTIONS = [7, 14, 30]; 
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const card = "rounded-xl border border-line bg-surface p-5";
const tooltipStyle = { background: "var(--surface)", border: "1px solid var(--line)", borderRadius: 8, color: "var(--foreground)" };

// Each bar grows from its own bottom edge, staggered by index (keyframes in globals.css).
const RisingBar = (props: RectangleProps & { index?: number }) =>
  props.height ? (
    <g className="bar-rise" style={{ transformBox: "fill-box", transformOrigin: "bottom", animation: "bar-rise 600ms cubic-bezier(.22,1,.36,1) both", animationDelay: `${(props.index ?? 0) * 80}ms` }}>
      <Rectangle {...props} radius={[4, 4, 0, 0]} />
    </g>
  ) : null;

const dayLabel = (date: string) => {
  const [, m, d] = date.split("-");
  return `${Number(d)} ${MONTHS[Number(m) - 1]}`;
};

export default function ProgressPage() {
  const [days, setDays] = useState(7);
  const summary = useApi<Summary>("/api/stats/summary/");
  const daily = useApi<Daily>(`/api/stats/daily/?days=${days}`);
  const s = summary.data;
  const d = daily.data;

  return (
    <div data-wide className="space-y-4">
      <section className="space-y-4">
        <h1 className="text-3xl font-bold tracking-tight">Progress</h1>
        {!s || summary.error ? (
          <ApiStatus {...summary} />
        ) : s.total === 0 ? (
          <p className="text-sm text-muted">No tasks yet. Create one on the Tasks page to see your progress.</p>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {(
              [
                ["Completion", `${s.completion_rate.toFixed(1)}%`, `${s.done} of ${s.total} done`, CheckCircle2],
                ["To do", s.todo, `of ${s.total} tasks`, ListTodo],
                ["In progress", s.in_progress, `of ${s.total} tasks`, Loader],
                ["Overdue", s.overdue, s.overdue ? "past their deadline" : "nothing late", AlertTriangle],
              ] as const
            ).map(([label, value, sub, Icon], i) => (
              <div key={label} className={`${card} pop-in`} style={{ animationDelay: `${i * 80}ms` }}>
                <p className="flex items-center justify-between text-sm font-medium">
                  {label}
                  <Icon aria-hidden className="size-4 text-muted" />
                </p>
                <p className={`mt-2 text-3xl font-bold tabular-nums ${label === "Overdue" && s.overdue > 0 ? "text-danger" : ""}`}>{value}</p>
                <p className="mt-1 text-xs text-muted">{sub}</p>
              </div>
            ))}
          </div>
        )}
      </section>

      <div className="grid gap-4 md:grid-cols-5">
      <section className={`${card} space-y-3 ${s?.total ? "md:col-span-3" : "md:col-span-5"}`}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-lg font-semibold">Completed per day</h2>
          <div className="flex gap-1 rounded-lg bg-line/60 p-1" role="group" aria-label="Days to show">
            {DAY_OPTIONS.map((n, i) => (
              <button
                key={n}
                aria-pressed={days === n}
                style={{ animationDelay: `${i * 90}ms` }}
                onClick={() => setDays(n)}
                className={`pop-in rounded-md px-3 py-1 text-sm ${days === n ? "bg-surface text-foreground shadow-sm" : "text-muted hover:text-foreground"}`}
              >
                {n} days
              </button>
            ))}
          </div>
        </div>
        {!d || daily.error ? (
          <ApiStatus {...daily} />
        ) : (
          <div className={daily.loading ? "opacity-60" : ""}>
            <p className="text-sm text-muted">
              {d.total_completed} completed in the last {d.days} days
            </p>
            {d.total_completed === 0 ? (
              <p className="mt-2 text-sm text-muted">Nothing completed in this period yet. Mark a task done to see it here.</p>
            ) : (
              <div key={d.days} className="mt-3 h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={d.results} margin={{ top: 8, right: 4, left: -16, bottom: 0 }}>
                    <XAxis
                      dataKey="date"
                      tickFormatter={dayLabel}
                      tick={{ fill: "var(--muted)", fontSize: 12 }}
                      tickLine={false}
                      axisLine={false}
                      minTickGap={12}
                    />
                    <YAxis allowDecimals={false} tick={{ fill: "var(--muted)", fontSize: 12 }} tickLine={false} axisLine={false} />
                    <Tooltip
                      cursor={{ fill: "var(--line)", opacity: 0.5 }}
                      labelFormatter={(date) => dayLabel(String(date))}
                      formatter={(value) => [value, "Completed"]}
                      contentStyle={tooltipStyle}
                    />
                    <Bar dataKey="completed" fill="var(--foreground)" maxBarSize={48} isAnimationActive={false} shape={RisingBar} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </div>
        )}
      </section>

      {s && s.total > 0 && (
        <section className={`${card} space-y-3 md:col-span-2`}>
          <h2 className="text-lg font-semibold">Tasks by status</h2>
          <div className="relative mx-auto h-52 max-w-52">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={statusSlices(s).filter((x) => x.value > 0)}
                  dataKey="value"
                  nameKey="label"
                  innerRadius="68%"
                  outerRadius="100%"
                  stroke="var(--surface)"
                  strokeWidth={2}
                  startAngle={90}
                  endAngle={-270}
                >
                  {statusSlices(s).filter((x) => x.value > 0).map((x) => <Cell key={x.label} fill={x.color} />)}
                </Pie>
                <Tooltip contentStyle={tooltipStyle} />
              </PieChart>
            </ResponsiveContainer>
            <p className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-2xl font-bold tabular-nums">{s.completion_rate.toFixed(1)}%</span>
              <span className="text-xs text-muted">done</span>
            </p>
          </div>
          <ul className="space-y-2 text-sm">
            {statusSlices(s).map((x) => (
              <li key={x.label} className="flex items-center gap-2">
                <span className="size-2.5 rounded-full" style={{ background: x.color }} />
                <span className="flex-1">{x.label}</span>
                <span className="tabular-nums">{x.value}</span>
                <span className="w-10 text-right text-muted tabular-nums">{Math.round((x.value / s.total) * 100)}%</span>
              </li>
            ))}
          </ul>
        </section>
      )}
      </div>
    </div>
  );
}

const statusSlices = (s: Summary) => [
  { label: "To do", value: s.todo, color: "var(--status-todo)" },
  { label: "In progress", value: s.in_progress, color: "var(--status-progress)" },
  { label: "Done", value: s.done, color: "var(--status-done)" },
];
