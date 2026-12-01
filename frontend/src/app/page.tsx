import { SITE } from "@/lib/site";

export default function Page() {
  return (
    <main className="mx-auto flex min-h-screen max-w-2xl flex-col justify-center gap-10 px-6 py-16 text-base leading-relaxed">
      <header className="flex flex-col gap-5">
        <p className="font-semibold text-red">{SITE.name}</p>
        <h1 className="text-4xl font-bold leading-tight tracking-tight text-balance sm:text-5xl">{SITE.headline}</h1>
        <p className="text-lg text-dim">{SITE.what}</p>
      </header>

      <section className="flex flex-col gap-3">
        <h2 className="font-semibold">Who it is for</h2>
        <ul className="flex flex-col gap-2 text-dim">
          {SITE.who.map((line) => (
            <li key={line} className="border-l-2 border-line pl-4">
              {line}
            </li>
          ))}
        </ul>
      </section>

      <section className="flex flex-col gap-3">
        <h2 className="font-semibold">Where we are</h2>
        <p className="text-dim">{SITE.status}</p>
      </section>

      <footer className="flex flex-col gap-2 border-t border-line pt-6">
        <a className="font-semibold text-blue underline underline-offset-4" href={`mailto:${SITE.email}`}>
          {SITE.email}
        </a>
        <p className="text-sm text-faint">{SITE.founders.join(" and ")}</p>
      </footer>
    </main>
  );
}
