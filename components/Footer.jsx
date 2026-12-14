import { navLinks, profile } from "@/data/portfolio";
import { mailLink } from "@/lib/contact";
import WhatsAppLink from "./ui/WhatsAppLink";
import SectionLink from "./ui/SectionLink";

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="container d-flex flex-column flex-md-row align-items-center justify-content-between gap-3 py-4">
        <p className="mb-0 meta-line small">
          &copy; {new Date().getFullYear()} {profile.name}. Built with Next.js, Bootstrap and Three.js.
        </p>
        <ul className="list-unstyled d-flex gap-3 mb-0">
          {navLinks.slice(0, 4).map((l) => (
            <li key={l.href}>
              <SectionLink className="footer-link" to={l.href.slice(1)}>
                {l.label}
              </SectionLink>
            </li>
          ))}
        </ul>
        <div className="d-flex gap-2">
          <WhatsAppLink className="icon-btn" aria-label="WhatsApp">
            <i className="bi bi-whatsapp" />
          </WhatsAppLink>
          <a className="icon-btn" href={mailLink()} aria-label="Email">
            <i className="bi bi-envelope" />
          </a>
        </div>
      </div>
    </footer>
  );
}
