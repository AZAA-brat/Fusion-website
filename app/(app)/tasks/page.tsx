"use client";

import { useEffect, useState } from "react";
import { api, type ApiError } from "@/lib/api";
import { allCategories, type Category } from "@/lib/categories";
import { StackingNavbar } from "@/components/ui/stacking-navbar";

type Status = "todo" | "in_progress" | "done";
type Task = {
  id: number;
  title: string;
  description?: string;
  category: number | null;
  status: Status;
  priority: 1 | 2 | 3;
  deadline: string | null;
  is_overdue: boolean;
};
type Page<T> = { count: number; next: string | null; previous: string | null; results: T[] };
type Filters = { status: string; priority: string; category: string; overdue: string; search: string; ordering: string };

const STATUS: Record<Status, string> = { todo: "To do", in_progress: "In progress", done: "Done" };
const STATUS_DOT: Record<Status, string> = { todo: "bg-todo", in_progress: "bg-progress", done: "bg-done" };
const PRIORITY: Record<number, string> = { 1: "Low", 2: "Medium", 3: "High" };
const NO_FILTERS: Filters = { status: "", priority: "", category: "", overdue: "", search: "", ordering: "" };
const PAGE_SIZE = 10;

const field = "w-full rounded-lg border border-line bg-background px-3 py-2 outline-none focus:border-accent";
const button = "rounded-lg border border-line px-3 py-1.5 text-sm hover:bg-background disabled:opacity-50";
const primary = "rounded-lg bg-accent px-4 py-2 text-sm font-medium text-accent-fg hover:opacity-90 disabled:opacity-60";

function dayFromToday(n: number) {
  const d = new Date();
  d.setDate(d.getDate() + n);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}
const QUICK_DAYS: [string, number | null][] = [["Tomorrow", 1], ["+1 week", 7]];

function message(err: unknown) {
  const e = err as ApiError;
  return e.status === 404 ? "Task not found. It may have been deleted." : e.message ?? "Something went wrong.";
}

