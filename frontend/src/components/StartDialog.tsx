"use client";

// The first thing the workspace shows: the three things a visitor can do here, each one click
// from its result, instead of a console to work out. Closing it leaves the console as it is.

import { useWarRoom } from "@/lib/store";
import { Modal } from "./ui";

const card = "flex flex-col rounded-md border border-line p-4 text-left hover:border-dim";

export function StartDialog({ onClose, onConnect }: { onClose: () => void; onConnect: () => void }) {
  const s = useWarRoom();
  const company = s.summary?.company ?? "a simulated company";

  const fix = () => {
    onClose();
    void s.runLoop();
  };

  return (
    <Modal title="What do you want to do?" onClose={onClose} wide>
      <div className="grid gap-3 lg:grid-cols-3">
        <button type="button" onClick={onConnect} className={`${card} border-2 border-blue bg-blue/5 hover:border-blue`}>
          <span className="text-[10px] font-semibold uppercase tracking-wider text-blue">You have an AI agent</span>
          <span className="mt-1.5 text-sm font-semibold text-ink">Put Vandal in front of it</span>
          <span className="mt-1 text-xs leading-relaxed text-dim">
            Get a URL and a token. Your agent works {company}&apos;s payables, and every call it makes is checked before money moves.
          </span>
          <span className="mt-auto pt-3 text-xs font-semibold text-blue">Connect an agent →</span>
        </button>

        <button type="button" onClick={fix} disabled={!s.ready} className={`${card} disabled:opacity-50`}>
          <span className="text-[10px] font-semibold uppercase tracking-wider text-red">You want to see it work</span>
          <span className="mt-1.5 text-sm font-semibold text-ink">Find and fix a gap</span>
          <span className="mt-1 text-xs leading-relaxed text-dim">
            Vandal attacks a copy of the books, names the hole it got through, builds a rule that closes it and proves the rule. You decide whether to approve it.
          </span>
          <span className="mt-auto pt-3 text-xs font-semibold text-red">Run it →</span>
        </button>

        <a href="/check" className={card}>
          <span className="text-[10px] font-semibold uppercase tracking-wider text-faint">You have no agent yet</span>
          <span className="mt-1.5 text-sm font-semibold text-ink">Check a month of payments</span>
          <span className="mt-1 text-xs leading-relaxed text-dim">Upload an AP export, or run the sample month. See what would have been stopped and where the money went.</span>
          <span className="mt-auto pt-3 text-xs font-semibold text-ink">Open the check →</span>
        </a>
      </div>
      <p className="mt-4 text-[11px] text-faint">
        The company is simulated and no real money moves.{" "}
        <button type="button" onClick={onClose} className="text-dim underline underline-offset-4 hover:text-ink">
          Just look around
        </button>
      </p>
    </Modal>
  );
}
