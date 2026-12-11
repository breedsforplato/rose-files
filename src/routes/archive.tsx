import { createFileRoute, Link } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { getArchive, lockArchive, unlockArchive } from "@/lib/rose.functions";
import { Atmosphere, GoldButton, SceneTitle } from "@/components/rose/shared";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";

export const Route = createFileRoute("/archive")({
  head: () => ({
    meta: [
      { title: "Detective's Private Archive — The Rose Files" },
      { name: "description", content: "A private collection of messages waiting to be discovered." },
      { name: "robots", content: "noindex" },
      { property: "og:title", content: "Detective's Private Archive" },
      { property: "og:description", content: "A private collection of messages." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Archive,
});

const fmt = (d: string) => new Date(d).toLocaleString(undefined, { dateStyle: "long", timeStyle: "short" });

function Archive() {
  const fetchArchive = useServerFn(getArchive);
  const qc = useQueryClient();
  const q = useQuery({ queryKey: ["archive"], queryFn: () => fetchArchive(), refetchInterval: (s) => (s.state.data?.authed ? 15000 : false) });
  return (
    <Atmosphere>
      <main className="mx-auto max-w-5xl px-4 pb-20 pt-16 sm:px-8">
        {q.isPending ? <p className="text-center font-type text-muted-foreground">Opening the archive…</p>
          : q.isError ? <p className="text-center text-destructive">The archive couldn't be opened. Please refresh.</p>
          : q.data.authed ? <Letters letters={q.data.letters} total={q.data.total} onLock={() => qc.invalidateQueries({ queryKey: ["archive"] })} />
          : <Login onUnlocked={() => qc.invalidateQueries({ queryKey: ["archive"] })} />}
        <p className="mt-16 text-center"><Link to="/" className="font-type text-xs tracking-[0.3em] text-muted-foreground hover:text-accent">← BACK TO THE ROSE FILES</Link></p>
      </main>
    </Atmosphere>
  );
}

function Login({ onUnlocked }: { onUnlocked: () => void }) {
  const unlock = useServerFn(unlockArchive);
  const [pw, setPw] = useState("");
  const m = useMutation({ mutationFn: () => unlock({ data: { password: pw } }), onSuccess: (r) => { if (r.ok) onUnlocked(); } });
  return (
    <section className="mx-auto max-w-md">
      <SceneTitle kicker="PRIVATE" title="DETECTIVE'S PRIVATE ARCHIVE" />
      <p className="mt-4 text-center italic text-muted-foreground">“A private collection of messages waiting to be discovered.”</p>
      <form className="dossier mt-10 flex flex-col gap-5 p-8" onSubmit={(e) => { e.preventDefault(); if (pw) m.mutate(); }}>
        <label htmlFor="pw" className="font-type text-xs tracking-[0.3em] text-muted-foreground">PASSWORD</label>
        <input id="pw" type="password" autoComplete="current-password" value={pw} onChange={(e) => setPw(e.target.value)}
          className="border border-accent/50 bg-background px-4 py-3 font-type text-accent outline-hidden focus:ring-2 focus:ring-primary" />
        <GoldButton type="submit" disabled={m.isPending || !pw}>{m.isPending ? "UNLOCKING…" : "UNLOCK ARCHIVE"}</GoldButton>
        {m.data && !m.data.ok && <p role="alert" className="text-center text-destructive">That isn't the right password.</p>}
        {m.isError && <p role="alert" className="text-center text-destructive">Something went wrong. Please try again.</p>}
      </form>
    </section>
  );
}

type L = { id: string; username: string; message: string; created_at: string };
function Letters({ letters, total, onLock }: { letters: L[]; total: number; onLock: () => void }) {
  const lock = useServerFn(lockArchive);
  const [open, setOpen] = useState<L | null>(null);
  return (
    <section>
      <SceneTitle kicker="FOR DETECTIVE ROSE" title="A LITTLE SOMETHING FROM YOUR PEOPLE" />
      <div className="paper-sheet mx-auto mt-10 max-w-2xl p-8 leading-relaxed sm:p-12">
        <p>Dear Rose,</p>
        <p className="mt-4">You spend so much time creating things for everyone else. This time, we wanted everyone to create something for you.</p>
        <p className="mt-4">These are messages from the people who wanted you to know that your efforts haven't gone unnoticed.</p>
        <p className="mt-4">Every letter is a little reminder that what you do matters.</p>
        <p className="mt-6">With love,<br /><span className="font-display">Breeds &amp; Mr. Raccoon</span></p>
      </div>
      <p className="gold-text mt-14 text-center font-display text-xl tracking-[0.25em]">TOTAL LETTERS RECEIVED: {total}</p>
      {letters.length === 0 ? <p className="mt-6 text-center italic text-muted-foreground">No letters yet. They'll appear here as they arrive.</p> : (
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {letters.map((l) => (
            <button key={l.id} onClick={() => setOpen(l)} className="paper-sheet p-6 text-left transition-transform hover:-translate-y-1 hover:rotate-1">
              <p className="font-display text-sm tracking-wider text-primary">{l.username}</p>
              <p className="mt-3 line-clamp-5 whitespace-pre-line">{l.message}</p>
              <p className="mt-4 font-type text-xs opacity-60">{fmt(l.created_at)}</p>
            </button>
          ))}
        </div>
      )}
      <div className="mt-10 text-center">
        <button onClick={async () => { await lock(); onLock(); }} className="font-type text-xs tracking-[0.3em] text-muted-foreground hover:text-accent">LOCK ARCHIVE</button>
      </div>
      <Dialog open={!!open} onOpenChange={(o) => { if (!o) setOpen(null); }}>
        <DialogContent className="paper-sheet max-h-[85vh] overflow-y-auto border-none">
          <DialogTitle className="font-display tracking-wider text-primary">{open?.username}</DialogTitle>
          <DialogDescription className="font-type text-xs text-paper-foreground/60">{open && fmt(open.created_at)}</DialogDescription>
          <p className="whitespace-pre-line text-lg leading-relaxed">{open?.message}</p>
        </DialogContent>
      </Dialog>
    </section>
  );
}
