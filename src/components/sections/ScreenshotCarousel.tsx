"use client";

import { useCallback, useEffect, useRef, useState, type TouchEvent } from "react";
import Image from "next/image";
import { AnimatePresence, m, useReducedMotion } from "framer-motion";
import { useI18n } from "@/i18n";

type LocalText = { es: string; en: string };

// Real 1920x1080 captures from a seeded Joidy instance (dev-mode off — only
// shipped features in the nav). Ordered so dark/light themes alternate.
// Swap srcs only when refreshing; the manifest is the single source of truth.
const SHOTS: { src: string; alt: LocalText; caption: LocalText }[] = [
  {
    src: "/screenshots/joidy-shot-01.png",
    alt: {
      es: "Vista Hoy de Joidy: rachas del día, objetivo principal y captura rápida",
      en: "Joidy Today view: daily streaks, main goal and quick capture",
    },
    caption: { es: "Hoy", en: "Today" },
  },
  {
    src: "/screenshots/joidy-shot-02.png",
    alt: {
      es: "Notas y base de conocimiento de Joidy en tema claro",
      en: "Joidy notes and knowledge base in light theme",
    },
    caption: { es: "Notas", en: "Notes" },
  },
  {
    src: "/screenshots/joidy-shot-03.png",
    alt: {
      es: "Metas activas de Joidy con progreso y próximos 7 días",
      en: "Joidy active goals with progress and next 7 days",
    },
    caption: { es: "Metas", en: "Goals" },
  },
  {
    src: "/screenshots/joidy-shot-04.png",
    alt: {
      es: "Analítica de consistencia: heatmap, rachas y XP semanal",
      en: "Consistency analytics: heatmap, streaks and weekly XP",
    },
    caption: { es: "Analítica", en: "Analytics" },
  },
  {
    src: "/screenshots/joidy-shot-07.png",
    alt: {
      es: "Rachas diarias de Joidy con check-ins de la semana",
      en: "Joidy daily streaks with the week's check-ins",
    },
    caption: { es: "Rachas", en: "Streaks" },
  },
  {
    src: "/screenshots/joidy-shot-06.png",
    alt: {
      es: "Time Hub de Joidy: temporizadores, alarmas y cronómetro",
      en: "Joidy Time Hub: timers, alarms and stopwatch",
    },
    caption: { es: "Tiempo", en: "Timers" },
  },
  {
    src: "/screenshots/joidy-shot-05.png",
    alt: {
      es: "Panel principal de Joidy con nivel, XP y planta",
      en: "Joidy main dashboard with level, XP and plant",
    },
    caption: { es: "Panel", en: "Dashboard" },
  },
];

const UI = {
  prev: { es: "Anterior", en: "Previous" },
  next: { es: "Siguiente", en: "Next" },
} satisfies Record<string, LocalText>;

const COUNT = SHOTS.length;
const AUTO_ADVANCE_MS = 3800;
const SWIPE_PX = 60;
const WHEEL_STEP = 60;

const slideVariants = {
  enter: (d: number) => ({ x: `${d * 100}%`, opacity: 0 }),
  center: { x: "0%", opacity: 1 },
  exit: (d: number) => ({ x: `${-d * 100}%`, opacity: 0 }),
};

