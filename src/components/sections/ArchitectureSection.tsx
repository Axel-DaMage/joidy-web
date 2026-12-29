"use client";

import { m } from "framer-motion";
import { useI18n } from "@/i18n";
import { Section } from "@/components/ui/Section";

interface ArchNodeProps {
  name: string;
  nameClass: string;
  sub: string;
  subClass: string;
  port?: string;
  portClass?: string;
}

function ArchNode({ name, nameClass, sub, subClass, port, portClass }: ArchNodeProps) {
  return (
    <div className="flex flex-col items-center border border-[#1a1a1a] bg-[#0a0a0a] px-2 py-2 whitespace-nowrap">
      <span className={`font-semibold ${nameClass}`}>{name}</span>
      <span className={subClass}>{sub}</span>
      {port && <span className={portClass}>{port}</span>}
    </div>
  );
}

export function ArchitectureSection() {
  const { t } = useI18n();

  return (
    <Section id="architecture" title={t.architecture.title}>
      <m.div
        initial={{ opacity: 0, y: 10 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: '-80px' }}
        transition={{ duration: 0.6 }}
        className="font-mono text-xs md:text-sm leading-relaxed max-w-2xl mx-auto w-full overflow-hidden"
      >
        <div className="flex flex-col items-center w-full">
          <div className="w-full border border-[#1a1a1a] bg-[#050505] px-4 py-5 md:px-8 md:py-6">
            <p className="mb-5 md:mb-6 text-center text-[#555555] tracking-[0.25em] uppercase">
              Host / Docker
            </p>
            <div className="grid grid-cols-3">
              <div className="px-1 md:px-2">
                <ArchNode
                  name="Frontend"
                  nameClass="text-cyan-400"
                  sub="SvelteKit"
                  subClass="text-cyan-400"
                  port=":3000"
                  portClass="text-emerald-400"
                />
              </div>
              <div className="px-1 md:px-2">
                <ArchNode
                  name="API"
                  nameClass="text-blue-400"
                  sub="FastAPI"
                  subClass="text-blue-400"
                  port=":8000"
                  portClass="text-emerald-400"
                />
              </div>
              <div className="px-1 md:px-2">
                <ArchNode
                  name="Yjs"
                  nameClass="text-violet-400"
                  sub="Node WS"
                  subClass="text-violet-400"
                  port=":8003"
                  portClass="text-emerald-400"
                />
              </div>
            </div>
            <div aria-hidden="true" className="relative h-8">
              <span className="absolute left-[16.6667%] top-0 h-4 w-px -translate-x-1/2 bg-[#333333]" />
              <span className="absolute left-1/2 top-0 h-4 w-px -translate-x-1/2 bg-[#333333]" />
              <span className="absolute left-[83.3333%] top-0 h-4 w-px -translate-x-1/2 bg-[#333333]" />
              <span className="absolute left-[16.6667%] right-[16.6667%] top-4 h-px bg-[#333333]" />
              <span className="absolute left-[16.6667%] top-4 h-4 w-px -translate-x-1/2 bg-[#333333]" />
              <span className="absolute left-1/2 top-4 h-4 w-px -translate-x-1/2 bg-[#333333]" />
              <span className="absolute left-[83.3333%] top-4 h-4 w-px -translate-x-1/2 bg-[#333333]" />
            </div>
            <div className="grid grid-cols-3">
              <div className="px-1 md:px-2">
                <ArchNode
                  name="AI"
                  nameClass="text-purple-400"
                  sub="FastAPI"
                  subClass="text-purple-400"
                  port="int:8002"
                  portClass="text-[#888888]"
                />
              </div>
              <div className="px-1 md:px-2">
                <ArchNode
                  name="Worker"
                  nameClass="text-amber-400"
                  sub="asyncio"
                  subClass="text-amber-400"
                  port="int:8001"
                  portClass="text-[#888888]"
                />
              </div>
              <div className="px-1 md:px-2">
                <ArchNode
                  name="PostgreSQL"
                  nameClass="text-rose-400"
                  sub="+ pgvector"
                  subClass="text-rose-400"
                  port="int:5432"
                  portClass="text-[#888888]"
                />
              </div>
            </div>
            <div className="grid grid-cols-3">
              <div />
              <div />
              <div className="flex flex-col items-center px-1 md:px-2">
                <span aria-hidden="true" className="h-4 w-px bg-[#333333]" />
                <div className="w-full">
                  <ArchNode
                    name="Backup"
                    nameClass="text-rose-400"
                    sub="pg_dump"
                    subClass="text-rose-400"
                  />
                </div>
              </div>
            </div>
          </div>
          <div className="mt-6 flex w-full flex-col gap-1">
            <p>
              <span className="text-[#555555]">{`public    `}</span>
              <span className="text-[#888888]">{`→ on your machine only (localhost)`}</span>
            </p>
            <p>
              <span className="text-[#555555]">{`internal  `}</span>
              <span className="text-[#888888]">{`→ inside docker, never exposed`}</span>
            </p>
            <p>
              <span className="text-[#555555]">{`extras    `}</span>
              <span className="text-[#888888]">{`→ ai · backups (joidy up)`}</span>
            </p>
          </div>
        </div>
      </m.div>
    </Section>
  );
}
