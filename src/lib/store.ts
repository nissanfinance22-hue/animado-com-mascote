import { useEffect, useState } from "react";

export type GameStatus = "Lançado" | "Em desenvolvimento" | "Beta" | "Em breve";
export interface Game {
  id: string; slug: string; name: string; tagline: string; description: string;
  status: GameStatus; release: string; download: string; play: string; community: string;
  trailer: string; cover: 1 | 2 | 3 | 4; emoji: string;
}
export interface Lead { id: string; name: string; company: string; whatsapp: string; service: string; value: number; notes: string; stage: LeadStage }
export type LeadStage = "novo" | "contato" | "negociacao" | "proposta" | "venda";
export interface Content { id: string; title: string; platform: string; date: string; owner: string; status: string }
export interface Member { id: string; name: string; sector: string; role: string }
export interface Task { id: string; title: string; sector: string; owner: string; priority: string; due: string; status: string }
export interface CalEvent { id: string; title: string; date: string; type: string }
export interface FinanceItem { id: string; description: string; type: string; value: number; date: string }
export interface Community { id: string; name: string; url: string; members: string }
export interface Settings { company: string; slogan: string; whatsapp: string; email: string }

export interface AppData {
  games: Game[]; leads: Lead[]; contents: Content[]; members: Member[]; tasks: Task[];
  events: CalEvent[]; finance: FinanceItem[]; communities: Community[]; settings: Settings;
}

export const SECTORS = ["Diretoria", "Desenvolvimento de jogos", "Desenvolvimento de software", "Marketing", "Comercial", "Design", "Financeiro", "Atendimento"];
export const SERVICES = [
  { name: "Desenvolvimento de sites", emoji: "🌐", text: "Sites rápidos, bonitos e prontos para converter visitantes em clientes." },
  { name: "Sistemas PDV", emoji: "🧾", text: "Frente de caixa simples, estoque e vendas na palma da mão." },
  { name: "Sistemas empresariais", emoji: "🏢", text: "Gestão completa: clientes, financeiro, equipe e relatórios." },
  { name: "Aplicativos", emoji: "📱", text: "Apps para celular com a cara da sua marca." },
  { name: "Automação comercial", emoji: "⚙️", text: "Menos tarefas repetitivas, mais tempo para crescer." },
  { name: "Lojas virtuais", emoji: "🛍️", text: "Sua loja online com catálogo, carrinho e pagamentos." },
  { name: "Softwares personalizados", emoji: "✨", text: "Uma solução feita sob medida para a sua ideia." },
];
export const STAGES: { key: LeadStage; label: string }[] = [
  { key: "novo", label: "Novo lead" }, { key: "contato", label: "Contato realizado" },
  { key: "negociacao", label: "Negociação" }, { key: "proposta", label: "Proposta enviada" },
  { key: "venda", label: "Venda concluída" },
];

