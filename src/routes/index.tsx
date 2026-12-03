import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { ArrowRight, Rocket } from "lucide-react";
import { GameCover, MASCOT_URL, Stars, StatusBadge } from "@/components/yuyu/brand";
import { PublicFooter, PublicHeader, WhatsFab } from "@/components/yuyu/public-shell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { orSoon, SERVICES, useData, waLink } from "@/lib/store";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "YUYU PLAYHUB — Jogos, softwares e soluções digitais" },
      { name: "description", content: "Pequenas ideias. Grandes universos. Conheça os jogos e softwares da YUYU PLAYHUB." },
      { property: "og:title", content: "YUYU PLAYHUB" },
      { property: "og:description", content: "Pequenas ideias. Grandes universos." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Home,
});

function Home() {
  const { games, settings, communities, contents } = useData();
  const featured = games.find((g) => g.status === "Lançado") ?? games[0];
  const upcoming = games.filter((g) => g.status !== "Lançado");
  const [form, setForm] = useState({ name: "", service: SERVICES[0]!.name, message: "" });

  return (
    <div className="min-h-screen bg-background">
      <PublicHeader />
      <section className="relative overflow-hidden bg-hero">
        <Stars />
        <div className="relative mx-auto grid max-w-6xl items-center gap-8 px-4 py-14 md:grid-cols-2 md:py-20">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full bg-card/70 px-3 py-1 text-xs font-bold text-primary"><Rocket className="size-3.5" /> Estúdio de jogos e software</span>
            <h1 className="mt-4 text-5xl font-bold leading-tight text-foreground md:text-6xl">{settings.company}</h1>
            <p className="mt-3 inline-block rounded-2xl bg-cream px-4 py-2 font-display text-xl text-foreground shadow-soft">{settings.slogan}</p>
            {featured && (
              <div className="mt-6 flex flex-wrap gap-3">
                <Link to="/jogos/$slug" params={{ slug: featured.slug }}>
                  <Button size="lg" className="rounded-full bg-brand shadow-soft">Lançamento: {featured.name} <ArrowRight /></Button>
                </Link>
                <a href="#contato"><Button size="lg" variant="secondary" className="rounded-full">Pedir orçamento</Button></a>
              </div>
            )}
          </div>
          <img src={MASCOT_URL} alt="Mascote foguete da YUYU PLAYHUB" className="animate-floaty mx-auto w-64 md:w-80" />
        </div>
      </section>

      <main className="mx-auto max-w-6xl space-y-16 px-4 pt-14">
        <section id="jogos">
          <h2 className="text-3xl font-bold">🎮 Catálogo de jogos</h2>
          <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {games.map((g) => (
              <Link key={g.id} to="/jogos/$slug" params={{ slug: g.slug }} className="group overflow-hidden rounded-3xl bg-card shadow-soft transition hover:-translate-y-1">
                <GameCover game={g} className="aspect-[4/3]" />
                <div className="space-y-1 p-4">
                  <h3 className="font-semibold">{g.name}</h3>
                  <p className="line-clamp-2 text-sm text-muted-foreground">{g.tagline}</p>
                  <StatusBadge status={g.status} />
                </div>
              </Link>
            ))}
          </div>
        </section>

        <section className="grid gap-6 md:grid-cols-2">
          <div className="rounded-3xl bg-card p-6 shadow-soft">
            <h2 className="text-2xl font-bold">🚀 Próximos lançamentos</h2>
            <ul className="mt-4 space-y-3">
              {upcoming.map((g) => (
                <li key={g.id} className="flex items-center justify-between gap-3 rounded-2xl bg-muted/60 px-4 py-3">
                  <span className="font-semibold">{g.emoji} {g.name}</span>
                  <span className="text-sm text-muted-foreground">{orSoon(g.release)}</span>
                </li>
              ))}
            </ul>
          </div>
          <div className="rounded-3xl bg-card p-6 shadow-soft">
            <h2 className="text-2xl font-bold">📰 Novidades e atualizações</h2>
            <ul className="mt-4 space-y-3">
              {contents.slice(0, 4).map((c) => (
                <li key={c.id} className="rounded-2xl bg-muted/60 px-4 py-3">
                  <div className="font-semibold">{c.title}</div>
                  <div className="text-xs text-muted-foreground">{c.platform} · {orSoon(c.date)}</div>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section>
          <div className="flex items-end justify-between gap-3">
            <h2 className="text-3xl font-bold">💻 Softwares</h2>
            <Link to="/softwares" className="text-sm font-bold text-primary">Ver todos →</Link>
          </div>
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {SERVICES.slice(0, 4).map((s) => (
              <div key={s.name} className="rounded-3xl bg-card p-5 shadow-soft">
                <div className="text-4xl">{s.emoji}</div>
                <h3 className="mt-2 font-semibold">{s.name}</h3>
                <p className="mt-1 text-sm text-muted-foreground">{s.text}</p>
              </div>
            ))}
          </div>
        </section>

        <section id="sobre" className="relative overflow-hidden rounded-3xl bg-side p-8 text-sidebar-foreground md:p-12">
          <Stars />
          <h2 className="relative text-3xl font-bold">Sobre a YUYU PLAYHUB</h2>
          <p className="relative mt-3 max-w-2xl opacity-90">Somos um estúdio que cria jogos encantadores e softwares que resolvem problemas reais. Acreditamos que toda grande aventura começa com uma pequena ideia — e cuidamos de cada detalhe para transformá-la em um universo.</p>
        </section>

        <section>
          <h2 className="text-3xl font-bold">💬 Comunidades</h2>
          <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
            {communities.map((c) => (
              <a key={c.id} href={c.url || undefined} target="_blank" rel="noreferrer" className="rounded-3xl bg-card p-5 text-center shadow-soft">
                <div className="font-display text-lg font-semibold">{c.name}</div>
                <div className="text-xs text-muted-foreground">{c.url ? c.members || "Entrar" : "Em breve"}</div>
              </a>
            ))}
          </div>
        </section>

        <section id="contato" className="grid gap-6 rounded-3xl bg-card p-6 shadow-soft md:grid-cols-2 md:p-10">
          <div>
            <h2 className="text-3xl font-bold">Vamos criar algo juntos?</h2>
            <p className="mt-2 text-muted-foreground">Conte sua ideia e nossa equipe comercial responde pelo WhatsApp.</p>
            <img src={MASCOT_URL} alt="" className="animate-floaty mt-4 w-32" />
          </div>
          <form className="grid gap-3" onSubmit={(e) => {
            e.preventDefault();
            window.open(waLink(settings.whatsapp, `Olá! Sou ${form.name}. Tenho interesse em: ${form.service}. ${form.message}`), "_blank");
          }}>
            <Input required placeholder="Seu nome" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            <select aria-label="Serviço" value={form.service} onChange={(e) => setForm({ ...form, service: e.target.value })} className="h-9 rounded-md border border-input bg-background px-3 text-sm">
              {SERVICES.map((s) => <option key={s.name}>{s.name}</option>)}
              <option>Jogos / parceria</option>
            </select>
            <Textarea placeholder="Conte um pouco sobre o projeto" value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} />
            <Button type="submit" className="rounded-full bg-brand">Enviar pelo WhatsApp</Button>
          </form>
        </section>
      </main>
      <PublicFooter />
      <WhatsFab />
    </div>
  );
}
