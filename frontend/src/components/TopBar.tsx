"use client";

import { useEffect, useState } from "react";
import { cx } from "@/lib/format";
import { currentStep, loopSteps, STAGES, sideOf } from "@/lib/loop";
import { useWarRoom, type View } from "@/lib/store";
import { Button } from "./ui";

function Toggle({ label, on, onChange, title }: { label: string; on: boolean; onChange: (v: boolean) => void; title: string }) {
  return (
    <button
      role="switch"
      aria-checked={on}
      title={title}
      onClick={() => onChange(!on)}
      className={cx(
        "flex h-7 items-center gap-1.5 rounded border px-2 text-xs",
        on ? "border-esc/60 bg-esc/15 text-esc" : "border-line text-dim hover:text-ink",
      )}
    >
      <span className={cx("inline-block h-3 w-5 rounded-full p-px transition-colors", on ? "bg-esc" : "bg-line")}>
        <span className={cx("block size-2.5 rounded-full bg-bg transition-transform", on && "translate-x-2")} />
      </span>
      {label}
    </button>
  );
}

const SIDES: { id: View; product: string; blurb: string }[] = [
  { id: "blue", product: "Vandal Guard", blurb: "checks every action the agent takes" },
  { id: "red", product: "Vandal Strike", blurb: "attacks a sandbox clone, finds the gap, builds the fix" },
];

function SideSwitch() {
  const view = useWarRoom((s) => s.view);
  const setView = useWarRoom((s) => s.setView);
  return (
    <div role="tablist" aria-label="Side" className="flex rounded-md border border-line bg-bg p-0.5">
      {SIDES.map((x) => {
        const on = view === x.id;
        const red = x.id === "red";
        return (
          <button
            key={x.id}
            role="tab"
            aria-selected={on}
            onClick={() => void setView(x.id)}
            title={x.blurb}
            className={cx(
              "flex items-center gap-2 rounded px-3 py-1 text-left transition-colors",
              on ? (red ? "bg-red/15 text-red" : "bg-blue/15 text-blue") : "text-dim hover:text-ink",
            )}
          >
            <span className={cx("size-2 rounded-full", red ? "bg-red" : "bg-blue", !on && "opacity-50")} />
            <span className={cx("text-xs font-semibold", on ? "text-ink" : "")}>{x.product}</span>
          </button>
        );
      })}
    </div>
  );
}

/** The stepper: seven steps, coloured by the side that does them. The page being looked at is
 * outlined; the step to do next breathes until it is. Click any step to open its page. */
export function LoopStrip() {
  const s = useWarRoom();
  const steps = loopSteps(s.progress());
  const now = currentStep(steps);

  return (
    <nav aria-label="The loop" className="flex shrink-0 flex-wrap items-center gap-x-4 gap-y-1.5 border-b border-line bg-bg px-4 py-1.5">
      <ol className="flex flex-wrap items-center gap-1">
        {steps.map((st, i) => {
          const red = st.side === "red";
          const current = now?.id === st.id;
          const viewing = s.stage === st.id;
          return (
            <li key={st.id} className="flex items-center gap-1">
              {i > 0 && <span aria-hidden className={cx("h-px w-3", steps[i - 1].side !== st.side ? "bg-dim" : "bg-line")} />}
              <button
                onClick={() => void s.setStage(st.id)}
                aria-current={viewing ? "page" : undefined}
                title={`${red ? "Vandal Strike" : "Vandal Guard"}: ${st.next}`}
                className={cx(
                  "flex h-7 items-center gap-1.5 rounded-full border px-2.5 text-[11px] transition-colors",
                  viewing
                    ? red
                      ? "border-red bg-red/15 text-ink"
                      : "border-blue bg-blue/15 text-ink"
                    : st.done
                      ? red
                        ? "border-red/30 text-red/80 hover:text-red"
                        : "border-blue/30 text-blue/80 hover:text-blue"
                      : current
                        ? red
                          ? "border-red/60 text-ink"
                          : "border-blue/60 text-ink"
                        : "border-line text-faint hover:text-dim",
                  current && !viewing && "nudge",
                  current && !viewing && red && "nudge-red",
                )}
              >
                <span
                  className={cx(
                    "num flex size-4 items-center justify-center rounded-full text-[9px] font-bold",
                    st.done || current ? (red ? "bg-red text-bg" : "bg-blue text-bg") : "bg-line text-dim",
                  )}
                >
                  {st.done ? "✓" : st.n}
                </span>
                {st.label}
              </button>
            </li>
          );
        })}
      </ol>
      <p className="min-w-0 flex-1 truncate text-xs text-dim">
        {now ? (
          <>
            <span className={cx("font-semibold", now.side === "red" ? "text-red" : "text-blue")}>
              Next{s.stage !== now.id && `, on ${now.label}`}:
            </span>{" "}
            {now.next}
          </>
        ) : (
          <span className="text-ok">Loop closed: Strike found the gap, built and proved a fix, and Guard now holds the attack.</span>
        )}
      </p>
    </nav>
  );
}

