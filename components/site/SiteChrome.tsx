"use client";

import { useEffect, useId, useState } from "react";
import { usePathname } from "next/navigation";
import { AccountArea } from "@/components/AccountArea";
import { uiStringsFor } from "@/lib/ui-strings";

type NavEntry = { label: string; href: string };
type FooterGroup = { title?: string; links?: NavEntry[] };
type BrandLogo = { src?: string; alt?: string; width?: number; height?: number } | string | null;
type ChromeConfig = {
  nav?: NavEntry[];
  footerGroups?: FooterGroup[];
  footerNote?: string;
  brandLogo?: BrandLogo;
  brandName?: string;
  name?: string;
  siteName?: string;
  routes?: { path: string; navLabel?: string; title?: string }[];
};

export type SiteChromeProps = {
  config?: ChromeConfig;
  currentPath?: string;
};

const FALLBACK_NAV: NavEntry[] = [
  { label: "OC Maker", href: "/" },
  { label: "Pricing", href: "/pricing/" },
  { label: "Contact", href: "/contact/" },
];

const FALLBACK_GROUPS: FooterGroup[] = [
  {
    title: "Pages",
    links: [
      { label: "Home", href: "/" },
      { label: "Pricing", href: "/pricing/" },
      { label: "Contact", href: "/contact/" },
    ],
  },
  {
    title: "Legal",
    links: [
      { label: "Refund policy", href: "/refund/" },
      { label: "Privacy policy", href: "/privacy/" },
      { label: "Terms of use", href: "/terms/" },
      { label: "Cookie policy", href: "/cookies/" },
    ],
  },
];

const REQUIRED_LINKS: NavEntry[] = [
  { label: "Contact", href: "/contact/" },
  { label: "Refund policy", href: "/refund/" },
  { label: "Privacy policy", href: "/privacy/" },
  { label: "Terms of use", href: "/terms/" },
  { label: "Cookie policy", href: "/cookies/" },
];

function isCurrent(href: string, path: string): boolean {
  const norm = (p: string) => {
    const trimmed = p.split("#")[0].split("?")[0];
    if (trimmed.length > 1 && trimmed.endsWith("/")) return trimmed.slice(0, -1);
    return trimmed || "/";
  };
  return norm(href) === norm(path || "/");
}

function PegMark({ size = 28 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true" focusable="false">
      <rect x="2" y="11" width="11" height="10" rx="5" fill="#f5c13c" />
      <circle cx="16" cy="16" r="6" fill="#fff4ec" stroke="#2a0d18" strokeWidth="2" />
      <rect x="19" y="11" width="11" height="10" rx="5" fill="#e0688c" />
    </svg>
  );
}

