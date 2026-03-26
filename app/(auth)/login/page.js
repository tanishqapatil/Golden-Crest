import { redirect } from "next/navigation";

import { AuthForm } from "@/components/auth/auth-form";
import { loginAction } from "@/lib/auth/actions";
import { authFormContent } from "@/lib/mock-data";
import { appRoutes } from "@/lib/routes";
import { createClient } from "@/lib/supabase/server";

export const metadata = {
  title: "Login | Workspace Portal",
};

export default async function LoginPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (user) {
    redirect(appRoutes.dashboard);
  }

  return <AuthForm action={loginAction} {...authFormContent.login} />;
}
