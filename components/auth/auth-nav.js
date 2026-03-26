"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { authRoutes } from "@/lib/routes";

export function AuthNav() {
  const pathname = usePathname();

  return (
    <nav className="flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.05] p-1 backdrop-blur">
      {authRoutes.map((route) => {
        const isActive = pathname === route.href;

        return (
          <Link
            key={route.href}
            href={route.href}
            className={`rounded-full px-4 py-2 text-sm font-medium transition ${
              isActive
                ? "bg-cyan-400 text-slate-950"
                : "text-slate-300 hover:bg-white/[0.06] hover:text-white"
            }`}
          >
            {route.label}
          </Link>
        );
      })}
    </nav>
  );
}