export function ScreenshotCarousel() {
  const { lang } = useI18n();
  const reducedMotion = useReducedMotion();
  const [index, setIndex] = useState(0);
  const [dir, setDir] = useState(1);
  const [hovered, setHovered] = useState(false);
  const [inView, setInView] = useState(true);
  const rootRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const wheelAcc = useRef(0);
  const wheelLock = useRef(0);
  const touchX = useRef<number | null>(null);

  const go = useCallback((d: number) => {
    setDir(d);
    setIndex((i) => (i + d + COUNT) % COUNT);
  }, []);

  useEffect(() => {
    const node = rootRef.current;
    if (!node || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { threshold: 0.15 },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (reducedMotion || hovered || !inView) return;
    const id = setInterval(() => go(1), AUTO_ADVANCE_MS);
    return () => clearInterval(id);
  }, [reducedMotion, hovered, inView, go]);

  // Mouse wheel over the stage cycles shots — the scroll *is* the control.
  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const now = performance.now();
      if (now < wheelLock.current) {
        wheelAcc.current = 0;
        return;
      }
      wheelAcc.current += e.deltaY;
      if (Math.abs(wheelAcc.current) >= WHEEL_STEP) {
        const d = wheelAcc.current > 0 ? 1 : -1;
        wheelAcc.current = 0;
        wheelLock.current = now + 450;
        go(d);
      }
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, [go]);

  const onTouchStart = (e: TouchEvent) => {
    touchX.current = e.touches[0].clientX;
  };
  const onTouchEnd = (e: TouchEvent) => {
    if (touchX.current === null) return;
    const dx = e.changedTouches[0].clientX - touchX.current;
    touchX.current = null;
    if (Math.abs(dx) >= SWIPE_PX) go(dx < 0 ? 1 : -1);
  };

  const shot = SHOTS[index];

  return (
    <div
      ref={rootRef}
      className="relative w-[min(94vw,980px)]"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <div
        ref={stageRef}
        onTouchStart={onTouchStart}
        onTouchEnd={onTouchEnd}
        className="relative w-full aspect-video overflow-hidden bg-[#050505] border border-[#1a1a1a] select-none"
      >
        <AnimatePresence initial={false} custom={dir}>
          <m.div
            key={shot.src}
            custom={dir}
            variants={slideVariants}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{ duration: 0.55, ease: [0.32, 0.72, 0, 1] }}
            className="absolute inset-0"
          >
            <Image
              src={shot.src}
              alt={shot.alt[lang]}
              fill
              sizes="min(94vw, 980px)"
              className="object-cover object-top"
              priority={index === 0}
            />
            <span className="absolute bottom-0 inset-x-0 px-4 py-2.5 bg-gradient-to-t from-black/80 to-transparent font-mono text-[10px] tracking-widest uppercase text-[#aaaaaa] flex items-center justify-between gap-4">
              <span className="truncate">{shot.caption[lang]}</span>
              <span className="shrink-0 text-[#666666] tabular-nums">
                {index + 1} / {COUNT}
              </span>
            </span>
          </m.div>
        </AnimatePresence>
      </div>

      <div className="mt-4 flex items-center justify-center gap-4">
        <button
          type="button"
          onClick={() => go(-1)}
          aria-label={UI.prev[lang]}
          className="w-8 h-8 flex items-center justify-center border border-[#1a1a1a] text-[#666666] hover:text-white hover:border-[#444444] font-mono text-sm transition-colors focus-visible:outline-2 focus-visible:outline-[#00FFFF] focus-visible:outline-offset-2"
        >
          ‹
        </button>
        <div className="flex items-center gap-1.5">
          {SHOTS.map((s, i) => (
            <button
              key={s.src}
              type="button"
              aria-current={i === index}
              aria-label={`${s.caption[lang]} — ${i + 1}/${COUNT}`}
              onClick={() => {
                setDir(i > index ? 1 : -1);
                setIndex(i);
              }}
              className={`h-1 transition-all duration-300 ${
                i === index ? "w-6 bg-[#00FFFF]" : "w-3 bg-[#2a2a2a] hover:bg-[#444444]"
              }`}
            />
          ))}
        </div>
        <button
          type="button"
          onClick={() => go(1)}
          aria-label={UI.next[lang]}
          className="w-8 h-8 flex items-center justify-center border border-[#1a1a1a] text-[#666666] hover:text-white hover:border-[#444444] font-mono text-sm transition-colors focus-visible:outline-2 focus-visible:outline-[#00FFFF] focus-visible:outline-offset-2"
        >
          ›
        </button>
      </div>
    </div>
  );
}
