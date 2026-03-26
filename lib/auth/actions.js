"use server";

import { redirect } from "next/navigation";

import { sendWelcomeEmail } from "@/lib/email";
import { appRoutes } from "@/lib/routes";
import { createClient } from "@/lib/supabase/server";

function getValue(formData, key) {
  const value = formData.get(key);
  return typeof value === "string" ? value.trim() : "";
}

function getSafeValues(formData, keys) {
  return keys.reduce((values, key) => {
    values[key] = getValue(formData, key);
    return values;
  }, {});
}

export async function loginAction(_previousState, formData) {
  const values = getSafeValues(formData, ["email"]);
  const email = values.email;
  const password = getValue(formData, "password");

  if (!email || !password) {
    return {
      error: "Email and password are required.",
      success: "",
      values,
    };
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error) {
    return {
      error: error.message,
      success: "",
      values,
    };
  }

  redirect(appRoutes.dashboard);
}

export async function signupAction(_previousState, formData) {
  const values = getSafeValues(formData, ["full_name", "email"]);
  const fullName = values.full_name;
  const email = values.email;
  const password = getValue(formData, "password");

  if (!fullName || !email || !password) {
    return {
      error: "Full name, email, and password are required.",
      success: "",
      values,
    };
  }

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: {
        full_name: fullName,
      },
    },
  });

  if (error) {
    return {
      error: error.message,
      success: "",
      values,
    };
  }

  const user = data.user;

  if (!user) {
    return {
      error: "Your account could not be created. Please try again.",
      success: "",
      values,
    };
  }

  const { error: profileError } = await supabase.from("profiles").insert({
    id: user.id,
    full_name: fullName,
    email,
    created_at: new Date().toISOString(),
  });

  if (profileError) {
    return {
      error: profileError.message,
      success: "",
      values,
    };
  }

  try {
    await sendWelcomeEmail({
      email,
      fullName,
    });
  } catch (error) {
    console.error("Unable to send welcome email", error);
  }

  if (data.session) {
    redirect(appRoutes.dashboard);
  }

  return {
    error: "",
    success: "Account created. Check your email to confirm your signup.",
    values: {},
  };
}

export async function logoutAction() {
  const supabase = await createClient();

  await supabase.auth.signOut();
  redirect(appRoutes.login);
}
