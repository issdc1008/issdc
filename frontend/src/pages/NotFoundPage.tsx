import { ArrowLeft, ArrowRight, Compass, Orbit, Search } from "lucide-react";
import { Link } from "react-router-dom";

const DESTINATIONS = [
  { label: "Mission archive", to: "/missions", body: "Lunar, planetary, astronomy and solar missions." },
  { label: "Data & services", to: "/data", body: "PRADAN, ISDA and access routes." },
  { label: "Search", to: "/search", body: "Search the whole concept portal." },
  { label: "Student dashboard", to: "/portal/student", body: "Learning progress and applications." },
];

export function NotFoundPage() {
  return (
    <div className="site-container flex min-h-[60vh] flex-col items-center justify-center py-16 text-center">
      <div className="relative">
        <div className="absolute inset-0 -z-10 rounded-full bg-sci-500/20 blur-3xl" aria-hidden="true" />
        <span className="grid h-16 w-16 place-items-center rounded-2xl border border-white/10 bg-white/[0.04]">
          <Orbit className="h-8 w-8 text-sci-300" />
        </span>
      </div>
      <p className="site-eyebrow mt-5">404 · Off the mapped trajectory</p>
      <h1 className="mt-2 text-balance font-site text-[34px] font-semibold tracking-tight text-white sm:text-[44px]">
        This page isn&rsquo;t in the archive.
      </h1>
      <p className="mx-auto mt-3 max-w-lg text-[13px] leading-relaxed text-slate-400">
        The link may be incomplete, or the page may not exist in this frontend concept. Try a destination below or
        search the portal.
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-2">
        <Link to="/" className="btn-primary">
          <ArrowLeft className="h-4 w-4" /> Back home
        </Link>
        <Link to="/search" className="btn-ghost">
          <Search className="h-4 w-4" /> Search the portal
        </Link>
      </div>

      <div className="mt-10 grid w-full max-w-3xl gap-2 sm:grid-cols-2">
        {DESTINATIONS.map((destination) => (
          <Link
            key={destination.to}
            to={destination.to}
            className="group flex items-center justify-between gap-3 rounded-2xl border border-white/[0.08] bg-white/[0.025] p-4 text-left transition-colors hover:border-sci-400/25 hover:bg-white/[0.04]"
          >
            <div>
              <p className="text-[12px] font-semibold text-white">{destination.label}</p>
              <p className="mt-0.5 text-[10.5px] text-slate-500">{destination.body}</p>
            </div>
            <ArrowRight className="h-4 w-4 shrink-0 text-slate-600 transition-transform group-hover:translate-x-0.5 group-hover:text-sci-300" />
          </Link>
        ))}
      </div>

      <p className="mt-8 flex items-center gap-1.5 text-[10px] text-slate-600">
        <Compass className="h-3 w-3" /> Looking for the real site?{" "}
        <a
          href="https://www.issdc.gov.in/"
          target="_blank"
          rel="noopener noreferrer"
          className="text-slate-400 underline hover:text-white"
        >
          issdc.gov.in
        </a>
      </p>
    </div>
  );
}
