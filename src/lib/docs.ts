export interface DocMeta {
  slug: string;
  title: string;
  description: string;
}

export const DOCS_INDEX: DocMeta[] = [
  { slug: 'getting-started', title: 'Getting Started', description: 'Quick start guide to run Joidy in minutes' },
  { slug: 'installation', title: 'Installation', description: 'Installer script, PowerShell/WSL2, Homebrew, AUR, desktop app, and the joidy CLIs' },
  { slug: 'configuration', title: 'Configuration', description: 'Environment variables and configuration reference' },
  { slug: 'architecture', title: 'Architecture', description: 'System architecture, data flow, and component overview' },
  { slug: 'features', title: 'Features', description: 'Gamification, goals, rituals, timers, collaboration, and PWA' },
  { slug: 'integrations', title: 'Integrations', description: 'Gmail, Google Calendar, GitHub, Telegram, Obsidian, AI providers, and more' },
  { slug: 'api-reference', title: 'API Reference', description: 'Complete REST API documentation' },
  { slug: 'operations', title: 'Operations', description: 'joidy CLIs, backups, monitoring, and power management' },
  { slug: 'security', title: 'Security', description: 'Authentication model, hardening, and disclosure' },
  { slug: 'troubleshooting', title: 'Troubleshooting', description: 'Diagnose and fix common startup, API, vault, and AI issues' },
  { slug: 'faq', title: 'FAQ', description: 'Frequently asked questions about running Joidy' },
];
