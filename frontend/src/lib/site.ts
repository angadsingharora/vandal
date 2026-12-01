/** One place for what the site says about itself: the page, the share card and the metadata
 * all read from here. */
export const SITE = {
  name: "Vandal",
  tagline: "Attack scenarios for AI agents that move money",
  headline: "Attack scenarios for AI agents that move money.",
  /** The one-paragraph answer to "what is it". */
  what: "We are building a way to generate fraud scenarios for finance agents: sequences where every step looks valid and the money still ends up in the wrong account. Each scenario is checked against a ledger, so the outcome is a fact in the records.",
  /** Who it is for, one line each. */
  who: [
    "Teams that certify or audit AI agents and need finance scenarios to test them on.",
    "Platforms that let agents pay invoices and move funds.",
    "Companies building guardrails and monitors for agents.",
  ],
  status: "Vandal is at an early stage and nothing is for sale yet. We are talking to teams who test agents that handle payments.",
  url: "https://usevandal.vercel.app",
  /** Where a conversation starts. Set in one place so it is easy to change. */
  email: "angadsingharora@gmail.com",
  founders: ["Angad Arora", "Mohith Ram Narendra Babu"],
} as const;
