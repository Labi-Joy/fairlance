import { NextResponse } from "next/server";
import {
  LAMPORTS_PER_SOL,
  PublicKey,
  SystemProgram,
  Transaction,
  sendAndConfirmTransaction,
} from "@solana/web3.js";
import { devnetConnection, mintTestUsdc, toSmallest } from "@/lib/solana/escrow";
import { serverKeypair } from "@/lib/solana/server-keypair";
import { getTestMint } from "@/lib/solana/mint";

export const runtime = "nodejs";

const SOL_TOPUP = 0.05; // enough for many fund + submit transactions

export async function POST(req: Request) {
  const { wallet } = (await req.json()) as { wallet: string };
  if (!wallet) return NextResponse.json({ error: "wallet required" }, { status: 400 });

  try {
    const mint = await getTestMint();
    const conn = devnetConnection();
    const recipient = new PublicKey(wallet);
    const payer = serverKeypair();

    // 1. If the recipient has <0.01 SOL, send them a small top-up for fees
    let solTx: string | null = null;
    const balance = await conn.getBalance(recipient);
    if (balance < 0.01 * LAMPORTS_PER_SOL) {
      const tx = new Transaction().add(
        SystemProgram.transfer({
          fromPubkey: payer.publicKey,
          toPubkey: recipient,
          lamports: Math.floor(SOL_TOPUP * LAMPORTS_PER_SOL),
        })
      );
      solTx = await sendAndConfirmTransaction(conn, tx, [payer], { commitment: "confirmed" });
    }

    // 2. Mint 1000 test USDC
    const sig = await mintTestUsdc({
      conn,
      mintAuth: payer,
      mint: new PublicKey(mint),
      recipient,
      amount: toSmallest(1000),
    });

    return NextResponse.json({ tx: sig, solTx, amount: 1000, mint });
  } catch (e) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "faucet failed" },
      { status: 500 }
    );
  }
}
