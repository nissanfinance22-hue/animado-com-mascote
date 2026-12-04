import { useEffect, useState } from "react";
import { ArrowRight, BrainCircuit, CheckCircle2, CircleAlert, Download, Lightbulb, Plus, RotateCcw, Save, Upload } from "lucide-react";
import { RecordDialog, type Field } from "@/components/yuyu/crud";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { getDashboardMetrics, getInsights, type AdminSection } from "@/lib/dashboard";
import { brl, getData, newId, replaceAll, resetDemo, SEED, STAGES, update, useData, type AppData, type Lead, type Settings } from "@/lib/store";

export function DashboardPanel({ onNavigate }: { onNavigate: (section: AdminSection) => void }) {
  const data = useData();
  const metrics = getDashboardMetrics(data);
  const insights = getInsights(data);
  const cards = [
    { label: "Saldo geral", value: brl(metrics.balance), detail: `${brl(metrics.revenue)} em receitas`, section: "financeiro" as const },
    { label: "Funil aberto", value: brl(metrics.pipeline), detail: `${data.leads.length} leads cadastrados`, section: "leads" as const },
    { label: "Conversão", value: `${metrics.conversion}%`, detail: `${brl(metrics.sales)} em vendas`, section: "leads" as const },
    { label: "Tarefas abertas", value: String(metrics.openTasks), detail: metrics.overdueTasks ? `${metrics.overdueTasks} atrasada(s)` : "Nenhuma atrasada", section: "tarefas" as const },
  ];
  const maxStage = Math.max(1, ...STAGES.map((stage) => data.leads.filter((lead) => lead.stage === stage.key).length));
  return (
    <div className="space-y-6">
      <section className="relative overflow-hidden rounded-3xl bg-side p-6 text-sidebar-foreground shadow-soft sm:p-8">
        <div className="relative max-w-2xl">
          <span className="inline-flex items-center gap-2 rounded-full bg-sidebar-accent px-3 py-1 text-xs font-bold text-accent"><BrainCircuit className="size-4" /> Leitura automática dos seus dados</span>
          <h2 className="mt-4 font-display text-3xl font-bold">Olá! Aqui está o pulso da YUYU.</h2>
          <p className="mt-2 text-sm text-sidebar-foreground/75">Os números e sugestões mudam junto com seus cadastros, sem achismos.</p>
        </div>
      </section>

      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        {cards.map((card) => (
          <button key={card.label} type="button" onClick={() => onNavigate(card.section)} className="rounded-3xl bg-card p-4 text-left shadow-soft transition hover:-translate-y-0.5 sm:p-5">
            <span className="text-xs font-bold text-muted-foreground sm:text-sm">{card.label}</span>
            <strong className="mt-2 block font-display text-xl sm:text-2xl">{card.value}</strong>
            <span className="mt-1 block text-[11px] text-muted-foreground sm:text-xs">{card.detail}</span>
          </button>
        ))}
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.2fr_0.8fr]">
        <section className="rounded-3xl bg-card p-5 shadow-soft sm:p-6">
          <div className="flex items-center gap-2"><Lightbulb className="size-5 text-primary" /><h2 className="text-xl font-bold">Próximas melhores ações</h2></div>
          <div className="mt-4 grid gap-3">
            {insights.map((insight) => (
              <button key={insight.id} type="button" onClick={() => onNavigate(insight.section)} className="group flex items-start gap-3 rounded-2xl bg-muted/60 p-4 text-left">
                {insight.tone === "positive" ? <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-success" /> : <CircleAlert className={`mt-0.5 size-5 shrink-0 ${insight.tone === "attention" ? "text-destructive" : "text-primary"}`} />}
                <span className="min-w-0 flex-1"><strong className="block text-sm">{insight.title}</strong><span className="mt-1 block text-xs text-muted-foreground">{insight.description}</span></span>
                <ArrowRight className="mt-1 size-4 shrink-0 text-muted-foreground transition group-hover:translate-x-1" />
              </button>
            ))}
          </div>
        </section>

        <section className="rounded-3xl bg-card p-5 shadow-soft sm:p-6">
          <h2 className="text-xl font-bold">Saúde do funil</h2>
          <div className="mt-5 space-y-4">
            {STAGES.map((stage) => {
              const count = data.leads.filter((lead) => lead.stage === stage.key).length;
              return (
                <button key={stage.key} type="button" onClick={() => onNavigate("leads")} className="block w-full text-left">
                  <span className="mb-1.5 flex justify-between gap-2 text-xs font-bold"><span>{stage.label}</span><span>{count}</span></span>
                  <span className="block h-2 overflow-hidden rounded-full bg-muted"><span className="block h-full rounded-full bg-primary transition-all" style={{ width: `${(count / maxStage) * 100}%` }} /></span>
                </button>
              );
            })}
          </div>
          <div className="mt-6 rounded-2xl bg-secondary p-4 text-sm"><strong>{metrics.publishedContents}</strong> de {data.contents.length} conteúdos publicados. <button type="button" className="font-bold text-primary" onClick={() => onNavigate("marketing")}>Abrir marketing →</button></div>
        </section>
      </div>
    </div>
  );
}

