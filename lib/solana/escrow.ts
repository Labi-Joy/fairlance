import {
  Connection,
  Keypair,
  PublicKey,
  Transaction,
  SystemProgram,
  LAMPORTS_PER_SOL,
  sendAndConfirmTransaction,
} from "@solana/web3.js";
import {
  createTransferInstruction,
  getOrCreateAssociatedTokenAccount,
  getAssociatedTokenAddress,
  createAssociatedTokenAccountInstruction,
  mintTo,
} from "@solana/spl-token";
import { CLUSTERS, type Cluster } from "./cluster";

const USDC_DECIMALS = 6;

export function devnetConnection() {
  return new Connection(CLUSTERS.devnet.endpoint, "confirmed");
}

export function clusterConnection(cluster: Cluster) {
  return new Connection(CLUSTERS[cluster].endpoint, "confirmed");
}

export function toSmallest(amountUsdc: number) {
  return BigInt(Math.round(amountUsdc * 10 ** USDC_DECIMALS));
}

export function encodeSecret(secretKey: Uint8Array): string {
  return Buffer.from(secretKey).toString("base64");
}

export function decodeSecret(b64: string): Uint8Array {
  return Uint8Array.from(Buffer.from(b64, "base64"));
}

/**
 * Generate a new vault keypair for a milestone. Caller persists the secret in
 * milestone_vaults (service_role only).
 */
export function newVault() {
  const kp = Keypair.generate();
  return {
    pubkey: kp.publicKey.toBase58(),
    secret: encodeSecret(kp.secretKey),
  };
}

/**
 * Build an unsigned transaction the client wallet will sign to fund the vault
 * with USDC. Also lazily creates the vault's token account if needed.
 */
export async function buildFundTx(opts: {
  conn: Connection;
  payer: PublicKey;
  vaultOwner: PublicKey;
  mint: PublicKey;
  amount: bigint;
}): Promise<Transaction> {
  const { conn, payer, vaultOwner, mint, amount } = opts;
  const payerAta = await getAssociatedTokenAddress(mint, payer);
  const vaultAta = await getAssociatedTokenAddress(mint, vaultOwner);

  const tx = new Transaction();

  // Ensure vault ATA exists (payer funds the rent)
  const vaultAtaInfo = await conn.getAccountInfo(vaultAta);
  if (!vaultAtaInfo) {
    tx.add(
      createAssociatedTokenAccountInstruction(payer, vaultAta, vaultOwner, mint)
    );
  }

  // Also ensure payer ATA exists (should, if they've been minted test tokens)
  const payerAtaInfo = await conn.getAccountInfo(payerAta);
  if (!payerAtaInfo) {
    throw new Error("You don't have a USDC account yet. Hit the faucet first.");
  }

  tx.add(createTransferInstruction(payerAta, vaultAta, payer, amount));

  const { blockhash } = await conn.getLatestBlockhash();
  tx.recentBlockhash = blockhash;
  tx.feePayer = payer;
  return tx;
}

/**
 * Server-signed release: moves vault USDC to a recipient (freelancer on pass,
 * client on refund).
 */
export async function serverRelease(opts: {
  conn: Connection;
  vaultSecret: string;
  mint: PublicKey;
  recipient: PublicKey;
  amount: bigint;
  gasPayer: Keypair;
}): Promise<string> {
  const { conn, vaultSecret, mint, recipient, amount, gasPayer } = opts;
  const vault = Keypair.fromSecretKey(decodeSecret(vaultSecret));

  // Ensure recipient ATA exists (server pays rent via gasPayer)
  const recipientAta = await getOrCreateAssociatedTokenAccount(
    conn,
    gasPayer,
    mint,
    recipient
  );
  const vaultAta = await getAssociatedTokenAddress(mint, vault.publicKey);

  const tx = new Transaction().add(
    createTransferInstruction(vaultAta, recipientAta.address, vault.publicKey, amount)
  );
  tx.feePayer = gasPayer.publicKey;

  const sig = await sendAndConfirmTransaction(conn, tx, [gasPayer, vault], {
    commitment: "confirmed",
  });
  return sig;
}

/**
 * Mint test USDC to a user. Server mint authority signs.
 */
export async function mintTestUsdc(opts: {
  conn: Connection;
  mintAuth: Keypair;
  mint: PublicKey;
  recipient: PublicKey;
  amount: bigint;
}): Promise<string> {
  const { conn, mintAuth, mint, recipient, amount } = opts;
  const recipientAta = await getOrCreateAssociatedTokenAccount(
    conn,
    mintAuth,
    mint,
    recipient
  );
  const sig = await mintTo(
    conn,
    mintAuth,
    mint,
    recipientAta.address,
    mintAuth,
    amount
  );
  return sig;
}

export async function solBalance(conn: Connection, pubkey: PublicKey) {
  return (await conn.getBalance(pubkey)) / LAMPORTS_PER_SOL;
}
