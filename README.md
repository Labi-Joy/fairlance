# FairLance

> Milestone escrow on Solana where an AI agent verifies deliverables and releases USDC automatically. Built for freelancers and students who can't afford to be ghosted.

**Live demo:** https://fairlance-delta.vercel.app

Built for the [Dev3pack 2026 hackathon](https://hack.dev3pack.xyz).

---

## The problem

Three ways freelancers get burned on every platform:

1. **Scope creep.** A six-month job turns into a two-month death march because the client keeps adding "just one more thing" at 2am. You can't say no because they haven't paid you yet.
2. **Ghost + revoke.** You wake up removed from the repo, kicked out of Slack, and locked out of Figma. The client has your code and your time. You have a `you have been removed as a collaborator` notification.
3. **The student tax.** Many freelancers are students. Timezone overwork while carrying 18 units plus a client who ghosts = devastating. Dev3pack is a student hackathon. This problem is personal.

## The product

Lock the scope. Lock the money. Let an AI agent verify the work.

1. **Fund.** Client posts a job with a plain-English acceptance criteria list, picks an amount, and funds it with USDC on Solana. Scope + criteria get hashed and stored on-chain.
2. **Build.** Freelancer gets the job link, does the work, submits a URL (deployed site, repo, Figma, voice note).
3. **Verify.** Firecrawl scrapes the deliverable. An AI agent compares the content against the criteria. Verdict + reasoning get stored off-chain with a hash committed on-chain.
4. **Paid.** If the agent passes it, USDC releases to the freelancer's wallet automatically. If the client goes silent after a submission, funds auto-release anyway.

The freelancer **never needs the client's cooperation** to get paid for work already done.

---

## Stack & sponsor usage

Every sponsor doing real work in the product:

| Sponsor | Role |
|---|---|
| **Solana** | Settlement layer. All escrow transfers happen on devnet (mainnet-beta ready). |
| **Firecrawl** | Scrapes delivered URLs / repos / Figmas to produce the content the agent verifies against. Also powers the lockout-protection snapshot pattern (future phase). |
| **ElevenLabs** | Voice statements (STT) for submissions and disputes; verdict read-back (TTS) in the dispute flow. |
| **Supabase** | Jobs, milestones, submissions, rulings, vault keypairs, transaction attempt log. RLS on vault secrets. |
| **Solana Mobile** | PWA-first UX; works end-to-end in Phantom/Solflare on a phone. |

### Also under the hood

- **Next.js 16** (App Router, Turbopack) — one project serves landing + app + API routes
- **@solana/web3.js v1 + @solana/spl-token** — custom escrow using an SPL Token vault owned by a server-custodied keypair (per milestone)
- **Tailwind v4 + shadcn + Kokonut UI + Fontshare (Clash Display + Satoshi)** — the UI system

---

## How it works technically

### Escrow model

Each **milestone** gets its own vault:

1. Server generates a fresh Solana `Keypair`. Public key becomes the vault address, secret key is persisted in `milestone_vaults` (Supabase, RLS so only service role reads it).
2. An associated token account (ATA) for the test-USDC mint is lazily created at that vault address.
3. **Fund tx is built client-side** with a fresh blockhash moments before the user signs, so Phantom popups don't fail with "Blockhash not found."
4. On agent **verdict=pass**, `/api/milestone/[id]/release` loads the vault secret, signs an SPL Transfer from the vault ATA to the freelancer's ATA, and broadcasts.
5. On **client silence past the auto-release window**, the same release instruction fires without the client's cooperation.
6. On **deadline passing with no submission**, `refund` instruction returns funds to the client.

Every on-chain attempt (fund, release, refund, mint) is logged to `tx_attempts` with status `pending | success | failed`.

### Agent verification

`/api/submit` is the hot path:

1. Firecrawl `/scrape` pulls the delivered URL's markdown.
2. The LLM (Claude Haiku 4.5) gets the signed acceptance criteria + scraped content and returns a structured ruling:
   ```json
   {
     "verdict": "pass" | "fail" | "needs_human",
     "reasoning": "...",
     "criteria_results": [{ "criterion": "...", "passed": true, "note": "..." }]
   }
   ```
3. Ruling is persisted. Its canonical hash is stored for later on-chain commit.
4. If `pass`, the release instruction fires immediately.

If `ANTHROPIC_API_KEY` is unset, the agent falls back to a deterministic keyword-match heuristic so the demo flow stays testable.

### Network toggle

Top nav pills: **Devnet** (active) / **Mainnet** (view-only during the hackathon). The active cluster drives the RPC endpoint via a React context + `ConnectionProvider`.

---

## Local run

Requires Node 22+.

```bash
git clone https://github.com/Labi-Joy/fairlance
cd fairlance
npm install --legacy-peer-deps

cp .env.example .env.local
# Fill in: Supabase, Firecrawl, ElevenLabs, Solana server keypair

npm run dev
```

### One-time setup

1. Create a Supabase project, run the three migrations in `supabase/migrations/` in order.
2. Generate a Solana keypair (`solana-keygen new`) and airdrop devnet SOL to it.
3. Create the test USDC mint: `npx tsx scripts/create-test-mint.ts`
4. Base64-encode your keypair and set it as `SOLANA_SERVER_KEYPAIR`.

---

## Devnet addresses

| Thing | Address |
|---|---|
| Server keypair (gas payer + mint authority) | `Gtu7XigEgvF1e8gJ7fYpLWcRyRG9zdYtcB1VWvbmhdzv` |
| Test USDC mint (FUSDC) | `FhYkW1ex1dKGRZWLeLpnaF1LPRaRCAnJUTmXj9iBFfRt` |
| Explorer | https://explorer.solana.com/?cluster=devnet |

Hit the **faucet** button on the dashboard to mint yourself 1,000 FUSDC for testing.

---

## Hackathon tracks targeted

- **Best App Overall on Solana** — real consumer product solving a universal pain point
- **Best Agentic App on Solana** — the AI does real on-chain work (verifies and triggers USDC release), not just chat
- **Dev3pack Nigeria Local Track** — freelancer-ghosting is a daily reality for African devs on US/EU contracts
- **Pollar Payments** — USDC rails for milestone payouts
- **ElevenLabs** — voice-based dispute flow
- **Firecrawl** — content verification layer
- **Supabase + Solana Mobile** — infrastructure and mobile-first UX

---

## What's shipped vs future work

**Shipped (demo-ready):**
- End-to-end fund → submit → verify → auto-release on devnet
- Three-track safety net (scope hash on-chain, silence auto-release, timeout refund)
- Transaction attempt log
- Mobile responsive
- Network toggle
- Test USDC faucet

**Explicit future work (not hackathon scope):**
- Native Anchor program re-implementation (currently server-custodied escrow via web3.js)
- Mainnet-beta migration (USDC instead of FUSDC)
- Scheduled Firecrawl snapshots for lockout protection (contribution hashes committed on-chain)
- Scope amendment flow with rush-premium pricing
- Full voice dispute (ElevenLabs STT in, TTS verdict read-back)
- Solana Mobile deep links (MWA)

---

## License

MIT
