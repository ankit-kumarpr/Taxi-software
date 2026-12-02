"use client";

import { useState } from "react";
import { MessageCircle, Phone } from "lucide-react";
import { siteConfig } from "@/lib/site";
import { EnquiryModal } from "@/components/common/EnquiryModal";

function WhatsAppIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden>
      <path d="M17.472 14.382c-.297-.139-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.435 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
    </svg>
  );
}

function FacebookIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden>
      <path d="M24 12.073C24 5.405 18.627 0 12 0S0 5.405 0 12.073C0 18.1 4.388 23.094 10.125 24v-8.437H7.078v-3.49h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.49h-2.796V24C19.612 23.094 24 18.1 24 12.073z" />
    </svg>
  );
}

function InstagramIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden>
      <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 100 12.324 6.162 6.162 0 000-12.324zM12 16a4 4 0 110-8 4 4 0 010 8zm6.406-11.845a1.44 1.44 0 100 2.881 1.44 1.44 0 000-2.881z" />
    </svg>
  );
}

function YoutubeIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden>
      <path d="M23.498 6.186a3.016 3.016 0 00-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 00.502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 002.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 002.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
    </svg>
  );
}

type SideTabProps = {
  label: string;
  className: string;
  side?: "left" | "right";
  children: React.ReactNode;
} & (
  | { href: string; onClick?: never; target?: string; rel?: string }
  | { href?: never; onClick: () => void; target?: never; rel?: never }
);

function SideTab({
  label,
  className,
  side = "left",
  children,
  href,
  onClick,
  target,
  rel,
}: SideTabProps) {
  const content = (
    <>
      <span className="mb-2 flex h-6 w-6 items-center justify-center">{children}</span>
      <span
        className="text-[11px] font-extrabold uppercase tracking-[0.18em] text-white"
        style={{
          writingMode: "vertical-rl",
          transform: side === "left" ? "rotate(180deg)" : "none",
        }}
      >
        {label}
      </span>
    </>
  );

  const sharedClass =
    side === "left"
      ? `flex w-11 flex-col items-center rounded-r-xl px-1.5 py-3 text-white shadow-lg transition hover:brightness-110 hover:w-12 ${className}`
      : `flex w-11 flex-col items-center rounded-l-xl px-1.5 py-3 text-white shadow-lg transition hover:brightness-110 hover:w-12 ${className}`;

  if (href) {
    return (
      <a href={href} target={target} rel={rel} className={sharedClass} aria-label={label}>
        {content}
      </a>
    );
  }

  return (
    <button type="button" onClick={onClick} className={sharedClass} aria-label={label}>
      {content}
    </button>
  );
}

export function FloatingActions() {
  const [enquiryOpen, setEnquiryOpen] = useState(false);
  const whatsappUrl = `https://wa.me/${siteConfig.whatsapp}?text=${encodeURIComponent(
    "Hi TrueWay Taxi, I want to enquire about a cab booking.",
  )}`;

  return (
    <>
      {/* Desktop: pehle jaisi left/right side tabs */}
      <div className="fixed left-0 top-1/2 z-50 hidden -translate-y-1/2 flex-col gap-2 md:flex">
        <SideTab label="Call" href={`tel:${siteConfig.phoneTel}`} className="bg-[#2563eb]">
          <Phone className="h-5 w-5" />
        </SideTab>

        <SideTab
          label="WhatsApp"
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="bg-[#25D366]"
        >
          <WhatsAppIcon className="h-5 w-5" />
        </SideTab>

        <SideTab
          label="Inquiry"
          onClick={() => setEnquiryOpen(true)}
          className="bg-[#c9a227]"
        >
          <MessageCircle className="h-5 w-5" />
        </SideTab>
      </div>

      <div className="fixed right-0 top-1/2 z-50 hidden -translate-y-1/2 flex-col gap-2 md:flex">
        <SideTab
          label="Facebook"
          side="right"
          href={siteConfig.social.facebook}
          target="_blank"
          rel="noopener noreferrer"
          className="bg-[#1877F2]"
        >
          <FacebookIcon className="h-5 w-5" />
        </SideTab>

        <SideTab
          label="Instagram"
          side="right"
          href={siteConfig.social.instagram}
          target="_blank"
          rel="noopener noreferrer"
          className="bg-gradient-to-b from-[#f58529] via-[#dd2a7b] to-[#8134af]"
        >
          <InstagramIcon className="h-5 w-5" />
        </SideTab>

        <SideTab
          label="YouTube"
          side="right"
          href={siteConfig.social.youtube}
          target="_blank"
          rel="noopener noreferrer"
          className="bg-[#FF0000]"
        >
          <YoutubeIcon className="h-5 w-5" />
        </SideTab>
      </div>

      {/* Phone: sirf WhatsApp, bottom-left bounce */}
      <a
        href={whatsappUrl}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="WhatsApp"
        title="WhatsApp"
        className="fab-bounce fixed bottom-5 left-4 z-50 flex h-12 w-12 items-center justify-center rounded-full bg-[#25D366] text-white shadow-lg transition hover:brightness-110 md:hidden"
      >
        <WhatsAppIcon className="h-6 w-6" />
      </a>

      <EnquiryModal open={enquiryOpen} onClose={() => setEnquiryOpen(false)} />
    </>
  );
}
