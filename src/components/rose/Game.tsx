import { useEffect, useRef, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { useMutation } from "@tanstack/react-query";
import { KeyRound, Lock } from "lucide-react";
import { audio } from "@/lib/audio";
import { checkCaseCode, checkDoor, checkQuiz, submitLetter } from "@/lib/rose.functions";
import roseImg from "@/assets/rose.jpg.asset.json";
import { cn } from "@/lib/utils";
import * as S from "./story";
import { Dialogue, GoldButton, Portrait, SceneTitle, Typewriter } from "./shared";

type Stage = "intro" | "clues" | "case" | "keyring" | "doors" | "hideout" | "quiz" | "denied" | "trusted" | "reveal" | "letter" | "closed";
const KEY = "rose_progress";
type Progress = { stage: Stage; door: number };
const START: Progress = { stage: "intro", door: 0 };

export function Game() {
  const [p, setP] = useState<Progress>(START);
  const [loaded, setLoaded] = useState(false);
  useEffect(() => {
    const raw = sessionStorage.getItem(KEY);
    if (raw) setP(JSON.parse(raw) as Progress);
    setLoaded(true);
  }, []);
  useEffect(() => { if (loaded) sessionStorage.setItem(KEY, JSON.stringify(p)); }, [p, loaded]);
  useEffect(() => {
    audio.setMood(["reveal", "letter", "closed"].includes(p.stage) ? "warm" : "suspense");
    audio.setTension(p.stage === "doors" ? p.door : p.stage === "quiz" ? 12 : 0);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [p.stage, p.door]);

  const go = (stage: Stage) => setP((v) => ({ ...v, stage }));
  if (!loaded) return <div className="min-h-screen" />;

  return (
    <main key={p.stage} className="anim-fade-up mx-auto max-w-5xl px-4 pb-24 pt-20 sm:px-8">
      {p.stage === "intro" && <Intro onJoin={() => { audio.paper(); go("clues"); }} />}
      {p.stage === "clues" && <Clues onSolved={() => go("case")} />}
      {p.stage === "case" && <CaseFile onNext={() => { audio.paper(); go("keyring"); }} />}
      {p.stage === "keyring" && <Keyring onNext={() => { audio.click(); go("doors"); }} />}
      {p.stage === "doors" && (
        <Doors index={p.door} onAdvance={() => setP((v) => (v.door >= 12 ? { stage: "hideout", door: 12 } : { ...v, door: v.door + 1 }))} />
      )}
      {p.stage === "hideout" && <Hideout onDone={() => go("quiz")} />}
      {p.stage === "quiz" && <Quiz onPass={() => go("trusted")} onFail={() => go("denied")} />}
      {p.stage === "denied" && <Denied onReset={() => { sessionStorage.removeItem(KEY); setP(START); }} />}
      {p.stage === "trusted" && <Dialogue lines={S.TRUSTED} onDone={() => go("reveal")} />}
      {p.stage === "reveal" && <Reveal onDone={() => go("letter")} />}
      {p.stage === "letter" && <Letter onSent={() => go("closed")} />}
      {p.stage === "closed" && <Closed />}
    </main>
  );
}

function Intro({ onJoin }: { onJoin: () => void }) {
  return (
    <section className="grid items-center gap-10 md:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)]">
      <div className="relative mx-auto w-full max-w-sm">
        <img src={roseImg.url} alt="Detective Rose" fetchPriority="high" className="w-full border border-accent/40 object-cover" />
        <div className="absolute inset-0 bg-linear-to-t from-background via-transparent to-transparent" />
        <p className="absolute bottom-3 left-0 right-0 text-center font-display text-sm tracking-[0.35em] text-accent">DETECTIVE ROSE</p>
      </div>
      <div>
        <p className="font-type text-sm tracking-[0.3em] text-primary">CONFIDENTIAL · PLATO</p>
        <h1 className="gold-text font-display text-5xl font-extrabold tracking-[0.12em] sm:text-7xl">THE ROSE FILES</h1>
        <p className="mt-3 font-type text-muted-foreground">A mystery awaits in the town of Plato.</p>
        <div className="mt-8 space-y-4 leading-relaxed">
          {S.INTRO.map((t, i) => (
            <p key={i} className={cn("anim-fade-up", (t === "Detective Rose." || t === "She needs help.") && "font-display text-2xl text-accent")} style={{ animationDelay: `${0.3 + i * 0.25}s` }}>
              {t}
            </p>
          ))}
        </div>
        <GoldButton className="anim-fade-up mt-10 w-full sm:w-auto" style={{ animationDelay: "3.5s" }} onClick={onJoin}>
          JOIN THE INVESTIGATION
        </GoldButton>
      </div>
    </section>
  );
}

function CodeInput({ length, onSubmit, pending, label }: { length: number; onSubmit: (code: string) => void; pending: boolean; label: string }) {
  const [vals, setVals] = useState<string[]>(Array(length).fill(""));
  const refs = useRef<(HTMLInputElement | null)[]>([]);
  const code = vals.join("");
  return (
    <form className="flex flex-col items-center gap-6" onSubmit={(e) => { e.preventDefault(); if (code.length === length) onSubmit(code); }}>
      <div className="flex gap-3" role="group" aria-label={label}>
        {vals.map((v, i) => (
          <input key={i} ref={(el) => { refs.current[i] = el; }} inputMode="numeric" maxLength={1} value={v} aria-label={`Digit ${i + 1}`}
            className="h-16 w-12 border border-accent/60 bg-background text-center font-type text-3xl text-accent outline-hidden focus:border-accent focus:ring-2 focus:ring-primary sm:h-20 sm:w-16"
            onChange={(e) => {
              const d = e.target.value.replace(/\D/g, "").slice(-1);
              setVals((s) => s.map((x, j) => (j === i ? d : x)));
              if (d) { audio.key(); refs.current[i + 1]?.focus(); }
            }}
            onKeyDown={(e) => { if (e.key === "Backspace" && !v) refs.current[i - 1]?.focus(); }}
          />
        ))}
      </div>
      <GoldButton type="submit" disabled={pending || code.length !== length}>{pending ? "CHECKING…" : "OPEN THE ARCHIVE"}</GoldButton>
    </form>
  );
}

function Clues({ onSolved }: { onSolved: () => void }) {
  const check = useServerFn(checkCaseCode);
  const [opened, setOpened] = useState<number | null>(null);
  const [err, setErr] = useState(false);
  const m = useMutation({
    mutationFn: (code: string) => check({ data: { code } }),
    onSuccess: (r) => { if (r.ok) { audio.correct(); audio.door(); window.setTimeout(onSolved, 1200); } else { audio.wrong(); setErr(true); } },
  });
  return (
    <section>
      <SceneTitle kicker="THE INVESTIGATION ROOM" title="ROSE'S OFFICE" />
      <div className="paper-sheet mx-auto mt-10 max-w-2xl -rotate-1 p-6 font-type text-base leading-relaxed sm:p-10">
        <p className="mb-3 text-xs tracking-[0.3em] opacity-70">A NOTE FROM DETECTIVE ROSE</p>
        {S.ROSE_MESSAGE.map((t, i) => <p key={i} className="mb-3">{t}</p>)}
        <p className="text-right italic">— R.</p>
      </div>
      <div className="mt-12 grid gap-6 md:grid-cols-3">
        {S.CLUES.map((c, i) => (
          <button key={c.n} onClick={() => { audio.paper(); setOpened(opened === i ? null : i); }}
            className="dossier group relative p-6 text-left transition-transform hover:-translate-y-1">
            <span className="wax-seal absolute -right-3 -top-3 flex h-12 w-12 items-center justify-center rounded-full font-display text-sm text-primary-foreground">{c.n}</span>
            <p className="font-type text-xs tracking-[0.3em] text-primary">CLUE {c.n}</p>
            <h2 className="mt-1 font-display text-lg tracking-wider text-accent">{c.title}</h2>
            {opened === i ? (
              <div className="anim-fade-up mt-4 space-y-3 text-base">{c.body.map((b, j) => <p key={j}>{b}</p>)}</div>
            ) : (
              <p className="mt-4 font-type text-sm text-muted-foreground">[ Click to open evidence ]</p>
            )}
          </button>
        ))}
      </div>
      <div className="dossier mx-auto mt-14 max-w-lg p-8 text-center">
        <Lock className="mx-auto h-8 w-8 text-accent" />
        <h2 className="mt-3 font-display tracking-[0.2em] text-accent">LOCKED ARCHIVE</h2>
        <p className="mb-6 mt-1 font-type text-sm text-muted-foreground">Enter the four-digit code.</p>
        <div className={cn(err && "anim-shake")} onAnimationEnd={() => setErr(false)}>
          <CodeInput length={4} label="Archive code" pending={m.isPending} onSubmit={(c) => m.mutate(c)} />
        </div>
        {m.data && !m.data.ok && <p role="alert" className="mt-4 text-destructive">That doesn't seem right. A detective should double-check their evidence.</p>}
        {m.data?.ok && <p className="mt-4 text-accent">The lock gives way…</p>}
        {m.isError && <p role="alert" className="mt-4 text-destructive">The archive didn't respond. Please try again.</p>}
      </div>
    </section>
  );
}

function CaseFile({ onNext }: { onNext: () => void }) {
  return (
    <section className="dossier relative mx-auto max-w-3xl p-6 sm:p-12">
      <span className="absolute right-6 top-6 rotate-12 border-2 border-primary px-3 py-1 font-type text-sm tracking-widest text-primary">CONFIDENTIAL</span>
      <p className="font-type text-xs tracking-[0.3em] text-muted-foreground">CASE FILE</p>
      <h1 className="gold-text mt-2 font-display text-3xl font-semibold tracking-wider sm:text-4xl">THE TWO PSYCHO BROTHERS</h1>
      <div className="mt-8 space-y-4 font-type leading-relaxed">
        {S.CASE_FILE.map((t, i) => (
          <p key={i} className="anim-fade-up whitespace-pre-line" style={{ animationDelay: `${i * 0.35}s` }}>{t}</p>
        ))}
      </div>
      <div className="mt-10 flex justify-center"><GoldButton onClick={onNext}>PROCEED</GoldButton></div>
    </section>
  );
}

function Keyring({ onNext }: { onNext: () => void }) {
  return (
    <section className="mx-auto max-w-3xl">
      <SceneTitle kicker="THIRTEEN KEYS" title="THE FORBIDDEN KEYRING" />
      <div className="dossier mt-10 space-y-4 p-6 leading-relaxed sm:p-10">
        {S.KEYRING.map((t, i) => <p key={i} className={cn(i === 2 && "font-display text-xl text-accent")}>{t}</p>)}
        <h2 className="pt-4 font-display tracking-[0.25em] text-primary">HOW TO PLAY</h2>
        <ol className="space-y-2 font-type">
          {S.HOW_TO.map((t, i) => (
            <li key={i} className="flex gap-3"><KeyRound className="mt-1 h-4 w-4 shrink-0 text-accent" /><span>{i + 1}. {t}</span></li>
          ))}
        </ol>
        {S.KEYRING_END.map((t, i) => <p key={i} className="italic text-muted-foreground">{t}</p>)}
      </div>
      <div className="mt-8 flex justify-center"><GoldButton onClick={onNext}>APPROACH THE FIRST DOOR</GoldButton></div>
    </section>
  );
}

function Doors({ index, onAdvance }: { index: number; onAdvance: () => void }) {
  const check = useServerFn(checkDoor);
  const [val, setVal] = useState("");
  const [msg, setMsg] = useState<string | null>(null);
  const [wrong, setWrong] = useState(false);
  const door = S.DOORS[index];
  const m = useMutation({
    mutationFn: (answer: string) => check({ data: { door: index, answer } }),
    onSuccess: (r) => {
      if (r.ok) { audio.key(); audio.door(); setMsg(S.DOOR_MESSAGES[index] ?? ""); if (index === 12) window.setTimeout(() => audio.sting(), 1500); }
      else { audio.wrong(); setWrong(true); }
    },
  });
  useEffect(() => { setVal(""); setMsg(null); m.reset(); /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, [index]);
  if (!door) return null;
  const n = String(index + 1).padStart(2, "0");

  return (
    <section className="mx-auto max-w-xl">
      <p className="text-center font-type text-sm tracking-[0.3em] text-muted-foreground">DOOR {index + 1} OF 13</p>
      <div className="mx-auto mt-3 h-1 w-full max-w-xs bg-muted"><div className="h-full bg-primary transition-all" style={{ width: `${(index / 13) * 100}%` }} /></div>
      {msg ? (
        <div className="anim-fade-up mt-16 text-center">
          <p className="gold-text font-display text-2xl leading-relaxed sm:text-3xl"><Typewriter text={msg} speed={35} /></p>
          <GoldButton className="mt-10" onClick={() => { audio.click(); onAdvance(); }}>{index === 12 ? "ENTER THE HIDEOUT" : "NEXT DOOR"}</GoldButton>
        </div>
      ) : (
        <div className={cn("relative mt-8 rounded-t-[10rem] border-4 border-burgundy p-1", wrong && "anim-shake")} onAnimationEnd={() => setWrong(false)}>
          <div className={cn("rounded-t-[9.5rem] border border-accent/30 bg-linear-to-b from-burgundy/60 via-card to-background px-6 pb-8 pt-16 text-center sm:px-10", m.data?.ok && "anim-door-open")}>
            <p className="font-display text-sm tracking-[0.3em] text-primary">DOOR {n}</p>
            <h2 className="gold-text mt-2 font-display text-2xl tracking-wider">{door.title}</h2>
            <div className="mt-6 space-y-1 italic leading-relaxed">{door.riddle.map((l, i) => <p key={i}>{l}</p>)}</div>
            <form className="mt-8 flex flex-col items-center gap-4" onSubmit={(e) => { e.preventDefault(); if (val.trim()) m.mutate(val.trim()); }}>
              <label className="font-type text-xs tracking-[0.3em] text-muted-foreground" htmlFor="door-key">KEY SERIAL NUMBER</label>
              <input id="door-key" inputMode="numeric" value={val} onChange={(e) => setVal(e.target.value.replace(/\D/g, "").slice(0, 4))}
                className="w-32 border border-accent/60 bg-background px-3 py-3 text-center font-type text-2xl text-accent outline-hidden focus:ring-2 focus:ring-primary" />
              <GoldButton type="submit" disabled={m.isPending || !val}>{m.isPending ? "TURNING…" : "UNLOCK"}</GoldButton>
            </form>
            {m.data && !m.data.ok && <p role="alert" className="mt-4 text-destructive">That doesn't seem to fit. Perhaps you should take another look at the evidence.</p>}
            {m.isError && <p role="alert" className="mt-4 text-destructive">The lock jammed. Please try again.</p>}
          </div>
        </div>
      )}
    </section>
  );
}

function Hideout({ onDone }: { onDone: () => void }) {
  useEffect(() => { audio.sting(); }, []);
  return (
    <section>
      <SceneTitle kicker="BEHIND THE THIRTEENTH DOOR" title="THE HIDEOUT" />
      <div className="mt-10"><Dialogue lines={S.HIDEOUT} onDone={onDone} doneLabel="BEGIN VERIFICATION" /></div>
    </section>
  );
}

function Quiz({ onPass, onFail }: { onPass: () => void; onFail: () => void }) {
  const check = useServerFn(checkQuiz);
  const [q, setQ] = useState(0);
  const [answers, setAnswers] = useState<("A" | "B" | "C" | "D")[]>([]);
  const [sel, setSel] = useState<"A" | "B" | "C" | "D" | null>(null);
  const m = useMutation({
    mutationFn: (a: ("A" | "B" | "C" | "D")[]) => check({ data: { answers: a } }),
    onSuccess: (r) => { if (r.ok) { audio.correct(); onPass(); } else { audio.wrong(); onFail(); } },
  });
  const item = S.QUIZ[q];
  if (!item) return null;
  const letters = ["A", "B", "C", "D"] as const;
  const submit = () => {
    if (!sel) return;
    audio.click();
    const next = [...answers, sel];
    setAnswers(next); setSel(null);
    if (next.length === 3) m.mutate(next); else setQ(q + 1);
  };
  return (
    <section className="mx-auto max-w-3xl">
      <SceneTitle kicker="IDENTITY VERIFICATION" title="HOW WELL DO YOU KNOW DETECTIVE ROSE?" />
      <div key={q} className="anim-fade-up mt-10">
        <div className="flex justify-center"><Portrait who={item.who} /></div>
        <div className="dossier mt-6 p-6">
          <p className="font-type text-xs tracking-[0.3em] text-muted-foreground">QUESTION 0{q + 1}: {item.title}</p>
          <p className="mt-3 font-display text-xs tracking-[0.3em] text-primary">{item.who}:</p>
          <p className="mt-2 text-xl">“{item.q}”</p>
        </div>
        <div className="mt-6 grid gap-3 sm:grid-cols-2" role="radiogroup">
          {item.options.map((o, i) => {
            const L = letters[i]!;
            return (
              <button key={L} role="radio" aria-checked={sel === L} onClick={() => { audio.click(); setSel(L); }}
                className={cn("border px-5 py-4 text-left font-type transition-colors", sel === L ? "border-accent bg-primary/40 text-accent" : "border-border bg-card hover:border-accent/60")}>
                {L}. {o}
              </button>
            );
          })}
        </div>
        <div className="mt-8 flex justify-center">
          <GoldButton onClick={submit} disabled={!sel || m.isPending}>{m.isPending ? "THE BROTHERS CONFER…" : "SUBMIT ANSWER"}</GoldButton>
        </div>
        {m.isError && <p role="alert" className="mt-4 text-center text-destructive">The brothers couldn't hear you. Please try again.</p>}
      </div>
    </section>
  );
}

function Denied({ onReset }: { onReset: () => void }) {
  const [shown, setShown] = useState(false);
  useEffect(() => { if (shown) { audio.wrong(); const t = window.setTimeout(onReset, 2600); return () => clearTimeout(t); } return undefined; }, [shown, onReset]);
  return shown ? (
    <div className="flex min-h-[60vh] flex-col items-center justify-center">
      <h1 className="anim-shake font-display text-5xl font-extrabold tracking-[0.2em] text-destructive sm:text-7xl">ACCESS DENIED</h1>
      <p className="mt-4 font-type text-muted-foreground">Returning to the beginning…</p>
    </div>
  ) : (
    <Dialogue lines={S.DENIED} onDone={() => setShown(true)} doneLabel="…" />
  );
}

function Reveal({ onDone }: { onDone: () => void }) {
  const [ready, setReady] = useState(false);
  useEffect(() => { const t = window.setTimeout(() => setReady(true), 3000); return () => clearTimeout(t); }, []);
  return ready ? <Dialogue lines={S.REVEAL} onDone={onDone} doneLabel="WRITE TO ROSE" /> : (
    <div className="flex min-h-[60vh] items-center justify-center"><p className="anim-flicker font-display text-3xl tracking-[0.5em] text-accent">. . .</p></div>
  );
}

function Letter({ onSent }: { onSent: () => void }) {
  const send = useServerFn(submitLetter);
  const [username, setUsername] = useState("");
  const [message, setMessage] = useState("");
  const [note, setNote] = useState<string | null>(null);
  const [key] = useState(() => crypto.randomUUID());
  const m = useMutation({
    mutationFn: () => send({ data: { username, message, submissionKey: key } }),
    onSuccess: (r) => { if (r.ok) { audio.correct(); onSent(); } else setNote(r.error); },
    onError: () => setNote("Your letter couldn't be sent. Please check your connection and try again."),
  });
  const block = (e: React.SyntheticEvent) => { e.preventDefault(); setNote("Please write your own message. Copying and pasting isn't allowed."); };
  const valid = username.trim().length > 0 && message.trim().length > 0;

  return (
    <section className="mx-auto max-w-3xl">
      <SceneTitle title="DEAR ROSE…" />
      <p className="mt-3 text-center italic text-muted-foreground">A little appreciation goes a long way.</p>
      <div className="paper-sheet relative mt-10 p-6 sm:p-12">
        <span className="wax-seal absolute -top-6 left-1/2 flex h-14 w-14 -translate-x-1/2 items-center justify-center rounded-full font-display text-xl text-primary-foreground">♡</span>
        <h2 className="text-center font-display tracking-[0.3em]">ONE LAST REQUEST</h2>
        <div className="mt-6 space-y-3 leading-relaxed">{S.LETTER_INTRO.map((t, i) => <p key={i}>{t}</p>)}</div>
        <div className="mt-6 space-y-2 border-l-2 border-primary pl-4 font-type text-sm">
          <p><b>BREEDS:</b> “We'll take care of making sure she receives every single message.”</p>
          <p><b>MR. RACCOON:</b> “Now go on. Write something worth keeping.”</p>
        </div>
        <form className="mt-8 space-y-6" onSubmit={(e) => { e.preventDefault(); setNote(null); if (!valid) { setNote("Both fields are required."); return; } if (!m.isPending) m.mutate(); }}>
          <div>
            <label htmlFor="u" className="font-display text-sm tracking-[0.2em]">YOUR PLATO USERNAME</label>
            <input id="u" required maxLength={60} value={username} onChange={(e) => setUsername(e.target.value)} placeholder="@YourUsername"
              className="mt-2 w-full border-b-2 border-paper-foreground/40 bg-transparent px-1 py-2 font-type outline-hidden focus:border-primary" />
          </div>
          <div>
            <label htmlFor="msg" className="font-display text-sm tracking-[0.2em]">YOUR MESSAGE FOR ROSE</label>
            <textarea id="msg" required maxLength={5000} rows={9} value={message} placeholder="Dear Rose, I just wanted to say…"
              autoComplete="off" autoCorrect="on" spellCheck data-gramm="false" data-lpignore="true"
              onChange={(e) => setMessage(e.target.value)}
              onPaste={block} onDrop={block} onDragOver={(e) => e.preventDefault()} onContextMenu={block}
              onBeforeInput={(e) => { const t = (e.nativeEvent as InputEvent).inputType; if (t === "insertFromPaste" || t === "insertFromDrop" || t === "insertFromPasteAsQuotation") block(e); }}
              onKeyDown={(e) => { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "v") block(e); if (e.shiftKey && e.key === "Insert") block(e); }}
              className="mt-2 w-full resize-y border border-paper-foreground/30 bg-paper/50 p-4 text-lg leading-relaxed outline-hidden focus:border-primary" />
            <p className="mt-1 text-sm italic opacity-75">Please write your own message. Copying and pasting isn't allowed.</p>
          </div>
          {note && <p role="alert" className="text-sm font-semibold text-primary">{note}</p>}
          <button type="submit" disabled={m.isPending || !valid}
            className="w-full bg-primary px-6 py-4 font-display tracking-[0.2em] text-primary-foreground transition-opacity hover:opacity-90 disabled:opacity-50">
            {m.isPending ? "SEALING YOUR LETTER…" : "SEND YOUR LETTER TO ROSE ♡"}
          </button>
        </form>
      </div>
    </section>
  );
}

function Closed() {
  const [done, setDone] = useState(false);
  return (
    <section className="text-center">
      <h1 className="gold-text anim-fade-up font-display text-5xl font-extrabold tracking-[0.2em] sm:text-7xl">CASE CLOSED.</h1>
      <p className="anim-fade-up mt-4 font-type text-muted-foreground" style={{ animationDelay: ".6s" }}>“And just like that, another investigation comes to an end.”</p>
      <div className="mt-12">
        {done ? (
          <div className="anim-fade-up mt-6">
            <span className="wax-seal mx-auto flex h-20 w-20 items-center justify-center rounded-full font-display text-3xl text-primary-foreground">♡</span>
            <p className="gold-text mt-8 font-display text-2xl tracking-[0.25em]">INVESTIGATION COMPLETED.</p>
            <p className="mt-3 text-lg">“Thank you for being part of The Rose Files. ♡”</p>
          </div>
        ) : (
          <Dialogue lines={S.CLOSED} onDone={() => setDone(true)} doneLabel="CLOSE THE FILE" />
        )}
      </div>
    </section>
  );
}
