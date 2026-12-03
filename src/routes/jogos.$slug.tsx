import { createFileRoute, Link } from "@tanstack/react-router";
import { Download, Gamepad2, Users } from "lucide-react";
import { GameCover, Stars, StatusBadge } from "@/components/yuyu/brand";
import { PublicFooter, PublicHeader, WhatsFab } from "@/components/yuyu/public-shell";
import { Button } from "@/components/ui/button";
import { orSoon, useData } from "@/lib/store";

export const Route = createFileRoute("/jogos/$slug")({
  head: () => ({
    meta: [
      { title: "Jogo — YUYU PLAYHUB" },
      { name: "description", content: "Conheça este jogo da YUYU PLAYHUB." },
      { property: "og:title", content: "Jogo — YUYU PLAYHUB" },
      { property: "og:description", content: "Conheça este jogo da YUYU PLAYHUB." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: GamePage,
});

function LinkBtn({ href, icon, label }: { href: string; icon: React.ReactNode; label: string }) {
  if (!href) return <Button disabled variant="secondary" className="rounded-full">{icon} {label}: Em breve</Button>;
  return <a href={href} target="_blank" rel="noreferrer"><Button className="rounded-full bg-brand">{icon} {label}</Button></a>;
}

function GamePage() {
  const { slug } = Route.useParams();
  const { games } = useData();
  const g = games.find((x) => x.slug === slug);
  if (!g) return (
    <div className="min-h-screen bg-background"><PublicHeader />
      <div className="py-24 text-center"><h1 className="text-3xl font-bold">Jogo não encontrado</h1><Link to="/" className="text-primary">Voltar</Link></div>
    </div>
  );
  return (
    <div className="min-h-screen bg-background">
      <PublicHeader />
      <section className="relative bg-hero">
        <Stars />
        <div className="relative mx-auto grid max-w-6xl gap-8 px-4 py-12 md:grid-cols-[1.2fr_1fr] md:items-center">
          <GameCover game={g} className="group aspect-video rounded-3xl shadow-soft" />
          <div>
            <StatusBadge status={g.status} />
            <h1 className="mt-2 text-4xl font-bold">{g.name}</h1>
            <p className="mt-2 text-lg text-muted-foreground">{g.tagline}</p>
            <p className="mt-3 text-sm font-bold">Lançamento: {orSoon(g.release)}</p>
            <div className="mt-5 flex flex-wrap gap-2">
              <LinkBtn href={g.download} icon={<Download />} label="Download" />
              <LinkBtn href={g.play} icon={<Gamepad2 />} label="Jogar" />
              <LinkBtn href={g.community} icon={<Users />} label="Comunidade" />
            </div>
          </div>
        </div>
      </section>
      <main className="mx-auto grid max-w-6xl gap-6 px-4 pt-10 md:grid-cols-2">
        <div className="rounded-3xl bg-card p-6 shadow-soft">
          <h2 className="text-2xl font-bold">Sobre o jogo</h2>
          <p className="mt-2 whitespace-pre-line text-muted-foreground">{g.description}</p>
        </div>
        <div className="rounded-3xl bg-card p-6 shadow-soft">
          <h2 className="text-2xl font-bold">Trailer</h2>
          {g.trailer ? (
            <iframe title={`Trailer de ${g.name}`} src={g.trailer} className="mt-3 aspect-video w-full rounded-2xl" allowFullScreen loading="lazy" />
          ) : <div className="mt-3 grid aspect-video place-items-center rounded-2xl bg-muted font-display text-xl text-muted-foreground">Em breve</div>}
        </div>
        <div className="rounded-3xl bg-card p-6 shadow-soft md:col-span-2">
          <h2 className="text-2xl font-bold">Imagens</h2>
          <div className="mt-3 grid grid-cols-3 gap-3">
            {[1, 2, 3].map((i) => <GameCover key={i} game={g} className="aspect-video rounded-2xl opacity-80" />)}
          </div>
          <p className="mt-2 text-xs text-muted-foreground">Exemplo — capturas em breve.</p>
        </div>
      </main>
      <PublicFooter />
      <WhatsFab />
    </div>
  );
}
