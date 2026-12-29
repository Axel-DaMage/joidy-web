"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { AnimatePresence, m, useReducedMotion } from "framer-motion";
import { useI18n } from "@/i18n";

type LocalText = { es: string; en: string };

// Real 1920x1080 captures from a seeded Joidy v2.5.0 instance — ordered so
// dark/light themes alternate down the deck. Swap srcs only when refreshing;
// the manifest is the single source of truth.
const SHOTS: { src: string; alt: LocalText; caption: LocalText }[] = [
  {
    src: "/screenshots/joidy-shot-01.png",
    alt: {
      es: "Panel principal de Joidy con nivel 89, XP y racha de 39 días",
      en: "Joidy dashboard with level 89, XP and a 39-day streak",
    },
    caption: { es: "Dashboard", en: "Dashboard" },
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
    src: "/screenshots/joidy-shot-05.png",
    alt: {
      es: "Grafo de conocimiento conectando notas y etiquetas",
      en: "Knowledge graph linking notes and tags",
    },
    caption: { es: "Grafo", en: "Graph" },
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
      es: "Sesiones de enfoque con temporizador pomodoro",
      en: "Focus sessions with pomodoro timer",
    },
    caption: { es: "Enfoque", en: "Focus" },
  },
];

const UI = {
  prev: { es: "Anterior", en: "Previous" },
  next: { es: "Siguiente", en: "Next" },
} satisfies Record<string, LocalText>;

const COUNT = SHOTS.length;
const AUTO_ADVANCE_MS = 2400;

// offset = distance ahead of the front card (0 = front of the deck).
// Cards behind recede in x/y/z with a slight rotateY so the stack reads as
// 3D; offsets >= 5 sit fully hidden at the bottom of the deck.
function deckPose(offset: number) {
  switch (offset) {
    case 0:
      return { x: "0%", y: "0%", z: 0, rotateY: 0, scale: 1, opacity: 1 };
    case 1:
      return { x: "3.5%", y: "4%", z: -100, rotateY: -6, scale: 0.95, opacity: 0.85 };
    case 2:
      return { x: "7%", y: "8%", z: -200, rotateY: -11, scale: 0.9, opacity: 0.6 };
    case 3:
      return { x: "10.5%", y: "12%", z: -300, rotateY: -16, scale: 0.85, opacity: 0.35 };
    case 4:
      return { x: "14%", y: "16%", z: -400, rotateY: -20, scale: 0.8, opacity: 0.15 };
    default:
      return { x: "18%", y: "22%", z: -500, rotateY: -24, scale: 0.75, opacity: 0 };
  }
}

const EASE: [number, number, number, number] = [0.32, 0.72, 0, 1];

