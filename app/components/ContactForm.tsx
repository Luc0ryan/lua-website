"use client";

import Image from "next/image";
import { ChevronDown } from "lucide-react";
import { useState } from "react";
import { urlFor } from "@/sanity/lib/image";
import { Heading } from "@/app/components/ui/Heading";

// Matches the loose SanityImageSource type used throughout this codebase.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type SanityImageSource = any;

interface ContactFormProps {
  /**
   * Optional Sanity image object. When provided the static fallback is ignored.
   * Wire this up from a `contactPage` Sanity document when that schema exists.
   */
  sanityImage?: SanityImageSource;
  /** Contact email shown above the heading. Defaults to info@lookingup.art */
  email?: string;
  /**
   * Set from `?title=` by the contact page (server-side) when a visitor
   * arrives from a project's "Inquire about booking this piece" link.
   */
  pieceTitle?: string;
  /** Whether the visitor wants to book `pieceTitle` or commission one like it. */
  pieceIntent?: "book" | "commission";
}

// Set via .env.local — NEXT_PUBLIC_ so the browser can POST directly to HubSpot.
const PORTAL_ID = process.env.NEXT_PUBLIC_HUBSPOT_PORTAL_ID;
const FORM_ID = process.env.NEXT_PUBLIC_HUBSPOT_FORM_ID;
const HUBSPOT_CONTACT_TYPE_ID = "0-1";

// Loose on purpose: catches typos like a missing "@" or ".com", without
// rejecting unusual-but-valid addresses.
const EMAIL_SHAPE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validate(form: { name: string; email: string; reason: string; message: string }) {
  if (!form.name.trim()) return "Please add your name.";
  if (!EMAIL_SHAPE.test(form.email.trim())) return "Please enter a valid email address.";
  if (!form.reason) return "Please choose what you're looking to do.";
  if (!form.message.trim()) return "Please add a short message.";
  return null;
}

