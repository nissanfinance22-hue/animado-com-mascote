import { createFileRoute } from "@tanstack/react-router";
import { CrudSection } from "@/components/yuyu/crud";
import { PublicHeader } from "@/components/yuyu/public-shell";
import { brl, SECTORS, STAGES, update, useData, type Game, type Lead, type Task } from "@/lib/store";

export const Route = createFileRoute("/admin")({
  head: () => ({
    meta: [
      { title: "YUYU Command Center" },
      { name: "description", content: "Central administrativa da YUYU PLAYHUB." },
      { property: "og:title", content: "YUYU Command Center" },
      { property: "og:description", content: "Central administrativa da YUYU PLAYHUB." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Admin,
});

function Admin() {
  const d = useData();
  const receita = d.finance.filter((f) => f.type === "Receita").reduce((a, f) => a + f.value, 0);
  const stats = [["Jogos", d.games.length], ["Leads", d.leads.length], ["Tarefas", d.tasks.length], ["Receita", brl(receita)]];
  return (
    <div className="min-h-screen bg-background">
      <PublicHeader />
      <main className="mx-auto max-w-6xl space-y-6 px-4 py-8">
        <h1 className="text-3xl font-bold">YUYU Command Center</h1>
        <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
          {stats.map(([l, v]) => (
            <div key={String(l)} className="rounded-3xl bg-card p-5 shadow-soft">
              <div className="text-sm text-muted-foreground">{l}</div>
              <div className="font-display text-2xl font-bold">{v}</div>
            </div>
          ))}
        </div>
        <CrudSection<Game> title="Projetos (jogos)" items={d.games} onChange={(v) => update("games", v)}
          empty={{ id: "", slug: "novo-jogo", name: "Novo jogo", tagline: "", description: "", status: "Em breve", release: "", download: "", play: "", community: "", trailer: "", cover: 1, emoji: "🎮" }}
          fields={[{ key: "name", label: "Nome" }, { key: "status", label: "Status", type: "select", options: ["Lançado", "Em desenvolvimento", "Beta", "Em breve"] }, { key: "release", label: "Lançamento" }, { key: "slug", label: "Endereço" }, { key: "tagline", label: "Frase" }, { key: "description", label: "Descrição", type: "textarea" }, { key: "download", label: "Link de download" }, { key: "play", label: "Link jogar" }, { key: "community", label: "Link comunidade" }, { key: "trailer", label: "Link do trailer (embed)" }, { key: "emoji", label: "Emoji da capa" }]} />
        <CrudSection<Lead> title="Clientes e leads" items={d.leads} onChange={(v) => update("leads", v)}
          empty={{ id: "", name: "", company: "", whatsapp: "", service: "", value: 0, notes: "", stage: "novo" }}
          fields={[{ key: "name", label: "Nome" }, { key: "company", label: "Empresa" }, { key: "service", label: "Serviço" }, { key: "stage", label: "Etapa", type: "select", options: STAGES.map((s) => s.key) }, { key: "whatsapp", label: "WhatsApp" }, { key: "value", label: "Valor estimado", type: "number" }, { key: "notes", label: "Observações", type: "textarea" }]} />
        <CrudSection<Task> title="Tarefas" items={d.tasks} onChange={(v) => update("tasks", v)}
          empty={{ id: "", title: "", sector: SECTORS[0]!, owner: "", priority: "Média", due: "", status: "Pendente" }}
          fields={[{ key: "title", label: "Tarefa" }, { key: "sector", label: "Setor", type: "select", options: SECTORS }, { key: "owner", label: "Responsável" }, { key: "due", label: "Prazo", type: "date" }, { key: "priority", label: "Prioridade", type: "select", options: ["Alta", "Média", "Baixa"] }, { key: "status", label: "Status", type: "select", options: ["Pendente", "Em andamento", "Concluída"] }]} />
      </main>
    </div>
  );
}