const lorem = "Exemplo: uma aventura encantadora criada pela YUYU PLAYHUB. Edite este texto no Command Center.";
export const SEED: AppData = {
  games: [
    { id: "g1", slug: "poke-emerald-saga", name: "Poke Emerald Saga", tagline: "Capture, evolua e explore Hoenn de novo.", description: lorem, status: "Em desenvolvimento", release: "", download: "", play: "", community: "", trailer: "", cover: 1, emoji: "🟢" },
    { id: "g2", slug: "lineage-ii-preludio", name: "Lineage II Prelúdio 1x AFK", tagline: "O clássico, no ritmo que você quiser.", description: lorem, status: "Beta", release: "", download: "", play: "", community: "", trailer: "", cover: 2, emoji: "🏰" },
    { id: "g3", slug: "power-ranger-idle", name: "Power Ranger Idle", tagline: "Morfe, treine e proteja a cidade.", description: lorem, status: "Em breve", release: "", download: "", play: "", community: "", trailer: "", cover: 3, emoji: "⚡" },
    { id: "g4", slug: "pato-wings", name: "Pato Wings", tagline: "Um patinho, um sonho, o céu inteiro.", description: lorem, status: "Lançado", release: "", download: "", play: "", community: "", trailer: "", cover: 4, emoji: "🦆" },
  ],
  leads: [
    { id: "l1", name: "Ana (exemplo)", company: "Padaria Doce Lar", whatsapp: "5511900000001", service: "Sistemas PDV", value: 3500, notes: "Quer controle de estoque.", stage: "novo" },
    { id: "l2", name: "Carlos (exemplo)", company: "Moda Bela", whatsapp: "5511900000002", service: "Lojas virtuais", value: 6000, notes: "", stage: "negociacao" },
    { id: "l3", name: "Júlia (exemplo)", company: "Studio J", whatsapp: "5511900000003", service: "Desenvolvimento de sites", value: 2200, notes: "", stage: "proposta" },
  ],
  contents: [
    { id: "c1", title: "Trailer Pato Wings (exemplo)", platform: "YouTube", date: "", owner: "Big", status: "Publicado" },
    { id: "c2", title: "Bastidores do Lineage (exemplo)", platform: "TikTok", date: "", owner: "Big", status: "Em produção" },
    { id: "c3", title: "Portfólio de sites (exemplo)", platform: "Instagram", date: "", owner: "Big", status: "Pendente" },
  ],
  members: [
    { id: "m1", name: "Yuyu (exemplo)", sector: "Diretoria", role: "Fundador" },
    { id: "m2", name: "Big (exemplo)", sector: "Marketing", role: "Responsável pelas redes" },
  ],
  tasks: [
    { id: "t1", title: "Revisar build do Pato Wings", sector: "Desenvolvimento de jogos", owner: "Yuyu", priority: "Alta", due: "", status: "Pendente" },
    { id: "t2", title: "Campanha TikTok da semana", sector: "Marketing", owner: "Big", priority: "Média", due: "", status: "Pendente" },
  ],
  events: [{ id: "e1", title: "Reunião de marketing (exemplo)", date: "", type: "Reunião" }],
  finance: [
    { id: "f1", description: "Venda de site (exemplo)", type: "Receita", value: 2200, date: "" },
    { id: "f2", description: "Servidores (exemplo)", type: "Despesa", value: 350, date: "" },
  ],
  communities: [
    { id: "s0", name: "WhatsApp", url: "https://chat.whatsapp.com/GKgSmajtLXqA6SRszRrvwA", members: "Entrar no grupo" },
    { id: "s1", name: "Discord", url: "", members: "" }, { id: "s2", name: "YouTube", url: "", members: "" },
    { id: "s3", name: "TikTok", url: "", members: "" }, { id: "s4", name: "Instagram", url: "", members: "" },
  ],
  settings: { company: "YUYU PLAYHUB", slogan: "Pequenas ideias. Grandes universos.", whatsapp: "https://chat.whatsapp.com/GKgSmajtLXqA6SRszRrvwA", email: "" },
};

const KEY = "yuyu-playhub-v1";
let state: AppData = SEED;
let loaded = false;
const listeners = new Set<() => void>();

function load() {
  if (loaded || typeof window === "undefined") return;
  loaded = true;
  try {
    const raw = window.localStorage.getItem(KEY);
    if (raw) {
      const saved = JSON.parse(raw) as Partial<AppData>;
      state = { ...SEED, ...saved, settings: { ...SEED.settings, ...saved.settings } };
      if (!state.settings.whatsapp.trim()) state.settings = { ...state.settings, whatsapp: SEED.settings.whatsapp };
      if (!state.communities.some((community) => community.name === "WhatsApp")) {
        state.communities = [...SEED.communities.filter((community) => community.name === "WhatsApp"), ...state.communities];
      }
    }
  } catch { /* ignore */ }
}
function emit() {
  window.localStorage.setItem(KEY, JSON.stringify(state));
  listeners.forEach((l) => l());
}
export function update<K extends keyof AppData>(key: K, value: AppData[K]) {
  state = { ...state, [key]: value };
  emit();
}
export function replaceAll(data: AppData) { state = { ...SEED, ...data }; emit(); }
export function resetDemo() { state = SEED; emit(); }
export function getData() { return state; }
export const newId = () => Math.random().toString(36).slice(2, 10);

export function useData(): AppData {
  const [snap, setSnap] = useState<AppData>(SEED);
  useEffect(() => {
    load();
    setSnap(state);
    const l = () => setSnap(state);
    listeners.add(l);
    return () => { listeners.delete(l); };
  }, []);
  return snap;
}

export function waLink(number: string, text: string) {
  if (/^https?:\/\//i.test(number.trim())) return number.trim();
  const n = number.replace(/\D/g, "");
  return `https://wa.me/${n}?text=${encodeURIComponent(text)}`;
}
export const brl = (v: number) => v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
export const orSoon = (v: string) => (v.trim() ? v : "Em breve");
