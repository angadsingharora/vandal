import { SITE } from "@/lib/site";

export default function Page() {
  return (
    <main className="mx-auto flex min-h-screen max-w-2xl flex-col justify-center gap-8 px-6 py-16 text-base leading-relaxed">
      <p className="font-semibold text-red">{SITE.name}</p>
      <h1 className="text-4xl font-bold leading-tight tracking-tight text-balance sm:text-6xl">{SITE.headline}</h1>
      <p className="text-lg text-dim">{SITE.what}</p>
      <ul className="flex flex-col gap-2">
        {SITE.emails.map((email) => (
          <li key={email}>
            <a className="font-semibold text-blue underline underline-offset-4" href={`mailto:${email}`}>
              {email}
            </a>
          </li>
        ))}
      </ul>
    </main>
  );
}
