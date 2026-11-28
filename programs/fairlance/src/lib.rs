use anchor_lang::prelude::*;
use anchor_spl::{
    associated_token::AssociatedToken,
    token::{self, Mint, Token, TokenAccount, Transfer},
};

declare_id!("Fair1anceEscr0wProgram11111111111111111111");

#[program]
pub mod fairlance {
    use super::*;

    /// Open an escrow. Client funds a milestone in USDC.
    /// Scope hash commits scope + acceptance criteria + deadline to the chain.
    pub fn create_escrow(
        ctx: Context<CreateEscrow>,
        milestone_id: [u8; 32],
        amount: u64,
        scope_hash: [u8; 32],
        deadline_ts: i64,
        auto_release_after_silence_secs: i64,
    ) -> Result<()> {
        let e = &mut ctx.accounts.escrow;
        e.client = ctx.accounts.client.key();
        e.freelancer = ctx.accounts.freelancer.key();
        e.mint = ctx.accounts.mint.key();
        e.vault = ctx.accounts.vault.key();
        e.amount = amount;
        e.milestone_id = milestone_id;
        e.scope_hash = scope_hash;
        e.deadline_ts = deadline_ts;
        e.auto_release_after_silence_secs = auto_release_after_silence_secs;
        e.submitted_at = 0;
        e.status = EscrowStatus::Funded as u8;
        e.bump = ctx.bumps.escrow;

        // Transfer USDC from client to escrow vault
        let cpi_accounts = Transfer {
            from: ctx.accounts.client_token_account.to_account_info(),
            to: ctx.accounts.vault.to_account_info(),
            authority: ctx.accounts.client.to_account_info(),
        };
        token::transfer(
            CpiContext::new(ctx.accounts.token_program.to_account_info(), cpi_accounts),
            amount,
        )?;

        emit!(EscrowCreated {
            escrow: e.key(),
            client: e.client,
            freelancer: e.freelancer,
            amount,
        });

        Ok(())
    }

    /// Freelancer marks a submission. Starts the silence auto-release clock.
    pub fn submit_deliverable(
        ctx: Context<SubmitDeliverable>,
        submission_hash: [u8; 32],
    ) -> Result<()> {
        let e = &mut ctx.accounts.escrow;
        require!(e.status == EscrowStatus::Funded as u8, EscrowError::WrongState);
        require_keys_eq!(ctx.accounts.freelancer.key(), e.freelancer, EscrowError::NotFreelancer);

        e.status = EscrowStatus::Submitted as u8;
        e.submitted_at = Clock::get()?.unix_timestamp;
        e.submission_hash = submission_hash;

        emit!(SubmissionMade {
            escrow: e.key(),
            submission_hash,
            at: e.submitted_at,
        });

        Ok(())
    }

    /// Agent (or client) releases funds to freelancer once verification passes.
    /// Called by the agent authority baked into the PDA signer path.
    pub fn release(ctx: Context<Release>, ruling_hash: [u8; 32]) -> Result<()> {
        let e = &ctx.accounts.escrow;
        require!(
            e.status == EscrowStatus::Submitted as u8 || e.status == EscrowStatus::Funded as u8,
            EscrowError::WrongState
        );

        // Only client or the agent program authority can release.
        let signer = ctx.accounts.authority.key();
        require!(
            signer == e.client || signer == agent_authority(),
            EscrowError::Unauthorized
        );

        transfer_from_vault(
            &ctx.accounts.vault,
            &ctx.accounts.freelancer_token_account,
            &ctx.accounts.escrow,
            &ctx.accounts.token_program,
            e.amount,
        )?;

        let e_mut = &mut ctx.accounts.escrow;
        e_mut.status = EscrowStatus::Released as u8;
        e_mut.ruling_hash = ruling_hash;

        emit!(EscrowReleased {
            escrow: e_mut.key(),
            ruling_hash,
        });

        Ok(())
    }

