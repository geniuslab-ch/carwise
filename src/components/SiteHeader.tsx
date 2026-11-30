"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Logo } from "./Logo";
import { NAV, href } from "@/lib/i18n";

export function SiteHeader({ locale }: { locale: string }) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [open]);

  const menu = [...NAV, { path: "/avant-achat", label: "Checklist avant achat" }];

  return (
    <>
    <header className="sticky top-0 z-40 border-b border-mist bg-paper/90 backdrop-blur-md">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-3 px-4 sm:h-16 sm:px-6">
        <Link href={href(locale)} aria-label="CarWise, accueil"><Logo size={28} /></Link>
        <nav className="hidden items-center gap-1 lg:flex">
          {NAV.slice(1).map((n) => {
            const active = pathname?.startsWith(href(locale, n.path));
            return (
              <Link key={n.path} href={href(locale, n.path)}
                className={`rounded-full px-3 py-2 text-sm font-medium transition-colors ${active ? "bg-mist text-ink" : "text-slate hover:text-ink"}`}>
                {n.label}
              </Link>
            );
          })}
        </nav>
        <div className="flex items-center gap-2">
          <div className="hidden items-center rounded-full border border-mist p-0.5 text-xs font-semibold sm:flex">
            {["fr", "de", "it"].map((l) => (
              <Link key={l} href={`/${l}`} className={`rounded-full px-2 py-1 uppercase ${l === locale ? "bg-ink text-on-ink" : "text-slate"}`}>{l}</Link>
            ))}
          </div>
          <Link href={href(locale, "/conseiller")} className="btn btn-primary hidden !min-h-0 !px-4 !py-2 sm:inline-flex">Trouver ma voiture</Link>
          <button className="grid h-11 w-11 place-items-center rounded-full hover:bg-mist lg:hidden" aria-label={open ? "Fermer le menu" : "Ouvrir le menu"} aria-expanded={open} onClick={() => setOpen(!open)}>
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              {open ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
            </svg>
          </button>
        </div>
      </div>
    </header>

      {open && (
        <div className="fixed inset-x-0 bottom-0 top-14 z-50 rise flex flex-col overflow-y-auto bg-paper px-4 pb-safe pt-2 sm:top-16 lg:hidden">
          <nav className="flex-1">
            {menu.map((n) => {
              const active = pathname?.startsWith(href(locale, n.path));
              return (
                <Link key={n.path} href={href(locale, n.path)}
                  className={`flex min-h-14 items-center justify-between border-b border-mist px-1 text-lg font-semibold ${active ? "text-signal" : ""}`}>
                  {n.label}<span className="text-slate">›</span>
                </Link>
              );
            })}
          </nav>
          <div className="space-y-4 py-4">
            <div className="flex gap-2">
              {["fr", "de", "it"].map((l) => (
                <Link key={l} href={`/${l}`} className={`flex-1 rounded-full border py-2.5 text-center text-sm font-semibold uppercase ${l === locale ? "border-ink bg-ink text-on-ink" : "border-mist text-slate"}`}>{l}</Link>
              ))}
            </div>
            <Link href={href(locale, "/conseiller")} className="btn btn-signal w-full">Trouver ma voiture →</Link>
          </div>
        </div>
      )}
    </>
  );
}

/** Thumb-zone call-to-action on phones, hidden on task pages where it would compete with the form. */
export function MobileCta({ locale }: { locale: string }) {
  const pathname = usePathname() ?? "";
  const hideOn = ["/conseiller", "/resultats", "/bonne-affaire", "/cout-total", "/comparer", "/avant-achat", "/partenaires"];
  if (hideOn.some((p) => pathname.startsWith(href(locale, p)))) return null;
  return (
    <div className="fixed inset-x-0 bottom-0 z-30 border-t border-mist bg-paper/95 px-4 pt-3 pb-safe backdrop-blur-md sm:hidden">
      <Link href={href(locale, "/conseiller")} className="btn btn-signal w-full">Trouver ma voiture · gratuit</Link>
    </div>
  );
}
