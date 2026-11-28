import { NextResponse } from "next/server";
import { PublicKey } from "@solana/web3.js";
import { devnetConnection, mintTestUsdc, toSmallest } from "@/lib/solana/escrow";
import { serverKeypair } from "@/lib/solana/server-keypair";
import { getTestMint } from "@/lib/solana/mint";

export const runtime = "nodejs";

export async function POST(req: Request) {
  const { wallet } = (await req.json()) as { wallet: string };
  if (!wallet) return NextResponse.json({ error: "wallet required" }, { status: 400 });

  try {
    const mint = await getTestMint();
    const conn = devnetConnection();
    const sig = await mintTestUsdc({
      conn,
      mintAuth: serverKeypair(),
      mint: new PublicKey(mint),
      recipient: new PublicKey(wallet),
      amount: toSmallest(1000),
    });
    return NextResponse.json({ tx: sig, amount: 1000, mint });
  } catch (e) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "faucet failed" },
      { status: 500 }
    );
  }
}
