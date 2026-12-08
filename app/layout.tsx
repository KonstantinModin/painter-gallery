import type { Metadata, Viewport } from "next";
import Link from "next/link";
import "./globals.css";
import Logo from "@/components/Logo";
import BackButton from "@/components/BackButton";
import { ContactIcon } from "@/components/Icons";
import { CONTACTS } from "@/lib/contacts";

const ARTIST = process.env.NEXT_PUBLIC_ARTIST_NAME ?? "Anastasia Modina";

export const metadata: Metadata = {
  title: { default: `${ARTIST} — Paintings`, template: `%s · ${ARTIST}` },
  description: `Original paintings by ${ARTIST}. Browse available works, details and prices.`,
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f6f2ea" },
    { media: "(prefers-color-scheme: dark)", color: "#171513" },
  ],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        <header className="site-header">
          <BackButton />
          <Link href="/" className="brand" aria-label={`${ARTIST} — home`}>
            <Logo name={ARTIST} />
            <span className="brand-name">{ARTIST}</span>
          </Link>
          <span className="brand-sub">Paintings</span>
        </header>
        <main>{children}</main>
        <footer className="site-footer">
          {CONTACTS.length > 0 && (
            <div className="footer-contact">
              <p className="footer-title">Let&rsquo;s talk about a painting</p>
              <ul className="socials">
                {CONTACTS.map((c) => (
                  <li key={c.kind}>
                    <a
                      href={c.href}
                      className={`social social-${c.kind}`}
                      {...(c.kind === "email" ? {} : { target: "_blank", rel: "noopener noreferrer" })}
                    >
                      <ContactIcon kind={c.kind} />
                      <span className="social-text">
                        <span className="social-label">{c.label}</span>
                        <span className="social-handle">{c.handle}</span>
                      </span>
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          )}
          <p className="copyright">
            © {new Date().getFullYear()} {ARTIST}
          </p>
        </footer>
      </body>
    </html>
  );
}
