import "server-only";
import fs from "node:fs";
import path from "node:path";

/**
 * Uses public/logo.svg (or .png / .webp) when present.
 * Otherwise draws a monogram from the artist's initials in a painted ring.
 */
export default function Logo({ name }: { name: string }) {
  for (const ext of ["svg", "png", "webp"]) {
    if (fs.existsSync(path.join(process.cwd(), "public", `logo.${ext}`))) {
      // eslint-disable-next-line @next/next/no-img-element
      return <img src={`/logo.${ext}`} alt="" className="logo" width={36} height={36} />;
    }
  }
  const initials = name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]!.toUpperCase())
    .join("");

  return (
    <svg className="logo" viewBox="0 0 40 40" width={36} height={36} aria-hidden="true">
      {/* brush-stroke ring: slightly uneven, open at the top right */}
      <path
        d="M31.5 9.2A15.5 15.5 0 1 0 35.2 18"
        fill="none" stroke="var(--accent)" strokeWidth="2.6" strokeLinecap="round"
      />
      <circle cx="34.4" cy="13.1" r="1.6" fill="var(--accent)" />
      <text
        x="19.4" y="24.6" textAnchor="middle"
        style={{ font: "italic 500 11.5px var(--serif)", letterSpacing: "-.02em" }}
        fill="currentColor"
      >
        {initials}
      </text>
    </svg>
  );
}
