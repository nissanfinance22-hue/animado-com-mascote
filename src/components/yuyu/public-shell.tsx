import { Link } from "@tanstack/react-router";
import { MessageCircle } from "lucide-react";
import { Logo, ThemeToggle } from "./brand";
import { useData, waLink } from "@/lib/store";

export function PublicHeader() {
  return (
    <header className="sticky top-0 z-30 border-b border-border/60 bg-background/80 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3">
        <Link to="/"><Logo /></Link>
        <nav className="hidden items-center gap-6 text-sm font-bold md:flex">
          <a href="/#jogos" className="hover:text-primary">Jogos</a>
          <Link to="/softwares" className="hover:text-primary">Softwares</Link>
          <a href="/#sobre" className="hover:text-primary">Sobre</a>
          <a href="/#contato" className="hover:text-primary">Contato</a>
        </nav>
        <div className="flex items-center gap-2">
          <ThemeToggle />
          <Link to="/admin" className="rounded-full bg-brand px-4 py-2 text-sm font-bold text-primary-foreground shadow-soft">Command Center</Link>
        </div>
      </div>
    </header>
  );
}

export function WhatsFab() {
  const { settings } = useData();
  return (
    <a href={waLink(settings.whatsapp, "Olá! Vim pelo site da YUYU PLAYHUB.")} target="_blank" rel="noreferrer"
      aria-label="Atendimento pelo WhatsApp"
      className="fixed bottom-5 right-5 z-40 grid size-14 place-items-center rounded-full bg-success text-primary-foreground shadow-soft transition hover:scale-110">
      <MessageCircle className="size-7" />
    </a>
  );
}

export function PublicFooter() {
  const { settings } = useData();
  return (
    <footer className="mt-16 bg-side text-sidebar-foreground">
      <div className="mx-auto flex max-w-6xl flex-col items-center gap-2 px-4 py-10 text-center">
        <Logo />
        <p className="font-display text-lg">{settings.slogan}</p>
        <p className="text-xs opacity-70">© {new Date().getFullYear()} {settings.company}</p>
      </div>
    </footer>
  );
}
