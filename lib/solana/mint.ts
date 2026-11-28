import { supabaseServer } from "@/lib/supabase/server";

let cachedMint: string | null = null;

export async function getTestMint(): Promise<string> {
  if (cachedMint) return cachedMint;
  const db = supabaseServer();
  const { data } = await db
    .from("app_config")
    .select("value")
    .eq("key", "test_usdc_mint")
    .maybeSingle();
  if (!data?.value) {
    throw new Error("Test USDC mint not configured. Run scripts/create-test-mint.ts.");
  }
  cachedMint = data.value as string;
  return cachedMint;
}
