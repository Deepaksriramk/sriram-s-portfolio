import type { Metadata } from "next";
import Link from "next/link";
import { site } from "@/content/site";

const t = site.notFound;

export const metadata: Metadata = { title: t.title };

/** Custom 404, in the end-credits style of the contact section. */
export default function NotFound() {
  return (
    <main id="main" tabIndex={-1}>
      <section className="dk nf">
        <div className="w">
          <p className="mo">{t.eyebrow}</p>
          <h1 className="big">
            {t.heading.text} <em>{t.heading.accent}</em>
          </h1>
          <p className="lead">{t.lead}</p>
          <div className="cta">
            <Link className="bt p" href="/">
              {t.home}
            </Link>
            <Link className="bt" href="/#work">
              {t.work}
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
