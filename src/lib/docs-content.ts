import { readFile, readdir } from 'node:fs/promises';
import path from 'node:path';
import matter from 'gray-matter';
import { cache } from 'react';
import { cookies } from 'next/headers';
import type { Lang } from '@/types';

// Official docs are generated into content/docs/{lang}/ by
// scripts/sync-official-docs.mjs; curated guides live in
// content/guides/{lang}/ and are maintained by hand. All fs paths are
// built with literal `content/...` prefixes so Turbopack only traces
// that subtree into the server output.

export const DOCS_LANGS: readonly Lang[] = ['es', 'en'];
export const DEFAULT_DOCS_LANG: Lang = 'es';

export type DocsSection = 'guides' | 'principal' | 'reference' | 'adr';

// Sidebar/nav grouping — mirrors the sections of the official docs index.
const SECTION_BY_SLUG: Record<string, DocsSection> = {
  'getting-started': 'guides',
  installation: 'guides',
  features: 'guides',
  integrations: 'guides',
  'api-reference': 'guides',
  operations: 'guides',
  security: 'guides',
  faq: 'guides',
  architecture: 'principal',
  api: 'principal',
  database: 'principal',
  frontend: 'principal',
  worker: 'principal',
  'ai-service': 'principal',
  configuration: 'principal',
  gamification: 'principal',
  development: 'principal',
  troubleshooting: 'principal',
  a11y: 'reference',
  i18n: 'reference',
  'style-guide': 'reference',
  monitoring: 'reference',
  community: 'reference',
  'realtime-security': 'reference',
  'security-compliance': 'reference',
  desktop: 'reference',
};

const SECTION_ORDER: DocsSection[] = ['guides', 'principal', 'reference', 'adr'];

// Canonical ordering inside each section (same order as the official index).
const SLUG_ORDER: Record<DocsSection, string[]> = {
  guides: [
    'getting-started',
    'installation',
    'features',
    'integrations',
    'api-reference',
    'operations',
    'security',
    'faq',
  ],
  principal: [
    'architecture',
    'api',
    'database',
    'frontend',
    'worker',
    'ai-service',
    'configuration',
    'gamification',
    'development',
    'troubleshooting',
  ],
  reference: [
    'a11y',
    'i18n',
    'style-guide',
    'monitoring',
    'community',
    'realtime-security',
    'security-compliance',
    'desktop',
  ],
  adr: [
    'adr',
    'adr/0001-sveltekit-for-frontend',
    'adr/0002-sqlite-for-development',
    'adr/0003-jwt-authentication',
    'adr/0004-postgresql-pgvector',
    'adr/0005-rate-limiting-strategy',
    'adr/0006-websocket-realtime',
    'adr/0007-agpl-license',
  ],
};

const SLUG_PATTERN = /^[a-z0-9-]+(\/[a-z0-9-]+)*$/;

export function sectionFor(slug: string): DocsSection {
  if (slug === 'adr' || slug.startsWith('adr/')) return 'adr';
  return SECTION_BY_SLUG[slug] ?? 'principal';
}

export interface DocContent {
  slug: string;
  content: string;
  title: string;
  description?: string;
  /** Language the content was actually served in (may differ on fallback). */
  lang: Lang;
}

export interface DocNavItem {
  slug: string;
  title: string;
  section: DocsSection;
}

async function* walkMdx(dir: string): AsyncGenerator<string> {
  let entries;
  try {
    entries = await readdir(dir, { withFileTypes: true });
  } catch {
    return;
  }
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) yield* walkMdx(full);
    else if (entry.name.endsWith('.mdx')) yield full;
  }
}

function slugFromFile(langDir: string, file: string): string {
  const rel = path.relative(langDir, file).replace(/\\/g, '/').replace(/\.mdx$/, '');
  return rel === 'index' ? '' : rel;
}

// Union of every slug that exists in at least one language and one root.
// Root `index.mdx` maps to the /docs landing and is intentionally skipped.
export const listAllSlugs = cache(async (): Promise<string[]> => {
  const slugs = new Set<string>();
  for (const lang of DOCS_LANGS) {
    for (const kind of ['docs', 'guides'] as const) {
      const langDir = path.join(process.cwd(), 'content', kind, lang);
      for await (const file of walkMdx(langDir)) {
        const slug = slugFromFile(langDir, file);
        if (slug && SLUG_PATTERN.test(slug)) slugs.add(slug);
      }
    }
  }
  return [...slugs].sort();
});

async function readDocFile(file: string, slug: string) {
  let raw: string;
  try {
    raw = await readFile(file, 'utf-8');
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === 'ENOENT') return null;
    throw error;
  }
  const { data, content } = matter(raw);
  const fm = data as { title?: string; description?: string };
  const title =
    typeof fm.title === 'string' && fm.title.trim()
      ? fm.title
      : slug.split('/').pop()!.replace(/-/g, ' ');
  return {
    content,
    title,
    description: typeof fm.description === 'string' ? fm.description : undefined,
  };
}

// Resolve a doc for a language, falling back to the other language when the
// translation does not exist yet (docs ship incrementally).
export const getDoc = cache(
  async (slug: string, lang: Lang): Promise<DocContent | null> => {
    if (!SLUG_PATTERN.test(slug) && slug !== 'index') return null;
    const other: Lang = lang === 'es' ? 'en' : 'es';
    for (const tryLang of [lang, other]) {
      for (const kind of ['docs', 'guides'] as const) {
        const file = path.join(
          process.cwd(),
          'content',
          kind,
          tryLang,
          `${slug}.mdx`,
        );
        const doc = await readDocFile(file, slug);
        if (doc) return { slug, lang: tryLang, ...doc };
      }
    }
    return null;
  },
);

function orderIndex(slug: string, section: DocsSection): number {
  const order = SLUG_ORDER[section];
  const i = order.indexOf(slug);
  return i === -1 ? order.length : i;
}

// Ordered nav listing for one language — used by the sidebar, the docs
// index page and prev/next pagination. `index` is excluded (it is /docs).
export const listDocs = cache(async (lang: Lang): Promise<DocNavItem[]> => {
  const slugs = await listAllSlugs();
  const items: DocNavItem[] = [];
  for (const slug of slugs) {
    const doc = await getDoc(slug, lang);
    if (!doc) continue;
    items.push({ slug, title: doc.title, section: sectionFor(slug) });
  }
  items.sort((a, b) => {
    const sa = SECTION_ORDER.indexOf(a.section);
    const sb = SECTION_ORDER.indexOf(b.section);
    if (sa !== sb) return sa - sb;
    return orderIndex(a.slug, a.section) - orderIndex(b.slug, b.section);
  });
  return items;
});

// Language resolved server-side from the joidy-lang cookie (source of truth,
// same contract as the root layout). Defaults to Spanish.
export async function getRequestLang(): Promise<Lang> {
  const store = await cookies();
  const value = store.get('joidy-lang')?.value;
  return value === 'en' ? 'en' : DEFAULT_DOCS_LANG;
}
