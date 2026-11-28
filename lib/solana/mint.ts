import { supabaseServer } from "@/lib/supabase/server";
import type { Cluster } from "./cluster";

// Real USDC mint on mainnet-beta (Circle-issued).
const MAINNET_USDC = "EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v";

let cachedDevnetMint: string | null = null;

export async function getMintForCluster(cluster: Cluster): Promise<string> {
  if (cluster === "mainnet-beta") return MAINNET_USDC;
  if (cachedDevnetMint) return cachedDevnetMint;
  const db = supabaseServer();
  const { data } = await db
    .from("app_config")
    .select("value")
    .eq("key", "test_usdc_mint")
    .maybeSingle();
  if (!data?.value) {
    throw new Error("Test USDC mint not configured. Run scripts/create-test-mint.ts.");
  }
  cachedDevnetMint = data.value as string;
  return cachedDevnetMint;
}

// Legacy alias (devnet default) — kept for existing callers.
export async function getTestMint(): Promise<string> {
  return getMintForCluster("devnet");
}
