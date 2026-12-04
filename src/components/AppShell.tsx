import { useState } from "react";
import type { ReactNode } from "react";
import { Timer, Volume2, VolumeX } from "lucide-react";
import ThemeSwitcher from "./ThemeSwitcher";
import { APP_CONFIG } from "../lib/appConfig";
import { playTone, setSoundMuted, soundMuted } from "../lib/sound";

export default function AppShell({ children, footer }: { children: ReactNode; footer: ReactNode }) {
  const [muted, setMuted] = useState(soundMuted);
  const SoundIcon = muted ? VolumeX : Volume2;

  function toggleSound() {
    const next = !muted;
    setMuted(next);
    setSoundMuted(next);
    if (!next) playTone("pop");
  }

  return (
    <div className="app-shell min-h-[100dvh]">
      <a className="skip-link" href="#workspace">Skip to workspace</a>
      <header className="topbar">
        <div className="frame topbar__inner">
          <a className="brand" href={import.meta.env.BASE_URL}>
            <span className="brand__mark"><Timer size={21} aria-hidden="true" /></span>
            <span>{APP_CONFIG.APP_NAME}</span>
          </a>
          <div className="topbar__tools">
            <button type="button" className="icon-button" aria-label="Sound effects" aria-pressed={!muted}
              title={muted ? "Unmute sound" : "Mute sound"} onClick={toggleSound}>
              <SoundIcon size={20} aria-hidden="true" />
            </button>
            <ThemeSwitcher defaultTheme={APP_CONFIG.DEFAULT_THEME} />
          </div>
        </div>
      </header>
      <main className="frame workspace" id="workspace">{children}</main>
      {footer}
    </div>
  );
}
