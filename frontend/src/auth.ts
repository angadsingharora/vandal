import NextAuth from "next-auth";
import Google from "next-auth/providers/google";
import { isMember } from "@/lib/members";

/** Google sign-in for the two of us. Google's client id and secret are read from
 * AUTH_GOOGLE_ID and AUTH_GOOGLE_SECRET, and the session cookie is signed with AUTH_SECRET.
 * Signing in is refused unless Google says the address is verified and it is on the list. */
export const { handlers, auth, signIn, signOut } = NextAuth({
  providers: [Google],
  pages: { signIn: "/signin", error: "/signin" },
  callbacks: {
    signIn({ account, profile }) {
      if (account?.provider !== "google") return false;
      if (profile?.email_verified !== true) return false;
      return isMember(profile.email);
    },
  },
});

/** The signed-in member's email, or null. Checked against the list on every call, so taking an
 * address off ALLOWED_EMAILS locks that person out even while their cookie is still valid. */
export async function currentMember(): Promise<string | null> {
  const session = await auth();
  const email = session?.user?.email;
  return isMember(email) ? email! : null;
}
