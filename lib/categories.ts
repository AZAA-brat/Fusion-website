import { api } from "./api";

export type Category = { id: number; name: string };
type Page<T> = { next: string | null; results: T[] };

// Dropdowns and the categories page need every category, so follow `next` until it is null.
export async function allCategories() {
  const all: Category[] = [];
  let path: string | null = "/api/categories/";
  while (path) {
    const page: Page<Category> = await api(path);
    all.push(...page.results);
    path = page.next && new URL(page.next).pathname + new URL(page.next).search;
  }
  return all;
}
