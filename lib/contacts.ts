import { CONTACT_EMAIL, INSTAGRAM, TELEGRAM, WHATSAPP } from "./constants";

/**
 * Contact links shown in the footer. Values are set in lib/constants.ts — a link
 * is only shown when its value is filled in, so leave one empty to hide it.
 */
const clean = (v?: string) => v?.trim() || undefined;

const ig = clean(INSTAGRAM)?.replace(/^@/, "");
const wa = clean(WHATSAPP)?.replace(/\D/g, ""); // digits only, with country code
const tg = clean(TELEGRAM)?.replace(/^@/, "");
const email = clean(CONTACT_EMAIL);

export type ContactKind = "instagram" | "whatsapp" | "telegram" | "email";
export type Contact = { kind: ContactKind; label: string; handle: string; href: string };

export const CONTACTS: Contact[] = [
  ig && { kind: "instagram", label: "Instagram", handle: `@${ig}`, href: `https://instagram.com/${ig}` },
  wa && { kind: "whatsapp", label: "WhatsApp", handle: `+${wa}`, href: `https://wa.me/${wa}` },
  tg && { kind: "telegram", label: "Telegram", handle: `@${tg}`, href: `https://t.me/${tg}` },
  email && { kind: "email", label: "E-mail", handle: email, href: `mailto:${email}` },
].filter(Boolean) as Contact[];
