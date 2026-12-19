import { contact, profile } from "@/content/profile";
import { site } from "@/content/site";
import { ContactForm } from "./ContactForm";
import { Credits } from "./Credits";

export function Contact() {
  return (
    <section id="contact" className="dk">
      <div className="w">
        <p className="mo" data-scene={site.sceneLabel}>
          {contact.eyebrow}
        </p>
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
        <Credits credits={contact.credits} labels={contact.creditsLabels} />
      </div>
    </section>
  );
}
