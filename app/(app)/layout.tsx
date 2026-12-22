import Link from "next/link";
import AuthGuard from "./auth-guard";
import Nav from "./nav";
import Logo from "../logo";

export default function AppLayout({ children }: LayoutProps<"/">) {
  return (
    <>
      <header className="border-b border-line bg-surface">
        <div className="mx-auto flex max-w-3xl items-center px-4 py-3 text-sm sm:h-[70px] sm:py-0">
          <Link href="/tasks" className="mx-auto flex items-center gap-2 text-lg font-semibold sm:-ml-15 sm:mr-auto">
            <Logo size={28} />
            Fusion
          </Link>
        </div>
      </header>
      <Nav />
      <main className="mx-auto w-full max-w-3xl flex-1 has-[[data-wide]]:max-w-none px-4 pt-6 pb-28 sm:pb-6">
        <div className="rounded-2xl border border-line bg-surface p-4 sm:p-6">
          <AuthGuard />
          {children}
        </div>
      </main>
    </>
  );
}
