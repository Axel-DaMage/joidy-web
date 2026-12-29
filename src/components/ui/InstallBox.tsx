"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { useI18n } from "@/i18n";

const RELEASES_URL = "https://github.com/Axel-DaMage/joidy/releases";

type InstallMethod = {
  id: string;
  label: string;
  // "command" shows a copyable shell command; "download" links to the
  // release asset for the latest Joidy version.
  kind: "command" | "download";
  command?: string;
  asset?: string;
};

const installMethods: InstallMethod[] = [
  {
    id: "exe",
    label: "exe",
    kind: "download",
    asset: "x64-setup.exe",
  },
  {
    id: "msi",
    label: "msi",
    kind: "download",
    asset: "x64_en-US.msi",
  },
  {
    id: "appimage",
    label: "appimage",
    kind: "download",
    asset: "amd64.AppImage",
  },
  {
    id: "docker",
    label: "Docker",
    kind: "command",
    command:
      "git clone https://github.com/Axel-DaMage/joidy.git && cd joidy && cp .env.example .env && docker compose up -d",
  },
  {
    id: "curl",
    label: "curl",
    kind: "command",
    command:
      "curl -fsSL https://raw.githubusercontent.com/Axel-DaMage/joidy/development/scripts/install.sh | bash",
  },
  {
    id: "powershell",
    label: "PS",
    kind: "command",
    command:
      "irm https://raw.githubusercontent.com/Axel-DaMage/joidy/development/scripts/install.ps1 | iex",
  },
  {
    id: "brew",
    label: "brew",
    kind: "command",
    command:
      "brew tap Axel-DaMage/homebrew-tap && brew install joidy && joidy up",
  },
  {
    id: "aur",
    label: "aur",
    kind: "command",
    command: "yay -S joidy",
  },
];

type OsKind = "windows" | "macos" | "linux" | "other";

function detectOs(): OsKind {
  const ua = navigator.userAgent;
  if (/Windows/i.test(ua)) return "windows";
  if (/Android|iPhone|iPad|iPod/i.test(ua)) return "other";
  if (/Mac OS X|Macintosh/i.test(ua)) return "macos";
  if (/Linux|X11/i.test(ua)) return "linux";
  return "other";
}

// Easiest path per OS: the desktop binaries on Windows/Linux (no terminal
// needed), brew on macOS (no desktop build), docker as the universal fallback.
const osMethodId: Record<OsKind, string> = {
  windows: "exe",
  macos: "brew",
  linux: "appimage",
  other: "docker",
};

function assetFileName(tag: string | null, asset: string): string {
  if (!tag) return `Joidy · ${asset}`;
  return `Joidy_${tag.replace(/^v/, "")}_${asset}`;
}

function assetUrl(tag: string | null, asset: string): string {
  if (!tag) return `${RELEASES_URL}/latest`;
  return `${RELEASES_URL}/download/${tag}/Joidy_${tag.replace(/^v/, "")}_${asset}`;
}

// Client-only OS detection via useSyncExternalStore: the server snapshot
// returns the universal fallback so SSR/hydration markup is identical,
// then the client snapshot swaps in the detected method post-hydration.
function subscribeOs() {
  return () => {};
}
function getOsMethodId() {
  return osMethodId[detectOs()];
}
function getServerOsMethodId() {
  return osMethodId.other;
}

export function InstallBox({ className = "" }: { className?: string }) {
  const { t } = useI18n();
  const detectedId = useSyncExternalStore(
    subscribeOs,
    getOsMethodId,
    getServerOsMethodId,
  );
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [releaseTag, setReleaseTag] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const activeTab =
    installMethods.find((m) => m.id === (selectedId ?? detectedId)) ??
    installMethods[0];

  useEffect(() => {
    fetch("/api/github/version")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.version) setReleaseTag(data.version);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, []);

  const copyToClipboard = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // Clipboard API unavailable (insecure context or denied permission)
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      try {
        document.execCommand("copy");
      } catch {
        // Give up silently — the command remains selectable manually
      }
      document.body.removeChild(ta);
    }
    setCopied(true);
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    timeoutRef.current = setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div
      className={`flex flex-col w-full bg-[#050505]/95 border border-[#1a1a1a] hover:border-[#333333] text-left overflow-hidden ${className}`}
    >
      {/* Pestañas integradas */}
      <div className="flex overflow-x-auto border-b border-[#1a1a1a] hide-scrollbar w-full">
        {installMethods.map((method) => (
          <button
            key={method.id}
            onClick={() => setSelectedId(method.id)}
            title={method.id === detectedId ? t.install.detected : undefined}
            aria-label={
              method.id === detectedId
                ? `${method.label} — ${t.install.detected}`
                : method.label
            }
            className={`px-4 py-2.5 font-mono text-[10px] uppercase tracking-widest transition-colors whitespace-nowrap shrink-0 ${
              activeTab.id === method.id
                ? "text-[#00FFFF] bg-white/5 border-b border-[#00FFFF]"
                : "text-[#777777] hover:text-[#aaaaaa] hover:bg-white/5 border-b border-transparent"
            }`}
          >
            {method.id === detectedId && (
              <span
                aria-hidden="true"
                className="inline-block w-1 h-1 rounded-full bg-[#00FFFF] mr-1.5 align-middle"
              />
            )}
            {method.label}
          </button>
        ))}
      </div>

      {/* Área del Comando (Usando Grid estricto para evitar expansión horizontal absoluta) */}
      <div className="p-4 w-full">
        {activeTab.kind === "download" && activeTab.asset ? (
          <div className="flex flex-col items-center gap-3">
            <div className="font-mono text-xs text-[#cccccc] text-center break-all">
              {assetFileName(releaseTag, activeTab.asset)}
            </div>
            <a
              href={assetUrl(releaseTag, activeTab.asset)}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full bg-[#00FFFF] hover:bg-[#5cffff] active:bg-[#00d9d9] text-black font-mono text-[11px] font-bold uppercase tracking-[0.2em] text-center py-2.5 px-4 transition-colors"
            >
              {t.install.download} ↗
            </a>
          </div>
        ) : (
          <div className="grid grid-cols-[1fr_64px] items-center gap-4 w-full">
            <div className="font-mono text-xs text-[#cccccc] overflow-x-auto whitespace-nowrap min-w-0">
              <span className="text-[#00FFFF] mr-3 select-none">$</span>
              {activeTab.command}
            </div>
            <button
              onClick={() => copyToClipboard(activeTab.command ?? "")}
              aria-live="polite"
              className="font-mono text-[10px] text-[#777777] hover:text-[#00FFFF] transition-colors uppercase tracking-widest text-right whitespace-nowrap w-full"
            >
              {copied ? t.clipboard.copied : t.clipboard.copy}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