export function SiteHeader({ config, currentPath }: SiteChromeProps) {
  const t = uiStringsFor("en");
  const pathname = usePathname();
  const path = pathname || currentPath || "/";
  const [open, setOpen] = useState(false);
  const drawerId = useId();

  useEffect(() => {
    setOpen(false);
  }, [path]);

  const cfg: ChromeConfig = config ?? {};
  const nav: NavEntry[] = config && config.nav && config.nav.length ? config.nav : FALLBACK_NAV;
  // The brand already links to "/" on the same row, and Contact is always
  // reachable; keep one entry per destination (phone drawer included).
  const normHref = (href: string) => {
    const p = (href || "/").split("#")[0].split("?")[0];
    if (p.length > 1 && p.endsWith("/")) return p.slice(0, -1);
    return p || "/";
  };
  const seenHrefs = new Set<string>(["/"]);
  const headerNav: NavEntry[] = [];
  for (const entry of nav) {
    const key = normHref(entry.href);
    if (seenHrefs.has(key)) continue;
    seenHrefs.add(key);
    headerNav.push(entry);
  }
  if (!seenHrefs.has("/contact")) {
    seenHrefs.add("/contact");
    headerNav.push({ label: t.footerContact, href: "/contact/" });
  }
  const brandName = cfg.brandName || cfg.siteName || cfg.name || t.brandName;
  const logo = config ? config.brandLogo : undefined;
  const logoUrl = typeof logo === "string" ? logo : logo && typeof logo === "object" ? logo.src : undefined;
  const logoAlt = typeof logo === "object" && logo?.alt ? logo.alt : `${brandName} logo`;

  return (
    <header className="oc-header" data-site-header>
      <div className="oc-header-inner">
        <a
          className="oc-brand"
          href="/"
          aria-label={`${brandName} home`}
          aria-current={isCurrent("/", path) ? "page" : undefined}
        >
          {logoUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              className="brand-logo"
              src={logoUrl}
              alt={logoAlt}
              width={typeof logo === "object" && logo?.width ? logo.width : 32}
              height={typeof logo === "object" && logo?.height ? logo.height : 32}
            />
          ) : (
            <PegMark />
          )}
          <span>{brandName}</span>
        </a>
        <nav className="oc-nav" aria-label={t.navLabel}>
          {headerNav.map((entry) => (
            <a
              key={entry.href}
              href={entry.href}
              aria-current={isCurrent(entry.href, path) ? "page" : undefined}
            >
              {entry.label}
            </a>
          ))}
        </nav>
        <div className="oc-header-right">
          <span className="oc-account-slot">
            <AccountArea />
          </span>
          <button
            type="button"
            className="oc-menu-btn"
            aria-expanded={open}
            aria-controls={drawerId}
            onClick={() => setOpen((v) => !v)}
          >
            {open ? t.menuClose : t.menuOpen}
          </button>
        </div>
      </div>
      <div id={drawerId} className={`oc-drawer${open ? " is-open" : ""}`} hidden={!open}>
        <div className="oc-drawer-links">
          {headerNav.map((entry) => (
            <a
              key={`drawer-${entry.href}`}
              className="oc-nav-link"
              href={entry.href}
              aria-current={isCurrent(entry.href, path) ? "page" : undefined}
              onClick={() => setOpen(false)}
            >
              {entry.label}
            </a>
          ))}
          <AccountArea layout="list" />
        </div>
      </div>
    </header>
  );
}

export function SiteFooter({ config }: SiteChromeProps) {
  const t = uiStringsFor("en");
  const cfg: ChromeConfig = config ?? {};
  const baseGroups: FooterGroup[] =
    config && config.footerGroups && config.footerGroups.length
      ? config.footerGroups
      : FALLBACK_GROUPS.slice();
  const linked = new Set<string>();
  for (const group of baseGroups) for (const link of group.links ?? []) linked.add(link.href);
  const missing = REQUIRED_LINKS.filter((l) => !linked.has(l.href));
  const groups: FooterGroup[] = baseGroups.map((g) => ({ ...g, links: [...(g.links ?? [])] }));
  if (missing.length) {
    groups.push({ title: t.footerLegal, links: missing });
  }
  const brandName = cfg.brandName || cfg.siteName || cfg.name || t.brandName;
  const note = cfg.footerNote || t.footerNote;

  return (
    <footer className="oc-footer" data-site-footer>
      <div className="oc-shell">
        <div className="oc-footer-grid">
          <div className="oc-footer-brand-col">
            <div className="oc-footer-brand">
              <PegMark size={24} />
              <span>{brandName}</span>
            </div>
            <p className="oc-footer-note">{note}</p>
          </div>
          {groups.map((group, i) => (
            <div key={`${group.title ?? "group"}-${i}`}>
              <h3>{group.title || (i === 0 ? t.footerPages : t.footerLegal)}</h3>
              <ul>
                {(group.links ?? []).map((link) => (
                  <li key={link.href}>
                    <a href={link.href}>{link.label}</a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <p className="oc-footer-legal">
          © {new Date().getFullYear()} {brandName}
        </p>
      </div>
    </footer>
  );
}
