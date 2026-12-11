import { useEffect, useMemo, useState, type ReactNode } from "react";
import { Volume2, VolumeX } from "lucide-react";
import { audio } from "@/lib/audio";
import { cn } from "@/lib/utils";
import breedsImg from "@/assets/breeds.jpg.asset.json";
import raccoonImg from "@/assets/raccoon.jpg.asset.json";
import type { Line } from "./story";

export function Atmosphere({ children }: { children: ReactNode }) {
  const motes = useMemo(
    () => Array.from({ length: 22 }, (_, i) => ({
      left: (i * 37) % 100, size: 1 + ((i * 7) % 3), dur: 18 + ((i * 13) % 20), delay: -((i * 11) % 30),
    })),
    [],
  );
  return (
    <div className="vignette relative min-h-screen overflow-hidden">
      <div aria-hidden className="pointer-events-none absolute inset-0">
        {motes.map((m, i) => (
          <span key={i} className="dust" style={{ left: `${m.left}%`, top: "105%", width: m.size, height: m.size, animationDuration: `${m.dur}s`, animationDelay: `${m.delay}s` }} />
        ))}
      </div>
      <div className="relative z-10">{children}</div>
    </div>
  );
}

const PREF = "rose_audio_pref";
export function AudioControls() {
  const [on, setOn] = useState(false);
  const [vol, setVol] = useState(0.6);
  const [sfx, setSfx] = useState(0.7);
  const [wantsOn, setWantsOn] = useState(true);

  useEffect(() => {
    const raw = sessionStorage.getItem(PREF);
    if (raw) {
      const p = JSON.parse(raw) as { on: boolean; vol: number; sfx: number };
      setVol(p.vol); setSfx(p.sfx); setWantsOn(p.on);
      audio.musicVolume = p.vol;
    }
    // Start music on the first interaction only, if the visitor wants it.
    const first = () => {
      const r = sessionStorage.getItem(PREF);
      const want = r ? (JSON.parse(r) as { on: boolean }).on : true;
      if (want) { audio.start(); setOn(true); }
    };
    window.addEventListener("pointerdown", first, { once: true });
    window.addEventListener("keydown", first, { once: true });
    return () => { window.removeEventListener("pointerdown", first); window.removeEventListener("keydown", first); };
  }, []);

  useEffect(() => { sessionStorage.setItem(PREF, JSON.stringify({ on: wantsOn, vol, sfx })); }, [wantsOn, vol, sfx]);

  const toggle = () => {
    if (on) { audio.stop(); setOn(false); setWantsOn(false); } else { audio.start(); setOn(true); setWantsOn(true); }
  };

  return (
    <div className="fixed right-3 top-3 z-50 flex items-center gap-3 rounded-sm border border-border bg-background/80 px-3 py-2 backdrop-blur-sm">
      <button onClick={(e) => { e.stopPropagation(); toggle(); }} aria-label={on ? "Pause music" : "Play music"} className="text-accent">
        {on ? <Volume2 className="h-5 w-5" /> : <VolumeX className="h-5 w-5" />}
      </button>
      <label className="hidden items-center gap-1 font-type text-xs text-muted-foreground sm:flex">
        Music
        <input aria-label="Music volume" type="range" min={0} max={1} step={0.05} value={vol} className="w-16 accent-[var(--accent)]"
          onChange={(e) => { const v = Number(e.target.value); setVol(v); audio.setMusicVolume(v); }} />
      </label>
      <label className="hidden items-center gap-1 font-type text-xs text-muted-foreground sm:flex">
        Effects
        <input aria-label="Effects volume" type="range" min={0} max={1} step={0.05} value={sfx} className="w-16 accent-[var(--accent)]"
          onChange={(e) => { const v = Number(e.target.value); setSfx(v); audio.setSfxVolume(v); }} />
      </label>
    </div>
  );
}

export function Typewriter({ text, speed = 22, onDone, className }: { text: string; speed?: number; onDone?: () => void; className?: string }) {
  const [n, setN] = useState(0);
  useEffect(() => { setN(0); }, [text]);
  useEffect(() => {
    if (n >= text.length) { onDone?.(); return; }
    const t = window.setTimeout(() => { setN((v) => v + 1); if (n % 3 === 0 && text[n] !== " ") audio.type(); }, speed);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [n, text]);
  return (
    <span className={className} onClick={() => setN(text.length)}>
      {text.slice(0, n)}
      {n < text.length && <span className="anim-flicker text-accent">▌</span>}
    </span>
  );
}

export function GoldButton({ children, className, ...p }: React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      {...p}
      className={cn(
        "border border-accent bg-primary/20 px-8 py-3 font-display text-sm tracking-[0.3em] text-accent transition-all hover:bg-primary hover:text-primary-foreground disabled:cursor-not-allowed disabled:opacity-50",
        className,
      )}
    >
      {children}
    </button>
  );
}

export function Portrait({ who, active = true }: { who: Line["who"]; active?: boolean }) {
  const src = who === "BREEDS" ? breedsImg.url : raccoonImg.url;
  return (
    <figure className={cn("transition-all duration-500", active ? "scale-100 opacity-100" : "scale-95 opacity-40 grayscale")}>
      <img src={src} alt={who === "BREEDS" ? "Breeds" : "Mr. Raccoon"} className="aspect-square w-28 border border-accent/50 object-cover sm:w-44" />
      <figcaption className="mt-2 text-center font-display text-xs tracking-[0.25em] text-accent">{who === "BREEDS" ? "BREEDS" : "MR. RACCOON"}</figcaption>
    </figure>
  );
}

export function Dialogue({ lines, onDone, doneLabel = "CONTINUE" }: { lines: Line[]; onDone: () => void; doneLabel?: string }) {
  const [i, setI] = useState(0);
  const [typed, setTyped] = useState(false);
  const line = lines[i];
  if (!line) return null;
  const next = () => { audio.click(); if (i + 1 < lines.length) { setI(i + 1); setTyped(false); } else onDone(); };
  return (
    <div className="mx-auto max-w-3xl">
      <div className="flex justify-center gap-6 sm:gap-16">
        <Portrait who="BREEDS" active={line.who === "BREEDS"} />
        <Portrait who="MR. RACCOON" active={line.who === "MR. RACCOON"} />
      </div>
      <div key={i} className="dossier anim-fade-up relative mt-8 min-h-40 p-6">
        <p className="font-display text-xs tracking-[0.3em] text-primary">{line.who}:</p>
        <p className="mt-3 text-lg leading-relaxed sm:text-xl">
          “<Typewriter text={line.text} onDone={() => setTyped(true)} />”
        </p>
      </div>
      <div className="mt-6 flex justify-center">
        <GoldButton onClick={next} disabled={!typed}>{i + 1 < lines.length ? "CONTINUE" : doneLabel}</GoldButton>
      </div>
    </div>
  );
}

export function SceneTitle({ kicker, title }: { kicker?: string; title: string }) {
  return (
    <header className="anim-fade-up text-center">
      {kicker && <p className="font-type text-sm tracking-[0.3em] text-primary">{kicker}</p>}
      <h1 className="gold-text mt-2 font-display text-3xl font-semibold tracking-[0.15em] sm:text-5xl">{title}</h1>
      <div className="mx-auto mt-4 h-px w-40 bg-linear-to-r from-transparent via-accent to-transparent" />
    </header>
  );
}
