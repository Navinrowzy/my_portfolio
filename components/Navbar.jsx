"use client";

import { useEffect, useState } from "react";
import { navLinks, profile } from "@/data/portfolio";
import WhatsAppLink from "./ui/WhatsAppLink";
import SectionLink from "./ui/SectionLink";

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState("");
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Highlight the link of the section currently in view.
  useEffect(() => {
    const ids = navLinks.map((l) => l.href.slice(1));
    const els = ids.map((id) => document.getElementById(id)).filter(Boolean);
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => e.isIntersecting && setActive(e.target.id));
      },
      { rootMargin: "-45% 0px -50% 0px" }
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  return (
    <header className={`site-nav ${scrolled ? "is-scrolled" : ""}`}>
      <nav className="navbar navbar-expand-lg" aria-label="Main navigation">
        <div className="container">
          <SectionLink className="navbar-brand brand" to="top" onNavigate={() => setOpen(false)}>
            <span className="brand-mark">NK</span>
            <span className="d-none d-sm-inline">{profile.name}</span>
          </SectionLink>

          <button
            className="navbar-toggler"
            type="button"
            aria-controls="mainNav"
            aria-expanded={open}
            aria-label="Toggle navigation"
            onClick={() => setOpen((v) => !v)}
          >
            <i className={`bi ${open ? "bi-x-lg" : "bi-list"} fs-3`} />
          </button>

          <div id="mainNav" className={`collapse navbar-collapse ${open ? "show" : ""}`}>
            <ul className="navbar-nav ms-auto align-items-lg-center gap-lg-1">
              {navLinks.map((l) => (
                <li className="nav-item" key={l.href}>
                  <SectionLink
                    className={`nav-link ${active === l.href.slice(1) ? "active" : ""}`}
                    to={l.href.slice(1)}
                    onNavigate={() => setOpen(false)}
                  >
                    {l.label}
                  </SectionLink>
                </li>
              ))}
              <li className="nav-item ms-lg-2 mt-2 mt-lg-0">
                <WhatsAppLink className="btn btn-accent btn-sm px-3">
                  <i className="bi bi-whatsapp me-2" />
                  Let&apos;s talk
                </WhatsAppLink>
              </li>
            </ul>
          </div>
        </div>
      </nav>
    </header>
  );
}
