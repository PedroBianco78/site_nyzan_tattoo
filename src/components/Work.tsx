import { ChevronLeft, ChevronRight, Tag, X } from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";
import { CATEGORIES, type Category, type Disponivel, FLASH, loadDisponiveis, SITE, whatsapp, WORKS } from "@/data";
import { cn, InkButton, InstagramIcon, PlaceholderPanel, Reveal, SectionHead } from "./ui";

const INITIAL = 12;
const STEP = 12;

/** Número de colunas do mosaico conforme a largura da tela. */
function useColumns() {
  const get = () => (typeof window === "undefined" ? 2 : window.innerWidth >= 1280 ? 4 : window.innerWidth >= 768 ? 3 : 2);
  const [cols, setCols] = useState(get);
  useEffect(() => {
    const on = () => setCols(get());
    window.addEventListener("resize", on);
    return () => window.removeEventListener("resize", on);
  }, []);
  return cols;
}

/** Cap. 03 — galeria de trabalhos com filtro e visualização ampliada. */
export function Work() {
  const [filter, setFilter] = useState<Category | "todos">("todos");
  const [shown, setShown] = useState(INITIAL);
  const [open, setOpen] = useState<number | null>(null);
  const [openDisp, setOpenDisp] = useState<number | null>(null);
  const [disponiveis, setDisponiveis] = useState<Disponivel[]>([]);
  useEffect(() => {
    let alive = true;
    loadDisponiveis().then((d) => alive && setDisponiveis(d));
    return () => {
      alive = false;
    };
  }, []);

  const list = useMemo(() => WORKS.filter((w) => (filter === "todos" ? !w.repeat : w.category === filter)), [filter]);
  const visible = list.slice(0, shown);
  const cols = useColumns();

  return (
    <section id="trabalhos" className="relative bg-paper py-24 text-ink md:py-32">
      <div className="mx-auto max-w-site px-5 md:px-8">
        <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
          <SectionHead
            tone="light"
            chapter="03"
            jp="作品"
            title={
              <>
                Galeria de <span className="text-red">trabalhos</span>
              </>
            }
          />

          {/* filtro */}
          <Reveal delay={100}>
            <div role="tablist" aria-label="Filtrar trabalhos" className="flex flex-wrap gap-2">
              {CATEGORIES.map((c) => (
                <button
                  key={c.id}
                  role="tab"
                  aria-selected={filter === c.id}
                  onClick={() => {
                    setFilter(c.id);
                    setShown(INITIAL);
                  }}
                  className={cn(
                    "flex items-baseline gap-2 border-2 border-ink px-3.5 py-2 text-xs font-bold tracking-[0.14em] uppercase transition-[transform,background,color]",
                    filter === c.id ? "bg-ink text-paper shadow-[3px_3px_0_0_var(--c-red)]" : "bg-transparent hover:-translate-y-0.5",
                  )}
                >
                  {c.label}
                  <span className={cn("font-jp text-[0.6rem]", filter === c.id ? "text-red" : "text-ink/40")}>{c.jp}</span>
                </button>
              ))}
            </div>
          </Reveal>
        </div>

        {/* mosaico: cada foto na proporção original */}
        {visible.length > 0 ? (
          <div key={filter} className="mt-12 flex items-start gap-3 md:gap-4">
            {/* distribui lado a lado (foto 1 na coluna 1, foto 2 na coluna 2…), para o topo misturar os estilos */}
            {Array.from({ length: cols }, (_, c) => (
              <ul key={c} className="flex min-w-0 flex-1 flex-col gap-3 md:gap-4">
                {visible.map((w, i) =>
                  i % cols !== c ? null : (
                    <li key={`${i}-${w.src}`} style={{ animationDelay: `${(i % STEP) * 40}ms` }} className="fade-up group relative overflow-hidden border-[3px] border-ink bg-ink">
                      <button type="button" onClick={() => setOpen(i)} className="block w-full" aria-label={`Ampliar: ${w.title}`}>
                        <img src={w.src} alt={`Tatuagem — ${w.title}`} loading="lazy" className="block w-full transition-transform duration-500 group-hover:scale-[1.04]" />
                      </button>
                      <span className="pointer-events-none absolute bottom-0 left-0 bg-ink px-2.5 py-1 text-[0.65rem] font-bold tracking-[0.14em] text-paper uppercase">{w.title}</span>
                    </li>
                  ),
                )}
              </ul>
            ))}
          </div>
        ) : (
          <div className="mt-12 grid h-72 place-items-center overflow-hidden border-[3px] border-ink">
            <PlaceholderPanel tone="light" label="Fotos chegando — enquanto isso, veja no Instagram" jp={CATEGORIES.find((c) => c.id === filter)?.jp} />
          </div>
        )}

        <div className="mt-12 flex flex-col items-center justify-center gap-4 sm:flex-row">
          {list.length > shown && (
            <InkButton variant="paper" onClick={() => setShown((n) => n + STEP)}>
              Ver mais ({list.length - shown})
            </InkButton>
          )}
          <a href={SITE.instagramHref} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 border-b-2 border-red pb-0.5 text-sm font-bold tracking-[0.16em] uppercase hover:text-red">
            <InstagramIcon className="size-4" /> Mais trabalhos no Instagram
          </a>
        </div>

        {/* destaque "Disponíveis" */}
        <Reveal className="relative mt-16 overflow-hidden border-[3px] border-ink bg-ink p-7 text-paper shadow-[8px_8px_0_0_var(--c-red)] md:p-10">
          <div className="speedlines pointer-events-none absolute inset-0 text-paper/[0.06]" />
          <span className="sfx absolute top-4 right-5 z-10 rotate-6 text-4xl text-yellow md:text-6xl">Livre!</span>
          <div className="relative">
            <div>
              <p className="flex items-center gap-2 text-xs font-bold tracking-[0.25em] text-red uppercase">
                <Tag className="size-4" /> Valor especial <span className="font-jp tracking-[0.15em] text-paper/50">特別</span>
              </p>
              <h3 className="mt-2 font-display text-4xl uppercase md:text-5xl">{FLASH.title}</h3>
              <p className="mt-3 max-w-xl text-paper/70">{FLASH.text}</p>
              <div className="mt-6 flex flex-col gap-3 sm:flex-row">
                <InkButton href={SITE.instagramHref} external>
                  <InstagramIcon /> Ver as disponíveis
                </InkButton>
                <InkButton href={whatsapp("Oi, Nyzan! Vi as artes disponíveis com valor especial e quero uma.")} external variant="ghost">
                  Quero uma dessas
                </InkButton>
              </div>
            </div>
            {disponiveis.length > 0 && (
              <ul className="mt-9 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
                {disponiveis.map((d, i) => (
                  <li key={`${i}-${d.src}`}>
                    <button
                      type="button"
                      onClick={() => setOpenDisp(i)}
                      aria-label={`Ampliar ${d.title} ${i + 1}`}
                      className={cn(
                        "block w-full border-[3px] border-paper bg-white shadow-[5px_5px_0_0_var(--c-red)] transition-transform hover:-translate-y-1 hover:rotate-0",
                        i % 2 ? "rotate-1" : "-rotate-1",
                      )}
                    >
                      <img src={d.src} alt={`${d.title} ${i + 1}`} loading="lazy" className="block aspect-[3/5] w-full object-contain" />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </Reveal>

      </div>

      {open !== null && visible[open] && <Lightbox items={visible} index={open} onChange={setOpen} />}
      {openDisp !== null && disponiveis[openDisp] && <Lightbox items={disponiveis} index={openDisp} onChange={setOpenDisp} />}
    </section>
  );
}

function Lightbox({ items, index, onChange }: { items: { title: string; src: string }[]; index: number; onChange: (i: number | null) => void }) {
  const go = useCallback((d: number) => onChange((index + d + items.length) % items.length), [index, items.length, onChange]);
  const [touch, setTouch] = useState<number | null>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onChange(null);
      if (e.key === "ArrowRight") go(1);
      if (e.key === "ArrowLeft") go(-1);
    };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [go, onChange]);

  const w = items[index];
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={w.title}
      className="fixed inset-0 z-[90] flex flex-col items-center justify-center bg-ink/95 p-4"
      onClick={() => onChange(null)}
      onTouchStart={(e) => setTouch(e.touches[0].clientX)}
      onTouchEnd={(e) => {
        if (touch === null) return;
        const dx = e.changedTouches[0].clientX - touch;
        if (Math.abs(dx) > 50) go(dx < 0 ? 1 : -1);
        setTouch(null);
      }}
    >
      <button type="button" className="absolute top-4 right-4 text-paper" aria-label="Fechar" onClick={() => onChange(null)}>
        <X className="size-8" />
      </button>
      <img src={w.src} alt={w.title} className="max-h-[78svh] max-w-full border-[3px] border-paper object-contain shadow-[8px_8px_0_0_var(--c-red)]" onClick={(e) => e.stopPropagation()} />
      <p className="mt-5 font-display text-xl tracking-wide text-paper uppercase">{w.title}</p>
      {items.length > 1 && (
        <div className="mt-4 flex gap-4" onClick={(e) => e.stopPropagation()}>
          <button type="button" onClick={() => go(-1)} className="border-2 border-paper p-2 text-paper" aria-label="Anterior">
            <ChevronLeft />
          </button>
          <button type="button" onClick={() => go(1)} className="border-2 border-paper p-2 text-paper" aria-label="Próxima">
            <ChevronRight />
          </button>
        </div>
      )}
    </div>
  );
}
