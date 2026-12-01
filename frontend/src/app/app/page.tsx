import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { currentMember, signOut } from "@/auth";

export const metadata: Metadata = { title: "Workspace", robots: { index: false, follow: false } };

export default async function AppPage() {
  const member = await currentMember();
  if (!member) redirect("/signin");

  return (
    <main className="mx-auto flex min-h-screen max-w-2xl flex-col justify-center gap-8 px-6 py-16 text-base leading-relaxed">
      <header className="flex flex-col gap-3">
        <p className="font-semibold text-red">Vandal</p>
        <h1 className="text-4xl font-bold tracking-tight">Workspace</h1>
        <p className="text-dim">Nothing is built here yet. This page is only visible to the team.</p>
      </header>
      <footer className="flex items-center justify-between gap-4 border-t border-line pt-6 text-sm">
        <span className="text-faint">Signed in as {member}</span>
        <form
          action={async () => {
            "use server";
            await signOut({ redirectTo: "/" });
          }}
        >
          <button type="submit" className="cursor-pointer font-semibold text-blue underline underline-offset-4">
            Sign out
          </button>
        </form>
      </footer>
    </main>
  );
}
