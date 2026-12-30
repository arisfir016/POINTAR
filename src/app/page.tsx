import { Hero } from "@/components/landing/hero";
import { HighlightDemo } from "@/components/landing/highlight-demo";
import { HowItWorks } from "@/components/landing/how-it-works";
import { FeatureList } from "@/components/landing/feature-list";

export default function Home() {
  return (
    <>
      <Hero />
      <HighlightDemo />
      <HowItWorks />
      <FeatureList />
    </>
  );
}
