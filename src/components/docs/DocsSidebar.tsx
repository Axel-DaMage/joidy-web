"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useI18n } from "@/i18n";
import type { DocNavItem, DocsSection } from "@/lib/docs-content";

const SECTION_ORDER: DocsSection[] = ["guides", "principal", "reference", "adr"];

export function DocsSidebar({ items }: { items: DocNavItem[] }) {
  const pathname = usePathname();
  const { t } = useI18n();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const groups = SECTION_ORDER.map((section) => ({
    section,
    items: items.filter((item) => item.section === section),
  })).filter((group) => group.items.length > 0);

  return (
    <>
      {/* Mobile Navigation Toggle */}
      <div className="md:hidden flex items-center justify-between border-b border-[#1a1a1a] pb-4 mb-4">
        <span className="font-mono text-xs tracking-wider text-[#777777]">
          {t.docs.menu}
        </span>
        <button
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          aria-expanded={mobileMenuOpen}
          aria-controls="docs-nav"
          className="font-mono text-xs tracking-wider text-white border border-[#333333] hover:border-white px-3 py-1.5 transition-all"
        >
          {mobileMenuOpen ? t.docs.menuClose : t.docs.menuOpen}
        </button>
      </div>

      {/* Sidebar */}
      <aside
        id="docs-nav"
        aria-label={t.a11y.docsNav}
        className={`
        ${mobileMenuOpen ? "block" : "hidden"} 
        md:block w-full md:w-64 flex-shrink-0 
        md:sticky md:top-24 md:h-[calc(100vh-8rem)] 
        overflow-y-auto pb-8 z-30 bg-black
      `}
      >
        <div className="space-y-8">
          <div>
            <Link
              href="/docs"
              onClick={() => setMobileMenuOpen(false)}
              className="font-mono text-xs tracking-[0.1em] text-white hover:text-[#888888] uppercase block mb-6"
            >
              {t.docs.overview}
            </Link>

            {groups.map((group) => (
              <div key={group.section} className="mb-6 last:mb-0">
                <h3 className="font-mono text-[10px] tracking-widest text-[#777777] uppercase mb-4">
                  {t.docs.sections[group.section]}
                </h3>
                <ul className="space-y-3">
                  {group.items.map((doc) => {
                    const href = `/docs/${doc.slug}`;
                    const isActive = pathname === href;
                    return (
                      <li key={doc.slug}>
                        <Link
                          href={href}
                          onClick={() => setMobileMenuOpen(false)}
                          className={`font-mono text-xs tracking-wider block transition-all relative pl-3 ${
                            isActive
                              ? "text-[#10b981]"
                              : "text-[#888888] hover:text-white"
                          }`}
                        >
                          {isActive && (
                            <span className="absolute left-0 top-1/2 -translate-y-1/2 w-1.5 h-1.5 bg-[#10b981] rounded-full" />
                          )}
                          {doc.title}
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </aside>
    </>
  );
}
