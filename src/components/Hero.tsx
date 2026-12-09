import { ArrowDown, MapPin, MessageSquareText, Sparkles } from "lucide-react";
import heroTigre from "@/assets/hero-tigre.webp";
import { SITE } from "@/data";
import { InkButton, InstagramIcon } from "./ui";

export function Hero() {
  return (
    <section id="topo" className="relative isolate flex min-h-[100svh] items-center overflow-hidden bg-ink pt-28 pb-20 md:pt-32">
      {/* fundo: linhas de velocidade + retícula */}
      <div className="speedlines pointer-events-none absolute inset-0 -z-10 text-paper/[0.07]" />
      <div className="halftone-lg pointer-events-none absolute inset-y-0 right-0 -z-10 w-2/3 text-red/20 [mask-image:linear-gradient(to_left,#000,transparent)]" />

      {/* texto vertical em japonês */}
      <p
        aria-hidden
        className="pointer-events-none absolute top-1/2 right-3 hidden -translate-y-1/2 font-jp text-6xl font-black tracking-[0.2em] text-paper/[0.06] [writing-mode:vertical-rl] md:block lg:right-8 lg:text-8xl"
      >
        刺青アート
      </p>

      <div className="mx-auto grid w-full max-w-site items-center gap-14 px-5 md:px-8 lg:grid-cols-[1.15fr_1fr]">
        <div>
          {SITE.agendaAberta && (
            <p className="pop inline-flex -rotate-[8deg] items-center gap-2 border-2 border-ink bg-yellow px-4 py-1.5 font-sfx text-2xl tracking-wider text-ink shadow-[4px_4px_0_0_var(--c-red)]">
              <span className="blink size-2.5 rounded-full bg-red" /> Agenda aberta!
            </p>
          )}

          <h1 className="mt-6">
            <span className="sr-only">{SITE.brand} — </span>
            <span className="glitch block font-display text-[clamp(5.5rem,22vw,13rem)] leading-[0.82] tracking-tight text-paper uppercase">Nyzan</span>
            <span className="mt-3 flex flex-wrap items-baseline gap-x-4 gap-y-1">
              <span className="font-display text-3xl tracking-wide text-red uppercase md:text-5xl">Tattoo artist</span>
              <span className="outline-text font-display text-3xl tracking-wide text-paper uppercase md:text-5xl">São Paulo</span>
            </span>
          </h1>

          <p className="mt-7 max-w-lg text-lg leading-relaxed text-paper/75">
            Do anime ao realismo, do dark ao delicado: cada tattoo criada sob medida, com traço firme e muito cuidado. Geek de coração — mas sem limite de estilo.
          </p>

          <ul className="mt-7 space-y-2.5 text-sm font-medium text-paper/85">
            <li className="flex items-center gap-3">
              <Sparkles className="size-4 shrink-0 text-yellow" /> Agenda aberta
            </li>
            <li className="flex items-center gap-3">
              <MapPin className="size-4 shrink-0 text-cyan" /> Estúdio no {SITE.neighborhood} — SP
            </li>
            <li className="flex items-center gap-3">
              <MessageSquareText className="size-4 shrink-0 text-red" /> Orçamentos pela DM ou no botão abaixo
            </li>
          </ul>

          <div className="mt-9 flex flex-col gap-4 sm:flex-row">
            <InkButton href="#orcamento">Pedir orçamento</InkButton>
            <InkButton href={SITE.instagramDm} external variant="ghost">
              <InstagramIcon /> Chamar na DM
            </InkButton>
          </div>
        </div>

        {/* composição de quadros de mangá */}
        <HeroPanels />
      </div>

      <a href="#estilos" className="absolute bottom-6 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-1 text-[0.65rem] font-semibold tracking-[0.3em] text-paper/50 uppercase md:flex [@media(max-height:760px)]:hidden">
        Role
        <ArrowDown className="size-4 animate-bounce" />
      </a>
    </section>
  );
}

function HeroPanels() {
  return (
    <div className="relative mx-auto aspect-[4/5] w-full max-w-md lg:max-w-none">
      {/* sol vermelho com retícula */}
      <div aria-hidden className="absolute top-[2%] right-[-6%] aspect-square w-[70%] rounded-full bg-red">
        <div className="halftone absolute inset-0 rounded-full text-ink/35 [mask-image:linear-gradient(200deg,transparent_35%,#000)]" />
      </div>
      <div aria-hidden className="spin-slow absolute top-[-4%] right-[-12%] aspect-square w-[84%] rounded-full border-2 border-dashed border-paper/25" />

      {/* foto principal: trabalho do Nyzan */}
      <figure className="absolute top-[7%] right-[4%] w-[74%] rotate-2 [filter:drop-shadow(10px_10px_0_var(--c-red))]">
        <div className="border-[3px] border-paper bg-ink">
          <img src={heroTigre} alt="Tatuagem de tigre em realismo com flor vermelha, feita pelo Nyzan" className="block aspect-[910/1088] w-full object-cover" fetchPriority="high" />
        </div>
        <figcaption className="absolute -bottom-4 right-4 border-2 border-ink bg-paper px-3 py-1 text-[0.65rem] font-bold tracking-[0.18em] text-ink uppercase shadow-[3px_3px_0_0_var(--c-ink)]">
          Realismo <span className="font-jp text-red">写実</span>
        </figcaption>
      </figure>

      {/* quadro pequeno */}
      <div aria-hidden className="panel-alt absolute bottom-[4%] left-0 h-[24%] w-[34%] -rotate-3 border-[3px] border-paper bg-ink-2">
        <div className="speedlines absolute inset-0 text-paper/20" />
        <span className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="font-jp text-5xl font-black text-paper">線</span>
          <span className="mt-1 text-[0.55rem] font-semibold tracking-[0.35em] text-paper/60 uppercase">o traço</span>
        </span>
      </div>

      {/* onomatopeias */}
      <span aria-hidden className="sfx absolute top-[16%] left-[-2%] -rotate-[10deg] text-6xl text-yellow md:text-7xl">Bzzz!</span>
      <span aria-hidden className="sfx absolute right-[0%] bottom-[0%] -rotate-6 text-4xl text-cyan md:text-5xl">Zing!</span>
    </div>
  );
}
