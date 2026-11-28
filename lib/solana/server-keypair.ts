import { Keypair } from "@solana/web3.js";

/**
 * Load the server's Solana keypair from env. In dev/Vercel we store the
 * base64-encoded secret key in SOLANA_SERVER_KEYPAIR. Locally we fall back
 * to ~/.config/solana/id.json via a server-only import path.
 */
export function serverKeypair(): Keypair {
  const envB64 = process.env.SOLANA_SERVER_KEYPAIR;
  if (envB64) {
    const buf = Buffer.from(envB64, "base64");
    return Keypair.fromSecretKey(new Uint8Array(buf));
  }
  const envJson = process.env.SOLANA_SERVER_KEYPAIR_JSON;
  if (envJson) {
    return Keypair.fromSecretKey(Uint8Array.from(JSON.parse(envJson)));
  }
  throw new Error(
    "Missing SOLANA_SERVER_KEYPAIR env. Run `solana-keygen new` then set SOLANA_SERVER_KEYPAIR to the base64 of its secret."
  );
}
