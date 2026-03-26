import Link from "next/link";

import { appRoutes } from "@/lib/routes";

export function AppLogo() {
  return (
    <Link href={appRoutes.login} className="flex items-center gap-3">
      <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-cyan-400 text-sm font-bold text-slate-950">
        WP
      </div>
      <div>
        <p className="text-sm font-medium uppercase tracking-[0.32em] text-cyan-300">
          Workspace
        </p>
        <p className="text-lg font-semibold text-white">Portal</p>
      </div>
    </Link>
  );
}