export default function ContactForm({
  sanityImage,
  email = "info@lookingup.art",
  pieceTitle,
  pieceIntent = "book",
}: ContactFormProps) {
  // Prefills (not locks) the reason and message so the visitor can still edit them.
  const [form, setForm] = useState(() => ({
    name: "",
    email: "",
    reason: !pieceTitle
      ? ""
      : pieceIntent === "commission"
        ? "Commission a new artwork"
        : "Bring existing work to our event or venue",
    message: !pieceTitle
      ? ""
      : pieceIntent === "commission"
        ? `I'd like to commission something like ${pieceTitle}.`
        : `I'm interested in booking: ${pieceTitle}`,
    newsletter: false,
  }));
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [errorMsg, setErrorMsg] = useState("");

  // Prefer a Sanity-sourced image; fall back to static placeholder.
  const imageSrc = sanityImage
    ? urlFor(sanityImage).width(900).url()
    : "/images/contactHero.webp";
  const imageAlt = sanityImage?.alt ?? "Looking Up Arts — contact";

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    // Check before sending: HubSpot's own errors for missing fields are
    // cryptic, and an empty submission shouldn't reach the CRM at all.
    const problem = validate(form);
    if (problem) {
      setStatus("error");
      setErrorMsg(problem);
      return;
    }

    setStatus("loading");
    setErrorMsg("");

    try {
      if (!PORTAL_ID || !FORM_ID) {
        // Developer-facing detail stays in the console; visitors get a way out.
        console.error(
          "HubSpot is not configured: set NEXT_PUBLIC_HUBSPOT_PORTAL_ID and NEXT_PUBLIC_HUBSPOT_FORM_ID."
        );
        throw new Error(`The form isn't available right now. Please email us at ${email}.`);
      }

      // HubSpot Forms Submissions API v3.
      // Field `name` values must match the internal names in your HubSpot form:
      //   firstname     → default Contact property
      //   lastname      → default Contact property (empty string if single name given)
      //   email         → default Contact property
      //   inquiry_type  → create a single-line/dropdown Contact property named "inquiry_type"
      //   message       → create a multi-line text Contact property named "message"
      //   newsletter_opt_in → create a single checkbox Contact property named "newsletter_opt_in"

      // Split "First Last" → firstname / lastname. If only one token is given the
      // whole value becomes firstname and lastname is left blank.
      const [firstName, ...rest] = form.name.trim().split(/\s+/);
      const lastName = rest.join(" ");

      const payload = {
        fields: [
          { objectTypeId: HUBSPOT_CONTACT_TYPE_ID, name: "firstname", value: firstName },
          { objectTypeId: HUBSPOT_CONTACT_TYPE_ID, name: "lastname", value: lastName },
          { objectTypeId: HUBSPOT_CONTACT_TYPE_ID, name: "email", value: form.email },
          { objectTypeId: HUBSPOT_CONTACT_TYPE_ID, name: "inquiry_type", value: form.reason },
          { objectTypeId: HUBSPOT_CONTACT_TYPE_ID, name: "message", value: form.message },
          {
            objectTypeId: HUBSPOT_CONTACT_TYPE_ID,
            name: "newsletter_opt_in",
            value: form.newsletter ? "true" : "false",
          },
        ],
        context: {
          pageUri: window.location.href,
          pageName: "Contact — Get in Touch",
        },
      };

      const res = await fetch(
        `https://api.hsforms.com/submissions/v3/integration/submit/${PORTAL_ID}/${FORM_ID}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        }
      );

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data?.message ?? `Submission failed (${res.status})`);
      }

      setStatus("success");
    } catch (err) {
      setStatus("error");
      setErrorMsg(
        err instanceof Error ? err.message : "Something went wrong. Please try again."
      );
    }
  }

  return (
    <section className="relative flex-1 flex flex-col lg:flex-row min-h-screen max-w-screen-2xl mx-auto w-full px-gutter pt-16 pb-32">
      {/* ── Mobile: a peek of the image in the left gutter, below lg where
          the full image is hidden. Sized to exactly fill that gutter strip. ── */}
      <div className="lg:hidden absolute top-0 h-[880px] left-0 w-[var(--gutter)] rounded-r-[4px] overflow-hidden shadow-[inset_0_0_0_2px_var(--fg)]" aria-hidden="true">
        <Image src={imageSrc} alt="" fill className="object-cover" sizes="64px" />
      </div>

      {/* ── Left: image (desktop) ───────────────────────────────────────────
          Bleeds past the container's left edge to the viewport edge, while
          its right edge stays put — reuses the exact container classes from
          HomeNav (max-w-screen-2xl mx-auto px-gutter) so the form column's
          right edge lines up with the CONTACT US button above it. ── */}
      <div className="hidden lg:block lg:w-1/2 shrink-0 relative">
        <div className="absolute inset-y-0 right-4 left-[calc(-1*((100vw-min(96rem,100vw))/2+var(--gutter)))] rounded-r-[4px] overflow-hidden shadow-[inset_0_0_0_2px_var(--fg)]">
          <Image
            src={imageSrc}
            alt={imageAlt}
            fill
            className="object-cover"
            priority
          />
        </div>
      </div>

      {/* ── Right: form ───────────────────────────────────────────────── */}
      <div className="flex-1 flex flex-col justify-center pl-5 lg:pl-0 pt-8 pb-16">
        <div className="max-w-xl w-full mx-auto">
          {/* Email link */}
          <p className="text-sm font-body mb-6">
            Email:{" "}
            <a
              href={`mailto:${email}`}
              className="underline underline-offset-2 hover:text-fg/70 transition-colors"
            >
              {email}
            </a>
          </p>

          {/* ── Success state ── */}
          {status === "success" ? (
            <div className="py-4">
              <Heading level="h1" className="leading-tight mb-4">
                Thank you.
              </Heading>
              <p className="font-body text-fg/70 text-base leading-relaxed">
                We&apos;ve received your message and will be in touch soon.
              </p>
            </div>
          ) : (
            <>
              <Heading level="h1" className="leading-tight mb-3">
                Start the conversation
              </Heading>
              <p className="font-body font-normal text-fg mb-8 text-base">
                Request our full art deck and get in touch
              </p>

              <form onSubmit={handleSubmit} className="flex flex-col gap-5" noValidate>
                {/* Name */}
                <div className="flex flex-col gap-1.5">
                  <label
                    htmlFor="contact-name"
                    className="text-xs font-sans font-semibold tracking-widest uppercase"
                  >
                    Name
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    required
                    autoComplete="name"
                    value={form.name}
                    onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                    className="bg-footer-bg border border-fg/20 rounded px-4 py-3 font-body text-fg placeholder:text-fg/30 focus:outline-none focus:border-fg/60 transition-colors"
                  />
                </div>

                {/* Email */}
                <div className="flex flex-col gap-1.5">
                  <label
                    htmlFor="contact-email"
                    className="text-xs font-sans font-semibold tracking-widest uppercase"
                  >
                    Email
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    required
                    autoComplete="email"
                    value={form.email}
                    onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
                    className="bg-footer-bg border border-fg/20 rounded px-4 py-3 font-body text-fg placeholder:text-fg/30 focus:outline-none focus:border-fg/60 transition-colors"
                  />
                </div>

                {/* Inquiry type */}
                <div className="flex flex-col gap-1.5">
                  <label
                    htmlFor="contact-reason"
                    className="text-xs font-sans font-semibold tracking-widest uppercase"
                  >
                    What are you looking to do?
                  </label>
                  <div className="relative">
                    <select
                      id="contact-reason"
                      required
                      value={form.reason}
                      onChange={(e) => setForm((f) => ({ ...f, reason: e.target.value }))}
                      className="w-full appearance-none bg-footer-bg border border-fg/20 rounded px-4 py-3 pr-10 font-body text-fg focus:outline-none focus:border-fg/60 transition-colors cursor-pointer"
                    >
                      <option value="" disabled>
                        Select one
                      </option>
                      <option value="Bring existing work to our event or venue">
                        Bring existing work to our event or venue
                      </option>
                      <option value="Commission a new artwork">
                        Commission a new artwork
                      </option>
                      <option value="Explore a partnership or collaboration">
                        Explore a partnership or collaboration
                      </option>
                      <option value="Press or media">Press or media</option>
                      <option value="Something else">Something else</option>
                    </select>
                    <ChevronDown
                      size={18}
                      className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-fg/50"
                      aria-hidden="true"
                    />
                  </div>
                </div>

                {/* Message */}
                <div className="flex flex-col gap-1.5">
                  <label
                    htmlFor="contact-message"
                    className="text-xs font-sans font-semibold tracking-widest uppercase"
                  >
                    Message
                  </label>
                  <textarea
                    id="contact-message"
                    required
                    rows={6}
                    value={form.message}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, message: e.target.value }))
                    }
                    className="bg-footer-bg border border-fg/20 rounded px-4 py-3 font-body text-fg placeholder:text-fg/30 focus:outline-none focus:border-fg/60 transition-colors resize-none"
                  />
                </div>

                {/* Newsletter opt-in */}
                <label className="flex gap-3 items-start cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={form.newsletter}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, newsletter: e.target.checked }))
                    }
                    className="mt-0.5 w-4 h-4 shrink-0 accent-fg"
                  />
                  <span className="font-body text-sm text-fg/80 leading-snug">
                    <strong>Keep me in the loop!</strong> Project updates, community
                    opportunities, and the occasional love letter from the studio.
                  </span>
                </label>

                {/* Error message */}
                {status === "error" && (
                  <p className="text-sm font-body text-red-600" role="alert">
                    {errorMsg}
                  </p>
                )}

                {/* Submit */}
                <button
                  type="submit"
                  disabled={status === "loading"}
                  className="w-full bg-fg text-bg font-sans font-semibold tracking-widest uppercase py-4 rounded transition-opacity hover:opacity-80 disabled:opacity-50 cursor-pointer"
                >
                  {status === "loading" ? "Sending…" : "Submit"}
                </button>
              </form>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