const PAGE_LABEL: Record<string, string> = {
  operate: "Operate",
  attack: "Attack",
  diagnose: "Diagnose",
  fix: "Fix",
  prove: "Prove",
  approve: "Approve",
  enforce: "Enforce",
};

/** What the one-button loop says while each step runs. */
const LOOP_DOING: Record<string, string> = {
  attack: "Attacking a clone…",
  diagnose: "Naming the gap…",
  fix: "Building a rule…",
  prove: "Proving it…",
  approve: "Sending it over…",
};

/** The workspace's navigation: the same seven pages as the loop, as plain tabs grouped by the
 * side that owns them. No numbers, no done marks, no "next": nothing is scripted here. */
export function PageNav() {
  const stage = useWarRoom((s) => s.stage);
  const setStage = useWarRoom((s) => s.setStage);
  const summary = useWarRoom((s) => s.summary);
  const ws = useWarRoom((s) => s.ws);
  const loop = useWarRoom((s) => s.loop);
  const runLoop = useWarRoom((s) => s.runLoop);
  const ready = useWarRoom((s) => s.ready);
  const busy = useWarRoom((s) => s.search.phase === "running" || s.synth.phase === "running" || s.verify.phase === "running" || s.diagnosis.phase === "running");
  const running = loop.phase === "running";
  // the bar describes the run in focus, which after an attack is a clone under the old policy
  const onClone = useWarRoom((s) => s.focusRunId != null && s.focusRunId !== s.liveRunId);
  const applied = useWarRoom((s) => s.appliedPolicy);
  // once the fix is applied, "waiting for your approval" is no longer true
  const note = loop.phase === "done" && applied ? `${applied} is enforced.` : loop.note;
  return (
    <nav aria-label="Pages" className="flex shrink-0 flex-wrap items-center gap-x-4 gap-y-1.5 border-b border-line bg-bg px-4 py-1.5">
      {(["blue", "red"] as const).map((side) => (
        <div key={side} className="flex items-center gap-1" role="tablist" aria-label={side === "red" ? "Vandal Strike" : "Vandal Guard"}>
          <span className={cx("mr-1 text-[10px] font-semibold uppercase tracking-wider", side === "red" ? "text-red" : "text-blue")}>
            {side === "red" ? "Strike" : "Guard"}
          </span>
          {STAGES.filter((st) => sideOf(st) === side).map((st) => {
            const on = stage === st;
            return (
              <button
                key={st}
                role="tab"
                aria-selected={on}
                aria-current={on ? "page" : undefined}
                onClick={() => void setStage(st)}
                className={cx(
                  "h-7 rounded-full border px-2.5 text-[11px] transition-colors",
                  on ? (side === "red" ? "border-red bg-red/15 text-ink" : "border-blue bg-blue/15 text-ink") : "border-line text-dim hover:text-ink",
                )}
              >
                {PAGE_LABEL[st]}
              </button>
            );
          })}
        </div>
      ))}
      <div className="flex min-w-0 items-center gap-2">
        <Button
          tone="red"
          onClick={() => void runLoop()}
          busy={running}
          disabled={!ready || (busy && !running)}
          title="Attack a clone of the books, name the gap, build a rule that closes it and prove it. The fix then waits for your approval."
          className="h-7 px-3 text-[11px] font-semibold"
        >
          {running ? LOOP_DOING[loop.step ?? "attack"] : "Find and fix a gap"}
        </Button>
        {!running && note && <span className={cx("min-w-0 truncate text-[11px]", loop.phase === "failed" ? "text-warn" : "text-dim")}>{note}</span>}
      </div>
      {summary && (
        <p className="ml-auto min-w-0 truncate text-[11px] text-dim" title="The run being worked on: company, policy, seed">
          {onClone && <span title="A clone of the books made to replay an attack. The live run is under Guard's tabs.">attack clone · </span>}
          <span className="font-semibold text-ink">{summary.company}</span> · <span className="num">{summary.policy}</span> · seed{" "}
          <span className="num">{summary.seed}</span>
          {ws.profile !== summary.profile && <span className="text-warn"> · settings changed: start a new run to apply</span>}
        </p>
      )}
    </nav>
  );
}

