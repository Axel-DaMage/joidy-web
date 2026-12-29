"use client";

import { m } from "framer-motion";
import { useI18n } from "@/i18n";
import { Section } from "@/components/ui/Section";
import { ScreenshotCarousel } from "@/components/sections/ScreenshotCarousel";

function WindowDots() {
  return (
    <div className="flex items-center gap-1.5 shrink-0">
      <span className="w-2.5 h-2.5 rounded-full bg-[#ef2929]" />
      <span className="w-2.5 h-2.5 rounded-full bg-[#fce94f]" />
      <span className="w-2.5 h-2.5 rounded-full bg-[#8ae234]" />
    </div>
  );
}

function WindowCaption({ children }: { children: string }) {
  return (
    <p className="mt-3 font-mono text-[10px] tracking-widest uppercase text-[#555555] text-center">
      {children}
    </p>
  );
}

function TerminalWindow() {
  return (
    <div className="w-full bg-[#050505] border border-[#1a1a1a] hover:border-[#333333] transition-colors overflow-hidden text-left">
      <div className="flex items-center gap-3 px-4 py-2.5 border-b border-[#1a1a1a]">
        <WindowDots />
        <span className="font-mono text-[10px] tracking-widest text-[#555555] truncate">
          joidy@localhost: ~
        </span>
      </div>
      <div className="p-4 md:p-5 font-mono text-[11px] md:text-xs leading-relaxed overflow-x-auto">
        <div>
          <span className="text-[#00FFFF] select-none">$ </span>
          <span className="text-[#cccccc]">joidy up</span>
        </div>
        <div className="text-[#888888]">[+] Running 7/7</div>
        <div>
          <span className="text-emerald-400"> ✔</span>
          <span className="text-[#888888]"> Container </span>
          <span className="text-[#aaaaaa]">joidy-postgres-1</span>
          <span className="text-[#555555]">{`    `}</span>
          <span className="text-emerald-400">Healthy</span>
        </div>
        <div>
          <span className="text-emerald-400"> ✔</span>
          <span className="text-[#888888]"> Container </span>
          <span className="text-[#aaaaaa]">joidy-api-1</span>
          <span className="text-[#555555]">{`         `}</span>
          <span className="text-emerald-400">Started</span>
        </div>
        <div>
          <span className="text-emerald-400"> ✔</span>
          <span className="text-[#888888]"> Container </span>
          <span className="text-[#aaaaaa]">joidy-yjs-1</span>
          <span className="text-[#555555]">{`         `}</span>
          <span className="text-emerald-400">Started</span>
        </div>
        <div>
          <span className="text-emerald-400"> ✔</span>
          <span className="text-[#888888]"> Container </span>
          <span className="text-[#aaaaaa]">joidy-ai-service-1</span>
          <span className="text-[#555555]">{`  `}</span>
          <span className="text-emerald-400">Started</span>
        </div>
        <div>
          <span className="text-emerald-400"> ✔</span>
          <span className="text-[#888888]"> Container </span>
          <span className="text-[#aaaaaa]">joidy-worker-1</span>
          <span className="text-[#555555]">{`      `}</span>
          <span className="text-emerald-400">Started</span>
        </div>
        <div>
          <span className="text-emerald-400"> ✔</span>
          <span className="text-[#888888]"> Container </span>
          <span className="text-[#aaaaaa]">joidy-backup-1</span>
          <span className="text-[#555555]">{`      `}</span>
          <span className="text-emerald-400">Started</span>
        </div>
        <div>
          <span className="text-emerald-400"> ✔</span>
          <span className="text-[#888888]"> Container </span>
          <span className="text-[#aaaaaa]">joidy-frontend-1</span>
          <span className="text-[#555555]">{`    `}</span>
          <span className="text-emerald-400">Started</span>
        </div>
        <div>&nbsp;</div>
        <div>
          <span className="text-[#00FFFF] select-none">$ </span>
          <span className="text-[#cccccc]">joidy status</span>
        </div>
        <div className="text-[#555555]">
          {`NAME                 STATUS                PORTS`}
        </div>
        <div>
          <span className="text-[#aaaaaa]">joidy-postgres-1</span>
          <span className="text-[#555555]">{`     `}</span>
          <span className="text-emerald-400">Up 2 min (healthy)</span>
          <span className="text-[#555555]">{`    `}</span>
          <span className="text-[#888888]">5432/tcp</span>
        </div>
        <div>
          <span className="text-[#aaaaaa]">joidy-api-1</span>
          <span className="text-[#555555]">{`          `}</span>
          <span className="text-emerald-400">Up 2 min (healthy)</span>
          <span className="text-[#555555]">{`    `}</span>
          <span className="text-[#888888]">127.0.0.1:8000-&gt;8000/tcp</span>
        </div>
        <div>
          <span className="text-[#aaaaaa]">joidy-yjs-1</span>
          <span className="text-[#555555]">{`          `}</span>
          <span className="text-emerald-400">Up 2 min (healthy)</span>
          <span className="text-[#555555]">{`    `}</span>
          <span className="text-[#888888]">127.0.0.1:8003-&gt;8003/tcp</span>
        </div>
        <div>
          <span className="text-[#aaaaaa]">joidy-ai-service-1</span>
          <span className="text-[#555555]">{`   `}</span>
          <span className="text-emerald-400">Up 2 min</span>
          <span className="text-[#555555]">{`            `}</span>
          <span className="text-[#888888]">8002/tcp</span>
        </div>
        <div>
          <span className="text-[#aaaaaa]">joidy-worker-1</span>
          <span className="text-[#555555]">{`       `}</span>
          <span className="text-emerald-400">Up 2 min</span>
          <span className="text-[#555555]">{`            `}</span>
          <span className="text-[#888888]">8001/tcp</span>
        </div>
        <div>
          <span className="text-[#aaaaaa]">joidy-backup-1</span>
          <span className="text-[#555555]">{`       `}</span>
          <span className="text-emerald-400">Up 2 min</span>
        </div>
        <div>
          <span className="text-[#aaaaaa]">joidy-frontend-1</span>
          <span className="text-[#555555]">{`     `}</span>
          <span className="text-emerald-400">Up 2 min</span>
          <span className="text-[#555555]">{`            `}</span>
          <span className="text-[#888888]">127.0.0.1:3000-&gt;3000/tcp</span>
        </div>
        <div>&nbsp;</div>
        <div>
          <span className="text-[#00FFFF] select-none">$ </span>
          <span className="text-[#cccccc]">xdg-open http://localhost:3000</span>
        </div>
      </div>
    </div>
  );
}

export function DemoSection() {
  const { t } = useI18n();

  return (
    <Section id="demo" title={t.demo.title}>
      <m.p
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.5 }}
        className="text-base md:text-lg text-[#888888] leading-relaxed max-w-3xl mb-16 text-center"
      >
        {t.demo.description}
      </m.p>

      <div className="w-full max-w-3xl flex flex-col gap-10">
        <m.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
        >
          <TerminalWindow />
          <WindowCaption>{t.demo.terminalCaption}</WindowCaption>
        </m.div>

        <m.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.15 }}
        >
          <ScreenshotCarousel />
          <WindowCaption>{t.demo.appCaption}</WindowCaption>
        </m.div>
      </div>
    </Section>
  );
}
