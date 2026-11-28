/**
 * End-to-end fund test using the server keypair as both payer and recipient.
 * Proves the SPL transfer logic works against live devnet before the client
 * code is involved.
 *
 * Run: set -a && source .env.local && set +a && npx tsx scripts/test-fund.ts
 */

import {
  Connection,
  Keypair,
  PublicKey,
  Transaction,
  sendAndConfirmTransaction,
} from "@solana/web3.js";
import {
  createAssociatedTokenAccountInstruction,
  createTransferInstruction,
  getAssociatedTokenAddress,
} from "@solana/spl-token";
import { readFileSync } from "node:fs";
import { homedir } from "node:os";

const RPC = "https://api.devnet.solana.com";
const MINT = "FhYkW1ex1dKGRZWLeLpnaF1LPRaRCAnJUTmXj9iBFfRt";
const AMOUNT = BigInt(10_000_000); // 10 FUSDC

async function main() {
  const payer = Keypair.fromSecretKey(
    Uint8Array.from(JSON.parse(readFileSync(`${homedir()}/.config/solana/id.json`, "utf8")))
  );
  const conn = new Connection(RPC, "confirmed");
  const mint = new PublicKey(MINT);

  // Create a throwaway vault keypair (same as our server does)
  const vault = Keypair.generate();
  console.log("Vault:", vault.publicKey.toBase58());

  const payerAta = await getAssociatedTokenAddress(mint, payer.publicKey);
  const vaultAta = await getAssociatedTokenAddress(mint, vault.publicKey);

  const tx = new Transaction();
  tx.add(createAssociatedTokenAccountInstruction(payer.publicKey, vaultAta, vault.publicKey, mint));
  tx.add(createTransferInstruction(payerAta, vaultAta, payer.publicKey, AMOUNT));

  const { blockhash, lastValidBlockHeight } = await conn.getLatestBlockhash("confirmed");
  tx.recentBlockhash = blockhash;
  tx.lastValidBlockHeight = lastValidBlockHeight;
  tx.feePayer = payer.publicKey;

  const sig = await sendAndConfirmTransaction(conn, tx, [payer], {
    commitment: "confirmed",
    skipPreflight: true,
  });
  console.log("Tx:", sig);
  console.log("Explorer: https://explorer.solana.com/tx/" + sig + "?cluster=devnet");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
