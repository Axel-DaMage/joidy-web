"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { AnimatePresence, m, useReducedMotion } from "framer-motion";
import { useI18n } from "@/i18n";

type LocalText = { es: string; en: string };

// Real 1920x1080 captures from a seeded Joidy v2.5.0 instance — swap the src
// values only when refreshing; the manifest is the single source of truth.
const SHOTS: { src: string; alt: LocalText; caption: LocalText }[] = [
  {
    src: "/screenshots/joidy-shot-01.png",
    alt: {
      es: "Panel principal de Joidy con nivel, XP y metas",
      en: "Joidy main dashboard with level, XP and goals",
    },
    caption: { es: "Dashboard", en: "Dashboard" },
  },
  {
    src: "/screenshots/joidy-shot-02.png",
    alt: {
      es: "Vista de notas y base de conocimiento",
      en: "Notes and knowledge base view",
    },
    caption: { es: "Notas", en: "Notes" },
  },
  {
    src: "/screenshots/joidy-shot-03.png",
    alt: {
      es: "Metas activas con barras de progreso",
      en: "Active goals with progress bars",
    },
    caption: { es: "Metas", en: "Goals" },
  },
  {
    src: "/screenshots/joidy-shot-04.png",
    alt: {
      es: "Analítica de consistencia y XP de Joidy",
      en: "Joidy consistency and XP analytics",
    },
    caption: { es: "Analítica", en: "Analytics" },
  },
  {
    src: "/screenshots/joidy-shot-05.png",
    alt: {
      es: "Grafo de conocimiento entre notas",
      en: "Knowledge graph between notes",
    },
    caption: { es: "Grafo", en: "Graph" },
  },
  {
    src: "/screenshots/joidy-shot-06.png",
    alt: {
      es: "Rachas diarias de Joidy en tema claro",
      en: "Joidy daily streaks in light theme",
    },
    caption: { es: "Rachas", en: "Streaks" },
  },
];

const UI = {
  expand: { es: "Ampliar captura", en: "Expand screenshot" },
  close: { es: "Cerrar", en: "Close" },
} satisfies Record<string, LocalText>;

const COUNT = SHOTS.length;
const AUTO_ADVANCE_MS = 3200;

// offset = distance ahead of the active card (0 = front hero).
function poseFor(offset: number) {
  if (offset === 0)
    return { x: "0%", y: 0, scale: 1, opacity: 1, zIndex: 30 };
  if (offset === 1)
    return { x: "16%", y: 10, scale: 0.85, opacity: 0.55, zIndex: 20 };
  if (offset === 2)
    return { x: "-16%", y: 20, scale: 0.72, opacity: 0.3, zIndex: 10 };
  if (offset === COUNT - 1)
    // Leaving the front: drift toward the viewer and fade out.
    return { x: "0%", y: -12, scale: 1.18, opacity: 0, zIndex: 40 };
  // Queued at the back, waiting to fade in.
  return { x: "0%", y: 30, scale: 0.6, opacity: 0, zIndex: 5 };
}

export function ScreenshotCarousel() {
  const { lang } = useI18n();
  const reducedMotion = useReducedMotion();
  const [step, setStep] = useState(0);
  const [hovered, setHovered] = useState(false);
  const [inView, setInView] = useState(true);
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const closeRef = useRef<HTMLButtonElement>(null);

  const offsetFor = (index: number) => (index - step + COUNT) % COUNT;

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
    if (reducedMotion || hovered || !inView || openIndex !== null) return;
    const id = setInterval(() => setStep((s) => s + 1), AUTO_ADVANCE_MS);
    return () => clearInterval(id);
  }, [reducedMotion, hovered, inView, openIndex]);

  useEffect(() => {
    if (openIndex === null) return;
    const { documentElement: el } = document;
    const trigger = cardRefs.current[openIndex];
    const previous = el.style.overflow;
    el.style.overflow = "hidden";
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpenIndex(null);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      el.style.overflow = previous;
      window.removeEventListener("keydown", onKey);
      trigger?.focus();
    };
  }, [openIndex]);

  return (
    <div
      ref={rootRef}
      className="relative w-full h-[230px] sm:h-[300px] md:h-[340px]"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      {SHOTS.map((shot, i) => {
        const offset = offsetFor(i);
        const pose = poseFor(offset);
        // offset >= 3 covers the exiting card (COUNT - 1) and the back queue.
        const hidden = offset >= 3;
        return (
          <div
            key={shot.src}
            className="absolute inset-0 flex items-center justify-center pointer-events-none"
            style={{ zIndex: pose.zIndex }}
          >
            <m.button
              ref={(el) => {
                cardRefs.current[i] = el;
              }}
              type="button"
              onClick={() => setOpenIndex(i)}
              animate={{
                x: pose.x,
                y: pose.y,
                scale: pose.scale,
                opacity: pose.opacity,
              }}
              whileHover={{
                y: pose.y - 8,
                opacity: Math.min(pose.opacity + 0.4, 1),
                scale: pose.scale + 0.03,
              }}
              transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
              aria-hidden={hidden || undefined}
              tabIndex={hidden ? -1 : 0}
              aria-label={`${UI.expand[lang]}: ${shot.alt[lang]}`}
              className={`${hidden ? "pointer-events-none" : "pointer-events-auto"} relative w-[80%] sm:w-[64%] max-w-[560px] aspect-video overflow-hidden bg-[#050505] border border-[#1a1a1a] hover:border-[#333333] text-left focus-visible:outline-2 focus-visible:outline-[#00FFFF] focus-visible:outline-offset-4`}
            >
              <Image
                src={shot.src}
                alt=""
                width={1920}
                height={1080}
                sizes="(max-width: 640px) 80vw, 560px"
                className="h-auto w-full"
              />
              <span className="absolute bottom-0 inset-x-0 px-3 py-1.5 bg-black/60 backdrop-blur-sm font-mono text-[10px] tracking-widest uppercase text-[#888888]">
                {shot.caption[lang]}
              </span>
            </m.button>
          </div>
        );
      })}

      <AnimatePresence>
        {openIndex !== null && (
          <m.div
            role="dialog"
            aria-modal="true"
            aria-label={SHOTS[openIndex].alt[lang]}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            onClick={() => setOpenIndex(null)}
          >
            <m.figure
              className="relative w-[min(92vw,1100px)]"
              initial={{ scale: 0.85, opacity: 0, y: 24 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 16 }}
              transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
              onClick={(e) => e.stopPropagation()}
            >
              <Image
                src={SHOTS[openIndex].src}
                alt={SHOTS[openIndex].alt[lang]}
                width={1920}
                height={1080}
                sizes="min(92vw, 1100px)"
                className="h-auto w-full border border-[#333333] bg-[#050505]"
              />
              <figcaption className="mt-3 font-mono text-[10px] tracking-widest uppercase text-[#555555] text-center">
                {SHOTS[openIndex].caption[lang]}
              </figcaption>
              <button
                ref={closeRef}
                type="button"
                onClick={() => setOpenIndex(null)}
                aria-label={UI.close[lang]}
                className="absolute -top-3 -right-3 w-8 h-8 flex items-center justify-center bg-[#0a0a0a] border border-[#333333] text-[#888888] hover:text-white hover:border-[#555555] font-mono text-sm focus-visible:outline-2 focus-visible:outline-[#00FFFF] focus-visible:outline-offset-2"
              >
                ×
              </button>
            </m.figure>
          </m.div>
        )}
      </AnimatePresence>
    </div>
  );
}
