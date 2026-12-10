import { Send } from "lucide-react";
import { type FormEvent, useState } from "react";
import { BODY_PARTS, COLORS, QUOTE_STYLES, SITE, SIZES, STEPS, whatsapp } from "@/data";
import { cn, InkButton, InstagramIcon, Reveal, SectionHead, WhatsIcon } from "./ui";

/** Cap. 04 — como funciona + formulário que monta a mensagem de orçamento no WhatsApp. */
export function Quote() {
  return (
    <section id="orcamento" className="relative overflow-hidden bg-ink py-24 md:py-32">
      <div className="halftone-lg pointer-events-none absolute -top-10 -left-10 h-96 w-96 text-cyan/10 [mask-image:radial-gradient(circle,#000,transparent_70%)]" />
      <div className="relative mx-auto max-w-site px-5 md:px-8">
        <div className="grid gap-14 lg:grid-cols-[0.9fr_1.1fr]">
          <div>
            <SectionHead
              chapter="04"
              jp="見積もり"
              title={
                <>
                  Bora <span className="text-red">tatuar?</span>
                </>
              }
              kicker={
                <>
                  Descreva o que você gostaria de fazer, informe o tamanho aproximado, a região do corpo e, se possível, envie algumas referências visuais.
                  <span className="mt-3 block">Com essas informações, consigo entender melhor sua proposta e preparar um orçamento personalizado, sem compromisso.</span>
                </>
              }
            />

            <ol className="mt-10 space-y-5">
              {STEPS.map((s, i) => (
                <Reveal as="li" key={s.title} delay={i * 90} className="flex gap-5">
                  <span className="flex size-11 shrink-0 items-center justify-center border-2 border-paper bg-red font-display text-xl text-paper shadow-[3px_3px_0_0_var(--c-paper)]">
                    {i + 1}
                  </span>
                  <div>
                    <h3 className="font-display text-2xl tracking-wide uppercase">{s.title}</h3>
                    <p className="mt-1 text-paper/65">{s.text}</p>
                  </div>
                </Reveal>
              ))}
            </ol>
          </div>

          <Reveal delay={120}>
            <QuoteForm />
          </Reveal>
        </div>
      </div>
    </section>
  );
}

function Chips({ options, value, onChange, name }: { options: string[]; value: string; onChange: (v: string) => void; name: string }) {
  return (
    <div role="radiogroup" aria-label={name} className="flex flex-wrap gap-2">
      {options.map((o) => (
        <button
          key={o}
          type="button"
          role="radio"
          aria-checked={value === o}
          onClick={() => onChange(value === o ? "" : o)}
          className={cn(
            "border-2 px-3 py-1.5 text-sm font-semibold transition-colors",
            value === o ? "border-ink bg-red text-paper" : "border-ink/25 bg-transparent text-ink hover:border-ink",
          )}
        >
          {o}
        </button>
      ))}
    </div>
  );
}

const field = "w-full border-2 border-ink/25 bg-white/60 px-3.5 py-3 text-ink placeholder:text-ink/40 outline-none transition-colors focus:border-ink";
const label = "mb-2 block text-xs font-bold tracking-[0.16em] uppercase";

function QuoteForm() {
  const [name, setName] = useState("");
  const [style, setStyle] = useState("");
  const [idea, setIdea] = useState("");
  const [part, setPart] = useState("");
  const [size, setSize] = useState("");
  const [color, setColor] = useState("");
  const [error, setError] = useState(false);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!idea.trim()) return setError(true);
    const lines = [
      `Oi, Nyzan! Vim pelo site e queria um orçamento de tattoo.`,
      ``,
      ...(name.trim() ? [`*Nome:* ${name.trim()}`] : []),
      ...(style ? [`*Estilo:* ${style}`] : []),
      `*Ideia:* ${idea.trim()}`,
      ...(part ? [`*Local do corpo:* ${part}`] : []),
      ...(size ? [`*Tamanho:* ${size}`] : []),
      ...(color ? [`*Cor:* ${color}`] : []),
      ``,
      `Vou mandar as referências aqui na conversa.`,
    ];
    window.open(whatsapp(lines.join("\n")), "_blank", "noopener");
  };

  return (
    <form onSubmit={submit} className="relative border-[3px] border-paper bg-paper p-6 pt-9 text-ink shadow-[10px_10px_0_0_var(--c-red)] md:p-9 md:pt-12">
      <span className="sfx absolute -top-7 right-5 rotate-6 text-5xl text-yellow">Go!</span>
      <h3 className="font-display text-3xl uppercase md:text-4xl">Pedir orçamento</h3>
      <p className="mt-1 text-sm text-ink/60">Preencha e a mensagem abre pronta no WhatsApp. As referências você manda direto na conversa.</p>

      <div className="mt-7 space-y-6">
        <div>
          <label htmlFor="q-name" className={label}>
            Seu nome
          </label>
          <input id="q-name" value={name} onChange={(e) => setName(e.target.value)} className={field} placeholder="Como podemos te chamar?" autoComplete="given-name" />
        </div>

        <div>
          <span className={label}>Estilo</span>
          <Chips name="Estilo" options={QUOTE_STYLES} value={style} onChange={setStyle} />
        </div>

        <div>
          <label htmlFor="q-idea" className={label}>
            Sua ideia <span className="text-red">*</span>
          </label>
          <textarea
            id="q-idea"
            value={idea}
            onChange={(e) => {
              setIdea(e.target.value);
              setError(false);
            }}
            rows={4}
            className={cn(field, "resize-y", error && "border-red")}
            placeholder="Ex.: personagem de anime em pose de luta, com efeito de energia ao redor…"
            aria-invalid={error}
          />
          {error && <p className="mt-1.5 text-sm font-semibold text-red">Conta um pouquinho da sua ideia para o orçamento.</p>}
        </div>

        <div>
          <span className={label}>Local do corpo</span>
          <Chips name="Local do corpo" options={BODY_PARTS} value={part} onChange={setPart} />
        </div>

        <div>
          <span className={label}>Tamanho aproximado</span>
          <Chips name="Tamanho" options={SIZES} value={size} onChange={setSize} />
        </div>

        <div>
          <span className={label}>Cor</span>
          <Chips name="Cor" options={COLORS} value={color} onChange={setColor} />
        </div>
      </div>

      <div className="mt-9 flex flex-col gap-4 sm:flex-row">
        <InkButton type="submit" className="sm:flex-1">
          <WhatsIcon /> Enviar no WhatsApp <Send className="hidden sm:block" />
        </InkButton>
        <a
          href={SITE.instagramDm}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center justify-center gap-2 border-2 border-ink px-5 py-3 text-sm font-bold tracking-[0.12em] uppercase transition-colors hover:bg-ink hover:text-paper"
        >
          <InstagramIcon className="size-5" /> Prefiro a DM
        </a>
      </div>
    </form>
  );
}
