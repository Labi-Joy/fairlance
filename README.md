# FairLance

Milestone escrow on Solana where an AI agent verifies deliverables and releases USDC automatically. Built for freelancers and students who can't afford to be ghosted.

## How it works

1. **Fund** — Client deposits USDC on Solana. Scope, deliverables, deadline and acceptance criteria are hashed into the escrow at creation.
2. **Build** — Freelancer ships a deliverable: a URL, a repo, a Figma, or a voice note.
3. **Verify** — An AI agent checks the delivered work against the signed acceptance criteria. The reasoning is stored off-chain with its hash committed on-chain.
4. **Paid** — If criteria pass, the agent signs the release and USDC lands in the freelancer's wallet.

## Stack

- **Solana** — settlement layer, USDC transfers, Anchor escrow program
- **Firecrawl** — scrapes delivered URLs and repos for verification plus scheduled contribution snapshots
- **ElevenLabs** — voice statement capture (STT) and verdict read-back (TTS) for disputes
- **Supabase** — off-chain job metadata, submissions, agent rulings
- **Next.js 16** — web app and API routes
- **Solana Mobile** — mobile wallet integration

## Run locally

```bash
npm install
cp .env.example .env.local   # fill in keys
npm run dev
```

Requires Node 22+.

## Deployment

Landing and app are a single Next.js project deployable to Vercel.
Anchor program lives in `programs/fairlance` and deploys to Solana devnet.

## Network

Devnet by default. The active cluster is shown in the top nav and users can toggle. Mainnet-beta is view-only for now.

## License

MIT