const leadFields: Field<Lead>[] = [
  { key: "name", label: "Nome" }, { key: "company", label: "Empresa" }, { key: "service", label: "Serviço" },
  { key: "stage", label: "Etapa", type: "select", options: STAGES.map((stage) => stage.key) },
  { key: "whatsapp", label: "WhatsApp" }, { key: "value", label: "Valor estimado", type: "number" },
  { key: "notes", label: "Observações", type: "textarea" },
];

export function LeadsPanel() {
  const { leads } = useData();
  const [editing, setEditing] = useState<Lead | null>(null);
  const [draggedId, setDraggedId] = useState<string | null>(null);
  const move = (id: string, stage: Lead["stage"]) => update("leads", leads.map((lead) => lead.id === id ? { ...lead, stage } : lead));
  const save = () => {
    if (!editing) return;
    const exists = leads.some((lead) => lead.id === editing.id);
    update("leads", exists ? leads.map((lead) => lead.id === editing.id ? editing : lead) : [...leads, editing]);
    setEditing(null);
  };
  return (
    <section>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div><h2 className="text-2xl font-bold">Funil comercial</h2><p className="text-sm text-muted-foreground">Arraste os cartões ou escolha a etapa em cada lead.</p></div>
        <Button className="rounded-full" onClick={() => setEditing({ id: newId(), name: "", company: "", whatsapp: "", service: "", value: 0, notes: "", stage: "novo" })}><Plus /> Novo lead</Button>
      </div>
      <div className="grid gap-4 overflow-x-auto pb-3 md:grid-cols-3 xl:grid-cols-5">
        {STAGES.map((stage) => {
          const stageLeads = leads.filter((lead) => lead.stage === stage.key);
          return (
            <div key={stage.key} onDragOver={(event) => event.preventDefault()} onDrop={() => { if (draggedId) move(draggedId, stage.key); setDraggedId(null); }} className="min-w-64 rounded-3xl bg-muted/60 p-3 md:min-w-0">
              <div className="mb-3 flex items-center justify-between px-1"><h3 className="text-sm font-bold">{stage.label}</h3><span className="rounded-full bg-card px-2 py-0.5 text-xs font-bold">{stageLeads.length}</span></div>
              <div className="grid min-h-24 content-start gap-3">
                {stageLeads.map((lead) => (
                  <article key={lead.id} draggable onDragStart={() => setDraggedId(lead.id)} onDragEnd={() => setDraggedId(null)} className="cursor-grab rounded-2xl bg-card p-4 shadow-soft active:cursor-grabbing">
                    <button type="button" onClick={() => setEditing({ ...lead })} className="w-full text-left"><strong className="block truncate">{lead.name || "Lead sem nome"}</strong><span className="block truncate text-xs text-muted-foreground">{lead.company || lead.service || "Sem empresa"}</span></button>
                    <div className="mt-3 font-display text-lg font-bold text-primary">{brl(lead.value)}</div>
                    {lead.service && <p className="mt-1 truncate text-xs text-muted-foreground">{lead.service}</p>}
                    <select aria-label={`Etapa de ${lead.name}`} value={lead.stage} onChange={(event) => move(lead.id, event.target.value as Lead["stage"])} className="mt-3 h-8 w-full rounded-lg border border-input bg-background px-2 text-xs">
                      {STAGES.map((option) => <option key={option.key} value={option.key}>{option.label}</option>)}
                    </select>
                    <button type="button" onClick={() => update("leads", leads.filter((item) => item.id !== lead.id))} className="mt-2 text-xs font-bold text-destructive">Excluir lead</button>
                  </article>
                ))}
                {stageLeads.length === 0 && <p className="rounded-2xl border border-dashed p-4 text-center text-xs text-muted-foreground">Solte um lead aqui</p>}
              </div>
            </div>
          );
        })}
      </div>
      <RecordDialog title="Cliente ou lead" editing={editing} fields={leadFields} onChange={setEditing} onClose={() => setEditing(null)} onSave={save} />
    </section>
  );
}

