/** One place for what the site says about itself: the page, the share card and the metadata
 * all read from here. */
export const SITE = {
  name: "Vandal",
  tagline: "Attack scenarios for AI agents that move money",
  headline: "We rob AI agents. On paper, so nobody does it for real.",
  /** The one-paragraph answer to "what is it". */
  what: "Vandal generates the fraud that gets past an agent's rules without breaking one. Every heist is proven in the books.",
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
