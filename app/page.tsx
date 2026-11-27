import Hero from "@/components/home/hero";
import FeatureIcon from "@/components/home/feature-icon";
import GamesPreview from "@/components/home/games-preview";
import Reveal from "@/components/home/reveal";
import { FEATURES } from "@/lib/home";

export default function Home() {
  return (
    <div className="home fade-in">
      <Reveal />
      <Hero />

      <section className="home-section reveal">
        <div className="section-head">
          <div className="kicker pixel neon-magenta">{"// 01"}</div>
          <h2 className="section-title">¿POR QUÉ ARCADE VAULT?</h2>
          <div className="section-rule"></div>
        </div>
        <div className="feature-grid">
          {FEATURES.map((f, i) => (
            <div
              key={f.title}
              className={"feature-card " + f.color}
              style={{ transitionDelay: i * 80 + "ms" }}
            >
              <FeatureIcon kind={f.icon} />
              <div className="ft-title pixel">{f.title}</div>
              <div className="ft-desc">{f.desc}</div>
            </div>
          ))}
        </div>
      </section>

      <GamesPreview />
    </div>
  );
}
