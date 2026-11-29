"use client";

import { Analytics } from "@vercel/analytics/react";
import { usePathname } from "next/navigation";
import { useCookieConsent } from "./cookie-consent";

export function SiteAnalytics() {
  const { analytics, isReady, canSendAnalytics } = useCookieConsent();
  const pathname = usePathname();
  const isPrivatePath = (path: string) => path === "/admin" || path.startsWith("/admin/") || path === "/keystatic" || path.startsWith("/keystatic/") || path === "/api" || path.startsWith("/api/");
  if (!isReady || !analytics || isPrivatePath(pathname) || process.env.NODE_ENV !== "production") return null;
  return <Analytics beforeSend={(event) => {
    // Check the current choice for every event, including revocation when saving is blocked.
    if (!canSendAnalytics()) return null;
    const url = new URL(event.url);
    if (isPrivatePath(url.pathname)) return null;
    url.search = "";
    url.hash = "";
    return { ...event, url: url.toString() };
  }} />;
}