export function ScreenshotCarousel() {
  const { lang } = useI18n();
  const reducedMotion = useReducedMotion();
  const [step, setStep] = useState(0);
  const [hovered, setHovered] = useState(false);
  const [inView, setInView] = useState(true);
  const [expanded, setExpanded] = useState<number | null>(null);
  const rootRef = useRef<HTMLDivElement>(null);

  const offsetFor = (index: number) => (index - step + COUNT) % COUNT;
  const isExpanded = expanded !== null;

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
    if (reducedMotion || hovered || !inView || isExpanded) return;
    const id = setInterval(() => setStep((s) => (s + 1) % COUNT), AUTO_ADVANCE_MS);
    return () => clearInterval(id);
  }, [reducedMotion, hovered, inView, isExpanded]);

  useEffect(() => {
    if (expanded === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setExpanded(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [expanded]);

  return (
    <div
      ref={rootRef}
      className="relative w-full"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <div
        className={`relative w-full transition-[height] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          isExpanded
            ? "h-[330px] sm:h-[440px] md:h-[540px] lg:h-[660px]"
            : "h-[250px] sm:h-[330px] md:h-[390px] lg:h-[420px]"
        }`}
      >
        {SHOTS.map((shot, i) => {
          const offset = offsetFor(i);
          const pose = deckPose(offset);
          const dimmed = isExpanded ? 0 : pose.opacity;
          const interactive = !isExpanded && offset <= 3;
          return (
            <div
              key={shot.src}
              className="absolute inset-0 flex items-center justify-center pointer-events-none [perspective:1300px]"
              style={{ zIndex: COUNT - offset }}
            >
              <m.button
                type="button"
                onClick={() => setExpanded((cur) => (cur === i ? null : i))}
                animate={{
                  x: pose.x,
                  y: pose.y,
                  z: pose.z,
                  rotateY: pose.rotateY,
                  scale: pose.scale,
                  opacity: dimmed,
                }}
                transition={{ duration: 0.6, ease: EASE }}
                aria-hidden={!interactive || undefined}
                tabIndex={interactive ? 0 : -1}
                aria-label={shot.alt[lang]}
                className={`${interactive ? "pointer-events-auto" : "pointer-events-none"} relative w-[88%] sm:w-[72%] md:w-[76%] lg:w-[80%] max-w-[640px] aspect-video overflow-hidden bg-[#050505] border border-[#1a1a1a] hover:border-[#3a3a3a] text-left focus-visible:outline-2 focus-visible:outline-[#00FFFF] focus-visible:outline-offset-4 [transition-property:translate,border-color] duration-300 hover:-translate-y-2`}
              >
                <Image
                  src={shot.src}
                  alt=""
                  width={1920}
                  height={1080}
                  sizes="(max-width: 640px) 84vw, (max-width: 768px) 68vw, 620px"
                  className="h-auto w-full"
                />
                {offset === 0 && (
                  <span className="absolute bottom-0 inset-x-0 px-3 py-1.5 bg-black/60 font-mono text-[10px] tracking-widest uppercase text-[#888888]">
                    {shot.caption[lang]}
                  </span>
                )}
              </m.button>
            </div>
          );
        })}

        <AnimatePresence>
          {expanded !== null && (
            <m.figure
              key="expanded-shot"
              aria-label={SHOTS[expanded].alt[lang]}
              className="absolute inset-0 z-40 flex flex-col items-center justify-center"
              initial={{ opacity: 0, scale: 0.9, y: 24 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.93, y: 12 }}
              transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
              onClick={() => setExpanded(null)}
              onMouseLeave={() => setExpanded(null)}
            >
              <div className="relative w-[min(92vw,1020px)] aspect-video overflow-hidden bg-[#050505] border border-[#2a2a2a] shadow-[0_40px_90px_-30px_rgba(0,0,0,0.9)]">
                <Image
                  src={SHOTS[expanded].src}
                  alt={SHOTS[expanded].alt[lang]}
                  width={1920}
                  height={1080}
                  sizes="min(92vw, 1020px)"
                  className="h-auto w-full"
                />
                <span className="absolute bottom-0 inset-x-0 px-4 py-2 bg-black/70 font-mono text-[10px] tracking-widest uppercase text-[#aaaaaa]">
                  {SHOTS[expanded].caption[lang]}
                </span>
              </div>
              <figcaption className="mt-3 font-mono text-[10px] tracking-widest uppercase text-[#555555]">
                {expanded + 1} / {COUNT}
              </figcaption>
            </m.figure>
          )}
        </AnimatePresence>
      </div>

      <div className="mt-5 flex items-center justify-center gap-4">
        <button
          type="button"
          onClick={() => setStep((s) => (s - 1 + COUNT) % COUNT)}
          disabled={isExpanded}
          aria-label={UI.prev[lang]}
          className="w-8 h-8 flex items-center justify-center border border-[#1a1a1a] text-[#666666] hover:text-white hover:border-[#444444] disabled:opacity-30 font-mono text-sm transition-colors focus-visible:outline-2 focus-visible:outline-[#00FFFF] focus-visible:outline-offset-2"
        >
          ‹
        </button>
        <span className="font-mono text-[10px] tracking-widest text-[#555555] tabular-nums">
          {step + 1} / {COUNT}
        </span>
        <button
          type="button"
          onClick={() => setStep((s) => (s + 1) % COUNT)}
          disabled={isExpanded}
          aria-label={UI.next[lang]}
          className="w-8 h-8 flex items-center justify-center border border-[#1a1a1a] text-[#666666] hover:text-white hover:border-[#444444] disabled:opacity-30 font-mono text-sm transition-colors focus-visible:outline-2 focus-visible:outline-[#00FFFF] focus-visible:outline-offset-2"
        >
          ›
        </button>
      </div>
    </div>
  );
}
