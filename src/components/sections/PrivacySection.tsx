'use client';

import { m } from 'framer-motion';
import { useI18n } from '@/i18n';
import { Section } from '@/components/ui/Section';
import { ShieldIcon, ServerIcon, DatabaseIcon, CpuIcon } from '@/components/ui/Icons';

const privacyIcons = [ShieldIcon, ServerIcon, DatabaseIcon, CpuIcon];

const hoverColors = [
  'group-hover:text-cyan-400',
  'group-hover:text-emerald-400',
  'group-hover:text-violet-400',
  'group-hover:text-amber-400',
];

export function PrivacySection() {
  const { t } = useI18n();
  const points = t.privacy.points;

  return (
    <Section id="privacy" title={t.privacy.title}>
      <m.p
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: '-80px' }}
        transition={{ duration: 0.5 }}
        className="text-base md:text-lg text-[#888888] leading-relaxed max-w-2xl mb-14 text-center"
      >
        {t.privacy.description}
      </m.p>

      <div className="grid sm:grid-cols-2 gap-4 max-w-3xl w-full">
        {points.map((point, i) => {
          const Icon = privacyIcons[i % privacyIcons.length];
          const colorClass = hoverColors[i % hoverColors.length];
          return (
            <m.div
              key={point.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-80px' }}
              transition={{ duration: 0.4, delay: 0.05 + i * 0.1 }}
              className="group border border-[#1a1a1a] hover:border-[#333333] hover:bg-[#0a0a0a] transition-colors p-6 flex flex-col items-center text-center"
            >
              <div className={`mb-4 text-white/70 transition-colors duration-300 ${colorClass}`}>
                <Icon size={22} />
              </div>
              <h3 className="text-sm font-mono text-white mb-2 tracking-wide">{point.title}</h3>
              <p className="text-xs text-[#888888] leading-relaxed">{point.desc}</p>
            </m.div>
          );
        })}
      </div>
    </Section>
  );
}
