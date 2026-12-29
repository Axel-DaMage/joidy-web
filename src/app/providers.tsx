"use client";

import { type ReactNode } from "react";
import { LazyMotion, MotionConfig, domAnimation } from "framer-motion";
import { I18nProvider } from "@/i18n";
import { SkipLink } from "@/components/SkipLink";
import type { Lang } from "@/types";

export function Providers({
  children,
  initialLang,
}: {
  children: ReactNode;
  initialLang?: Lang;
}) {
  return (
    <MotionConfig reducedMotion="user">
      <I18nProvider initialLang={initialLang}>
        <LazyMotion features={domAnimation} strict>
          <SkipLink />
          {children}
        </LazyMotion>
      </I18nProvider>
    </MotionConfig>
  );
}
