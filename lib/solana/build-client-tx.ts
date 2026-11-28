import {
  Connection,
  PublicKey,
  Transaction,
} from "@solana/web3.js";
import {
  createTransferInstruction,
  getAssociatedTokenAddress,
  createAssociatedTokenAccountInstruction,
} from "@solana/spl-token";

/**
 * Client-side tx builder. Fetches a fresh blockhash moments before signing,
 * so the ~90s validity window starts at signature time (not at server render).
 * This avoids the "Blockhash not found" error that happens when the server
 * builds the tx and the user takes a while to click Sign.
 */
export async function buildFundTxClient(opts: {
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

  const vaultAtaInfo = await conn.getAccountInfo(vaultAta);
  if (!vaultAtaInfo) {
    tx.add(
      createAssociatedTokenAccountInstruction(payer, vaultAta, vaultOwner, mint)
    );
  }

  const payerAtaInfo = await conn.getAccountInfo(payerAta);
  if (!payerAtaInfo) {
    throw new Error(
      "No USDC account for this wallet. Hit the faucet on the dashboard first."
    );
  }

  tx.add(createTransferInstruction(payerAta, vaultAta, payer, amount));

  const { blockhash, lastValidBlockHeight } = await conn.getLatestBlockhash("confirmed");
  tx.recentBlockhash = blockhash;
  tx.lastValidBlockHeight = lastValidBlockHeight;
  tx.feePayer = payer;
  return tx;
}

export function toSmallest(amountUsdc: number, decimals = 6) {
  return BigInt(Math.round(amountUsdc * 10 ** decimals));
}
