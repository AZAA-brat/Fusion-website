import Link from "next/link";
import AuthGuard from "./auth-guard";
import LogoutButton from "./logout-button";

export default function AppLayout({ children }: LayoutProps<"/">) {
  return (
    <>
      <header className="border-b border-line bg-surface">
        <nav className="mx-auto flex max-w-3xl items-center gap-1 px-4 py-3 text-sm">
          <Link href="/tasks" className="mr-auto text-lg font-semibold text-accent">
            fusion
          </Link>
          <Link href="/tasks" className="rounded-lg px-3 py-1.5 text-muted hover:text-foreground">
            Tasks
          </Link>
          <Link href="/progress" className="rounded-lg px-3 py-1.5 text-muted hover:text-foreground">
            Progress
          </Link>
          <LogoutButton />
        </nav>
      </header>
      <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-6">
        <div className="rounded-2xl border border-line bg-surface p-4 sm:p-6">
          <AuthGuard />
          {children}
        </div>
      </main>
    </>
  );
}