export default function TasksPage() {
  const [filters, setFilters] = useState(NO_FILTERS);
  const [page, setPage] = useState(1);
  const [data, setData] = useState<Page<Task> | null>(null);
  const [notice, setNotice] = useState("");
  const [reloads, setReloads] = useState(0);
  const query = String(new URLSearchParams(Object.entries({ ...filters, page: String(page) }).filter(([, v]) => v)));
  const key = `${query}#${reloads}`;
  const [result, setResult] = useState({ key: "", error: "" });
  const loading = result.key !== key;
  const error = loading ? "" : result.error;
  const [categories, setCategories] = useState<Category[]>([]);
  const [editing, setEditing] = useState<Task | "new" | null>(null);

  useEffect(() => {
    allCategories().then(
      (cats) => {
        setCategories(cats);
        setFilters((f) => (f.category && !cats.some((c) => String(c.id) === f.category) ? { ...f, category: "" } : f));
      },
      (e) => setNotice(`Categories didn't load: ${message(e)}`),
    );
  }, []);

  useEffect(() => {
    let live = true;
    api<Page<Task>>(`/api/tasks/?${query}`)
      .then((d) => {
        if (!live) return;
        setData(d);
        setResult({ key, error: "" });
      })
      .catch((e: ApiError) => {
        if (!live) return;
        if (e.status === 404 && page > 1) setPage(page - 1);
        else setResult({ key, error: e.status === 0 ? `${e.message} Try again.` : e.message });
      });
    return () => {
      live = false;
    };
  }, [query, key, page]);

  function setFilter(key: keyof Filters, value: string) {
    setFilters((f) => ({ ...f, [key]: value }));
    setPage(1);
  }

  async function act(run: () => Promise<unknown>) {
    setNotice("");
    try {
      await run();
    } catch (e) {
      setNotice(message(e));
    }
    setReloads((n) => n + 1);
  }

  const categoryName = (id: number | null) => categories.find((c) => c.id === id)?.name;
  const pages = data ? Math.max(1, Math.ceil(data.count / PAGE_SIZE)) : 1;

  return (
    <div data-wide className="grid gap-6 lg:grid-cols-[22rem_minmax(0,1fr)] lg:items-start">
      <div className="pop-in space-y-4 rounded-xl border border-line p-4">
        <div className="flex items-center justify-between gap-2">
          <h1 className="text-xl font-semibold">Tasks</h1>
          {editing !== "new" && (
            <button className={primary} onClick={() => setEditing("new")}>
              New task
            </button>
          )}
        </div>

        {editing === "new" && (
          <TaskForm
            categories={categories}
            onCancel={() => setEditing(null)}
            onSaved={() => {
              setEditing(null);
              setReloads((n) => n + 1);
            }}
          />
        )}

        <form
          className="flex gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            setFilter("search", String(new FormData(e.currentTarget).get("search")).trim());
          }}
        >
          <label className="flex-1">
            <span className="sr-only">Search title and description</span>
            <input name="search" type="search" placeholder="Search tasks" className={field} />
          </label>
          <button className={button}>Search</button>
        </form>

        <div className="space-y-2 text-sm">
          <StackingNavbar
            label="Status"
            items={[{ value: "", label: "Any status" }, ...Object.entries(STATUS).map(([value, label]) => ({ value, label }))]}
            value={filters.status}
            onChange={(v) => setFilter("status", v)}
          />
          <StackingNavbar
            label="Priority"
            items={[{ value: "", label: "Any priority" }, ...Object.entries(PRIORITY).map(([value, label]) => ({ value, label }))]}
            value={filters.priority}
            onChange={(v) => setFilter("priority", v)}
          />
          <StackingNavbar
            label="Category"
            items={[{ value: "", label: "Any category" }, ...categories.map((c) => ({ value: String(c.id), label: c.name }))]}
            value={filters.category}
            onChange={(v) => setFilter("category", v)}
          />
          <StackingNavbar
            label="Sort"
            items={[
              { value: "", label: "Default order" },
              { value: "deadline", label: "Deadline, soonest" },
              { value: "-deadline", label: "Deadline, latest" },
              { value: "-priority", label: "Priority, high first" },
              { value: "priority", label: "Priority, low first" },
              { value: "-created_at", label: "Newest" },
              { value: "created_at", label: "Oldest" },
            ]}
            value={filters.ordering}
            onChange={(v) => setFilter("ordering", v)}
          />
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={filters.overdue === "true"}
              onChange={(e) => setFilter("overdue", e.target.checked ? "true" : "")}
            />
            Only overdue
          </label>
        </div>
      </div>

      <div className="pop-in space-y-4 rounded-xl border border-line p-4" style={{ animationDelay: "80ms" }}>
        {notice && (
          <p role="alert" className="whitespace-pre-line text-sm text-danger">
            {notice}
          </p>
        )}

        {error ? (
          <div role="alert" className="space-y-2 text-sm text-danger">
            <p className="whitespace-pre-line">{error}</p>
            <button className={button} onClick={() => setReloads((n) => n + 1)}>
              Retry
            </button>
          </div>
        ) : !data ? (
          <p className="text-sm text-muted">Loading tasks… The server may take up to a minute to wake up.</p>
        ) : data.results.length === 0 ? (
          <p className="text-sm text-muted">
            {JSON.stringify(filters) === JSON.stringify(NO_FILTERS) ? "No tasks yet. Create your first one." : "No tasks match these filters."}
          </p>
        ) : (
          <ul className={`divide-y divide-line ${loading ? "opacity-60" : ""}`}>
            {data.results.map((t, i) =>
              editing !== "new" && editing?.id === t.id ? (
                <li key={t.id} className="pop-in py-3" style={{ animationDelay: `${250 + Math.min(i, 10) * 50}ms` }}>
                  <TaskForm
                    task={t}
                    categories={categories}
                    onCancel={() => setEditing(null)}
                    onSaved={() => {
                      setEditing(null);
                      setReloads((n) => n + 1);
                    }}
                  />
                </li>
              ) : (
                <li key={t.id} className="pop-in flex items-start gap-3 py-3" style={{ animationDelay: `${250 + Math.min(i, 10) * 50}ms` }}>
                  <input
                    type="checkbox"
                    className="mt-1 size-4"
                    aria-label={t.status === "done" ? `Mark "${t.title}" not done` : `Mark "${t.title}" done`}
                    checked={t.status === "done"}
                    onChange={(e) =>
                      act(() => api(`/api/tasks/${t.id}/`, { method: "PATCH", body: JSON.stringify({ status: e.target.checked ? "done" : "todo" }) }))
                    }
                  />
                  <div className="min-w-0 flex-1">
                    <p className={`break-words font-medium ${t.status === "done" ? "text-muted line-through" : ""}`}>{t.title}</p>
                    {t.description && <p className="whitespace-pre-line break-words text-sm text-muted">{t.description}</p>}
                    <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted">
                      <span className="flex items-center gap-1">
                        <span className={`size-2 rounded-full ${STATUS_DOT[t.status]}`} />
                        {STATUS[t.status]}
                      </span>
                      <span>{PRIORITY[t.priority]} priority</span>
                      {categoryName(t.category) && <span>{categoryName(t.category)}</span>}
                      {t.deadline && <span className={t.is_overdue ? "font-medium text-danger" : ""}>Due {t.deadline}{t.is_overdue && " (overdue)"}</span>}
                    </p>
                  </div>
                  <div className="flex shrink-0 flex-col gap-1 sm:flex-row">
                    <button className={button} onClick={() => setEditing(t)}>
                      Edit
                    </button>
                    <button
                      className={`${button} text-danger`}
                      onClick={() => confirm(`Delete "${t.title}"?`) && act(() => api(`/api/tasks/${t.id}/`, { method: "DELETE" }))}
                    >
                      Delete
                    </button>
                  </div>
                </li>
              ),
            )}
          </ul>
        )}

        {data && data.count > PAGE_SIZE && (
          <nav className="flex items-center justify-between text-sm" aria-label="Pages">
            <button className={button} disabled={!data.previous || loading} onClick={() => setPage(page - 1)}>
              Previous
            </button>
            <span className="text-muted">
              Page {page} of {pages}
            </span>
            <button className={button} disabled={!data.next || loading} onClick={() => setPage(page + 1)}>
              Next
            </button>
          </nav>
        )}
      </div>
    </div>
  );
}

