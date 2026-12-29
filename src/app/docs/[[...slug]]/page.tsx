import { MDXRemote } from 'next-mdx-remote/rsc';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import GithubSlugger from 'github-slugger';
import { isValidElement, type ComponentPropsWithoutRef, type ReactNode } from 'react';
import remarkGfm from 'remark-gfm';
import rehypeSlug from 'rehype-slug';
import esDict from '@/i18n/es.json';
import enDict from '@/i18n/en.json';
import {
  getDoc,
  getRequestLang,
  listAllSlugs,
  listDocs,
  type DocNavItem,
} from '@/lib/docs-content';
import type { Lang } from '@/types';

interface DocPageProps {
  params: Promise<{ slug?: string[] }>;
}

const dicts = { es: esDict, en: enDict } as const;

interface TocItem {
  depth: number;
  text: string;
  id: string;
}

// Reduce markdown heading content to its plain-text equivalent so
// TOC labels and slugs match what rehype-slug derives from rendered text.
// `_`/`__` are only emphasis at word boundaries (CommonMark) — intraword
// underscores in identifiers like OBSIDIAN_VAULT_PATH must be preserved.
function headingToText(raw: string): string {
  return raw
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/`([^`]*)`/g, '$1')
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/\*([^*]+)\*/g, '$1')
    .replace(/(^|\s)__([^_]+)__(?=\s|$)/g, '$1$2')
    .replace(/(^|\s)_([^_]+)_(?=\s|$)/g, '$1$2')
    .replace(/~~([^~]+)~~/g, '$1')
    .trim();
}

function extractToc(content: string): TocItem[] {
  const slugger = new GithubSlugger();
  const items: TocItem[] = [];
  let inFence = false;
  for (const line of content.split('\n')) {
    if (/^\s*```/.test(line)) {
      inFence = !inFence;
      continue;
    }
    if (inFence) continue;
    const match = /^(#{2,4})\s+(.+)$/.exec(line);
    if (!match) continue;
    const text = headingToText(match[2]);
    items.push({ depth: match[1].length, text, id: slugger.slug(text) });
  }
  return items;
}

export async function generateStaticParams() {
  // Every slug that exists in any language/root; `index` is the /docs
  // landing rendered when no slug is present.
  const slugs = await listAllSlugs();
  return [
    ...slugs.map((slug) => ({ slug: slug.split('/') })),
    { slug: [] },
  ];
}

export async function generateMetadata({ params }: DocPageProps) {
  const [lang, resolvedParams] = await Promise.all([getRequestLang(), params]);
  const slugArray = resolvedParams.slug || [];
  const slug = slugArray.length === 0 ? 'index' : slugArray.join('/');
  const doc = await getDoc(slug, lang);

  if (!doc) {
    return { title: { absolute: 'Not Found - Joidy Docs' } };
  }

  const canonical = slug === 'index' ? '/docs' : `/docs/${slug}`;
  return {
    title: { absolute: `${doc.title} - Joidy Docs` },
    ...(doc.description ? { description: doc.description } : {}),
    alternates: { canonical },
  };
}

// Helper to extract plain text from React children
const extractText = (children: ReactNode): string => {
  if (typeof children === 'string') return children;
  if (typeof children === 'number') return String(children);
  if (Array.isArray(children)) return children.map(extractText).join('');
  if (isValidElement<{ children?: ReactNode }>(children)) return extractText(children.props.children);
  return '';
};

// Merge design classes with any className supplied through MDX props: the
// design classes always apply and incoming classes are appended after them.
const cn = (...classes: (string | undefined)[]) => classes.filter(Boolean).join(' ');

// Custom MDX components for styling and colors
const mdxComponents = {
  table: (props: ComponentPropsWithoutRef<'table'>) => (
    <div className="not-prose overflow-x-auto my-8 rounded-lg border border-[#333] shadow-lg">
      <table
        {...props}
        className={cn('w-full text-sm text-left border-collapse m-0', props.className)}
      />
    </div>
  ),
  th: (props: ComponentPropsWithoutRef<'th'>) => (
    <th
      {...props}
      className={cn('px-6 py-4 bg-[#0a0a0a] border-b border-[#333] text-[#10b981] font-mono tracking-wider uppercase text-xs whitespace-nowrap', props.className)}
    />
  ),
  td: (props: ComponentPropsWithoutRef<'td'>) => {
    // Extract the text recursively in case it is wrapped in other nodes
    const text = extractText(props.children).trim();
    let colorClass = "text-[#cccccc]";

    if (text === 'Yes' || text === 'Sí') colorClass = "text-[#10b981] font-bold";
    if (text === 'No') colorClass = "text-[#ef4444]";

    return (
      <td
        {...props}
        className={cn('px-6 py-4 border-b border-[#222] bg-[#111111]', props.className, colorClass)}
      />
    )
  },
  code: (props: ComponentPropsWithoutRef<'code'>) => {
    // Check whether this is a code block (pre > code) or inline code
    const isBlock = props.className?.includes('language-');
    if (isBlock) {
      return <code {...props} />;
    }
    return (
      <code
        {...props}
        className={cn('!text-[#10b981] !bg-[#1a1a1a] px-1.5 py-0.5 rounded font-mono text-[0.9em] border border-[#333] before:content-none after:content-none', props.className)}
      />
    );
  },
  a: ({ href, className, ...props }: ComponentPropsWithoutRef<'a'>) => {
    const linkClass = cn('text-[#10b981] hover:text-[#34d399] transition-colors decoration-dashed underline-offset-4', className);
    if (href?.startsWith('/')) {
      return <Link href={href} className={linkClass} {...props} />;
    }
    return <a className={linkClass} href={href} {...props} />;
  }
};

