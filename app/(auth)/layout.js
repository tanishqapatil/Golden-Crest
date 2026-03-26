import { AppLogo } from "@/components/ui/app-logo";
import { AuthNav } from "@/components/auth/auth-nav";

export default function AuthLayout({ children }) {
  return (
    <div className="min-h-screen">
      <header className="mx-auto flex w-full max-w-6xl items-center justify-between px-6 py-6">
        <AppLogo />
        <AuthNav />
      </header>
      <main className="mx-auto flex w-full max-w-6xl flex-1 items-center px-6 pb-10">
        {children}
      </main>
    </div>
  );
}