    /// If the client goes silent for N seconds after submission, anyone can
    /// trigger an auto-release to the freelancer. This is the "you can't ghost
    /// them unpaid" guarantee.
    pub fn auto_release_on_silence(ctx: Context<AutoRelease>) -> Result<()> {
        let e = &ctx.accounts.escrow;
        require!(e.status == EscrowStatus::Submitted as u8, EscrowError::WrongState);
        let now = Clock::get()?.unix_timestamp;
        require!(
            now >= e.submitted_at + e.auto_release_after_silence_secs,
            EscrowError::SilenceWindowNotPassed
        );

        transfer_from_vault(
            &ctx.accounts.vault,
            &ctx.accounts.freelancer_token_account,
            &ctx.accounts.escrow,
            &ctx.accounts.token_program,
            e.amount,
        )?;

        let e_mut = &mut ctx.accounts.escrow;
        e_mut.status = EscrowStatus::Released as u8;

        emit!(AutoReleased { escrow: e_mut.key(), at: now });

        Ok(())
    }

    /// If deadline passes with no submission, client can refund.
    pub fn refund_on_timeout(ctx: Context<Refund>) -> Result<()> {
        let e = &ctx.accounts.escrow;
        require!(e.status == EscrowStatus::Funded as u8, EscrowError::WrongState);
        let now = Clock::get()?.unix_timestamp;
        require!(now >= e.deadline_ts, EscrowError::DeadlineNotPassed);
        require_keys_eq!(ctx.accounts.client.key(), e.client, EscrowError::NotClient);

        transfer_from_vault(
            &ctx.accounts.vault,
            &ctx.accounts.client_token_account,
            &ctx.accounts.escrow,
            &ctx.accounts.token_program,
            e.amount,
        )?;

        let e_mut = &mut ctx.accounts.escrow;
        e_mut.status = EscrowStatus::Refunded as u8;

        emit!(Refunded { escrow: e_mut.key() });

        Ok(())
    }
}

fn agent_authority() -> Pubkey {
    // Hard-coded agent authority for the hackathon. In production this would
    // be a multisig or a rotating hot wallet with on-chain allowlist.
    "AgentAuth111111111111111111111111111111111111".parse().unwrap()
}

fn transfer_from_vault<'info>(
    vault: &Account<'info, TokenAccount>,
    dest: &Account<'info, TokenAccount>,
    escrow: &Account<'info, Escrow>,
    token_program: &Program<'info, Token>,
    amount: u64,
) -> Result<()> {
    let milestone = escrow.milestone_id;
    let bump = [escrow.bump];
    let signer_seeds: &[&[u8]] = &[b"escrow", milestone.as_ref(), &bump];
    let signer = [signer_seeds];

    let cpi_accounts = Transfer {
        from: vault.to_account_info(),
        to: dest.to_account_info(),
        authority: escrow.to_account_info(),
    };
    token::transfer(
        CpiContext::new_with_signer(
            token_program.to_account_info(),
            cpi_accounts,
            &signer,
        ),
        amount,
    )
}

// --- Accounts ---

#[derive(Accounts)]
#[instruction(milestone_id: [u8; 32])]
pub struct CreateEscrow<'info> {
    #[account(
        init,
        payer = client,
        space = 8 + Escrow::SIZE,
        seeds = [b"escrow", milestone_id.as_ref()],
        bump
    )]
    pub escrow: Account<'info, Escrow>,

    #[account(
        init,
        payer = client,
        token::mint = mint,
        token::authority = escrow,
        seeds = [b"vault", escrow.key().as_ref()],
        bump,
    )]
    pub vault: Account<'info, TokenAccount>,

    pub mint: Account<'info, Mint>,

    #[account(
        mut,
        constraint = client_token_account.owner == client.key(),
        constraint = client_token_account.mint == mint.key(),
    )]
    pub client_token_account: Account<'info, TokenAccount>,

    #[account(mut)]
    pub client: Signer<'info>,

    /// CHECK: freelancer pubkey only, no account read required at creation
    pub freelancer: UncheckedAccount<'info>,

    pub token_program: Program<'info, Token>,
    pub associated_token_program: Program<'info, AssociatedToken>,
    pub system_program: Program<'info, System>,
    pub rent: Sysvar<'info, Rent>,
}

