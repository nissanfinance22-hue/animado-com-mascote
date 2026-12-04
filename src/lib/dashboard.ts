import type { AppData, Game } from "@/lib/store";

export type AdminSection =
  | "dashboard"
  | "projetos"
  | "leads"
  | "marketing"
  | "equipe"
  | "tarefas"
  | "calendario"
  | "financeiro"
  | "comunidades"
  | "configuracoes";

export const SPOTLIGHT_SLUGS = ["power-ranger-idle", "lineage-ii-preludio", "pato-wings"] as const;

export function getSpotlightGames(games: Game[]): Game[] {
  return SPOTLIGHT_SLUGS.map((slug) => games.find((game) => game.slug === slug)).filter(
    (game): game is Game => Boolean(game),
  );
}

export interface DashboardMetrics {
  revenue: number;
  expenses: number;
  balance: number;
  pipeline: number;
  sales: number;
  conversion: number;
  openTasks: number;
  overdueTasks: number;
  publishedContents: number;
}

export function getDashboardMetrics(data: AppData, today = new Date().toISOString().slice(0, 10)): DashboardMetrics {
  const revenue = data.finance.filter((item) => item.type === "Receita").reduce((sum, item) => sum + item.value, 0);
  const expenses = data.finance.filter((item) => item.type === "Despesa").reduce((sum, item) => sum + item.value, 0);
  const wonLeads = data.leads.filter((lead) => lead.stage === "venda");
  const openTasks = data.tasks.filter((task) => task.status !== "Concluída");
  return {
    revenue,
    expenses,
    balance: revenue - expenses,
    pipeline: data.leads.filter((lead) => lead.stage !== "venda").reduce((sum, lead) => sum + lead.value, 0),
    sales: wonLeads.reduce((sum, lead) => sum + lead.value, 0),
    conversion: data.leads.length ? Math.round((wonLeads.length / data.leads.length) * 100) : 0,
    openTasks: openTasks.length,
    overdueTasks: openTasks.filter((task) => Boolean(task.due) && task.due < today).length,
    publishedContents: data.contents.filter((content) => content.status === "Publicado").length,
  };
}

export interface Insight {
  id: string;
  title: string;
  description: string;
  section: AdminSection;
  tone: "attention" | "opportunity" | "positive";
}

export function getInsights(data: AppData, today?: string): Insight[] {
  const metrics = getDashboardMetrics(data, today);
  const insights: Insight[] = [];
  if (metrics.overdueTasks > 0) {
    insights.push({
      id: "overdue",
      title: `${metrics.overdueTasks} ${metrics.overdueTasks === 1 ? "tarefa atrasada" : "tarefas atrasadas"}`,
      description: "Revise os prazos primeiro para destravar o trabalho da equipe.",
      section: "tarefas",
      tone: "attention",
    });
  }
  if (!data.settings.whatsapp.trim()) {
    insights.push({
      id: "whatsapp",
      title: "Ative o canal comercial",
      description: "Cadastre o WhatsApp para os orçamentos chegarem ao contato certo.",
      section: "configuracoes",
      tone: "attention",
    });
  }
  if (data.leads.length > 0 && metrics.sales === 0) {
    insights.push({
      id: "pipeline",
      title: "Seu funil tem oportunidades abertas",
      description: "Retome os leads em negociação e proposta antes de buscar novos contatos.",
      section: "leads",
      tone: "opportunity",
    });
  }
  if (metrics.openTasks > 0 && metrics.overdueTasks === 0) {
    insights.push({
      id: "tasks",
      title: `${metrics.openTasks} ${metrics.openTasks === 1 ? "tarefa pede" : "tarefas pedem"} atenção`,
      description: "Priorize as tarefas de alta prioridade para manter os projetos andando.",
      section: "tarefas",
      tone: "opportunity",
    });
  }
  if (metrics.balance >= 0 && (metrics.revenue > 0 || metrics.expenses > 0)) {
    insights.push({
      id: "balance",
      title: "Caixa positivo neste momento",
      description: "O resultado considera todas as receitas e despesas cadastradas.",
      section: "financeiro",
      tone: "positive",
    });
  }
  if (insights.length === 0) {
    insights.push({
      id: "start",
      title: "Comece pelo primeiro cadastro",
      description: "Adicione leads, tarefas e lançamentos para receber uma leitura mais útil do negócio.",
      section: "leads",
      tone: "opportunity",
    });
  }
  return insights.slice(0, 4);
}
