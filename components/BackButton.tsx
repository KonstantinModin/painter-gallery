"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef } from "react";

/**
 * Shown in the header on painting pages and in the studio (where it always goes to the home page). If the visitor came from the gallery,
 * it goes back in history (same scroll position). If they landed straight on
 * the painting (shared link), it takes them to the gallery instead.
 */
export default function BackButton() {
  const pathname = usePathname();
  const router = useRouter();
  // The header stays mounted across pages, so this remembers in-app navigation.
  const firstPath = useRef(pathname);
  const navigatedInApp = useRef(false);
  useEffect(() => {
    if (pathname !== firstPath.current) navigatedInApp.current = true;
  }, [pathname]);

  // Keep an empty slot of the same size on other pages, so the logo never shifts.
  const isAdmin = pathname.startsWith("/admin");
  if (!isAdmin && !pathname.startsWith("/paintings/")) return <span className="back-slot" aria-hidden="true" />;

  return (
    <Link
      href={isAdmin ? "/" : "/#paintings"}
      className="back-btn"
      aria-label={isAdmin ? "Back to the home page" : "Back to all paintings"}
      title="Back"
      onClick={(e) => {
        if (!isAdmin && navigatedInApp.current) {
          e.preventDefault();
          router.back();
        }
      }}
    >
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M15 18l-6-6 6-6" />
      </svg>
    </Link>
  );
}