function GuidesIndex({ lang, items }: { lang: Lang; items: DocNavItem[] }) {
  const t = dicts[lang].docs;
  const guides = items.filter((i) => i.section === 'guides');
  if (guides.length === 0) return null;
  return (
    <section className="mt-12 pt-8 border-t border-[#1a1a1a]">
      <h2 className="font-mono text-sm tracking-wider text-[#777777] uppercase mb-4">
        {t.guidesHeading}
      </h2>
      <div className="grid sm:grid-cols-2 gap-3">
        {guides.map((g) => (
          <Link
            key={g.slug}
            href={`/docs/${g.slug}`}
            className="block p-4 bg-[#0a0a0a] border border-[#1a1a1a] hover:border-[#333333] hover:bg-[#111111] transition-colors"
          >
            <span className="font-mono text-sm tracking-wider text-white">
              {g.title}
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
}

export default async function DocPage({ params }: DocPageProps) {
  const [lang, resolvedParams] = await Promise.all([getRequestLang(), params]);
  const t = dicts[lang].docs;
  const slugArray = resolvedParams.slug || [];
  const slug = slugArray.length === 0 ? 'index' : slugArray.join('/');

  const doc = await getDoc(slug, lang);
  if (!doc) {
    notFound();
  }

  const navItems = await listDocs(lang);
  const toc = extractToc(doc.content);
  const isIndex = slug === 'index';
  const docIndex = isIndex ? -1 : navItems.findIndex((entry) => entry.slug === slug);
  const prevDoc = docIndex > 0 ? navItems[docIndex - 1] : null;
  const nextDoc =
    docIndex >= 0 && docIndex < navItems.length - 1 ? navItems[docIndex + 1] : null;

  return (
    <article className="prose max-w-none">
      <header className="mb-8 pb-6 border-b border-[#1a1a1a]">
        <h1 className="font-mono text-3xl md:text-4xl tracking-[0.1em] text-white mb-4">
          {doc.title}
        </h1>
        {doc.description && (
          <p className="text-[#888888] text-lg leading-relaxed">
            {doc.description}
          </p>
        )}
      </header>
      {toc.length >= 4 && (
        <nav className="not-prose mb-10 rounded-lg border border-[#1a1a1a] bg-[#0a0a0a] p-5">
          <h2 className="font-mono text-[10px] tracking-widest text-[#555555] uppercase mb-3">
            {t.onThisPage}
          </h2>
          <ul className="space-y-1.5">
            {toc.map((item) => (
              <li
                key={item.id}
                style={{ paddingLeft: `${(item.depth - 2) * 1.25}rem` }}
              >
                <a
                  href={`#${item.id}`}
                  className="font-mono text-xs tracking-wider text-[#888888] hover:text-[#10b981] transition-colors"
                >
                  {item.text}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      )}
      {/* next-mdx-remote v6: blockJS/blockDangerousJS default to true — {expressions}
          in MDX prose are silently stripped. See the docs-authoring note in AGENTS.md. */}
      <MDXRemote
        source={doc.content}
        options={{
          mdxOptions: {
            remarkPlugins: [remarkGfm],
            rehypePlugins: [rehypeSlug],
          },
        }}
        components={mdxComponents}
      />
      {isIndex && <GuidesIndex lang={lang} items={navItems} />}
      {(prevDoc || nextDoc) && (
        <nav className="not-prose mt-12 pt-6 border-t border-[#1a1a1a] flex items-center justify-between gap-4">
          {prevDoc ? (
            <Link
              href={`/docs/${prevDoc.slug}`}
              className="font-mono text-xs tracking-wider text-[#888888] hover:text-[#10b981] transition-colors"
            >
              ← {prevDoc.title}
            </Link>
          ) : (
            <span />
          )}
          {nextDoc ? (
            <Link
              href={`/docs/${nextDoc.slug}`}
              className="font-mono text-xs tracking-wider text-[#888888] hover:text-[#10b981] transition-colors"
            >
              {nextDoc.title} →
            </Link>
          ) : (
            <span />
          )}
        </nav>
      )}
    </article>
  );
}
