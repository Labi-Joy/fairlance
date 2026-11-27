import { Nav } from "@/components/landing/nav";
import { Hero } from "@/components/landing/hero";
import { Sponsors } from "@/components/landing/sponsors";
import { PainPoints } from "@/components/landing/pain-points";
import { HowItWorks } from "@/components/landing/how-it-works";
import { ClosingCta } from "@/components/landing/closing-cta";
import { Footer } from "@/components/landing/footer";

export default function Home() {
  return (
    <div className="relative flex min-h-screen flex-col overflow-x-clip">
      <Nav />
      <main className="flex-1">
        <Hero />
        <Sponsors />
        <PainPoints />
        <HowItWorks />
        <ClosingCta />
      </main>
      <Footer />
    </div>
  );
}
