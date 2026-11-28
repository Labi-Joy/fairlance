import { SolanaProvider } from "@/components/providers/solana";
import { AppNav } from "@/components/app/app-nav";
import { MainnetBanner } from "@/components/app/mainnet-banner";

export default function AppLayout({ children }: LayoutProps<"/app">) {
  return (
    <SolanaProvider>
      <div className="flex min-h-screen flex-col">
        <AppNav />
        <MainnetBanner />
        <main className="flex-1 bg-cream">{children}</main>
      </div>
    </SolanaProvider>
  );
}
