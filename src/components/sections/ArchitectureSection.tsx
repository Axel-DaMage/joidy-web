"use client";

import { m } from "framer-motion";
import { useI18n } from "@/i18n";
import { Section } from "@/components/ui/Section";

export function ArchitectureSection() {
  const { t } = useI18n();

  return (
    <Section id="architecture" title={t.architecture.title}>
      <m.div
        initial={{ opacity: 0, y: 10 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: '-80px' }}
        transition={{ duration: 0.6 }}
        className="font-mono text-xs md:text-sm leading-relaxed max-w-2xl mx-auto overflow-hidden"
      >
        <div className="flex flex-col items-center overflow-hidden w-full">
          <pre className="text-[#555555] leading-tight">
            <span className="block">{`┌──────────────────────────────────────────────────────────────┐`}</span>
            <span className="block">{`│                        HOST / DOCKER                         │`}</span>
            <span className="block">{`│                                                              │`}</span>
            <span className="block">{`│    ┌──────────┐  ┌──────────┐  ┌──────────┐                  │`}</span>
            <span className="block">
              {`│    │ `}
              <span className="text-cyan-400 font-semibold">Frontend</span>
              {` │  │   `}
              <span className="text-blue-400 font-semibold">API</span>
              {`    │  │   `}
              <span className="text-violet-400 font-semibold">Yjs</span>
              {`    │                  │`}
            </span>
            <span className="block">
              {`│    │`}
              <span className="text-cyan-400">SvelteKit</span>
              {` │  │ `}
              <span className="text-blue-400">FastAPI</span>
              {`  │  │ `}
              <span className="text-violet-400">Node WS</span>
              {`  │                  │`}
            </span>
            <span className="block">
              {`│    │  `}
              <span className="text-emerald-400">:3000</span>
              {`   │  │  `}
              <span className="text-emerald-400">:8000</span>
              {`   │  │  `}
              <span className="text-emerald-400">:8003</span>
              {`   │                  │`}
            </span>
            <span className="block">{`│    └─────┬────┘  └─────┬────┘  └─────┬────┘                  │`}</span>
            <span className="block">{`│          └─────────────┼─────────────┘                       │`}</span>
            <span className="block">{`│                        │                                     │`}</span>
            <span className="block">{`│          ┌─────────────┼─────────────┐                       │`}</span>
            <span className="block">{`│          ▼             ▼             ▼                       │`}</span>
            <span className="block">{`│    ┌─────┴────┐  ┌─────┴────┐ ┌──────┴─────┐                 │`}</span>
            <span className="block">
              {`│    │    `}
              <span className="text-purple-400 font-semibold">AI</span>
              {`    │  │  `}
              <span className="text-amber-400 font-semibold">Worker</span>
              {`  │ │ `}
              <span className="text-rose-400 font-semibold">PostgreSQL</span>
              {` │                 │`}
            </span>
            <span className="block">
              {`│    │ `}
              <span className="text-purple-400">FastAPI</span>
              {`  │  │ `}
              <span className="text-amber-400">asyncio</span>
              {`  │ │ `}
              <span className="text-rose-400">+ pgvector</span>
              {` │                 │`}
            </span>
            <span className="block">
              {`│    │ `}
              <span className="text-[#888888]">int:8002</span>
              {` │  │ `}
              <span className="text-[#888888]">int:8001</span>
              {` │ │  `}
              <span className="text-[#888888]">int:5432</span>
              {`  │                 │`}
            </span>
            <span className="block">{`│    └──────────┘  └──────────┘ └──────┬─────┘                 │`}</span>
            <span className="block">{`│                                      │                       │`}</span>
            <span className="block">{`│                               ┌─────┴────┐                   │`}</span>
            <span className="block">
              {`│                               │  `}
              <span className="text-rose-400 font-semibold">Backup</span>
              {`  │                   │`}
            </span>
            <span className="block">
              {`│                               │ `}
              <span className="text-rose-400">pg_dump</span>
              {`  │                   │`}
            </span>
            <span className="block">{`│                               └──────────┘                   │`}</span>
            <span className="block">{`│                                                              │`}</span>
            <span className="block">{`└──────────────────────────────────────────────────────────────┘`}</span>
            <span className="block">{`                                                              `}</span>
            <span className="block">
              <span className="text-[#555555]">{`published `}</span>
              <span className="text-emerald-400">{`:3000 (ui) · :8000 (api) · :8003 (yjs)`}</span>
              <span className="text-[#555555]">{`  → 127.0.0.1 (BIND_ADDR)`}</span>
            </span>
            <span className="block">
              <span className="text-[#555555]">{`internal  `}</span>
              <span className="text-[#888888]">{`:8002 (ai) · :8001 (worker) · :5432 (db)`}</span>
              <span className="text-[#555555]">{`  → compose network only`}</span>
            </span>
            <span className="block">
              <span className="text-[#555555]">{`profiles  `}</span>
              <span className="text-[#888888]">{`ai · backup`}</span>
              <span className="text-[#555555]">{`  → opt-in compose profiles (on via joidy up)`}</span>
            </span>
          </pre>
        </div>
      </m.div>
    </Section>
  );
}
