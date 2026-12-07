"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Icon } from "@/components/ui/Icon";
import { cn } from "@/lib/utils";
import { Logo } from "./Logo";

const NAV = [
  { href: "/about", label: "About", match: ["/about", "/leadership", "/service", "/contact"] },
  { href: "/programs", label: "Programs", match: ["/programs"] },
  { href: "/calendar", label: "Events", match: ["/calendar", "/performances"] },
  { href: "/announcements", label: "News", match: ["/announcements"] },
  { href: "/alumni", label: "Alumni", match: ["/alumni"] },
  { href: "/music-library", label: "Music Library", match: ["/music-library"] },
  { href: "/gallery", label: "Gallery", match: ["/gallery"] },
  { href: "/donate", label: "Donate", match: ["/donate"] },
];

export function SiteHeader() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  // Close the menu on navigation
  useEffect(() => setOpen(false), [pathname]);

  // Subtle shadow once the page scrolls
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Escape closes the menu and returns focus to the toggle; lock background scroll while open
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        buttonRef.current?.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    panelRef.current?.querySelector<HTMLElement>("a")?.focus();
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [open]);

  const isActive = (match: string[]) => match.some((m) => pathname === m || pathname.startsWith(`${m}/`));

  return (
    <>
    <header className={cn("sticky top-0 z-50 border-b bg-ivory/95 backdrop-blur transition-shadow", scrolled ? "border-ivory-edge shadow-[0_6px_24px_-14px_rgba(12,26,51,0.35)]" : "border-transparent")}>
      <div className="container-x flex h-[4.5rem] items-center justify-between gap-6">
        <Logo />

        <nav aria-label="Main" className="hidden lg:block">
          <ul className="flex items-center gap-1 xl:gap-2">
            {NAV.map((item) => {
              const active = isActive(item.match);
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "relative block px-2.5 py-2 text-[0.82rem] font-semibold tracking-wide transition-colors xl:px-3",
                      active ? "text-navy" : "text-ink-soft hover:text-navy",
                      "after:absolute after:inset-x-2.5 after:bottom-0.5 after:h-[2px] after:origin-left after:scale-x-0 after:bg-gold after:transition-transform after:duration-300 hover:after:scale-x-100 xl:after:inset-x-3",
                      active && "after:scale-x-100",
                    )}
                  >
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="flex items-center gap-3">
          <Link href="/join" className="btn btn-primary btn-sm hidden sm:inline-flex">
            Join NWCC
          </Link>
          <button
            ref={buttonRef}
            type="button"
            className="inline-flex h-11 w-11 items-center justify-center border border-navy/30 text-navy lg:hidden"
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? "Close menu" : "Open menu"}
            onClick={() => setOpen((v) => !v)}
          >
            <Icon name={open ? "close" : "menu"} size={22} />
          </button>
        </div>
      </div>
    </header>

      {/* Mobile menu: a sibling of the header, because backdrop-blur on the header would make it the containing block for fixed children */}
      <div
        id="mobile-menu"
        ref={panelRef}
        hidden={!open}
        className="fixed inset-x-0 top-[4.5rem] bottom-0 z-40 overflow-y-auto border-t border-ivory-edge bg-ivory lg:hidden"
      >
        <nav aria-label="Main (mobile)" className="container-x py-6">
          <ul className="divide-y divide-ivory-edge">
            {NAV.map((item) => {
              const active = isActive(item.match);
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    className={cn("flex items-center justify-between py-4 font-display text-3xl", active ? "text-navy" : "text-ink")}
                  >
                    {item.label}
                    <Icon name="arrow" size={20} className="text-gold" />
                  </Link>
                </li>
              );
            })}
          </ul>
          <div className="mt-8 grid gap-3 sm:grid-cols-2">
            <Link href="/join" className="btn btn-primary">
              Join NWCC
            </Link>
            <Link href="/contact" className="btn btn-secondary">
              Contact us
            </Link>
          </div>
        </nav>
      </div>
    </>
  );
}
