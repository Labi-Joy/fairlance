/**
 * One-shot script: creates a devnet test token mint owned by a server keypair,
 * writes the mint address to app_config, and records a reference for the UI.
 *
 * Run with: npx tsx scripts/create-test-mint.ts
 */

import { Connection, Keypair, LAMPORTS_PER_SOL } from "@solana/web3.js";
import { createMint } from "@solana/spl-token";
import { readFileSync } from "node:fs";
import { homedir } from "node:os";
import { createClient } from "@supabase/supabase-js";
import "dotenv/config";

const RPC = "https://api.devnet.solana.com";
const DECIMALS = 6;

async function main() {
  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    { auth: { persistSession: false } }
  );

  // Load local Solana keypair (the server mint authority)
  const secret = JSON.parse(
    readFileSync(`${homedir()}/.config/solana/id.json`, "utf8")
  );
  const payer = Keypair.fromSecretKey(Uint8Array.from(secret));

  const conn = new Connection(RPC, "confirmed");
  const bal = await conn.getBalance(payer.publicKey);
  console.log(`Payer: ${payer.publicKey.toBase58()} (${bal / LAMPORTS_PER_SOL} SOL)`);
  if (bal < 0.1 * LAMPORTS_PER_SOL) {
    throw new Error("Payer needs at least 0.1 SOL. Hit the faucet.");
  }

  // Check if mint already exists in config
  const { data: existing } = await supabase
    .from("app_config")
    .select("value")
    .eq("key", "test_usdc_mint")
    .maybeSingle();

  if (existing?.value) {
    console.log(`Mint already exists: ${existing.value}`);
    return;
  }

  // Mint authority = payer (so server can mint test tokens on demand)
  const mint = await createMint(
    conn,
    payer,
    payer.publicKey,
    payer.publicKey,
    DECIMALS
  );
  console.log(`Created mint: ${mint.toBase58()}`);

  await supabase.from("app_config").insert({
    key: "test_usdc_mint",
    value: mint.toBase58(),
  });
  await supabase.from("app_config").insert({
    key: "mint_authority_pubkey",
    value: payer.publicKey.toBase58(),
  });
  console.log("Wrote to app_config");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
