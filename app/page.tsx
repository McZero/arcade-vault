import Hero from "@/components/home/hero";
import Reveal from "@/components/home/reveal";

export default function Home() {
  return (
    <div className="home fade-in">
      <Reveal />
      <Hero />
    </div>
  );
}
