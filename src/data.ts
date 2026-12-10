/**
 * Conteúdo do site do Nyzan. Para trocar textos, contatos ou fotos, mexa só aqui.
 */

import estudioSala from "@/assets/estudio-sala.webp";
import estudioSessao from "@/assets/estudio-sessao.webp";

export const SITE = {
  name: "Nyzan",
  brand: "Nyzan Tattoo",
  tagline: "Anime & geek, realismo, black work, black & red, fine line e homenagens",
  city: "São Paulo, SP",
  neighborhood: "Bairro do Limão",
  whatsappNumber: "5511965972886",
  phone: "(11) 96597-2886",
  instagram: "nyzan.tattoo",
  instagramHref: "https://www.instagram.com/nyzan.tattoo/",
  /** Abre direto a conversa (DM) no Instagram. */
  instagramDm: "https://ig.me/m/nyzan.tattoo",
  mapsHref: "https://maps.app.goo.gl/7P45Gaj7kheSymVn7",
  mapsEmbed: "https://www.google.com/maps?q=-23.503346,-46.6720782&hl=pt-BR&z=16&output=embed",
  agendaAberta: true,
};

export const whatsapp = (text?: string) =>
  `https://wa.me/${SITE.whatsappNumber}${text ? `?text=${encodeURIComponent(text)}` : ""}`;

export const NAV = [
  { id: "estudio", label: "Estúdio" },
  { id: "artista", label: "Artista" },
  { id: "trabalhos", label: "Trabalhos" },
  { id: "orcamento", label: "Orçamento" },
  { id: "contato", label: "Contato" },
];

export const STYLES = ["Anime & Geek", "Realismo", "Black Work", "Black & Red", "Fine Line", "Homenagens", "Reformas & Coberturas", "Flash Tattoos"];

export type Category = "anime" | "realismo" | "blackwork" | "blackred" | "fineline" | "homenagens" | "coberturas" | "flash";

/** Categorias definidas pelo Nyzan (dez/2026). */
export const CATEGORIES: { id: Category | "todos"; label: string; jp: string }[] = [
  { id: "todos", label: "Todos", jp: "全部" },
  { id: "anime", label: "Anime & Geek", jp: "アニメ" },
  { id: "realismo", label: "Realismo", jp: "写実" },
  { id: "blackwork", label: "Black Work", jp: "黒" },
  { id: "blackred", label: "Black & Red", jp: "赤黒" },
  { id: "fineline", label: "Fine Line", jp: "細線" },
  { id: "homenagens", label: "Homenagens", jp: "想い" },
  { id: "coberturas", label: "Reformas & Coberturas", jp: "修正" },
  { id: "flash", label: "Flash Tattoos", jp: "フラッシュ" },
];

export type Work = { title: string; category: Category; src: string; /** mesma foto já aparece em outro estilo (não repete em "Todos") */ repeat?: boolean };

/**
 * Trabalhos da galeria: lidos automaticamente de src/assets/trabalhos/<categoria>/*.webp
 * (a pasta define o filtro: anime, realismo, blackwork, blackred, fineline, homenagens, coberturas ou flash).
 */
import repetidas from "./assets/trabalhos/repetidas.json";
const repeated = new Set<string>(repetidas);

const files = import.meta.glob("./assets/trabalhos/*/*.webp", { eager: true, import: "default" }) as Record<string, string>;

const byCategory = new Map<Category, Work[]>();
for (const [path, src] of Object.entries(files).sort(([x], [y]) => x.localeCompare(y))) {
  const category = path.split("/")[3] as Category;
  const title = CATEGORIES.find((c) => c.id === category)?.label ?? category;
  const repeat = repeated.has(path.split("/").slice(3).join("/"));
  byCategory.set(category, [...(byCategory.get(category) ?? []), { title, category, src, repeat }]);
}

/** Em "Todos", os estilos aparecem intercalados (um de cada vez). */
export const WORKS: Work[] = (() => {
  const order: Category[] = ["anime", "realismo", "blackred", "blackwork", "fineline", "homenagens", "coberturas", "flash"];
  const lists = order.map((c) => byCategory.get(c) ?? []).filter((l) => l.length);
  const out: Work[] = [];
  for (let i = 0; lists.some((l) => i < l.length); i++) for (const l of lists) if (l[i]) out.push(l[i]);
  return out;
})();

/** Destaque "Disponíveis" do Instagram: artes que o Nyzan quer tatuar para o portfólio, com valor mais baixo. */
export const FLASH = {
  title: "Artes disponíveis",
  text: "Artes que estou com vontade de tatuar para meu portfólio. Por isso saem com um valor especial. Curtiu alguma? Me chame antes que alguém leve.",
};

/**
 * Artes disponíveis: o Nyzan sobe as imagens na pasta artes-disponiveis/ pelo GitHub.
 * No build, scripts/disponiveis.mjs gera as versões leves em src/assets/disponiveis/ (mais novas primeiro).
 */
const disponiveis = import.meta.glob("./assets/disponiveis/*.webp", { eager: true, import: "default" }) as Record<string, string>;
export const DISPONIVEIS: { title: string; src: string }[] = Object.keys(disponiveis)
  .sort()
  .map((k) => ({ title: "Arte disponível", src: disponiveis[k] }));

/** Fotos do estúdio (vazio = quadros "em breve"). */
export const STUDIO_PHOTOS: { src?: string; label: string; jp: string }[] = [
  { src: estudioSala, label: "O estúdio", jp: "スタジオ" },
  { src: estudioSessao, label: "O espaço", jp: "空間" },
];

export const PILLARS = [
  {
    n: "01",
    jp: "線",
    title: "Fiel ao traço",
    text: "Seja um personagem de anime ou um tigre em realismo, cada peça respeita a referência, a expressão, a proporção e aquele detalhe que faz diferença."
  },
  {
    n: "02",
    jp: "創",
    title: "Arte sob medida",
    text: "Nada de decalque pronto: o desenho é criado para você, para o seu corpo e para a história que você quer carregar na pele.",
  },
  {
    n: "03",
    jp: "守",
    title: "Cuidado de verdade",
    text: "Material descartável, biossegurança em cada sessão e orientação completa de cicatrização para a tattoo ficar viva por anos.",
  },
];

export const STEPS = [
  { title: "Mande sua ideia", text: "Compartilhe o máximo de informações possível pelo formulário ou por DM." },
  { title: "Orçamento", text: "Com essas informações, consigo te passar o valor do seu projeto e as próximas datas que tenho disponíveis." },
  { title: "Desenho", text: "Com o orçamento aprovado, você paga o sinal e sua arte é desenvolvida e ajustada antes do grande dia." },
  { title: "Sessão", text: "É só chegar ao estúdio no dia e horário marcado e sair com sua tattoo nova!" },
];

export const BODY_PARTS = ["Braço", "Antebraço", "Mão", "Perna", "Panturrilha", "Costas", "Peito", "Costela", "Pescoço", "Outro"];
export const SIZES = ["Pequena (até 10 cm)", "Média (10–20 cm)", "Grande (20 cm+)", "Fechamento", "Não sei ainda"];
export const COLORS = ["Colorida", "Preto e cinza", "Tanto faz"];
export const QUOTE_STYLES = ["Anime / Geek", "Realismo", "Black Work", "Black & Red", "Fine Line", "Homenagem", "Reforma / Cobertura", "Arte disponível (valor especial)", "Outro"];
