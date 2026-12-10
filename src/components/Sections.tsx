import { MapPin } from "lucide-react";
import nyzanPhoto from "@/assets/nyzan.webp";
import { PILLARS, SITE, STUDIO_PHOTOS, STYLES } from "@/data";
import { cn, InkButton, InstagramIcon, PlaceholderPanel, Reveal, SectionHead } from "./ui";

/** Faixa corrida com os estilos. */
export function StylesMarquee() {
  // cada metade precisa ser mais larga que a tela (até monitores ultrawide), senão sobra um vão no loop
  const items = Array.from({ length: 5 }, () => STYLES).flat();
  return (
    <div id="estilos" className="relative z-10 -my-1 -rotate-[1.5deg] border-y-[3px] border-ink bg-red py-3.5 shadow-[0_6px_0_0_var(--c-paper)]">
      <div className="overflow-hidden">
        <div className="marquee-track flex w-max items-center gap-8 pr-8">
          {[...items, ...items].map((s, i) => (
            <span key={i} className="flex items-center gap-8 font-display text-2xl tracking-wider text-paper uppercase md:text-3xl">
              {s}
              <span className="font-jp text-base text-ink">★</span>
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

/** Cap. 01 — o estúdio. */
export function Studio() {
  return (
    <section id="estudio" className="relative overflow-hidden bg-paper py-24 text-ink md:py-32">
      <div className="halftone pointer-events-none absolute top-0 right-0 h-72 w-72 text-ink/10 [mask-image:radial-gradient(circle_at_top_right,#000,transparent_70%)]" />
      <div className="mx-auto max-w-site px-5 md:px-8">
        <div className="grid gap-10 lg:grid-cols-[1fr_1fr] lg:items-end">
          <SectionHead
            tone="light"
            chapter="01"
            jp="スタジオ"
            title={
              <>
                O <span className="text-red">estúdio</span>
              </>
            }
          />
          <Reveal delay={100}>
            <p className="text-lg leading-relaxed text-ink/75">
              Um espaço pensado para oferecer uma experiência única em cada sessão. No <strong className="text-ink">Darumma Tattoo Studio</strong>, suas ideias ganham forma em um ambiente preparado para receber você com todo o cuidado, segurança e atenção aos detalhes.
            </p>
            <a href={SITE.mapsHref} target="_blank" rel="noreferrer" className="mt-5 inline-flex items-center gap-2 border-b-2 border-red pb-0.5 text-sm font-bold tracking-[0.16em] uppercase hover:text-red">
              <MapPin className="size-4" /> {SITE.neighborhood} — São Paulo
            </a>
          </Reveal>
        </div>

        <div className="mx-auto mt-14 grid max-w-5xl items-start gap-10 sm:grid-cols-2 md:gap-14">
          {STUDIO_PHOTOS.map((p, i) => (
            <Reveal key={p.label} delay={i * 120} className={cn("relative", i === 1 && "sm:mt-20")}>
              <div className={cn("aspect-[4/5] overflow-hidden border-[3px] border-ink shadow-[8px_8px_0_0_var(--c-red)]", i === 0 ? "-rotate-1" : "rotate-1")}>
                {p.src ? <img src={p.src} alt={p.label} loading="lazy" className="h-full w-full object-cover" /> : <PlaceholderPanel label={p.label} jp="写真" />}
              </div>
              <span className={cn("absolute -bottom-4 flex items-baseline gap-2 border-2 border-ink bg-paper px-3 py-1.5 shadow-[3px_3px_0_0_var(--c-ink)]", i === 0 ? "left-4" : "right-4")}>
                <span className="font-display text-lg uppercase">{p.label}</span>
                <span className="font-jp text-xs font-bold text-red">{p.jp}</span>
              </span>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

/** Cap. 02 — sobre o artista. */
export function Artist() {
  return (
    <section id="artista" className="relative overflow-hidden bg-ink py-24 md:py-32">
      <div className="speedlines pointer-events-none absolute inset-0 text-paper/[0.04]" />
      <div className="relative mx-auto grid max-w-site items-center gap-14 px-5 md:px-8 lg:grid-cols-[0.9fr_1.1fr]">
        {/* retrato */}
        <Reveal className="relative mx-auto w-full max-w-sm lg:max-w-none">
          <div className="[filter:drop-shadow(10px_10px_0_var(--c-red))]">
            <div className="panel relative aspect-[10/9] overflow-hidden bg-paper p-[3px]">
              <div className="panel h-full overflow-hidden">
                <img src={nyzanPhoto} alt="Nyzan, tatuador" className="h-full w-full object-cover object-top" />
              </div>
            </div>
          </div>
          <span className="sfx absolute -top-6 -right-2 rotate-12 text-5xl text-yellow">Yo!</span>
          <div className="absolute -bottom-5 -left-3 border-2 border-ink bg-paper px-4 py-2 text-ink shadow-[4px_4px_0_0_var(--c-cyan)]">
            <p className="font-display text-xl uppercase">Tatuador</p>
            <p className="text-[0.65rem] font-semibold tracking-[0.2em] uppercase">Anime • Realismo • Black Work</p>
          </div>
        </Reveal>

        <div>
          <SectionHead
            chapter="02"
            jp="アーティスト"
            title={
              <>
                Prazer, <span className="text-red">Nyzan</span>
              </>
            }
          />
          <Reveal delay={100}>
            <div className="mt-6 space-y-4 text-lg leading-relaxed text-paper/75">
              <p>
                Sou tatuador, apaixonado por anime, games e cultura pop, mas minha paixão pela arte vai muito além desse universo. Transito por diferentes estilos,
                sempre buscando evoluir e explorar novas possibilidades.
              </p>
              <p>
                Seja um personagem favorito ou uma ideia totalmente original, cada projeto é desenvolvido do zero, respeitando a anatomia do seu corpo e a história que
                você deseja contar através da tatuagem.
              </p>
            </div>
          </Reveal>

          <Reveal delay={180}>
            <ul className="mt-8 flex flex-wrap gap-2.5">
              {STYLES.map((s) => (
                <li key={s} className="border-2 border-paper/25 px-3 py-1.5 text-xs font-semibold tracking-[0.16em] text-paper/85 uppercase">
                  {s}
                </li>
              ))}
            </ul>
          </Reveal>

          <Reveal delay={240} className="mt-9">
            <InkButton href={SITE.instagramHref} external variant="paper">
              <InstagramIcon /> @{SITE.instagram}
            </InkButton>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

/** Frase de impacto + três pilares. */
export function Pillars() {
  return (
    <section className="relative overflow-hidden border-y-[3px] border-ink bg-red py-24 md:py-28">
      <div className="halftone-lg pointer-events-none absolute inset-0 text-ink/15 [mask-image:linear-gradient(to_bottom,#000,transparent_80%)]" />
      <div className="relative mx-auto max-w-site px-5 md:px-8">
        <Reveal>
          <p className="font-jp text-sm font-bold tracking-[0.4em] text-ink/70">一線入魂</p>
          <h2 className="mt-3 max-w-4xl font-display text-5xl leading-[0.95] text-paper uppercase md:text-7xl">
            “Cada traço é um <span className="text-ink">episódio</span> da sua história.”
          </h2>
        </Reveal>

        <div className="mt-16 grid gap-6 md:grid-cols-3">
          {PILLARS.map((p, i) => (
            <Reveal key={p.n} delay={i * 110} className="relative border-[3px] border-ink bg-paper p-7 text-ink shadow-[6px_6px_0_0_var(--c-ink)]">
              <span className="absolute top-4 right-5 font-jp text-5xl font-black text-red/20">{p.jp}</span>
              <span className="font-display text-4xl text-red">{p.n}</span>
              <h3 className="mt-3 font-display text-3xl uppercase">{p.title}</h3>
              <p className="mt-3 leading-relaxed text-ink/75">{p.text}</p>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
