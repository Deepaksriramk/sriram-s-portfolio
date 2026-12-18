import { contact, profile } from "@/content/profile";
import { ContactForm } from "./ContactForm";

export function Contact() {
  return (
    <section id="contact" className="dk">
      <div className="w">
        <p className="mo">{contact.eyebrow}</p>
        <h2 className="big rv">
          {contact.heading.text} <em>{contact.heading.accent}</em>
        </h2>
        <p className="lead rv" style={{ marginInline: "auto" }}>
          {contact.lead}
        </p>
        <div className="cta rv" style={{ justifyContent: "center" }}>
          <a className="bt p" href={`mailto:${profile.email}`}>
            {contact.buttons.email}
          </a>
          <a className="bt" href={profile.links.github} target="_blank" rel="noopener">
            {contact.buttons.github}
          </a>
          <a className="bt" href={profile.links.linkedin} target="_blank" rel="noopener">
            {contact.buttons.linkedin}
          </a>
          <a className="bt" href={profile.resume} target="_blank" rel="noopener">
            {contact.buttons.resume}
          </a>
        </div>
        <ContactForm />
        {/* End-credits details (brief 5.10). */}
        <dl className="rv mx-auto mt-12 mb-0 grid gap-2 font-mono text-[.72rem] tracking-[.3em] text-[#bdb9ae] uppercase">
          {contact.credits.map((c) => (
            <div key={c.role} className="flex flex-wrap justify-center gap-x-3">
              <dt>{c.role}</dt>
              <dd className="m-0 text-[#f3f1ec]">{c.value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
