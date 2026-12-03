import { createFileRoute } from "@tanstack/react-router";
import { Stars } from "@/components/yuyu/brand";
import { PublicFooter, PublicHeader, WhatsFab } from "@/components/yuyu/public-shell";
import { Button } from "@/components/ui/button";
import { SERVICES, useData, waLink } from "@/lib/store";

export const Route = createFileRoute("/softwares")({
  head: () => ({
    meta: [
      { title: "Softwares e serviços — YUYU PLAYHUB" },
      { name: "description", content: "Sites, sistemas PDV, aplicativos, lojas virtuais e softwares sob medida." },
      { property: "og:title", content: "Softwares — YUYU PLAYHUB" },
      { property: "og:description", content: "Sites, sistemas, apps e lojas virtuais sob medida." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Softwares,
});

function Softwares() {
  const { settings } = useData();
  return (
    <div className="min-h-screen bg-background">
      <PublicHeader />
      <section className="relative bg-hero">
        <Stars />
        <div className="relative mx-auto max-w-6xl px-4 py-14">
          <h1 className="text-5xl font-bold">Softwares que fazem sua empresa voar 🚀</h1>
          <p className="mt-3 max-w-xl text-lg text-muted-foreground">Soluções digitais bonitas, simples e feitas para o seu negócio.</p>
        </div>
      </section>
      <main className="mx-auto grid max-w-6xl gap-5 px-4 pt-12 sm:grid-cols-2 lg:grid-cols-3">
        {SERVICES.map((s) => (
          <div key={s.name} className="flex flex-col rounded-3xl bg-card p-6 shadow-soft transition hover:-translate-y-1">
            <div className="grid size-16 place-items-center rounded-2xl bg-secondary text-4xl">{s.emoji}</div>
            <h2 className="mt-4 text-xl font-semibold">{s.name}</h2>
            <p className="mt-1 flex-1 text-muted-foreground">{s.text}</p>
            <a className="mt-5" href={waLink(settings.whatsapp, `Olá! Quero um orçamento de: ${s.name}`)} target="_blank" rel="noreferrer">
              <Button className="w-full rounded-full bg-brand">Solicitar orçamento</Button>
            </a>
          </div>
        ))}
      </main>
      <PublicFooter />
      <WhatsFab />
    </div>
  );
}
