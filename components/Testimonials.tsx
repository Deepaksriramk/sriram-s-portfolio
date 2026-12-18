import { testimonials, testimonialsSection } from "@/content/testimonials";
import { SectionHead } from "./SectionHead";

/** Renders nothing until content/testimonials.ts has entries. */
export function Testimonials() {
  if (testimonials.length === 0) return null;
  return (
    <section id="testimonials">
      <div className="w">
        <SectionHead {...testimonialsSection} />
        <div className="mt-10 grid gap-5 md:grid-cols-2">
          {testimonials.map((t) => (
            <figure key={t.name} className="rv m-0 rounded-2xl border border-ln bg-cd p-6">
              <blockquote className="m-0 text-[1.15rem]">“{t.quote}”</blockquote>
              <figcaption className="mt-4 font-mono text-[.78rem] text-mute">
                {t.name} · {t.role}
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
