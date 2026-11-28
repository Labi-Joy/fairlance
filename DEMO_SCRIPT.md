# FairLance demo video — voice-over script

**You record:** your screen while clicking through https://fairlance-delta.vercel.app
**You read:** the lines below in order
**Target length:** ~1:45 total. Pace: ~2 words/sec, pause between sections.

Record with OBS / QuickTime / Loom. Keep Phantom unlocked on devnet so you don't have to pause for the wallet.

---

## Section 1 — Hook (0:00–0:12)

**Say:**
> "Every freelancer has a story. The client who pushed you twice as fast.
> The one who ghosted you after you shipped. The one who removed you
> from the repo at 3am. If you're a student juggling coursework on top,
> it's worse."

**Show:** Landing page hero. Scroll slowly through the pain-points section as you speak.

---

## Section 2 — Pitch (0:12–0:22)

**Say:**
> "FairLance is milestone escrow on Solana. Clients lock the scope and the
> USDC on-chain. An AI agent verifies the work. Funds release automatically.
> The freelancer never needs the client's cooperation to get paid."

**Show:** Scroll through the "how it works" section + sponsors strip.

---

## Section 3 — Open the app (0:22–0:30)

**Say:**
> "Here's the live product. First I'll grab test USDC from the devnet faucet."

**Show:**
- Click "Open app" in nav
- You land on `/app`, wallet already connected (pre-connect before recording)
- Click "Get 1,000 test USDC" button → green tick confirmation

---

## Section 4 — Post a job (0:30–0:50)

**Say:**
> "I'll post a job as a client. Title: landing page build. I paste the
> freelancer's wallet, write plain-English acceptance criteria, set the
> amount and deadline. Then create."

**Show:**
- Click "+ Post a job"
- Fill in:
  - Title: `Landing page redesign`
  - Freelancer wallet: paste any valid Solana address (use a second Phantom wallet you control for a clean demo)
  - Criteria: paste 3-4 lines like:
    ```
    - Live URL returns 200
    - Contains Hero, Features, Pricing sections
    - Lighthouse perf score >= 85
    ```
  - Amount: `250`
  - Deadline: any future datetime
- Click "Create and continue"

---

## Section 5 — Fund the milestone (0:50–1:08)

**Say:**
> "Now I fund the milestone. My wallet signs a USDC transfer to a vault
> address on Solana devnet. On-chain in seconds. Here's the real
> transaction on the explorer."

**Show:**
- Click "Fund now" on the yellow card
- Phantom popup → Approve
- Green "Milestone funded" card renders
- Click the explorer link (opens new tab, briefly show, come back)

---

## Section 6 — Submit as freelancer (1:08–1:22)

**Say:**
> "Now I switch to the freelancer side. They open the job link, submit a
> deliverable URL. The agent scrapes it with Firecrawl and checks every
> criterion."

**Show:**
- Either open the job URL in a second browser profile where you've connected the freelancer wallet, OR stay in the same browser (both roles are visible to you anyway)
- Paste any URL (try `https://fairlance-delta.vercel.app` itself — recursive but demo-safe)
- Click "Submit for verification"
- Watch the green "Verified. Ready to release." card appear with checkmarks

---

## Section 7 — Released (1:22–1:35)

**Say:**
> "The agent passed it. USDC auto-released to the freelancer's wallet. No
> chasing. No DMs. Here's the released status and the transaction."

**Show:**
- Verdict card is visible with checkmarks
- Scroll down to show "Released" state
- Optionally: switch to Phantom to show the USDC balance change

---

## Section 8 — Close (1:35–1:45)

**Say:**
> "FairLance. Devnet today, mainnet-beta wired. Open source on GitHub.
> Get paid for the work you already did."

**Show:**
- Click the Mainnet toggle to show it works (banner appears)
- Flip back to Devnet
- End on the landing page or the hero section

---

## Recording tips

- **Pre-connect Phantom** before you hit record so no wallet-unlock delay
- **Pre-fund** your client wallet (hit the faucet once before recording so you don't waste demo time)
- **Pre-mint** a second wallet for the freelancer role if doing side-by-side
- **Browser:** hide bookmarks, use incognito for clean chrome, close unused tabs
- **Mic:** record in a quiet room, phone in notes mode is fine, aim for clarity not studio quality
- **Multiple takes:** record 2-3 and pick the best. ffmpeg can trim precisely after.

## Merging audio + video

Once you have your voice recording (any format) and your screen recording, send both to me and I'll run:

```bash
ffmpeg -i screen.mp4 -i voice.wav -map 0:v -map 1:a -c:v copy -c:a aac -shortest final.mp4
```

Or you can run it yourself.
