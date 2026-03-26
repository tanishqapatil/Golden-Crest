import { createAdminClient } from "@/lib/supabase/admin";

export async function updateProfileSubscription(
  lookupValue,
  values,
  options = {},
) {
  const { lookupColumn = "id" } = options;
  const supabase = createAdminClient();

  const { error } = await supabase
    .from("profiles")
    .update(values)
    .eq(lookupColumn, lookupValue);

  if (error) {
    throw new Error(error.message);
  }
}
