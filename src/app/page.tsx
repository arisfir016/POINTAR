import { Hero } from "@/components/landing/hero";
import { ModuleCards } from "@/components/landing/module-cards";
import { montserrat, poppins } from "@/app/fonts";
import { cn } from "@/lib/utils";

export default function Home() {
  return (
    <div
      className={cn(
        poppins.variable,
        montserrat.variable,
        "landing-scope bg-canvas font-inter text-ink",
      )}
    >
      <Hero />
      <ModuleCards />
    </div>
  );
}
