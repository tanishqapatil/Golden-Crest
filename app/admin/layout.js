import Link from "next/link";

import { AppLogo } from "@/components/ui/app-logo";
import { appRoutes } from "@/lib/routes";

const adminNavItems = [
  { href: "#users", label: "Users" },
  { href: "#draws", label: "Draws" },
  { href: "#charities", label: "Charities" },
  { href: "#winners", label: "Winners" },
];

export default function AdminLayout({ children }) {
  return (
    <div className="mx-auto flex min-h-screen w-full max-w-7xl flex-col gap-6 px-6 py-8 lg:flex-row">
      <aside className="lg:sticky lg:top-8 lg:h-fit lg:w-72">
        <div className="rounded-[32px] border border-white/10 bg-slate-900/75 p-6 shadow-2xl shadow-slate-950/40 backdrop-blur">
          <AppLogo />
          <p className="mt-6 text-sm font-medium uppercase tracking-[0.35em] text-cyan-300">
            Admin Panel
          </p>
          <nav className="mt-6 flex flex-col gap-2">
            {adminNavItems.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="rounded-2xl border border-white/8 px-4 py-3 text-sm font-medium text-slate-200 transition hover:border-cyan-300/40 hover:bg-cyan-400/10 hover:text-white"
              >
                {item.label}
              </a>
            ))}
          </nav>

          <div className="mt-8 border-t border-white/10 pt-6">
            <Link
              href={appRoutes.dashboard}
              className="inline-flex rounded-2xl bg-cyan-400 px-4 py-3 text-sm font-semibold text-slate-950 transition hover:bg-cyan-300"
            >
              Back to Dashboard
            </Link>
          </div>
        </div>
      </aside>

      <main className="min-w-0 flex-1">{children}</main>
    </div>
  );
}
