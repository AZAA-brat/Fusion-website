"use client";

import { useCallback, useEffect, useId, useState } from "react";
import { api, type ApiError } from "@/lib/api";
import { allCategories, type Category } from "@/lib/categories";

const field = "w-full rounded-lg border border-line bg-background px-3 py-2 outline-none focus:border-accent";
const button = "shrink-0 rounded-lg border border-line px-3 py-1.5 text-sm hover:bg-background disabled:opacity-50";

function nameError(err: unknown) {
  const e = err as ApiError;
  if (e.status === 404) return "Category not found. It may have been deleted.";
  const name = (e.body as { name?: string[] } | undefined)?.name;
  return name ? name.join(" ") : e.message ?? "Something went wrong.";
}

export default function CategoriesPage() {
  const [categories, setCategories] = useState<Category[] | null>(null);
  const [loadError, setLoadError] = useState("");
  const [renaming, setRenaming] = useState<number | null>(null);
  const [notice, setNotice] = useState("");
  const onChanged = useCallback(() => {
    allCategories().then(
      (c) => {
        setCategories(c);
        setLoadError("");
      },
      (e: ApiError) => setLoadError(e.status === 0 ? `${e.message} Try again.` : e.message),
    );
  }, []);
  useEffect(onChanged, [onChanged]);

  async function remove(c: Category) {
    if (!confirm(`Delete category "${c.name}"? Its tasks are kept and will have no category.`)) return;
    setNotice("");
    try {
      await api(`/api/categories/${c.id}/`, { method: "DELETE" });
    } catch (e) {
      setNotice(nameError(e));
    }
    onChanged();
  }

  return (
    <div data-wide className="grid gap-6 text-sm lg:grid-cols-[22rem_minmax(0,1fr)] lg:items-start">
      <div className="pop-in space-y-4 rounded-xl border border-line p-4">
        <h1 className="text-xl font-semibold">Categories</h1>
        <NameForm
          submitLabel="Add"
          save={async (name) => {
            await api("/api/categories/", { method: "POST", body: JSON.stringify({ name }) });
            onChanged();
          }}
          onNotFound={() => onChanged()}
        />
      </div>

      <div className="pop-in space-y-3 rounded-xl border border-line p-4" style={{ animationDelay: "80ms" }}>
        {notice && (
          <p role="alert" className="text-danger">
            {notice}
          </p>
        )}
        {loadError ? (
          <div role="alert" className="space-y-2 text-danger">
            <p className="whitespace-pre-line">{loadError}</p>
            <button className={button} onClick={onChanged}>
              Retry
            </button>
          </div>
        ) : !categories ? (
          <p className="text-muted">Loading… The server may take up to a minute to wake up.</p>
        ) : categories.length === 0 ? (
          <p className="text-muted">No categories yet.</p>
        ) : (
          <ul className="divide-y divide-line">
            {categories.map((c, i) =>
              renaming === c.id ? (
                <li key={c.id} className="pop-in py-2" style={{ animationDelay: `${250 + Math.min(i, 10) * 50}ms` }}>
                  <NameForm
                    initial={c.name}
                    submitLabel="Save"
                    onCancel={() => setRenaming(null)}
                    save={async (name) => {
                      await api(`/api/categories/${c.id}/`, { method: "PATCH", body: JSON.stringify({ name }) });
                      setRenaming(null);
                      onChanged();
                    }}
                    onNotFound={() => {
                      setRenaming(null);
                      onChanged();
                    }}
                  />
                </li>
              ) : (
                <li key={c.id} className="pop-in flex items-center gap-2 py-2" style={{ animationDelay: `${250 + Math.min(i, 10) * 50}ms` }}>
                  <span className="min-w-0 flex-1 break-words">{c.name}</span>
                  <button className={button} onClick={() => setRenaming(c.id)}>
                    Rename
                  </button>
                  <button className={`${button} text-danger`} onClick={() => remove(c)}>
                    Delete
                  </button>
                </li>
              ),
            )}
          </ul>
        )}
      </div>
    </div>
  );
}

function NameForm({
  initial = "",
  submitLabel,
  save,
  onCancel,
  onNotFound,
}: {
  initial?: string;
  submitLabel: string;
  save: (name: string) => Promise<void>;
  onCancel?: () => void;
  onNotFound: () => void;
}) {
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  const errorId = useId();

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const formEl = e.currentTarget;
    const name = String(new FormData(formEl).get("name")).trim();
    if (initial && name === initial) return onCancel?.();
    setError("");
    setPending(true);
    try {
      await save(name);
      if (!initial) formEl.reset();
    } catch (err) {
      setError(nameError(err));
      if ((err as ApiError).status === 404) onNotFound();
    } finally {
      setPending(false);
    }
  }

  return (
    <form onSubmit={onSubmit}>
      <div className="flex gap-2">
        <label className="flex-1">
          <span className="sr-only">Category name</span>
          <input
            name="name"
            required
            maxLength={50}
            defaultValue={initial}
            placeholder="New category"
            aria-invalid={!!error}
            aria-describedby={error ? errorId : undefined}
            className={field}
          />
        </label>
        <button disabled={pending} className={button}>
          {pending ? "Saving…" : submitLabel}
        </button>
        {onCancel && (
          <button type="button" className={button} onClick={onCancel}>
            Cancel
          </button>
        )}
      </div>
      {error && (
        <p id={errorId} role="alert" className="mt-1 text-danger">
          {error}
        </p>
      )}
    </form>
  );
}
