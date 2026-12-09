import { ArrowUp, MapPin, Navigation } from "lucide-react";
import { useEffect, useState } from "react";
import { SITE, whatsapp } from "@/data";
import { cn, InkButton, InstagramIcon, Reveal, SectionHead, WhatsIcon } from "./ui";

/** Cap. 05 — contato: cards de conversa e mapa. */
export function Contact() {
  const cards = [
    {
      icon: <WhatsIcon className="size-7" />,
      title: "Tire suas dúvidas",
      text: "Cuidados, valores, disponibilidade — chama no WhatsApp.",
      cta: "Iniciar conversa",
      href: whatsapp("Oi, Nyzan! Vim pelo site e tenho uma dúvida."),
      color: "bg-cyan",
    },
    {
      icon: <InstagramIcon className="size-7" />,
      title: "Orçamento pela DM",
      text: `Manda a ideia e as referências no direct do @${SITE.instagram}.`,
      cta: "Abrir a DM",
      href: SITE.instagramDm,
      color: "bg-yellow",
    },
  ];

  return (
    <section id="contato" className="relative bg-paper py-24 text-ink md:py-32">
      <div className="mx-auto max-w-site px-5 md:px-8">
        <SectionHead
          tone="light"
          chapter="05"
          jp="連絡"
          title={
            <>
              Vem pro <span className="text-red">estúdio</span>
            </>
          }
          kicker={`Atendimento com horário marcado no ${SITE.neighborhood}, em São Paulo.`}
        />

        <div className="mt-12 grid gap-6 lg:grid-cols-[1fr_1.2fr]">
          <div className="grid gap-6">
            {cards.map((c, i) => (
              <Reveal key={c.title} delay={i * 100} className="relative border-[3px] border-ink bg-white/50 p-7 shadow-[6px_6px_0_0_var(--c-ink)]">
                <span className={cn("flex size-14 items-center justify-center border-2 border-ink text-ink", c.color)}>{c.icon}</span>
                <h3 className="mt-5 font-display text-3xl uppercase">{c.title}</h3>
                <p className="mt-2 text-ink/70">{c.text}</p>
                <a href={c.href} target="_blank" rel="noreferrer" className="mt-5 inline-flex items-center gap-2 border-b-2 border-red pb-0.5 text-sm font-bold tracking-[0.16em] uppercase hover:text-red">
                  {c.cta} →
                </a>
              </Reveal>
            ))}
          </div>

          <Reveal delay={150} className="flex flex-col border-[3px] border-ink bg-ink shadow-[6px_6px_0_0_var(--c-red)]">
            <iframe
              title={`Mapa — ${SITE.brand}`}
              src={SITE.mapsEmbed}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              className="min-h-72 w-full flex-1 grayscale-[0.6] contrast-[1.05]"
            />
            <div className="flex flex-col gap-4 p-5 text-paper sm:flex-row sm:items-center sm:justify-between">
              <p className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 size-5 shrink-0 text-red" />
                <span>
                  <strong className="block font-display text-xl tracking-wide uppercase">{SITE.brand} Studio</strong>
                  <span className="text-sm text-paper/70">
                    {SITE.neighborhood} — São Paulo, SP
                  </span>
                </span>
              </p>
              <InkButton href={SITE.mapsHref} external variant="paper" className="py-2.5 text-base">
                <Navigation /> Como chegar
              </InkButton>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

export function Footer() {
  return (
    <footer className="relative overflow-hidden border-t-[3px] border-red bg-ink pt-16 pb-28 md:pb-12">
      <p aria-hidden className="pointer-events-none absolute -bottom-6 left-1/2 -translate-x-1/2 font-display text-[28vw] leading-none text-paper/[0.03] uppercase select-none">
        Nyzan
      </p>
      <div className="relative mx-auto grid max-w-site gap-10 px-5 md:grid-cols-3 md:px-8">
        <div>
          <img src="/brand/logo-personagem.webp" alt={SITE.brand} width={1040} height={460} className="w-80" loading="lazy" />
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-paper/60">Anime, geek, games, realismo, dark e delicadas. Estúdio no {SITE.neighborhood} — SP.</p>
        </div>
        <div className="text-sm">
          <p className="text-xs font-bold tracking-[0.2em] text-red uppercase">Contato</p>
          <ul className="mt-4 space-y-2.5 text-paper/75">
            <li>
              <a href={whatsapp()} target="_blank" rel="noreferrer" className="flex items-center gap-2 hover:text-paper">
                <WhatsIcon className="size-4" /> {SITE.phone}
              </a>
            </li>
            <li>
              <a href={SITE.instagramHref} target="_blank" rel="noreferrer" className="flex items-center gap-2 hover:text-paper">
                <InstagramIcon className="size-4" /> @{SITE.instagram}
              </a>
            </li>
            <li>
              <a href={SITE.mapsHref} target="_blank" rel="noreferrer" className="flex items-center gap-2 hover:text-paper">
                <MapPin className="size-4" /> {SITE.neighborhood}, São Paulo
              </a>
            </li>
          </ul>
        </div>
        <div className="flex flex-col items-start gap-4 md:items-end">
          <a href="#topo" className="flex items-center gap-2 border-2 border-paper/30 px-4 py-2 text-xs font-bold tracking-[0.2em] text-paper/80 uppercase hover:border-paper">
            <ArrowUp className="size-4" /> Voltar ao topo
          </a>
          <p className="text-xs text-paper/40">© {new Date().getFullYear()} {SITE.brand}. Todos os direitos reservados.</p>
        </div>
      </div>
    </footer>
  );
}

/** Botão flutuante do WhatsApp (aparece depois que a pessoa rola um pouco). */
export function WhatsFab() {
  const [show, setShow] = useState(false);
  useEffect(() => {
    const on = () => setShow(window.scrollY > window.innerHeight * 0.6);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  return (
    <a
      href={whatsapp("Oi, Nyzan! Vim pelo site e queria conversar sobre uma tattoo.")}
      target="_blank"
      rel="noreferrer"
      aria-label="Conversar no WhatsApp"
      className={cn(
        "fixed right-4 bottom-[max(1rem,env(safe-area-inset-bottom))] z-40 flex items-center gap-2 border-2 border-ink bg-red px-4 py-3 font-display tracking-wider text-paper uppercase shadow-[4px_4px_0_0_var(--c-paper)] transition-[opacity,transform] duration-300 md:right-6 md:bottom-6",
        show ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-6 opacity-0",
      )}
    >
      <WhatsIcon className="size-6" />
      <span className="hidden sm:inline">Vamos conversar?</span>
    </a>
  );
}
