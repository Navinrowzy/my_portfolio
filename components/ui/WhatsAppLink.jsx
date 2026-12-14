"use client";

import { useRef } from "react";
import { DEFAULT_WA_TEXT, randomWhatsappLink, whatsappLink } from "@/lib/contact";

/**
 * WhatsApp link that opens the chat with a RANDOM friendly greeting.
 * Server HTML contains a fixed default message (no hydration mismatch); a fresh
 * random greeting is swapped in right before the visitor follows the link
 * (hover, focus, touch or click), so every chat opens with a different opener.
 */
export default function WhatsAppLink({ children, motive = "any", className = "", ...rest }) {
  const ref = useRef(null);
  const refresh = () => {
    if (ref.current) ref.current.href = randomWhatsappLink(motive);
  };

  return (
    <a
      ref={ref}
      href={whatsappLink(DEFAULT_WA_TEXT)}
      target="_blank"
      rel="noopener noreferrer"
      className={className}
      onPointerEnter={refresh}
      onFocus={refresh}
      onTouchStart={refresh}
      onClick={refresh}
      {...rest}
    >
      {children}
    </a>
  );
}
