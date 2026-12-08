import type { ContactKind } from "@/lib/contacts";

/** Simple line icons, drawn in currentColor so they follow the theme. */
export function ContactIcon({ kind }: { kind: ContactKind }) {
  const common = {
    width: 22, height: 22, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor",
    strokeWidth: 1.7, strokeLinecap: "round" as const, strokeLinejoin: "round" as const, "aria-hidden": true,
  };
  switch (kind) {
    case "instagram":
      return (
        <svg {...common}>
          <rect x="3" y="3" width="18" height="18" rx="5" />
          <circle cx="12" cy="12" r="4.2" />
          <circle cx="17.3" cy="6.7" r=".9" fill="currentColor" stroke="none" />
        </svg>
      );
    case "whatsapp":
      return (
        <svg {...common}>
          <path d="M20.5 11.6a8.5 8.5 0 0 1-12.6 7.5L3.5 20.5l1.4-4.2a8.5 8.5 0 1 1 15.6-4.7Z" />
          <path d="M9 8.3c.2-.5.5-.6.8-.6h.5c.2 0 .4 0 .5.4l.7 1.6c.1.2 0 .4-.1.6l-.5.6c-.1.1-.2.3 0 .5.4.8 1.6 2 2.6 2.4.2.1.4.1.5 0l.6-.7c.2-.2.4-.2.6-.1l1.5.7c.3.1.4.3.3.6-.1.9-.9 1.6-1.8 1.6-2.6-.1-5.6-3-5.8-5.6 0-.5.2-1.1.6-1.4Z" fill="currentColor" stroke="none" />
        </svg>
      );
    case "telegram":
      return (
        <svg {...common}>
          <path d="M21 4.5 2.9 11.4c-.8.3-.8 1.4 0 1.6l4.4 1.4 1.7 5.2c.2.6 1 .8 1.4.3l2.5-2.5 4.4 3.3c.6.4 1.4.1 1.5-.6L21.9 5.6c.2-.8-.5-1.4-.9-1.1Z" />
          <path d="m7.3 14.4 10.2-6.6-7.6 7.7" />
        </svg>
      );
    case "email":
      return (
        <svg {...common}>
          <rect x="3" y="5" width="18" height="14" rx="2.5" />
          <path d="m4 7 8 6 8-6" />
        </svg>
      );
  }
}
