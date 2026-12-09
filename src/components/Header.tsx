import { MapPin, Menu, X } from "lucide-react";
import { useEffect, useState } from "react";
import { NAV, SITE } from "@/data";
import { cn, InstagramIcon } from "./ui";

export function Logo({ className }: { className?: string }) {
  return (
    <a href="#topo" className={cn("group flex items-center gap-2.5", className)} aria-label={`${SITE.brand} — início`}>
      <img src="/favicon.svg" alt="" className="size-10 transition-transform duration-300 group-hover:rotate-[-12deg]" />
      <span className="font-display text-3xl leading-none tracking-wide text-paper uppercase [text-shadow:3px_3px_0_var(--c-red)]">Nyzan</span>
      <span className="font-jp text-[0.65rem] font-bold tracking-[0.25em] text-red">タトゥー</span>
    </a>
  );
}

export function Header() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 24);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
  }, [open]);

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-50 transition-[background,border-color,padding] duration-300",
        scrolled || open ? "border-b-2 border-red bg-ink/95 py-3" : "border-b-2 border-transparent py-5",
      )}
    >
      <div className="mx-auto flex max-w-site items-center justify-between gap-6 px-5 md:px-8">
        <Logo />

        <nav className="hidden items-center gap-7 lg:flex" aria-label="Principal">
          {NAV.map((n) => (
            <a key={n.id} href={`#${n.id}`} className="relative text-sm font-semibold tracking-[0.18em] text-paper/80 uppercase transition-colors hover:text-paper">
              {n.label}
            </a>
          ))}
        </nav>

        <div className="hidden items-center gap-4 lg:flex">
          <a href={SITE.mapsHref} target="_blank" rel="noreferrer" className="flex items-center gap-1.5 text-xs font-semibold tracking-[0.18em] text-paper/70 uppercase hover:text-cyan">
            <MapPin className="size-4" /> Como chegar
          </a>
          <a href={SITE.instagramHref} target="_blank" rel="noreferrer" aria-label="Instagram" className="text-paper/80 hover:text-red">
            <InstagramIcon className="size-5" />
          </a>
          <a
            href="#orcamento"
            className="border-2 border-paper bg-red px-4 py-2 font-display text-sm tracking-wider text-paper uppercase shadow-[3px_3px_0_0_var(--c-paper)] transition-transform hover:-translate-y-0.5"
          >
            Orçamento
          </a>
        </div>

        <button type="button" onClick={() => setOpen((v) => !v)} className="text-paper lg:hidden" aria-label={open ? "Fechar menu" : "Abrir menu"} aria-expanded={open}>
          {open ? <X className="size-7" /> : <Menu className="size-7" />}
        </button>
      </div>

      {/* menu do celular */}
      <div className={cn("fixed inset-x-0 top-[60px] bottom-0 bg-ink lg:hidden", open ? "block" : "hidden")}>
        <div className="speedlines pointer-events-none absolute inset-0 text-paper/5" />
        <nav className="relative flex h-full flex-col justify-between px-6 pt-8 pb-[max(2rem,env(safe-area-inset-bottom))]" aria-label="Menu">
          <ul className="space-y-2">
            {NAV.map((n, i) => (
              <li key={n.id}>
                <a href={`#${n.id}`} onClick={() => setOpen(false)} className="flex items-baseline gap-4 py-2 font-display text-5xl text-paper uppercase">
                  <span className="font-sans text-xs font-semibold text-red">0{i + 1}</span>
                  {n.label}
                </a>
              </li>
            ))}
          </ul>
          <div className="flex items-center justify-between border-t-2 border-paper/15 pt-5 text-sm text-paper/70">
            <a href={SITE.instagramHref} target="_blank" rel="noreferrer" className="flex items-center gap-2">
              <InstagramIcon className="size-5" /> @{SITE.instagram}
            </a>
            <a href={SITE.mapsHref} target="_blank" rel="noreferrer" className="flex items-center gap-1.5">
              <MapPin className="size-4" /> Como chegar
            </a>
          </div>
        </nav>
      </div>
    </header>
  );
}
