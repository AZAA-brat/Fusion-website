"use client";

import { useEffect, useState } from "react";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { api, type ApiError } from "@/lib/api";

type Summary = { total: number; todo: number; in_progress: number; done: number; overdue: number; completion_rate: number };
type Daily = { days: number; total_completed: number; results: { date: string; completed: number }[] };

const DAY_OPTIONS = [7, 14, 30]; // API accepts 1 to 30
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const button = "rounded-lg border border-line px-3 py-1.5 text-sm hover:bg-background";

// "2026-12-19" -> "19 Dec". Split the string: new Date() parses it as UTC and can shift the day.
const dayLabel = (date: string) => {
  const [, m, d] = date.split("-");
  return `${Number(d)} ${MONTHS[Number(m) - 1]}`;
};

// Fetches on every mount (no-store), so numbers are fresh each time the page opens.
function useApi<T>(path: string) {
  const [attempt, setAttempt] = useState(0);
  const key = `${path}#${attempt}`;
  const [res, setRes] = useState<{ key: string; data?: T; error?: string }>({ key: "" });
  useEffect(() => {
    let live = true;
    api<T>(path, { cache: "no-store" }).then(
      (data) => live && setRes({ key, data }),
      (e: ApiError) => live && setRes({ key, error: e.status === 0 ? `${e.message} Try again.` : e.message }),
    );
    return () => {
      live = false;
    };
  }, [path, key]);
  const loading = res.key !== key;
  return { data: res.data, error: loading ? "" : res.error, loading, retry: () => setAttempt((n) => n + 1) };
}

function Status({ loading, error, retry }: { loading: boolean; error?: string; retry: () => void }) {
  if (error)
    return (
      <div role="alert" className="space-y-2 text-sm text-danger">
        <p className="whitespace-pre-line">{error}</p>
        <button className={button} onClick={retry}>
          Retry
        </button>
      </div>
    );
  return loading ? <p className="text-sm text-muted">Loading… The server may take up to a minute to wake up.</p> : null;
}

export default function ProgressPage() {
  const [days, setDays] = useState(7);
  const summary = useApi<Summary>("/api/stats/summary/");
  const daily = useApi<Daily>(`/api/stats/daily/?days=${days}`);
  const s = summary.data;
  const d = daily.data;

  return (
    <div className="space-y-8">
      <section className="space-y-4">
        <h1 className="text-xl font-semibold">Progress</h1>
        {!s || summary.error ? (
          <Status {...summary} />
        ) : s.total === 0 ? (
          <p className="text-sm text-muted">No tasks yet. Create one on the Tasks page to see your progress.</p>
        ) : (
          <>
            <div>
              <p className="flex items-baseline gap-2">
                <span className="text-4xl font-semibold tabular-nums">{s.completion_rate.toFixed(1)}%</span>
                <span className="text-sm text-muted">
                  {s.done} of {s.total} done
                </span>
              </p>
              <div
                role="progressbar"
                aria-label="Completion"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={s.completion_rate}
                className="mt-2 h-2 overflow-hidden rounded-full bg-line"
              >
                <div className="h-full rounded-full bg-done" style={{ width: `${Math.min(100, s.completion_rate)}%` }} />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {(
                [
                  ["To do", s.todo, "bg-todo"],
                  ["In progress", s.in_progress, "bg-progress"],
                  ["Done", s.done, "bg-done"],
                  ["Overdue", s.overdue, "bg-danger"],
                ] as const
              ).map(([label, value, dot]) => (
                <div key={label} className="rounded-xl border border-line p-3">
                  <p className="flex items-center gap-1.5 text-xs text-muted">
                    <span className={`size-2 rounded-full ${dot}`} />
                    {label}
                  </p>
                  <p className={`text-2xl font-semibold tabular-nums ${label === "Overdue" && value > 0 ? "text-danger" : ""}`}>{value}</p>
                </div>
              ))}
            </div>
          </>
        )}
      </section>

      <section className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-semibold">Completed per day</h2>
          <div className="flex gap-1" role="group" aria-label="Days to show">
            {DAY_OPTIONS.map((n) => (
              <button
                key={n}
                aria-pressed={days === n}
                onClick={() => setDays(n)}
                className={`${button} ${days === n ? "border-accent text-accent" : "text-muted"}`}
              >
                {n} days
              </button>
            ))}
          </div>
        </div>
        {!d || daily.error ? (
          <Status {...daily} />
        ) : (
          <div className={daily.loading ? "opacity-60" : ""}>
            <p className="text-sm text-muted">
              {d.total_completed} completed in the last {d.days} days
            </p>
            {d.total_completed === 0 ? (
              <p className="mt-2 text-sm text-muted">Nothing completed in this period yet. Mark a task done to see it here.</p>
            ) : (
              <>
                {/* Recharts needs a parent with a fixed height, or the chart renders 0px tall. */}
                <div className="mt-3 h-60">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={d.results} margin={{ top: 8, right: 4, left: -16, bottom: 0 }}>
                      <CartesianGrid vertical={false} stroke="var(--line)" />
                      <XAxis
                        dataKey="date"
                        tickFormatter={dayLabel}
                        tick={{ fill: "var(--muted)", fontSize: 12 }}
                        tickLine={false}
                        axisLine={{ stroke: "var(--line)" }}
                        minTickGap={12}
                      />
                      <YAxis allowDecimals={false} tick={{ fill: "var(--muted)", fontSize: 12 }} tickLine={false} axisLine={false} />
                      <Tooltip
                        cursor={{ fill: "var(--line)", opacity: 0.5 }}
                        labelFormatter={(date) => dayLabel(String(date))}
                        formatter={(value) => [value, "Completed"]}
                        contentStyle={{ background: "var(--surface)", border: "1px solid var(--line)", borderRadius: 8, color: "var(--foreground)" }}
                      />
                      <Bar dataKey="completed" fill="var(--accent)" radius={[4, 4, 0, 0]} maxBarSize={32} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
                <details className="mt-2 text-sm">
                  <summary className="cursor-pointer text-muted">Show as table</summary>
                  <table className="mt-2 w-full max-w-xs tabular-nums">
                    <thead>
                      <tr className="text-left text-muted">
                        <th className="font-normal">Date</th>
                        <th className="text-right font-normal">Completed</th>
                      </tr>
                    </thead>
                    <tbody>
                      {d.results.map((r) => (
                        <tr key={r.date}>
                          <td>{dayLabel(r.date)}</td>
                          <td className="text-right">{r.completed}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </details>
              </>
            )}
          </div>
        )}
      </section>
    </div>
  );
}
