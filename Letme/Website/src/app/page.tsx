import { Navbar } from "@/components/navbar";
import { Hero } from "@/components/hero";
import { Features } from "@/components/features";
import { HowItWorks } from "@/components/how-it-works";
import { AppPreview } from "@/components/app-preview";
import { CTASection } from "@/components/cta-section";
import { Footer } from "@/components/footer";

export default function Home() {
  return (
    <>
      <Navbar />
      <main>
        <Hero />
        <div className="mx-auto max-w-5xl px-6">
          <div className="h-px bg-rule" />
        </div>
        <Features />
        <div className="mx-auto max-w-5xl px-6">
          <div className="h-px bg-rule" />
        </div>
        <HowItWorks />
        <div className="mx-auto max-w-5xl px-6">
          <div className="h-px bg-rule" />
        </div>
        <AppPreview />
        <CTASection />
      </main>
      <Footer />
    </>
  );
}
