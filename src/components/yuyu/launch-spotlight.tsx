import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight, CalendarDays, Sparkles } from "lucide-react";
import { getGameArt, MASCOT_URL, Stars, StatusBadge } from "@/components/yuyu/brand";
import { Button } from "@/components/ui/button";
import { getSpotlightGames } from "@/lib/dashboard";
import { orSoon, type Game } from "@/lib/store";

export function LaunchSpotlight({ games }: { games: Game[] }) {
  const spotlight = getSpotlightGames(games);
  const [activeIndex, setActiveIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const active = spotlight[activeIndex] ?? spotlight[0];

  useEffect(() => {
    if (paused || spotlight.length < 2 || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = window.setInterval(() => setActiveIndex((index) => (index + 1) % spotlight.length), 6500);
    return () => window.clearInterval(timer);
  }, [paused, spotlight.length]);

  if (!active) return null;
  const art = getGameArt(active.slug);
  const go = (index: number) => setActiveIndex((index + spotlight.length) % spotlight.length);

  return (
    <section
      aria-roledescription="carrossel"
      aria-label="Destaques de lançamento"
      className="relative overflow-hidden bg-side text-sidebar-foreground"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={() => setPaused(false)}
    >
      <Stars />
      <div className="relative mx-auto max-w-7xl px-4 py-6 sm:px-6 md:py-10">
        <div className="mb-5 flex items-center justify-between gap-3">
          <div>
            <span className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-[0.18em] text-accent"><Sparkles className="size-4" /> Universo em destaque</span>
            <h1 className="mt-1 font-display text-2xl font-bold sm:text-3xl">Sua próxima aventura começa aqui</h1>
          </div>
          <span className="hidden rounded-full border border-sidebar-border px-3 py-1 font-display text-sm sm:block">{String(activeIndex + 1).padStart(2, "0")} / {String(spotlight.length).padStart(2, "0")}</span>
        </div>

        <article key={active.id} className="grid overflow-hidden rounded-[2rem] border border-sidebar-border bg-card text-card-foreground shadow-soft lg:grid-cols-[0.9fr_1.3fr]">
          <div className="relative order-2 flex flex-col justify-center p-6 sm:p-9 lg:order-1 lg:p-12">
            <div className="flex flex-wrap items-center gap-2">
              <StatusBadge status={active.status} />
              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-muted-foreground"><CalendarDays className="size-3.5" /> {orSoon(active.release)}</span>
            </div>
            <h2 className="mt-5 font-display text-4xl font-bold leading-[1.05] sm:text-5xl">{active.name}</h2>
            <p className="mt-4 max-w-md text-base text-muted-foreground sm:text-lg">{active.tagline}</p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link to="/jogos/$slug" params={{ slug: active.slug }}>
                <Button size="lg" className="rounded-full bg-brand px-6">Conhecer o jogo <ArrowRight /></Button>
              </Link>
              <a href="#contato"><Button size="lg" variant="secondary" className="rounded-full">Pedir orçamento</Button></a>
            </div>
            <img src={MASCOT_URL} alt="" className="animate-floaty pointer-events-none absolute -bottom-4 right-2 hidden w-24 opacity-90 xl:block" />
          </div>
          <div className="relative order-1 min-h-64 overflow-hidden bg-muted sm:min-h-80 lg:order-2 lg:min-h-[30rem]">
            {art && <img key={art.url} src={art.url} alt={`Banner de ${active.name}`} className="absolute inset-0 size-full object-cover" style={{ objectPosition: art.position }} />}
            <span className="absolute right-4 top-4 rounded-full bg-background/85 px-3 py-1 text-xs font-extrabold text-foreground backdrop-blur">Destaque {activeIndex + 1}</span>
          </div>
        </article>

        <div className="mt-5 flex items-center justify-between gap-4">
          <div className="flex min-w-0 flex-1 gap-2 overflow-x-auto pb-1">
            {spotlight.map((game, index) => (
              <button
                key={game.id}
                type="button"
                aria-label={`Mostrar ${game.name}`}
                aria-current={index === activeIndex ? "true" : undefined}
                onClick={() => go(index)}
                className={`min-w-0 flex-1 rounded-2xl border px-3 py-2 text-left transition sm:px-4 ${index === activeIndex ? "border-accent bg-card text-card-foreground" : "border-sidebar-border bg-sidebar/40 text-sidebar-foreground hover:bg-sidebar-accent"}`}
              >
                <span className="block text-[10px] font-extrabold uppercase tracking-wider opacity-70">0{index + 1}</span>
                <span className="block truncate text-xs font-bold sm:text-sm">{game.name}</span>
              </button>
            ))}
          </div>
          <div className="flex shrink-0 gap-2">
            <Button type="button" size="icon" variant="secondary" className="rounded-full" aria-label="Destaque anterior" onClick={() => go(activeIndex - 1)}><ArrowLeft /></Button>
            <Button type="button" size="icon" variant="secondary" className="rounded-full" aria-label="Próximo destaque" onClick={() => go(activeIndex + 1)}><ArrowRight /></Button>
          </div>
        </div>
      </div>
    </section>
  );
}