#[derive(Accounts)]
pub struct SubmitDeliverable<'info> {
    #[account(mut)]
    pub escrow: Account<'info, Escrow>,
    pub freelancer: Signer<'info>,
}

#[derive(Accounts)]
pub struct Release<'info> {
    #[account(mut)]
    pub escrow: Account<'info, Escrow>,
    #[account(
        mut,
        seeds = [b"vault", escrow.key().as_ref()],
        bump,
    )]
    pub vault: Account<'info, TokenAccount>,
    #[account(
        mut,
        constraint = freelancer_token_account.mint == escrow.mint,
    )]
    pub freelancer_token_account: Account<'info, TokenAccount>,
    pub authority: Signer<'info>,
    pub token_program: Program<'info, Token>,
}

#[derive(Accounts)]
pub struct AutoRelease<'info> {
    #[account(mut)]
    pub escrow: Account<'info, Escrow>,
    #[account(
        mut,
        seeds = [b"vault", escrow.key().as_ref()],
        bump,
    )]
    pub vault: Account<'info, TokenAccount>,
    #[account(
        mut,
        constraint = freelancer_token_account.mint == escrow.mint,
    )]
    pub freelancer_token_account: Account<'info, TokenAccount>,
    pub token_program: Program<'info, Token>,
    /// Anyone can call this, no signer required beyond fee payer.
    #[account(mut)]
    pub caller: Signer<'info>,
}

#[derive(Accounts)]
pub struct Refund<'info> {
    #[account(mut)]
    pub escrow: Account<'info, Escrow>,
    #[account(
        mut,
        seeds = [b"vault", escrow.key().as_ref()],
        bump,
    )]
    pub vault: Account<'info, TokenAccount>,
    #[account(
        mut,
        constraint = client_token_account.owner == client.key(),
        constraint = client_token_account.mint == escrow.mint,
    )]
    pub client_token_account: Account<'info, TokenAccount>,
    #[account(mut)]
    pub client: Signer<'info>,
    pub token_program: Program<'info, Token>,
}

// --- State ---

#[account]
pub struct Escrow {
    pub client: Pubkey,
    pub freelancer: Pubkey,
    pub mint: Pubkey,
    pub vault: Pubkey,
    pub amount: u64,
    pub milestone_id: [u8; 32],
    pub scope_hash: [u8; 32],
    pub submission_hash: [u8; 32],
    pub ruling_hash: [u8; 32],
    pub deadline_ts: i64,
    pub submitted_at: i64,
    pub auto_release_after_silence_secs: i64,
    pub status: u8,
    pub bump: u8,
}

impl Escrow {
    pub const SIZE: usize = 32 * 4 + 8 + 32 * 4 + 8 * 3 + 1 + 1;
}

#[repr(u8)]
pub enum EscrowStatus {
    Funded = 0,
    Submitted = 1,
    Released = 2,
    Refunded = 3,
    Disputed = 4,
}

// --- Events ---

#[event]
pub struct EscrowCreated {
    pub escrow: Pubkey,
    pub client: Pubkey,
    pub freelancer: Pubkey,
    pub amount: u64,
}

#[event]
pub struct SubmissionMade {
    pub escrow: Pubkey,
    pub submission_hash: [u8; 32],
    pub at: i64,
}

#[event]
pub struct EscrowReleased {
    pub escrow: Pubkey,
    pub ruling_hash: [u8; 32],
}

#[event]
pub struct AutoReleased {
    pub escrow: Pubkey,
    pub at: i64,
}

#[event]
pub struct Refunded {
    pub escrow: Pubkey,
}

// --- Errors ---

#[error_code]
pub enum EscrowError {
    #[msg("Escrow is not in the right state for this operation")]
    WrongState,
    #[msg("Caller is not the freelancer on this escrow")]
    NotFreelancer,
    #[msg("Caller is not the client on this escrow")]
    NotClient,
    #[msg("Caller is not authorized to release this escrow")]
    Unauthorized,
    #[msg("Silence window has not yet passed")]
    SilenceWindowNotPassed,
    #[msg("Deadline has not yet passed")]
    DeadlineNotPassed,
}
