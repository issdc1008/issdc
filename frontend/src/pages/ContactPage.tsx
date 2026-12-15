import {
  ArrowRight,
  ArrowUpRight,
  Building2,
  CheckCircle2,
  ChevronDown,
  Clock,
  Mail,
  MapPin,
  MessageSquare,
  Phone,
  Send,
  ShieldCheck,
  UserRound,
} from "lucide-react";
import { useState } from "react";
import { Link } from "react-router-dom";
import { CONTACT, FAQS, OFFICIAL } from "../data/site";
import { api } from "../lib/http";
import { isEmail } from "../lib/site";
import { Accordion, InlineNotice, PageHero, Reveal, SectionHeading, StatusPill } from "../components/site/ui";

const SUBJECTS = [
  "Data access",
  "Mission information",
  "Proposal or collaboration",
  "Portal feedback",
  "Something else",
];

export function ContactPage() {
  const [form, setForm] = useState({ name: "", email: "", subject: SUBJECTS[0], message: "" });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [formError, setFormError] = useState("");

  const update = (key: keyof typeof form, value: string) => {
    setForm((current) => ({ ...current, [key]: value }));
    setErrors((current) => ({ ...current, [key]: "" }));
  };

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    const next: Record<string, string> = {};
    if (!form.name.trim()) next.name = "Please add your name.";
    if (!isEmail(form.email)) next.email = "Enter a valid email address.";
    if (form.message.trim().length < 20) next.message = "Please add at least 20 characters so the message has context.";
    setErrors(next);
    if (Object.keys(next).length > 0) return;
    setBusy(true);
    setFormError("");
    try {
      await api("/api/contact", {
        method: "POST",
        body: {
          name: form.name.trim(),
          email: form.email.trim(),
          subject: form.subject,
          message: form.message.trim(),
        },
      });
      setSent(true);
    } catch (requestError) {
      setFormError(requestError instanceof Error ? requestError.message : "The message could not be sent. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div>
      <PageHero
        eyebrow="Contact & help"
        title={
          <>
            Find the right
            <span className="block text-sci-300">point of contact.</span>
          </>
        }
        description={
          <p>
            ISSDC is located at the Indian Deep Space Network (IDSN) Byalalu campus of ISTRAC/ISRO. Use the directory
            below for institutional contacts, or the official contact page for verified email addresses.
          </p>
        }
        crumbs={[{ label: "Contact & Help" }]}
        actions={
          <>
            <a href={OFFICIAL.contact} target="_blank" rel="noopener noreferrer" className="btn-primary">
              Official contact page <ArrowUpRight className="h-3.5 w-3.5" />
            </a>
            <Link to="/data" className="btn-ghost">
              Data access help <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </>
        }
        aside={
          <div className="site-panel p-5">
            <p className="flex items-center gap-2 text-[12px] font-semibold text-white">
              <MapPin className="h-4 w-4 text-teal-300" /> Campus address
            </p>
            <div className="mt-2.5 space-y-0.5 text-[11px] leading-relaxed text-slate-400">
              {CONTACT.address.map((line) => (
                <p key={line}>{line}</p>
              ))}
            </div>
            <div className="mt-4 border-t border-white/[0.07] pt-3">
              <p className="flex items-center gap-2 text-[11px] text-slate-400">
                <Phone className="h-3.5 w-3.5 text-teal-300" /> {CONTACT.phones[0]}
              </p>
              <p className="mt-1 flex items-center gap-2 text-[10px] text-slate-500">
                <Clock className="h-3 w-3" /> Monday–Friday, Indian Standard Time
              </p>
            </div>
          </div>
        }
      />

      <section className="site-container py-10 sm:py-12">
        <div className="grid gap-8 lg:grid-cols-[1.05fr_0.95fr] lg:gap-10">
          {/* form */}
          <div>
            <SectionHeading
              eyebrow="Send a message"
              title="Send us a message"
              description="Messages are stored with the ISSDC portal so the right team can follow up. For official correspondence, use the contact page on issdc.gov.in."
            />

            {sent ? (
              <div className="site-panel mt-5 p-6 text-center">
                <span className="mx-auto grid h-12 w-12 place-items-center rounded-2xl border border-teal-400/25 bg-teal-400/10 text-teal-300">
                  <CheckCircle2 className="h-6 w-6" />
                </span>
                <p className="mt-3 font-site text-[18px] font-semibold text-white">Message received</p>
                <p className="mx-auto mt-1.5 max-w-md text-[11.5px] leading-relaxed text-slate-400">
                  Thank you, {form.name.split(" ")[0] || "there"}. Your message has been recorded and will be reviewed by
                  the appropriate ISSDC team.
                </p>
                <div className="mt-4 flex flex-wrap justify-center gap-2">
                  <a
                    href={OFFICIAL.contact}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-primary py-2 text-[11.5px]"
                  >
                    Use official contact page <ArrowUpRight className="h-3 w-3" />
                  </a>
                  <button
                    type="button"
                    onClick={() => {
                      setSent(false);
                      setForm({ name: "", email: "", subject: SUBJECTS[0], message: "" });
                    }}
                    className="btn-ghost py-2 text-[11.5px]"
                  >
                    Write another message
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={submit} className="site-panel mt-5 space-y-3.5 p-5" noValidate>
                <div className="grid gap-3.5 sm:grid-cols-2">
                  <div>
                    <label htmlFor="contact-name" className="site-label">
                      Your name <span className="text-rose-300">*</span>
                    </label>
                    <input
                      id="contact-name"
                      value={form.name}
                      onChange={(event) => update("name", event.target.value)}
                      className="site-input-dark"
                      placeholder="Full name"
                      autoComplete="name"
                      aria-invalid={Boolean(errors.name)}
                    />
                    {errors.name && <p className="mt-1 text-[10px] text-rose-300">{errors.name}</p>}
                  </div>
                  <div>
                    <label htmlFor="contact-email" className="site-label">
                      Email <span className="text-rose-300">*</span>
                    </label>
                    <input
                      id="contact-email"
                      type="email"
                      value={form.email}
                      onChange={(event) => update("email", event.target.value)}
                      className="site-input-dark"
                      placeholder="you@example.org"
                      autoComplete="email"
                      aria-invalid={Boolean(errors.email)}
                    />
                    {errors.email && <p className="mt-1 text-[10px] text-rose-300">{errors.email}</p>}
                  </div>
                </div>

                <div>
                  <label htmlFor="contact-subject" className="site-label">
                    Subject
                  </label>
                  <div className="relative">
                    <select
                      id="contact-subject"
                      value={form.subject}
                      onChange={(event) => update("subject", event.target.value)}
                      className="site-input-dark appearance-none pr-9"
                    >
                      {SUBJECTS.map((subject) => (
                        <option key={subject} value={subject} className="bg-navy-900">
                          {subject}
                        </option>
                      ))}
                    </select>
                    <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
                  </div>
                </div>

                <div>
                  <label htmlFor="contact-message" className="site-label">
                    Message <span className="text-rose-300">*</span>
                  </label>
                  <textarea
                    id="contact-message"
                    value={form.message}
                    onChange={(event) => update("message", event.target.value)}
                    rows={5}
                    className="site-input-dark resize-y"
                    placeholder="Tell us what you are trying to find or do…"
                    aria-invalid={Boolean(errors.message)}
                  />
                  <div className="mt-1 flex items-center justify-between">
                    {errors.message ? (
                      <p className="text-[10px] text-rose-300">{errors.message}</p>
                    ) : (
                      <span className="text-[9.5px] text-slate-600">At least 20 characters</span>
                    )}
                    <span className="font-mono text-[9px] text-slate-600">{form.message.length}</span>
                  </div>
                </div>

                {formError && (
                  <p className="rounded-xl border border-rose-400/20 bg-rose-400/[0.08] px-3 py-2 text-[10.5px] text-rose-200">
                    {formError}
                  </p>
                )}

                <div className="flex flex-wrap items-center gap-3 border-t border-white/[0.07] pt-3.5">
                  <button type="submit" disabled={busy} className="btn-teal disabled:opacity-60">
                    <Send className="h-4 w-4" /> {busy ? "Sending…" : "Send message"}
                  </button>
                  <span className="flex items-center gap-1.5 text-[9.5px] text-slate-500">
                    <ShieldCheck className="h-3 w-3 text-teal-300" /> Stored securely with the portal
                  </span>
                </div>
              </form>
            )}

            <div className="mt-4">
              <InlineNotice tone="warning" icon={<ShieldCheck className="h-4 w-4" />}>
                For official correspondence, use the contact page on issdc.gov.in. Email addresses on the official site
                are protected as an image to reduce spam.
              </InlineNotice>
            </div>
          </div>

          {/* directory */}
          <div>
            <SectionHeading
              eyebrow="Directory"
              title="Institutional contacts"
              description="Names, roles and phone numbers reproduced from the official ISSDC contact page."
            />
            <div className="mt-5 space-y-2.5">
              {CONTACT.directory.map((person, index) => (
                <Reveal key={person.name} delay={index * 0.05}>
                  <div className="rounded-2xl border border-white/[0.08] bg-white/[0.025] p-4">
                    <div className="flex items-start gap-3">
                      <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-sci-400/20 bg-sci-500/10 text-sci-300">
                        <UserRound className="h-[18px] w-[18px]" />
                      </span>
                      <div className="min-w-0">
                        <p className="font-site text-[14px] font-semibold text-white">{person.name}</p>
                        <p className="mt-0.5 text-[10.5px] leading-relaxed text-slate-500">{person.role}</p>
                        <p className="mt-1.5 flex items-center gap-1.5 font-mono text-[9.5px] text-slate-400">
                          <Phone className="h-3 w-3 text-teal-300" /> {person.phone}
                        </p>
                      </div>
                    </div>
                  </div>
                </Reveal>
              ))}
            </div>

            <div className="mt-3 grid gap-2 sm:grid-cols-2">
              <a
                href={OFFICIAL.contact}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between rounded-xl border border-white/[0.08] bg-white/[0.025] p-3.5 text-[11px] text-slate-300 transition-colors hover:border-white/20 hover:text-white"
              >
                <span className="flex items-center gap-2">
                  <Mail className="h-3.5 w-3.5 text-teal-300" /> Official contact
                </span>
                <ArrowUpRight className="h-3 w-3" />
              </a>
              <a
                href={OFFICIAL.istrac}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between rounded-xl border border-white/[0.08] bg-white/[0.025] p-3.5 text-[11px] text-slate-300 transition-colors hover:border-white/20 hover:text-white"
              >
                <span className="flex items-center gap-2">
                  <Building2 className="h-3.5 w-3.5 text-teal-300" /> ISTRAC
                </span>
                <ArrowUpRight className="h-3 w-3" />
              </a>
            </div>

            <div className="site-panel mt-3 overflow-hidden">
              <div className="relative h-40">
                <img
                  src="/issdc/images/home/idsn_1.5.jpg"
                  alt="Indian Deep Space Network campus"
                  className="h-full w-full object-cover"
                  loading="lazy"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#030a13] via-[#030a13]/20 to-transparent" />
                <div className="on-image absolute bottom-3 left-4">
                  <StatusPill tone="teal">IDSN Byalalu</StatusPill>
                </div>
              </div>
              <div className="flex items-center justify-between gap-3 p-3.5">
                <p className="text-[10.5px] text-slate-500">
                  Near Chandrappa Circle, Byalalu Village, Bengaluru 562130
                </p>
                <a
                  href="https://www.google.com/maps/search/?api=1&query=Indian+Space+Science+Data+Center+Byalalu+Bengaluru"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="site-link-arrow shrink-0 text-[10px]"
                >
                  Map <ArrowUpRight className="h-3 w-3" />
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="border-y border-white/[0.06] bg-[#030a13]/50">
        <div className="site-container py-12 sm:py-14">
          <div className="grid gap-8 lg:grid-cols-[0.8fr_1.2fr]">
            <div>
              <SectionHeading
                eyebrow="Help centre"
                title="Answers to common questions"
                description="Data access, PRADAN, ISDA and the meaning of an account."
              />
              <div className="mt-4 rounded-2xl border border-white/[0.08] bg-white/[0.025] p-4">
                <p className="flex items-center gap-2 text-[11.5px] font-semibold text-white">
                  <MessageSquare className="h-3.5 w-3.5 text-teal-300" /> Prefer to ask in plain language?
                </p>
                <p className="mt-1 text-[10.5px] leading-relaxed text-slate-500">
                  Chat ISSDC answers questions grounded in official sources and shows where each answer
                  comes from.
                </p>
                <Link to="/assistant" className="site-link-arrow mt-2.5 text-[10.5px]">
                  About the assistant <ArrowRight className="h-3 w-3" />
                </Link>
              </div>
            </div>
            <div className="site-panel p-5">
              <Accordion items={FAQS} defaultOpen={null} />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