function TaskForm({ task, categories, onCancel, onSaved }: { task?: Task; categories: Category[]; onCancel: () => void; onSaved: () => void }) {
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  const [deadline, setDeadline] = useState(task ? (task.deadline ?? "") : dayFromToday(0));
  const today = dayFromToday(0);
  // An overdue task keeps its past date; a min would block saving unrelated edits.
  const minDeadline = task?.deadline && task.deadline < today ? undefined : today;

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const body: Partial<Task> = {
      title: String(f.get("title")).trim(),
      description: String(f.get("description")),
      category: f.get("category") ? Number(f.get("category")) : null,
      status: f.get("status") as Status,
      priority: Number(f.get("priority")) as Task["priority"],
      deadline: (f.get("deadline") as string) || null,
    };
    if (task) for (const k of Object.keys(body) as (keyof Task)[]) if ((body[k] ?? "") === (task[k] ?? "")) delete body[k];
    if (task && Object.keys(body).length === 0) return onCancel();

    setError("");
    setPending(true);
    try {
      await api(task ? `/api/tasks/${task.id}/` : "/api/tasks/", { method: task ? "PATCH" : "POST", body: JSON.stringify(body) });
      onSaved();
    } catch (err) {
      setError(message(err));
      if ((err as ApiError).status === 404) onSaved(); 
    } finally {
      setPending(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-2 rounded-xl border border-line p-3 text-sm">
      <label className="block">
        <span className="mb-1 block text-muted">Title</span>
        <input name="title" required maxLength={200} defaultValue={task?.title} className={field} />
      </label>
      <label className="block">
        <span className="mb-1 block text-muted">Description</span>
        <textarea name="description" rows={2} defaultValue={task?.description} className={field} />
      </label>
      <div className="grid grid-cols-2 gap-2">
        <label>
          <span className="mb-1 block text-muted">Status</span>
          <select name="status" defaultValue={task?.status ?? "todo"} className={field}>
            {Object.entries(STATUS).map(([v, l]) => (
              <option key={v} value={v}>{l}</option>
            ))}
          </select>
        </label>
        <label>
          <span className="mb-1 block text-muted">Priority</span>
          <select name="priority" defaultValue={task?.priority ?? 2} className={field}>
            {Object.entries(PRIORITY).map(([v, l]) => (
              <option key={v} value={v}>{l}</option>
            ))}
          </select>
        </label>
        <label>
          <span className="mb-1 block text-muted">Category</span>
          <select name="category" defaultValue={task?.category ?? ""} className={field}>
            <option value="">None</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
        </label>
        <div>
          <label>
            <span className="mb-1 block text-muted">Deadline</span>
            {/* Empty date inputs show the browser's dd/mm/yyyy mask; hide it until focused. */}
            <input
              name="deadline"
              type="date"
              min={minDeadline}
              value={deadline}
              onChange={(e) => setDeadline(e.target.value)}
              data-empty={!deadline}
              className={`${field} data-[empty=true]:not-focus:text-transparent`}
            />
          </label>
          <div className="mt-1 flex flex-wrap gap-1">
            {QUICK_DAYS.map(([label, n]) => (
              <button key={label} type="button" className="rounded-lg border border-line px-2 py-1 text-xs hover:bg-background" onClick={() => setDeadline(n === null ? "" : dayFromToday(n))}>
                {label}
              </button>
            ))}
          </div>
        </div>
      </div>
      {error && (
        <p role="alert" className="whitespace-pre-line text-danger">
          {error}
        </p>
      )}
      <div className="flex justify-end gap-2">
        <button type="button" className={button} onClick={onCancel}>
          Cancel
        </button>
        <button disabled={pending} className={primary}>
          {pending ? "Saving…" : task ? "Save" : "Create task"}
        </button>
      </div>
    </form>
  );
}