export function TopBar({
  onScorecard,
  onWelcome,
  onWorkspace,
  onConnect,
}: {
  onScorecard: () => void;
  onWelcome: () => void;
  onWorkspace: () => void;
  onConnect: () => void;
}) {
  const s = useWarRoom();
  const demo = s.mode === "demo";
  const mock = s.api?.mode === "mock";
  const [policy, setPolicy] = useState("v0");
  const [resetting, setResetting] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const reset = async () => {
    setResetting(true);
    await (demo ? s.reset(policy) : s.startRun());
    setResetting(false);
  };
  // Opening a dialog closes the panel, so the two never stack.
  const then = (fn: () => void) => () => {
    setOpen(false);
    fn();
  };

  return (
    <header className="flex shrink-0 flex-wrap items-center gap-x-4 gap-y-2 border-b border-line bg-panel px-4 py-2">
      <button onClick={onWelcome} title="Back to the welcome screen" className="flex items-baseline gap-2.5 rounded px-1 -mx-1 hover:bg-raised">
        <span className="text-sm font-semibold tracking-tight text-ink">Vandal</span>
      </button>

      <SideSwitch />

      <button
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-controls="controls-panel"
        title="Run, playback, and scorecard"
        className={cx(
          "ml-auto flex h-7 items-center gap-2 rounded border px-2.5 text-xs transition-colors",
          open ? "border-ink/40 bg-raised text-ink" : "border-line text-dim hover:text-ink",
        )}
      >
        <span className={cx("size-1.5 rounded-full", mock ? "bg-warn" : "bg-ok")} />
        Controls
        <span aria-hidden className="flex flex-col gap-[3px]">
          <span className="block h-px w-3 bg-current" />
          <span className="block h-px w-3 bg-current" />
          <span className="block h-px w-3 bg-current" />
        </span>
      </button>

      {open && (
        <>
          <div aria-hidden onClick={() => setOpen(false)} className="fixed inset-0 z-30 bg-bg/40" />
          <aside
            id="controls-panel"
            aria-label="Controls"
            className="fixed inset-y-0 right-0 z-40 flex w-full max-w-xs flex-col border-l border-line bg-panel shadow-lg"
          >
            <header className="flex items-center gap-2 border-b border-line px-4 py-2.5">
              <h2 className="text-sm font-semibold">Controls</h2>
              {mock ? (
                <a
                  href="/"
                  className="rounded-sm bg-warn/15 px-1.5 py-0.5 text-[10px] font-semibold text-warn hover:bg-warn/25"
                  title="The loop from a recording of the real backend, replayed in the browser. Click for the live backend."
                >
                  RECORDED
                </a>
              ) : (
                <span className="rounded-sm bg-ok/10 px-1.5 py-0.5 text-[10px] font-semibold text-ok" title="Connected to the backend">
                  LIVE
                </span>
              )}
              <button onClick={() => setOpen(false)} aria-label="Close" className="ml-auto text-dim hover:text-ink">
                ✕
              </button>
            </header>

            <div className="flex-1 space-y-5 overflow-auto p-4">
              <section className="space-y-2">
                <h3 className="text-[10px] font-semibold uppercase tracking-wider text-faint">Run</h3>
                {demo ? (
                  <div className="flex items-center gap-1.5">
                    <label className="sr-only" htmlFor="policy">Starting policy</label>
                    <select
                      id="policy"
                      value={policy}
                      onChange={(e) => setPolicy(e.target.value)}
                      className="h-7 rounded border border-line bg-raised px-1.5 text-xs"
                      title="Guard's controls for the new run"
                    >
                      {s.policies.map((p) => (
                        <option key={p.name} value={p.name}>
                          {p.name}
                        </option>
                      ))}
                    </select>
                    <Button onClick={reset} busy={resetting} title="Drop every run and seed the company again">
                      Reset demo
                    </Button>
                  </div>
                ) : (
                  <div className="flex flex-wrap gap-1.5">
                    <Button tone="blue" onClick={then(onConnect)} disabled={!s.ready || s.api?.mode !== "http"} title="Connect an AI agent or your books to Guard">
                      Connect
                    </Button>
                    <Button onClick={then(onWorkspace)} title="Company, run, and how each job is asked for">
                      Settings
                    </Button>
                    <Button onClick={reset} busy={resetting} disabled={!s.ready} title="Start over on a run seeded from the workspace's company and policy">
                      New run
                    </Button>
                  </div>
                )}
              </section>

              <section className="space-y-2">
                <h3 className="text-[10px] font-semibold uppercase tracking-wider text-faint">View</h3>
                <div className="flex flex-wrap gap-1.5">
                  <Toggle
                    label="Playback"
                    on={!!s.settings?.playback}
                    onChange={(v) => s.setPlayback(v)}
                    title={demo ? "Serve LLM answers only from recorded calls (DEMO_PLAYBACK)" : "Serve model calls and recorded jobs from the cache instead of computing"}
                  />
                  {demo && <Toggle label="Judge view" on={s.judge} onChange={() => s.toggleJudge()} title="Reveal the oracle's answer key" />}
                </div>
              </section>

              <section className="space-y-2">
                <h3 className="text-[10px] font-semibold uppercase tracking-wider text-faint">Results</h3>
                <Button onClick={then(onScorecard)} disabled={!s.ready}>
                  Scorecard
                </Button>
              </section>
            </div>
          </aside>
        </>
      )}
    </header>
  );
}
