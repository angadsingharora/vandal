/** Who may open /app. The list comes from the ALLOWED_EMAILS environment variable (comma
 * separated), so no address lives in this public repository. An empty or missing list lets
 * nobody in. */
export function allowedEmails(raw: string | undefined = process.env.ALLOWED_EMAILS): string[] {
  return (raw ?? "")
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
}

export function isMember(email: string | null | undefined, raw: string | undefined = process.env.ALLOWED_EMAILS): boolean {
  if (!email) return false;
  return allowedEmails(raw).includes(email.trim().toLowerCase());
}
