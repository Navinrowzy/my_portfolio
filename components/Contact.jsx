"use client";

import { useState } from "react";
import { profile } from "@/data/portfolio";
import { MOTIVES, mailLink, randomMessage, whatsappLink } from "@/lib/contact";
import WhatsAppLink from "./ui/WhatsAppLink";
import Reveal from "./ui/Reveal";
import SectionHeading from "./ui/SectionHeading";

function ContactCard({ icon, label, value, href, cta, external, whatsapp }) {
  const inner = (
    <>
      <span className="icon-badge">
        <i className={`bi ${icon}`} />
      </span>
      <span className="flex-grow-1 text-start">
        <span className="d-block meta-line small">{label}</span>
        <span className="d-block contact-value">{value}</span>
      </span>
      <span className="contact-cta">
        {cta} <i className="bi bi-arrow-up-right" />
      </span>
    </>
  );

  // WhatsApp card opens the chat with a random friendly greeting each time.
  if (whatsapp) {
    return <WhatsAppLink className="contact-card">{inner}</WhatsAppLink>;
  }
  return (
    <a className="contact-card" href={href} {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
      {inner}
    </a>
  );
}

export default function Contact() {
  const [name, setName] = useState("");
  const [message, setMessage] = useState("");
  const [touched, setTouched] = useState(false);
  const [motive, setMotive] = useState(null); // null = nothing chosen yet

  const pickMotive = (id) => {
    setMotive(id);
    setMessage((prev) => randomMessage(id, prev));
    setTouched(false);
  };
  const surprise = () => {
    const id = MOTIVES[Math.floor(Math.random() * MOTIVES.length)].id;
    pickMotive(id);
  };
  const shuffle = () => setMessage((prev) => randomMessage(motive ?? "any", prev));

  const composed = `${message.trim()}${name.trim() ? `\n\n- ${name.trim()}` : ""}`;
  const invalid = message.trim().length === 0;

  const guard = (e) => {
    if (invalid) {
      e.preventDefault();
      setTouched(true);
    }
  };

  return (
    <section id="contact" className="section section-alt">
      <div className="container">
        <SectionHeading
          eyebrow="Contact"
          title="Let's work together"
          subtitle="Reach me on WhatsApp or email."
        />

        <div className="row g-4 g-lg-5 justify-content-center">
          <div className="col-12 col-lg-5">
            <div className="d-grid gap-3">
              <Reveal variant="left" skeleton="card">
                <ContactCard
                  icon="bi-whatsapp"
                  label="WhatsApp"
                  value={profile.phone}
                  cta="Chat"
                  whatsapp
                />
              </Reveal>
              <Reveal delay={100} variant="left" skeleton="card">
                <ContactCard
                  icon="bi-envelope"
                  label="Email"
                  value={profile.email}
                  href={mailLink()}
                  cta="Write"
                />
              </Reveal>
              <Reveal delay={200} variant="left" skeleton="card">
                <ContactCard
                  icon="bi-geo-alt"
                  label="Location"
                  value={profile.location}
                  href="https://maps.google.com/?q=Chennai"
                  cta="Map"
                  external
                />
              </Reveal>
              <p className="meta-line small mb-0 mt-1">
                <i className="bi bi-shuffle me-2" />
                Every WhatsApp button opens with a fresh, friendly opener you can edit before sending.
              </p>
            </div>
          </div>

          <div className="col-12 col-lg-6">
            <Reveal delay={120} variant="right" skeleton="card">
              <form className="card-surface" noValidate onSubmit={(e) => e.preventDefault()}>
                <h3 className="card-title-sm mb-3">Send a quick message</h3>

                <div className="mb-3">
                  <label htmlFor="cName" className="form-label">
                    Your name
                  </label>
                  <input
                    id="cName"
                    className="form-control"
                    placeholder="e.g. Priya from Acme"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    autoComplete="name"
                  />
                </div>

                <div className="mb-3">
                  <span className="form-label d-block">What brings you here?</span>
                  <div className="d-flex flex-wrap gap-2" role="group" aria-label="Choose a reason for your message">
                    {MOTIVES.map((m) => (
                      <button
                        key={m.id}
                        type="button"
                        className={`chip-btn ${motive === m.id ? "is-active" : ""}`}
                        aria-pressed={motive === m.id}
                        onClick={() => pickMotive(m.id)}
                      >
                        <i className={`bi ${m.icon}`} aria-hidden="true" /> {m.label}
                      </button>
                    ))}
                    <button type="button" className="chip-btn chip-surprise" onClick={surprise}>
                      <i className="bi bi-dice-5" aria-hidden="true" /> Surprise me
                    </button>
                  </div>
                </div>

                <div className="mb-3">
                  <div className="d-flex align-items-center justify-content-between">
                    <label htmlFor="cMsg" className="form-label mb-1">
                      Message
                    </label>
                    <button type="button" className="link-btn" onClick={shuffle}>
                      <i className="bi bi-shuffle me-1" aria-hidden="true" />
                      New greeting
                    </button>
                  </div>
                  <textarea
                    id="cMsg"
                    rows={4}
                    className={`form-control ${touched && invalid ? "is-invalid" : ""}`}
                    placeholder="Tell me about the role or project..."
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    onBlur={() => setTouched(true)}
                    required
                  />
                  <div className="invalid-feedback">Please write a short message first.</div>
                </div>

                <div className="d-flex flex-column flex-sm-row gap-2">
                  <a
                    className={`btn btn-accent flex-fill ${invalid ? "opacity-75" : ""}`}
                    href={invalid ? undefined : whatsappLink(composed)}
                    role={invalid ? "button" : undefined}
                    tabIndex={0}
                    onKeyDown={(e) => invalid && (e.key === "Enter" || e.key === " ") && guard(e)}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={guard}
                  >
                    <i className="bi bi-whatsapp me-2" />
                    Send on WhatsApp
                  </a>
                  <a
                    className={`btn btn-outline-accent flex-fill ${invalid ? "opacity-75" : ""}`}
                    href={invalid ? undefined : mailLink(`Portfolio enquiry${name.trim() ? ` from ${name.trim()}` : ""}`, composed)}
                    role={invalid ? "button" : undefined}
                    tabIndex={0}
                    onKeyDown={(e) => invalid && (e.key === "Enter" || e.key === " ") && guard(e)}
                    onClick={guard}
                  >
                    <i className="bi bi-envelope me-2" />
                    Send by Email
                  </a>
                </div>
              </form>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
}
