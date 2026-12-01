import type { Metadata } from "next";
import AboutHero from "@/components/about/about-hero";
import Reveal from "@/components/home/reveal";

export const metadata: Metadata = {
  title: "Sobre nosotros — Arcade Vault",
};

export default function SobreNosotrosPage() {
  return (
    <div className="about fade-in">
      <Reveal />
      <AboutHero />
    </div>
  );
}
