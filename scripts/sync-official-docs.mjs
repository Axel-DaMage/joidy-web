#!/usr/bin/env node
/**
 * sync-official-docs.mjs — converts the official Joidy documentation
 * (joidy/docs, all .md files recursively) into MDX content for the website.
 *
 * Usage:
 *   node scripts/sync-official-docs.mjs [sourceDir]
 *
 * Defaults: sourceDir = ../joidy/docs (relative to repo root),
 * output      = content/docs/{en,es}/ (relative to repo root).
 *
 * The official docs are Spanish-first; files listed in LANG_OVERRIDES are
 * already English and become the `en` source instead. Everything else is
 * generated under `es` and expects a hand-maintained translation under `en`.
 *
 * Only files recorded in `.sync-manifest.json` (previously generated output)
 * are deleted on each run — hand-maintained translations living next to the
 * generated files are never touched. Never edit generated files directly;
 * edit the source .md in the joidy repo and re-run.
 */

import { copyFile, mkdir, readdir, readFile, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SOURCE = path.resolve(process.argv[2] ?? path.join(ROOT, '..', 'joidy', 'docs'));
const OUT = path.join(ROOT, 'content', 'docs');
const MANIFEST = path.join(OUT, '.sync-manifest.json');
const ASSETS_OUT = path.join(ROOT, 'public', 'docs-assets');
const GH_BLOB = 'https://github.com/Axel-DaMage/joidy/blob/development';
const GH_RAW = 'https://raw.githubusercontent.com/Axel-DaMage/joidy/development';

// Files already written in English upstream — they seed `content/docs/en/`
// and expect a hand-maintained `es` translation. Everything else seeds `es`.
const LANG_OVERRIDES = new Map([
  ['api.md', 'en'],
  ['ci-pipeline.md', 'en'],
  ['realtime-security.md', 'en'],
  ['adr/README.md', 'en'],
]);

const SLUG_INVALID = /[^a-z0-9\-/]/g;

function relPath(file) {
  return path.relative(SOURCE, file).split(path.sep).join('/');
}

// 'adr/0001-x.md' -> 'adr/0001-x' · 'STYLE_GUIDE.md' -> 'style-guide'
// 'adr/README.md' -> 'adr' · 'index.md' -> 'index'
function slugFor(rel) {
  let slug = rel.replace(/\.md$/i, '');
  const segments = slug.split('/');
  if (segments[segments.length - 1].toLowerCase() === 'readme') {
    segments.pop();
    if (segments.length === 0) return 'index';
  }
  slug = segments.join('/').toLowerCase().replace(/_/g, '-').replace(SLUG_INVALID, '');
  return slug;
}

async function* walk(dir) {
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) yield* walk(full);
    else if (/\.md$/i.test(entry.name)) yield full;
  }
}

// ---------------------------------------------------------------------------
// Markdown -> MDX-safe prose transforms (code fences and inline code untouched)
// ---------------------------------------------------------------------------

function splitInlineCode(segment) {
  // Returns [{text, code, ticks}] — backtick runs of any length pair up.
  const parts = [];
  let i = 0;
  let buf = '';
  while (i < segment.length) {
    if (segment[i] !== '`') {
      buf += segment[i++];
      continue;
    }
    let run = 0;
    while (segment[i + run] === '`') run++;
    const ticks = '`'.repeat(run);
    const close = segment.indexOf(ticks, i + run);
    if (close === -1) {
      buf += segment.slice(i);
      break;
    }
    if (buf) parts.push({ text: buf, code: false, ticks: '' });
    parts.push({ text: segment.slice(i + run, close), code: true, ticks });
    buf = '';
    i = close + run;
  }
  if (buf) parts.push({ text: buf, code: false, ticks: '' });
  return parts;
}

function repoPathFor(absPath) {
  // Map an absolute path inside the joidy repo to a repo-relative posix path.
  const repoRoot = path.dirname(SOURCE); // joidy/docs -> joidy
  const rel = path.relative(repoRoot, absPath).split(path.sep).join('/');
  return rel;
}

function isInsideDocs(absPath) {
  return absPath.startsWith(SOURCE + path.sep) || absPath === SOURCE;
}

function rewriteDestination(dest, fromDir, isImage) {
  const hashIndex = dest.indexOf('#');
  const hash = hashIndex === -1 ? '' : dest.slice(hashIndex);
  let file = hashIndex === -1 ? dest : dest.slice(0, hashIndex);
  const angle = file.startsWith('<') && file.endsWith('>');
  if (angle) file = file.slice(1, -1);
  file = file.trim();
  if (!file || /^(https?:|mailto:|tel:|data:)/i.test(file)) {
    return dest; // absolute — untouched (hash already excluded above)
  }
  const abs = path.resolve(SOURCE, fromDir, file);
  if (isImage) {
    if (isInsideDocs(abs)) {
      const rel = path.relative(SOURCE, abs).split(path.sep).join('/');
      if (rel.startsWith('assets/')) return `/docs-assets/${rel.slice('assets/'.length)}${hash}`;
    }
    return `${GH_RAW}/${repoPathFor(abs)}${hash}`;
  }
  if (/\.mdx?$/i.test(file)) {
    if (isInsideDocs(abs)) {
      return `/docs/${slugFor(path.relative(SOURCE, abs))}${hash}`;
    }
    return `${GH_BLOB}/${repoPathFor(abs)}${hash}`;
  }
  // Any other repo-relative path (LICENSE, scripts/, frontend/...) -> GitHub.
  return `${GH_BLOB}/${repoPathFor(abs)}${hash}`;
}

