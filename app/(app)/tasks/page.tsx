"use client";

import { useEffect, useState } from "react";
import { api, type ApiError } from "@/lib/api";
import Categories, { type Category } from "./categories";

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

function message(err: unknown) {
  const e = err as ApiError;
  return e.status === 404 ? "Task not found. It may have been deleted." : e.message ?? "Something went wrong.";
}

// Dropdowns need every category, so follow `next` until it is null.
async function allCategories() {
  const all: Category[] = [];
  let path: string | null = "/api/categories/";
  while (path) {
    const page: Page<Category> = await api(path);
    all.push(...page.results);
    path = page.next && new URL(page.next).pathname + new URL(page.next).search;
  }
  return all;
}

export default function TasksPage() {
  const [filters, setFilters] = useState(NO_FILTERS);
  const [page, setPage] = useState(1);
  const [data, setData] = useState<Page<Task> | null>(null);
  const [notice, setNotice] = useState("");
  const [reloads, setReloads] = useState(0);
  const query = String(new URLSearchParams(Object.entries({ ...filters, page: String(page) }).filter(([, v]) => v)));
  const key = `${query}#${reloads}`;
  // Which request finished last; loading/error are derived from it instead of set inside the effect.
  const [result, setResult] = useState({ key: "", error: "" });
  const loading = result.key !== key;
  const error = loading ? "" : result.error;
  const [categories, setCategories] = useState<Category[]>([]);
  const [editing, setEditing] = useState<Task | "new" | null>(null);

  const loadCategories = () => allCategories().then(setCategories, (e) => setNotice(`Categories didn't load: ${message(e)}`));
  useEffect(() => {
    loadCategories();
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
        // Deleting the last task on the last page leaves `page` past the end; DRF answers 404.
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
    <div className="space-y-4">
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

      <Categories
        categories={categories}
        onChanged={(deletedId) => {
          loadCategories();
          if (deletedId === undefined) return;
          if (filters.category === String(deletedId)) setFilter("category", "");
          setReloads((n) => n + 1); // its tasks now show no category
        }}
      />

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

      <div className="grid grid-cols-2 gap-2 text-sm sm:grid-cols-4">
        <Select label="Status" value={filters.status} onChange={(v) => setFilter("status", v)}>
          <option value="">Any status</option>
          {Object.entries(STATUS).map(([v, l]) => (
            <option key={v} value={v}>{l}</option>
          ))}
        </Select>
        <Select label="Priority" value={filters.priority} onChange={(v) => setFilter("priority", v)}>
          <option value="">Any priority</option>
          {Object.entries(PRIORITY).map(([v, l]) => (
            <option key={v} value={v}>{l}</option>
          ))}
        </Select>
        <Select label="Category" value={filters.category} onChange={(v) => setFilter("category", v)}>
          <option value="">Any category</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>{c.name}</option>
          ))}
        </Select>
        <Select label="Sort" value={filters.ordering} onChange={(v) => setFilter("ordering", v)}>
          <option value="">Default order</option>
          <option value="deadline">Deadline, soonest</option>
          <option value="-deadline">Deadline, latest</option>
          <option value="-priority">Priority, high first</option>
          <option value="priority">Priority, low first</option>
          <option value="-created_at">Newest</option>
          <option value="created_at">Oldest</option>
        </Select>
        <label className="col-span-2 flex items-center gap-2 sm:col-span-4">
          <input
            type="checkbox"
            checked={filters.overdue === "true"}
            onChange={(e) => setFilter("overdue", e.target.checked ? "true" : "")}
          />
          Only overdue
        </label>
      </div>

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
          {data.results.map((t) =>
            editing !== "new" && editing?.id === t.id ? (
              <li key={t.id} className="py-3">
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
              <li key={t.id} className="flex items-start gap-3 py-3">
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
                    {/* deadline is a plain date: shown as-is, never through Date/timezones */}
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
  );
}

function Select({ label, value, onChange, children }: { label: string; value: string; onChange: (v: string) => void; children: React.ReactNode }) {
  return (
    <label>
      <span className="sr-only">{label}</span>
      <select value={value} onChange={(e) => onChange(e.target.value)} className={field}>
        {children}
      </select>
    </label>
  );
}

function TaskForm({ task, categories, onCancel, onSaved }: { task?: Task; categories: Category[]; onCancel: () => void; onSaved: () => void }) {
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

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
    // PATCH sends only changed fields: an unchanged past deadline would otherwise give 400.
    if (task) for (const k of Object.keys(body) as (keyof Task)[]) if ((body[k] ?? "") === (task[k] ?? "")) delete body[k];
    if (task && Object.keys(body).length === 0) return onCancel();

    setError("");
    setPending(true);
    try {
      await api(task ? `/api/tasks/${task.id}/` : "/api/tasks/", { method: task ? "PATCH" : "POST", body: JSON.stringify(body) });
      onSaved();
    } catch (err) {
      setError(message(err));
      if ((err as ApiError).status === 404) onSaved(); // gone: back to the refreshed list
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
        <label>
          <span className="mb-1 block text-muted">Deadline</span>
          <input name="deadline" type="date" defaultValue={task?.deadline ?? ""} className={field} />
        </label>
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
