<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:docs-authoring -->
# Docs content model

The `/docs` section serves two content trees, resolved per request from the
`joidy-lang` cookie (`es` default, `en` fallback to the other language when a
translation does not exist yet):

- `content/docs/{es,en}/` — the **official Joidy documentation**, generated
  from `joidy/docs/*.md` by `npm run docs:sync`
  (`scripts/sync-official-docs.mjs`). Never edit generated files directly;
  edit the source `.md` in the joidy repo and re-run the sync. Most official
  docs are Spanish-first (`es/` generated); a few are English-first
  (`api`, `ci-pipeline`, `realtime-security`, `adr`) and expect hand-written
  `es/` translations. Translations in the non-source language are
  hand-maintained MDX — do not overwrite them with the sync script.
- `content/guides/{en,es}/` — curated user-facing guides, maintained by hand.

`src/lib/docs-content.ts` owns slug scanning, section grouping, ordering and
language fallback. Sidebar sections: `guides`, `principal`, `reference`, `adr`.

# Docs authoring (`content/**/*.mdx`)

Docs pages are rendered with `next-mdx-remote` v6 + `remark-gfm` using its
secure defaults (`blockJS: true`, `blockDangerousJS: true`). Consequences for
authors:

- Any `{expression}` written in prose is **silently stripped** from the rendered
  output — no build error, no warning. Do not use `{variables}` or JSX
  expressions in prose; write `\{` for a literal brace outside code.
- Keep all `{...}` braces inside fenced code blocks or inline code spans; those
  are safe.
- JSX void elements must be self-closed (`<img ... />`, not `<img ...>`).
- `#anchor` links must match the github-slugger id of the target heading in
  the SAME language version of the doc — heading translations change slugs.
- `next-mdx-remote` is archived upstream. The pinned v6 is retained knowingly
  (secure defaults, no current breakage); migration to `@next/mdx` or a
  maintained alternative is tracked separately (issue #76).
<!-- END:docs-authoring -->
