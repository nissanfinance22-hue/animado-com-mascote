import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { AdminShell } from "@/components/yuyu/admin-shell";
import { DashboardPanel, LeadsPanel, SettingsPanel } from "@/components/yuyu/admin-panels";
import { CrudSection } from "@/components/yuyu/crud";
import type { AdminSection } from "@/lib/dashboard";
import { brl, orSoon, SECTORS, update, useData, type CalEvent, type Community, type Content, type FinanceItem, type Game, type Member, type Task } from "@/lib/store";

export const Route = createFileRoute("/admin")({
  head: () => ({
    meta: [
      { title: "Command Center — YUYU PLAYHUB" },
      { name: "description", content: "Dashboard inteligente, funil comercial, projetos, equipe e finanças da YUYU PLAYHUB." },
      { property: "og:title", content: "Command Center — YUYU PLAYHUB" },
      { property: "og:description", content: "Gestão integrada dos universos e do negócio YUYU PLAYHUB." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Admin,
});

function Admin() {
  const data = useData();
  const [section, setSection] = useState<AdminSection>("dashboard");
  const navigate = (next: AdminSection) => { setSection(next); window.scrollTo({ top: 0, behavior: "smooth" }); };
  const revenue = data.finance.filter((item) => item.type === "Receita").reduce((sum, item) => sum + item.value, 0);
  const expenses = data.finance.filter((item) => item.type === "Despesa").reduce((sum, item) => sum + item.value, 0);

  return (
    <AdminShell active={section} onChange={navigate}>
      {section === "dashboard" && <DashboardPanel onNavigate={navigate} />}
      {section === "projetos" && (
        <CrudSection<Game> title="Projetos (jogos)" items={data.games} onChange={(value) => update("games", value)}
          empty={{ id: "", slug: "novo-jogo", name: "Novo jogo", tagline: "", description: "", status: "Em breve", release: "", download: "", play: "", community: "", trailer: "", cover: 1, emoji: "🎮" }}
          fields={[{ key: "name", label: "Nome" }, { key: "status", label: "Status", type: "select", options: ["Lançado", "Em desenvolvimento", "Beta", "Em breve"] }, { key: "release", label: "Lançamento" }, { key: "slug", label: "Endereço" }, { key: "tagline", label: "Frase" }, { key: "description", label: "Descrição", type: "textarea" }, { key: "download", type: "url", label: "Link de download" }, { key: "play", type: "url", label: "Link jogar" }, { key: "community", type: "url", label: "Link comunidade" }, { key: "trailer", label: "Link do trailer (embed)" }, { key: "emoji", label: "Emoji da capa" }]} />
      )}
      {section === "leads" && <LeadsPanel />}
      {section === "marketing" && (
        <CrudSection<Content> title="Marketing e conteúdo" items={data.contents} onChange={(value) => update("contents", value)}
          empty={{ id: "", title: "", platform: "YouTube", date: "", owner: "", status: "Pendente" }}
          fields={[{ key: "title", label: "Conteúdo" }, { key: "platform", label: "Plataforma", type: "select", options: ["YouTube", "TikTok", "Instagram"] }, { key: "date", label: "Data", type: "date" }, { key: "owner", label: "Responsável" }, { key: "status", label: "Status", type: "select", options: ["Pendente", "Em produção", "Publicado"] }]} />
      )}
      {section === "equipe" && (
        <CrudSection<Member> title="Equipe" items={data.members} onChange={(value) => update("members", value)}
          empty={{ id: "", name: "", sector: "Diretoria", role: "" }}
          fields={[{ key: "name", label: "Nome" }, { key: "sector", label: "Setor", type: "select", options: SECTORS }, { key: "role", label: "Função" }]} />
      )}
      {section === "tarefas" && (
        <CrudSection<Task> title="Tarefas" items={data.tasks} onChange={(value) => update("tasks", value)}
          empty={{ id: "", title: "", sector: SECTORS[0]!, owner: "", priority: "Média", due: "", status: "Pendente" }}
          fields={[{ key: "title", label: "Tarefa" }, { key: "sector", label: "Setor", type: "select", options: SECTORS }, { key: "owner", label: "Responsável" }, { key: "due", label: "Prazo", type: "date" }, { key: "priority", label: "Prioridade", type: "select", options: ["Alta", "Média", "Baixa"] }, { key: "status", label: "Status", type: "select", options: ["Pendente", "Em andamento", "Concluída"] }]} />
      )}
      {section === "calendario" && (
        <CrudSection<CalEvent> title="Calendário" items={[...data.events].sort((a, b) => a.date.localeCompare(b.date))} onChange={(value) => update("events", value)}
          empty={{ id: "", title: "", date: "", type: "Reunião" }}
          fields={[{ key: "title", label: "Evento" }, { key: "date", label: "Data", type: "date" }, { key: "type", label: "Tipo", type: "select", options: ["Reunião", "Lançamento", "Conteúdo", "Financeiro"] }]}
          render={(event) => <><div className="font-semibold">{event.title}</div><div className="text-xs text-muted-foreground">{event.type} · {orSoon(event.date)}</div></>} />
      )}
      {section === "financeiro" && (
        <div className="space-y-5">
          <div className="grid grid-cols-3 gap-3">
            {[["Receitas", brl(revenue)], ["Despesas", brl(expenses)], ["Saldo", brl(revenue - expenses)]].map(([label, value]) => (
              <div key={label} className="rounded-3xl bg-card p-4 shadow-soft sm:p-5"><span className="text-xs text-muted-foreground sm:text-sm">{label}</span><strong className="mt-1 block font-display text-sm sm:text-2xl">{value}</strong></div>
            ))}
          </div>
          <CrudSection<FinanceItem> title="Financeiro" items={data.finance} onChange={(value) => update("finance", value)}
            empty={{ id: "", description: "", type: "Receita", value: 0, date: "" }}
            fields={[{ key: "description", label: "Descrição" }, { key: "type", label: "Tipo", type: "select", options: ["Receita", "Despesa"] }, { key: "value", label: "Valor", type: "number" }, { key: "date", label: "Data", type: "date" }]}
            render={(item) => <><div className="font-semibold">{item.description}</div><div className="text-xs text-muted-foreground">{item.type} · {brl(item.value)} · {orSoon(item.date)}</div></>} />
        </div>
      )}
      {section === "comunidades" && (
        <CrudSection<Community> title="Comunidades" items={data.communities} onChange={(value) => update("communities", value)}
          empty={{ id: "", name: "", url: "", members: "" }}
          fields={[{ key: "name", label: "Nome" }, { key: "url", label: "Link", type: "url" }, { key: "members", label: "Membros ou chamada" }]}
          render={(community) => <><div className="font-semibold">{community.name}</div><div className="truncate text-xs text-muted-foreground">{community.url || "Link em breve"} · {community.members || "Sem informação"}</div></>} />
      )}
      {section === "configuracoes" && <SettingsPanel />}
    </AdminShell>
  );
}
