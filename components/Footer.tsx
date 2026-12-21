import { footer, profile } from "@/content/profile";

export function Footer() {
  return (
    <footer>
      <p className="m-0">
        © {new Date().getFullYear()} {profile.name} · {profile.location}
      </p>
      <nav aria-label={footer.socialLabel} className="mt-3 flex flex-wrap justify-center gap-x-5 gap-y-2">
        {footer.social.map((s) => (
          <a
            key={s.label}
            href={s.href}
            className="hover:text-[#f3f1ec]"
            {...(s.href.startsWith("http") ? { target: "_blank", rel: "noopener" } : {})}
          >
            {s.label}
          </a>
        ))}
      </nav>
      <p className="m-0 mt-3">
        <a href="#top" className="hover:text-[#f3f1ec]">
          {footer.backToTop}
        </a>
      </p>
    </footer>
  );
}
