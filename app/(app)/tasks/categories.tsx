"use client";

import { useId, useState } from "react";
import { api, type ApiError } from "@/lib/api";

export type Category = { id: number; name: string };

const field = "w-full rounded-lg border border-line bg-background px-3 py-2 outline-none focus:border-accent";
const button = "shrink-0 rounded-lg border border-line px-3 py-1.5 text-sm hover:bg-background disabled:opacity-50";

// Show the server's messages for `name` (e.g. "Category already exists"), else the general message.
function nameError(err: unknown) {
  const e = err as ApiError;
  if (e.status === 404) return "Category not found. It may have been deleted.";
  const name = (e.body as { name?: string[] } | undefined)?.name;
  return name ? name.join(" ") : e.message ?? "Something went wrong.";
}

// onChanged(deletedId?): parent reloads categories, and tasks when one was deleted.
export default function Categories({ categories, onChanged }: { categories: Category[]; onChanged: (deletedId?: number) => void }) {
  const [renaming, setRenaming] = useState<number | null>(null);
  const [notice, setNotice] = useState("");

  async function remove(c: Category) {
    if (!confirm(`Delete category "${c.name}"? Its tasks are kept and will have no category.`)) return;
    setNotice("");
    try {
      await api(`/api/categories/${c.id}/`, { method: "DELETE" });
    } catch (e) {
      setNotice(nameError(e));
    }
    onChanged(c.id);
  }

  return (
    <details className="rounded-xl border border-line p-3 text-sm">
      <summary className="cursor-pointer font-medium">Categories ({categories.length})</summary>
      <div className="mt-3 space-y-3">
        <NameForm
          submitLabel="Add"
          save={async (name) => {
            await api("/api/categories/", { method: "POST", body: JSON.stringify({ name }) });
            onChanged();
          }}
          onNotFound={() => onChanged()}
        />
        {notice && (
          <p role="alert" className="text-danger">
            {notice}
          </p>
        )}
        {categories.length === 0 ? (
          <p className="text-muted">No categories yet.</p>
        ) : (
          <ul className="divide-y divide-line">
            {categories.map((c) =>
              renaming === c.id ? (
                <li key={c.id} className="py-2">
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
                <li key={c.id} className="flex items-center gap-2 py-2">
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
    </details>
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
