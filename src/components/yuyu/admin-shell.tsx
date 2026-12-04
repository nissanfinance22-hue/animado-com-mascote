import type { ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { BarChart3, CalendarDays, CheckSquare, DollarSign, Gamepad2, LayoutDashboard, Megaphone, Settings, Users, UsersRound, WalletCards } from "lucide-react";
import { Logo, ThemeToggle } from "@/components/yuyu/brand";
import type { AdminSection } from "@/lib/dashboard";

export const ADMIN_NAV: { key: AdminSection; label: string; shortLabel: string; icon: typeof LayoutDashboard }[] = [
  { key: "dashboard", label: "Dashboard inteligente", shortLabel: "Painel", icon: LayoutDashboard },
  { key: "projetos", label: "Projetos e jogos", shortLabel: "Jogos", icon: Gamepad2 },
  { key: "leads", label: "Clientes e leads", shortLabel: "Leads", icon: WalletCards },
  { key: "marketing", label: "Marketing e conteúdo", shortLabel: "Marketing", icon: Megaphone },
  { key: "equipe", label: "Equipe", shortLabel: "Equipe", icon: Users },
  { key: "tarefas", label: "Tarefas", shortLabel: "Tarefas", icon: CheckSquare },
  { key: "calendario", label: "Calendário", shortLabel: "Agenda", icon: CalendarDays },
  { key: "financeiro", label: "Financeiro", shortLabel: "Finanças", icon: DollarSign },
  { key: "comunidades", label: "Comunidades", shortLabel: "Social", icon: UsersRound },
  { key: "configuracoes", label: "Configurações e backup", shortLabel: "Ajustes", icon: Settings },
];

export function AdminShell({ active, onChange, children }: { active: AdminSection; onChange: (section: AdminSection) => void; children: ReactNode }) {
  const current = ADMIN_NAV.find((item) => item.key === active) ?? ADMIN_NAV[0]!;
  return (
    <div className="min-h-screen bg-background lg:grid lg:grid-cols-[17rem_minmax(0,1fr)]">
      <aside className="sticky top-0 hidden h-screen flex-col bg-side p-5 text-sidebar-foreground lg:flex">
        <Link to="/" aria-label="Voltar ao site da YUYU PLAYHUB"><Logo /></Link>
        <div className="mt-8 flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-accent"><BarChart3 className="size-4" /> Command Center</div>
        <nav aria-label="Módulos administrativos" className="mt-5 grid flex-1 content-start gap-1 overflow-y-auto">
          {ADMIN_NAV.map((item) => {
            const Icon = item.icon;
            return (
              <button key={item.key} type="button" onClick={() => onChange(item.key)} aria-current={active === item.key ? "page" : undefined}
                className={`flex items-center gap-3 rounded-2xl px-3 py-2.5 text-left text-sm font-bold transition ${active === item.key ? "bg-sidebar-accent text-sidebar-accent-foreground" : "text-sidebar-foreground/75 hover:bg-sidebar-accent/60 hover:text-sidebar-foreground"}`}>
                <Icon className="size-4 shrink-0" /> {item.label}
              </button>
            );
          })}
        </nav>
        <Link to="/" className="mt-4 text-center text-xs font-bold text-sidebar-foreground/70 hover:text-sidebar-foreground">← Ver portal público</Link>
      </aside>

      <div className="min-w-0">
        <header className="sticky top-0 z-30 border-b border-border/60 bg-background/90 backdrop-blur-md">
          <div className="flex items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
            <div className="lg:hidden"><Logo /></div>
            <div className="hidden lg:block">
              <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">YUYU Command Center</p>
              <h1 className="font-display text-xl font-bold">{current.label}</h1>
            </div>
            <div className="flex items-center gap-2"><ThemeToggle /><Link to="/" className="hidden rounded-full bg-brand px-4 py-2 text-sm font-bold text-primary-foreground sm:block">Ver site</Link></div>
          </div>
        </header>
        <main className="mx-auto max-w-7xl px-4 pb-28 pt-6 sm:px-6 lg:px-8 lg:pb-10">{children}</main>
      </div>

      <nav aria-label="Módulos administrativos móveis" className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-card/95 px-2 py-2 shadow-soft backdrop-blur-lg lg:hidden">
        <div className="flex gap-1 overflow-x-auto">
          {ADMIN_NAV.map((item) => {
            const Icon = item.icon;
            return (
              <button key={item.key} type="button" onClick={() => onChange(item.key)} aria-current={active === item.key ? "page" : undefined}
                className={`flex min-w-[4.6rem] flex-1 flex-col items-center gap-1 rounded-xl px-2 py-1.5 text-[10px] font-bold ${active === item.key ? "bg-secondary text-secondary-foreground" : "text-muted-foreground"}`}>
                <Icon className="size-4" /> {item.shortLabel}
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