const LINK_RE = /(!?)\[([^\]]*)\]\(\s*(<[^>]*>|[^)\s]+)(\s+"[^"]*")?\s*\)/g;

function transformProseText(text) {
  // 1) <img src="assets/..."> raw HTML -> public asset path, self-closed
  //    (MDX/JSX requires void elements to end with />).
  let out = text.replace(
    /(<img\b[^>]*?\bsrc=")assets\/([^"?#]+)("[^>]*?)\/?>/g,
    '$1/docs-assets/$2$3 />',
  );
  // Self-close any bare <img ...> void tags (MDX/JSX requires />).
  out = out.replace(/<img\b[^>]*>/g, (m) =>
    m.endsWith('/>') ? m : m.replace(/>$/, ' />'),
  );

  // 2) MDX safety: escape `{` (expression) and `<X` (component-looking tag)
  //    in prose. Lowercase HTML tags (<details>, <img>) are left alone.
  out = out.replace(/\{/g, '\\{').replace(/<(?=[A-Z])/g, '\\<');
  return out;
}

function rewriteLinks(line, fromDir) {
  // Runs on the whole prose line — link labels may themselves contain
  // inline code (e.g. [`PRIVACY.md`](../PRIVACY.md)).
  return line.replace(LINK_RE, (match, bang, label, dest, title) => {
    const isImage = bang === '!';
    const cleanDest = dest.startsWith('<') && dest.endsWith('>') ? dest.slice(1, -1) : dest;
    const rewritten = rewriteDestination(cleanDest, fromDir, isImage);
    const titlePart = title ?? '';
    return `${bang}[${label}](${rewritten}${titlePart})`;
  });
}

function transformMarkdown(src, fromDir) {
  const lines = src.split('\n');
  const out = [];
  let inFence = false;
  for (const line of lines) {
    const fence = line.match(/^\s*(```+|~~~+)/);
    if (fence) {
      inFence = !inFence;
      out.push(line);
      continue;
    }
    if (inFence) {
      out.push(line);
      continue;
    }
    // Prose line: links first (labels may contain code spans), then MDX
    // escaping only outside inline code.
    const linked = rewriteLinks(line, fromDir);
    const parts = splitInlineCode(linked);
    out.push(
      parts
        .map((p) =>
          p.code ? `${p.ticks}${p.text}${p.ticks}` : transformProseText(p.text),
        )
        .join(''),
    );
  }
  return out.join('\n');
}

// ---------------------------------------------------------------------------
// Frontmatter extraction
// ---------------------------------------------------------------------------

function stripMarkdown(text) {
  // Mask inline code spans first so identifier underscores
  // (NAV_ITEM_DEFS) and other code characters survive stripping.
  const codes = [];
  const masked = text.replace(/`[^`\n]*`/g, (m) => {
    codes.push(m.slice(1, -1));
    return `\u0000${codes.length - 1}\u0000`;
  });
  return masked
    .replace(/!\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/[*_~]/g, '')
    .replace(/\\([{}<*_~])/g, '$1')
    .replace(/<[^>]+>/g, '')
    .replace(/\u0000(\d+)\u0000/g, (_, i) => codes[Number(i)])
    .replace(/\s+/g, ' ')
    .trim();
}

function cleanTitle(raw) {
  return raw
    .replace(/^#\s+/, '')
    .replace(/^Joidy\s*[-–—:]\s*/i, '')
    .replace(/\s*[-–—]\s*Joidy\b.*$/i, '')
    .replace(/\s*[-–—]\s*Documentation\s*$/i, '')
    .trim();
}

function extractFrontmatter(lines) {
  // Find the first H1 -> title; drop that line from the body.
  let title = '';
  let titleLineIndex = -1;
  for (let i = 0; i < lines.length; i++) {
    const m = lines[i].match(/^#\s+(.+?)\s*#*\s*$/);
    if (m) {
      title = cleanTitle(m[1]);
      titleLineIndex = i;
      break;
    }
    // Stop searching at the first real content if no H1 found early.
    if (i > 40) break;
  }

  // Description: first prose paragraph after the H1 (skip blanks, HTML
  // blocks, headings, lists, tables, fences, images). Paragraphs may wrap
  // across lines — accumulate continuation lines until a blank line or the
  // start of another block.
  const descLines = [];
  let inFence = false;
  const start = titleLineIndex === -1 ? 0 : titleLineIndex + 1;
  for (let i = start; i < lines.length; i++) {
    const line = lines[i];
    if (/^\s*```/.test(line)) {
      inFence = !inFence;
      if (descLines.length) break;
      continue;
    }
    if (inFence) continue;
    const trimmed = line.trim();
    if (!trimmed) {
      if (descLines.length) break;
      continue;
    }
    if (/^([#>\-|<!]|\|)/.test(trimmed)) {
      if (descLines.length) break;
      continue;
    }
    // Drop leading bold field labels ("**Causa:** ...") — they are entry
    // markers, not descriptive prose — and skip candidates that are nothing
    // but a label ("**Síntoma:**" alone).
    const candidate = trimmed.replace(/^\*\*[^*\n]{1,40}:\*\*\s*/, '');
    if (!descLines.length && candidate.length < 20) continue;
    if (candidate) descLines.push(candidate);
  }
  let description = stripMarkdown(descLines.join(' '));
  if (description.length > 160) {
    description = description.slice(0, 157).replace(/\s+\S*$/, '') + '…';
  }
  return { title, description, titleLineIndex };
}

function yamlEscape(value) {
  return `"${value.replace(/\\/g, '\\\\').replace(/"/g, '\\"')}"`;
}

// ---------------------------------------------------------------------------
// Main
// ---------------------------------------------------------------------------

// Remove directories left empty after deleting stale generated files
// (deepest first so parents collapse too).
async function pruneEmptyDirs(dir) {
  let entries;
  try {
    entries = await readdir(dir, { withFileTypes: true });
  } catch {
    return;
  }
  for (const entry of entries) {
    if (entry.isDirectory()) await pruneEmptyDirs(path.join(dir, entry.name));
  }
  try {
    if ((await readdir(dir)).length === 0) await rm(dir, { recursive: true });
  } catch {
    // Directory already gone or not removable — ignore.
  }
}

async function main() {
  // Delete only files generated by a previous run (manifest) — hand-written
  // translations sharing content/docs/{en,es}/ are preserved.
  let prevGenerated = [];
  try {
    prevGenerated = JSON.parse(await readFile(MANIFEST, 'utf-8'));
  } catch {
    // No manifest yet (first run) — nothing to clean.
  }
  for (const rel of prevGenerated) {
    await rm(path.join(OUT, rel), { force: true });
  }
  await pruneEmptyDirs(OUT);

  const files = [];
  for await (const file of walk(SOURCE)) files.push(file);
  files.sort();

  const written = [];
  for (const file of files) {
    const rel = relPath(file);
    const lang = LANG_OVERRIDES.get(rel) ?? 'es';
    const slug = slugFor(rel);
    if (!slug || slug.includes('..')) {
      console.warn(`skip (bad slug): ${rel}`);
      continue;
    }
    const fromDir = path.dirname(rel) === '.' ? '' : path.dirname(rel);

    const raw = await readFile(file, 'utf-8');
    const transformed = transformMarkdown(raw, fromDir);
    const bodyLines = transformed.split('\n');
    const { title, description, titleLineIndex } = extractFrontmatter(bodyLines);
    const body =
      titleLineIndex === -1
        ? transformed
        : [...bodyLines.slice(0, titleLineIndex), ...bodyLines.slice(titleLineIndex + 1)].join('\n');

    const fm = [
      '---',
      `title: ${yamlEscape(title || slug)}`,
      ...(description ? [`description: ${yamlEscape(description)}`] : []),
      '---',
      '',
    ].join('\n');

    const outDir = path.join(OUT, lang, path.dirname(slug) === '.' ? '' : path.dirname(slug));
    await mkdir(outDir, { recursive: true });
    const outFile = path.join(OUT, lang, `${slug}.mdx`);
    await writeFile(outFile, fm + body.replace(/^\n+/, ''), 'utf-8');
    written.push(`${lang}/${slug}.mdx`);
  }

  // Copy image assets referenced by the docs.
  const assetsDir = path.join(SOURCE, 'assets');
  try {
    await mkdir(ASSETS_OUT, { recursive: true });
    for (const entry of await readdir(assetsDir, { withFileTypes: true })) {
      if (entry.isFile()) {
        await copyFile(path.join(assetsDir, entry.name), path.join(ASSETS_OUT, entry.name));
      }
    }
  } catch {
    // No assets dir — fine.
  }

  // Record what this run generated so the next run can delete exactly those
  // files without touching hand-maintained translations.
  await mkdir(OUT, { recursive: true });
  await writeFile(MANIFEST, JSON.stringify(written, null, 2) + '\n', 'utf-8');

  const byLang = written.reduce((acc, w) => {
    const lang = w.split('/')[0];
    acc[lang] = (acc[lang] ?? 0) + 1;
    return acc;
  }, {});
  console.log(`sync-official-docs: ${files.length} source files ->`, byLang);
  console.log(`output: ${path.relative(ROOT, OUT)}/{${Object.keys(byLang).join(',')}}/`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
