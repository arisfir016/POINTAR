import { Hero } from "@/components/landing/hero";
import { LandingExperience } from "@/components/landing/landing-experience";
import { HowItWorks } from "@/components/landing/how-it-works";
import { montserrat, poppins } from "@/app/fonts";
import { cn } from "@/lib/utils";

export default function Home() {
  return (
    <div
      className={cn(
        poppins.variable,
        montserrat.variable,
        "landing-scope bg-white font-inter text-ink",
      )}
    >
      <Hero />
      <LandingExperience />
      <HowItWorks />
    </div>
  );
}
