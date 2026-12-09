import { clsx, type ClassValue } from "clsx";
import { type CSSProperties, type ReactNode, useEffect, useRef } from "react";
import { twMerge } from "tailwind-merge";

export const cn = (...v: ClassValue[]) => twMerge(clsx(v));

/** Aparece suavemente quando entra na tela. */
export function Reveal({ children, delay = 0, className, as: Tag = "div" }: { children: ReactNode; delay?: number; className?: string; as?: "div" | "li" }) {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          el.classList.add("in");
          io.disconnect();
        }
      },
      { rootMargin: "0px 0px -8% 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <Tag ref={ref as never} className={cn("reveal", className)} style={{ "--d": `${delay}ms` } as CSSProperties}>
      {children}
    </Tag>
  );
}

/** Título de seção: número do "capítulo", palavra em japonês e título grande. */
export function SectionHead({
  chapter,
  jp,
  title,
  kicker,
  tone = "dark",
  className,
}: {
  chapter: string;
  jp: string;
  title: ReactNode;
  kicker?: ReactNode;
  tone?: "dark" | "light";
  className?: string;
}) {
  return (
    <Reveal className={cn("relative", className)}>
      <div className="flex items-center gap-3 text-xs font-semibold tracking-[0.3em] uppercase">
        <span className="bg-red px-2 py-1 text-paper">Cap. {chapter}</span>
        <span className={cn("font-jp text-sm tracking-[0.2em]", tone === "dark" ? "text-paper/50" : "text-ink/50")}>{jp}</span>
      </div>
      <h2 className={cn("mt-4 font-display text-5xl leading-[0.95] uppercase md:text-7xl", tone === "dark" ? "text-paper" : "text-ink")}>{title}</h2>
      {kicker && <p className={cn("mt-5 max-w-xl text-base leading-relaxed md:text-lg", tone === "dark" ? "text-paper/70" : "text-ink/70")}>{kicker}</p>}
    </Reveal>
  );
}

/** Quadro de mangá "em breve", usado enquanto não chegam as fotos. */
export function PlaceholderPanel({ label, jp = "近日", className, tone = "dark" }: { label: string; jp?: string; className?: string; tone?: "dark" | "light" }) {
  const dark = tone === "dark";
  return (
    <div className={cn("relative flex h-full w-full items-center justify-center overflow-hidden", dark ? "bg-ink-2 text-paper" : "bg-paper-2 text-ink", className)}>
      <div className={cn("speedlines absolute inset-0", dark ? "text-paper/10" : "text-ink/10")} />
      <div className={cn("halftone absolute inset-0", dark ? "text-red/15" : "text-ink/10")} style={{ maskImage: "linear-gradient(135deg, #000, transparent 60%)" }} />
      <div className="relative text-center">
        <p className="font-jp text-4xl font-black text-red md:text-5xl">{jp}</p>
        <p className={cn("mt-2 text-[0.65rem] font-semibold tracking-[0.3em] uppercase", dark ? "text-paper/60" : "text-ink/60")}>{label}</p>
      </div>
    </div>
  );
}

/** Botão estilo mangá: bloco com contorno grosso e sombra de tinta. */
export function InkButton({
  href,
  children,
  variant = "red",
  className,
  external,
  onClick,
  type,
}: {
  href?: string;
  children: ReactNode;
  variant?: "red" | "paper" | "ghost";
  className?: string;
  external?: boolean;
  onClick?: () => void;
  type?: "button" | "submit";
}) {
  const cls = cn(
    "group inline-flex items-center justify-center gap-2.5 border-2 px-6 py-3.5 font-display text-lg tracking-wide uppercase transition-transform duration-150 active:translate-x-[3px] active:translate-y-[3px] hover:-translate-x-0.5 hover:-translate-y-0.5 [&_svg]:size-5",
    variant === "red" && "border-ink bg-red text-paper shadow-[5px_5px_0_0_var(--c-paper)] active:shadow-[2px_2px_0_0_var(--c-paper)]",
    variant === "paper" && "border-ink bg-paper text-ink shadow-[5px_5px_0_0_var(--c-red)] active:shadow-[2px_2px_0_0_var(--c-red)]",
    variant === "ghost" && "border-paper/70 bg-transparent text-paper hover:border-paper hover:bg-paper hover:text-ink",
    className,
  );
  if (href)
    return (
      <a href={href} className={cls} {...(external ? { target: "_blank", rel: "noreferrer" } : {})}>
        {children}
      </a>
    );
  return (
    <button type={type ?? "button"} onClick={onClick} className={cls}>
      {children}
    </button>
  );
}

/** Ícone do Instagram (o lucide não traz mais logos de marcas). */
export function InstagramIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden>
      <rect x="2.5" y="2.5" width="19" height="19" rx="5" />
      <circle cx="12" cy="12" r="4.2" />
      <circle cx="17.5" cy="6.5" r="0.6" fill="currentColor" />
    </svg>
  );
}

/** Ícone do WhatsApp. */
export function WhatsIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden>
      <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38a9.9 9.9 0 0 0 4.74 1.21h.01c5.46 0 9.9-4.45 9.9-9.91 0-2.65-1.03-5.14-2.9-7.01A9.82 9.82 0 0 0 12.04 2Zm0 18.15h-.01a8.23 8.23 0 0 1-4.2-1.15l-.3-.18-3.12.82.83-3.04-.2-.31a8.2 8.2 0 0 1-1.26-4.38c0-4.54 3.7-8.24 8.25-8.24 2.2 0 4.27.86 5.83 2.42a8.18 8.18 0 0 1 2.41 5.83c0 4.54-3.7 8.23-8.23 8.23Zm4.52-6.16c-.25-.12-1.47-.72-1.69-.81-.23-.08-.39-.12-.56.13-.16.25-.64.81-.79.97-.14.17-.29.19-.54.06-.25-.12-1.05-.39-1.99-1.23-.74-.66-1.23-1.47-1.38-1.72-.14-.25-.02-.38.11-.51.11-.11.25-.29.37-.43.13-.15.17-.25.25-.42.08-.17.04-.31-.02-.43-.06-.13-.56-1.34-.76-1.84-.2-.48-.41-.42-.56-.43h-.48c-.17 0-.43.06-.66.31-.22.25-.86.85-.86 2.07 0 1.22.89 2.4 1.01 2.56.12.17 1.75 2.67 4.23 3.74.59.26 1.05.41 1.41.52.59.19 1.13.16 1.56.1.48-.07 1.47-.6 1.67-1.18.21-.58.21-1.07.15-1.18-.06-.1-.22-.16-.47-.29Z" />
    </svg>
  );
}
