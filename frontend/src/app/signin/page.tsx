import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { currentMember, signIn } from "@/auth";

export const metadata: Metadata = { title: "Sign in", robots: { index: false, follow: false } };

export default async function SignInPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  if (await currentMember()) redirect("/app");
  const { error } = await searchParams;

  return (
    <main className="mx-auto flex min-h-screen max-w-sm flex-col justify-center gap-6 px-6 py-16 text-base leading-relaxed">
      <p className="font-semibold text-red">Vandal</p>
      <h1 className="text-3xl font-bold tracking-tight">Team sign-in</h1>
      {error ? (
        <p role="alert" className="border-l-2 border-red pl-4 text-dim">
          {error === "AccessDenied"
            ? "That Google account is not on the team list."
            : "Sign-in did not complete. Try again."}
        </p>
      ) : (
        <p className="text-dim">This part of the site is for the Vandal team.</p>
      )}
      <form
        action={async () => {
          "use server";
          await signIn("google", { redirectTo: "/app" });
        }}
      >
        <button type="submit" className="w-full cursor-pointer rounded-md bg-ink px-4 py-3 font-semibold text-white">
          Continue with Google
        </button>
      </form>
    </main>
  );
}