function isAppData(value: unknown): value is AppData {
  if (!value || typeof value !== "object") return false;
  const data = value as Partial<AppData>;
  return Array.isArray(data.games) && Array.isArray(data.leads) && Array.isArray(data.contents) && Array.isArray(data.members) && Array.isArray(data.tasks) && Array.isArray(data.events) && Array.isArray(data.finance) && Array.isArray(data.communities) && !!data.settings && typeof data.settings === "object";
}

export function SettingsPanel() {
  const { settings } = useData();
  const [form, setForm] = useState<Settings>({ ...settings });
  const [message, setMessage] = useState("");
  useEffect(() => setForm({ ...settings }), [settings]);
  const set = (key: keyof Settings, value: string) => setForm((current) => ({ ...current, [key]: value }));
  const save = () => { update("settings", form); setMessage("Configurações salvas neste navegador."); };
  const exportBackup = () => {
    const blob = new Blob([JSON.stringify(getData(), null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `yuyu-playhub-backup-${new Date().toISOString().slice(0, 10)}.json`;
    anchor.click();
    URL.revokeObjectURL(url);
    setMessage("Backup exportado com sucesso.");
  };
  const importBackup = async (file: File | undefined) => {
    if (!file) return;
    try {
      const parsed: unknown = JSON.parse(await file.text());
      if (!isAppData(parsed)) throw new Error("invalid");
      replaceAll(parsed);
      setForm({ ...parsed.settings });
      setMessage("Backup importado. Todos os módulos foram atualizados.");
    } catch { setMessage("Não foi possível importar: escolha um backup válido da YUYU PLAYHUB."); }
  };
  return (
    <div className="grid gap-6 xl:grid-cols-2">
      <section className="rounded-3xl bg-card p-5 shadow-soft sm:p-6">
        <h2 className="text-xl font-bold">Identidade e atendimento</h2>
        <p className="mt-1 text-sm text-muted-foreground">Essas informações aparecem no portal e nos links de contato.</p>
        <div className="mt-5 grid gap-4">
          <div className="grid gap-1"><Label htmlFor="company">Nome da empresa</Label><Input id="company" value={form.company} onChange={(event) => set("company", event.target.value)} /></div>
          <div className="grid gap-1"><Label htmlFor="slogan">Slogan</Label><Input id="slogan" value={form.slogan} onChange={(event) => set("slogan", event.target.value)} /></div>
          <div className="grid gap-1"><Label htmlFor="whatsapp">WhatsApp comercial ou convite de grupo</Label><Input id="whatsapp" inputMode="text" placeholder="Número com DDD ou link do grupo" value={form.whatsapp} onChange={(event) => set("whatsapp", event.target.value)} /></div>
          <div className="grid gap-1"><Label htmlFor="email">E-mail</Label><Input id="email" type="email" value={form.email} onChange={(event) => set("email", event.target.value)} /></div>
          <Button className="rounded-full" onClick={save}><Save /> Salvar configurações</Button>
        </div>
      </section>
      <section className="rounded-3xl bg-card p-5 shadow-soft sm:p-6">
        <h2 className="text-xl font-bold">Backup dos dados</h2>
        <p className="mt-1 text-sm text-muted-foreground">Baixe uma cópia para guardar ou transferir os cadastros para outro navegador.</p>
        <div className="mt-5 grid gap-3">
          <Button variant="secondary" className="justify-start rounded-2xl" onClick={exportBackup}><Download /> Exportar backup completo</Button>
          <label className="flex cursor-pointer items-center justify-center gap-2 rounded-2xl border border-dashed p-5 text-sm font-bold hover:bg-muted"><Upload className="size-4" /> Importar arquivo de backup<input type="file" accept="application/json,.json" className="sr-only" onChange={(event) => void importBackup(event.target.files?.[0])} /></label>
          <div className="rounded-2xl bg-muted/60 p-4"><strong className="text-sm">Recomeçar com os exemplos</strong><p className="mt-1 text-xs text-muted-foreground">Isso substitui todos os cadastros atuais. Exporte um backup antes.</p><Button variant="ghost" className="mt-2 px-0 text-destructive" onClick={() => { if (window.confirm("Substituir todos os dados atuais pelos exemplos iniciais?")) { resetDemo(); setForm({ ...SEED.settings }); setMessage("Dados de exemplo restaurados."); } }}><RotateCcw /> Restaurar exemplos</Button></div>
        </div>
        {message && <p role="status" className="mt-4 rounded-2xl bg-secondary p-3 text-sm">{message}</p>}
      </section>
    </div>
  );
}


