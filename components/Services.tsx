import { services, servicesSection } from "@/content/services";
import { site } from "@/content/site";
import { SectionHead } from "./SectionHead";

/** Off by default: turn on with site.showServices. */
export function Services() {
  if (!site.showServices || services.length === 0) return null;
  return (
    <section id="services">
      <div className="w">
        <SectionHead {...servicesSection} />
        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {services.map((s) => (
            <article key={s.title} className="rv rounded-2xl border border-ln bg-cd p-5">
              <h3 className="text-[1.25rem]">{s.title}</h3>
              <p className="m-0 mt-2 text-mute">{s.text}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
