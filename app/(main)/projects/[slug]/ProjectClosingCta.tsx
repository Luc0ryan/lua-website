import Link from "next/link";
import type { ProjectCta } from "./projectCta";

/**
 * End-of-page ask, after the visitor has seen the whole piece. Same button
 * treatment as the Commission page CTA, in the site-wide pink accent.
 */
export default function ProjectClosingCta({ cta }: { cta: ProjectCta }) {
  return (
    <section className="mx-auto w-full max-w-screen-2xl px-gutter pb-24">
      <div className="flex flex-col items-start gap-8 border-2 border-fg bg-pink-fill px-6 py-10 md:flex-row md:items-center md:justify-between md:px-12 md:py-14">
        <div className="max-w-2xl">
          <p className="font-heading text-[clamp(1.75rem,4vw,3rem)] font-bold leading-tight tracking-tight text-fg">
            {cta.heading}
          </p>
          <p className="mt-3 font-body text-lg text-text-muted">{cta.sub}</p>
          {cta.intent === "commission" && (
            <Link
              href="/commission"
              className="mt-4 inline-block font-body text-sm font-semibold underline underline-offset-4 transition-colors hover:text-lua-pink"
            >
              How commissions work
            </Link>
          )}
        </div>
        <Link
          href={cta.href}
          className="shrink-0 border-[3px] border-fg bg-bg px-6 py-3 font-sans text-xl text-fg shadow-[6px_6px_0_var(--fg)] transition-all duration-150 hover:shadow-[6px_6px_0_var(--lua-pink)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-pink active:translate-x-1.5 active:translate-y-1.5 active:shadow-none active:[transition:none]"
        >
          {cta.label}
        </Link>
      </div>
    </section>
  );
}
