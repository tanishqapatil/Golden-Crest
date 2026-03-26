import { redirect } from "next/navigation";

import { AuthForm } from "@/components/auth/auth-form";
import { signupAction } from "@/lib/auth/actions";
import { authFormContent } from "@/lib/mock-data";
import { appRoutes } from "@/lib/routes";
import { createClient } from "@/lib/supabase/server";

export const metadata = {
  title: "Sign Up | Workspace Portal",
};

export default async function SignupPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (user) {
    redirect(appRoutes.dashboard);
  }

  return <AuthForm action={signupAction} {...authFormContent.signup} />;
}
