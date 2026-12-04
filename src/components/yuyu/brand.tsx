import { useEffect, useState } from "react";
import { Moon, Sun } from "lucide-react";
import mascot from "@/assets/yuyu_rocket_mascot.gif.asset.json";
import powerRangerArt from "@/assets/power-ranger-idle-cover.png.asset.json";
import lineageArt from "@/assets/lineage-ii-preludio-cover.png.asset.json";
import patoWingsArt from "@/assets/pato-wings-cover.png.asset.json";
import pokeEmeraldArt from "@/assets/poke-emerald-saga-cover.png.asset.json";
import type { Game } from "@/lib/store";

export const MASCOT_URL = mascot.url;

const GAME_ART: Record<string, { url: string; position?: string }> = {
  "power-ranger-idle": { url: powerRangerArt.url, position: "center 30%" },
  "lineage-ii-preludio": { url: lineageArt.url, position: "center 28%" },
  "pato-wings": { url: patoWingsArt.url, position: "center" },
  "poke-emerald-saga": { url: pokeEmeraldArt.url, position: "center" },
};

export function getGameArt(slug: string) {
  return GAME_ART[slug];
}

export function Logo({ className = "" }: { className?: string }) {
  return (
    <div className={`flex items-center gap-2 ${className}`}>
      <img src={mascot.url} alt="Mascote foguete YUYU" className="size-10 object-contain" />
      <div className="font-display leading-none">
        <div className="text-lg font-bold tracking-wide">YUYU</div>
        <div className="text-xs font-semibold tracking-[0.2em] opacity-80">PLAYHUB</div>
      </div>
    </div>
  );
}

export function Stars() {
  const pos = [[8, 12], [22, 70], [40, 20], [60, 80], [75, 15], [88, 55], [50, 45], [15, 40]];
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      {pos.map(([l, t], i) => (
        <span key={i} className="animate-twinkle absolute text-accent" style={{ left: `${l}%`, top: `${t}%`, animationDelay: `${i * 0.3}s` }}>✦</span>
      ))}
    </div>
  );
}

export function ThemeToggle() {
  const [dark, setDark] = useState(false);
  useEffect(() => { setDark(document.documentElement.classList.contains("dark")); }, []);
  const toggle = () => {
    const next = !dark;
    setDark(next);
    document.documentElement.classList.toggle("dark", next);
    localStorage.setItem("yuyu-theme", next ? "dark" : "light");
  };
  return (
    <button onClick={toggle} aria-label="Alternar modo claro e escuro" className="grid size-10 shrink-0 place-items-center rounded-full bg-card text-foreground shadow-soft transition hover:scale-105">
      {dark ? <Sun className="size-5" /> : <Moon className="size-5" />}
    </button>
  );
}

export function GameCover({ game, className = "" }: { game: Game; className?: string }) {
  const art = getGameArt(game.slug);
  return (
    <div className={`relative grid place-items-center overflow-hidden ${className}`} style={{ backgroundImage: `var(--cover-${game.cover})` }}>
      {art ? (
        <img src={art.url} alt={`Arte de ${game.name}`} className="size-full object-cover transition-transform duration-500 group-hover:scale-105" style={{ objectPosition: art.position }} loading="lazy" />
      ) : (
        <>
          <span className="absolute left-4 top-3 text-xl text-primary-foreground/70">✦</span>
          <span className="absolute bottom-5 right-6 text-primary-foreground/60">✦</span>
          <span className="text-7xl drop-shadow-lg transition-transform duration-500 group-hover:scale-110">{game.emoji}</span>
        </>
      )}
    </div>
  );
}

export function StatusBadge({ status }: { status: string }) {
  const tone = status === "Lançado" || status === "Publicado" || status === "Concluída"
    ? "bg-success/20 text-success"
    : status === "Em breve" || status === "Pendente" ? "bg-accent/40 text-accent-foreground" : "bg-secondary text-secondary-foreground";
  return <span className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-bold ${tone}`}>{status}</span>;
}
