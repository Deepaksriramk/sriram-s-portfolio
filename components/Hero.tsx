import { hero, profile } from "@/content/profile";
import { vars } from "@/lib/style";
import { CountUp } from "./CountUp";
import { Portrait } from "./Portrait";

export function Hero() {
  return (
    <section id="home" className="hero">
      <div className="w hg">
        <div className="ht">
          <span className="av rv">
            <i />
            {profile.status}
          </span>
          {/* The letters rise one after another once the intro ends (CSS, .hero h1 span). */}
          <h1 className="rv" style={vars({ "--d": ".1s" })} aria-label={profile.name}>
            {[...profile.name].map((letter, i) => (
              <span key={i} style={vars({ "--i": String(i) })} aria-hidden="true">
                {letter}
              </span>
            ))}
          </h1>
          <p className="ht-role rv" style={vars({ "--d": ".15s" })}>
            {profile.role}
          </p>
          <p className="ht-line rv" style={vars({ "--d": ".2s" })}>
            {hero.headline.text} <em>{hero.headline.accent}</em>
          </p>
          <p className="lead rv" style={vars({ "--d": ".25s" })}>
            {hero.pitch}
          </p>
          <div className="cta rv" style={vars({ "--d": ".3s" })}>
            <a className="bt p" href={hero.primaryCta.href}>
              {hero.primaryCta.label}
            </a>
            <a className="bt" href={hero.secondaryCta.href}>
              {hero.secondaryCta.label}
            </a>
          </div>
          <div className="stats rv" style={vars({ "--d": ".4s" })}>
            {hero.stats.map((s) => (
              <div key={s.label}>
                <CountUp value={s.value} />
                {s.label}
              </div>
            ))}
          </div>
          <div className="tags rv" style={vars({ "--d": ".5s" })}>
            {hero.chips.map((c) => (
              <span key={c}>{c}</span>
            ))}
          </div>
        </div>
        <Portrait />
      </div>
    </section>
  );
}
