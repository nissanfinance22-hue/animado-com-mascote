-- ============================================================
-- GERA NO GRAU — Esquema do banco (Supabase / PostgreSQL)
-- Rode este arquivo inteiro no SQL Editor do Supabase.
-- Depois crie os buckets de Storage: "videos" e "thumbnails"
-- (públicos para leitura; escrita só para usuário logado).
-- ============================================================

create extension if not exists "pgcrypto";

-- ---------- Perfis (ligado ao auth.users) ----------
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  username text unique not null,
  display_name text,
  avatar_url text,
  created_at timestamptz not null default now()
);

-- ---------- Canais ----------
create table if not exists public.channels (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid references public.profiles (id) on delete set null,
  name text not null,
  handle text unique,
  description text,
  avatar_url text,
  banner_url text,
  subscribers_count integer not null default 0,
  created_at timestamptz not null default now()
);

-- ---------- Vídeos ----------
create table if not exists public.videos (
  id uuid primary key default gen_random_uuid(),
  channel_id uuid not null references public.channels (id) on delete cascade,
  title text not null,
  description text default '',
  category text default 'Grau',
  -- video_url: URL pública do arquivo no bucket "videos"
  --            OU link externo (YouTube / MP4 direto)
  video_url text not null,
  thumbnail_url text,
  duration_seconds integer,
  views_count bigint not null default 0,
  likes_count integer not null default 0,
  created_at timestamptz not null default now()
);
create index if not exists videos_created_idx on public.videos (created_at desc);
create index if not exists videos_views_idx on public.videos (views_count desc);
create index if not exists videos_channel_idx on public.videos (channel_id);
create index if not exists videos_category_idx on public.videos (category);

-- ---------- Curtidas / descurtidas ----------
create table if not exists public.likes (
  user_id uuid not null references public.profiles (id) on delete cascade,
  video_id uuid not null references public.videos (id) on delete cascade,
  reaction text not null check (reaction in ('like', 'dislike')),
  created_at timestamptz not null default now(),
  primary key (user_id, video_id)
);

-- ---------- Comentários ----------
create table if not exists public.comments (
  id uuid primary key default gen_random_uuid(),
  video_id uuid not null references public.videos (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  body text not null,
  created_at timestamptz not null default now()
);
create index if not exists comments_video_idx on public.comments (video_id, created_at desc);

-- ---------- Inscrições ----------
create table if not exists public.subscriptions (
  user_id uuid not null references public.profiles (id) on delete cascade,
  channel_id uuid not null references public.channels (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, channel_id)
);

-- ---------- Assistir depois ----------
create table if not exists public.watch_later (
  user_id uuid not null references public.profiles (id) on delete cascade,
  video_id uuid not null references public.videos (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, video_id)
);

-- ---------- Histórico ----------
create table if not exists public.history (
  user_id uuid not null references public.profiles (id) on delete cascade,
  video_id uuid not null references public.videos (id) on delete cascade,
  watched_at timestamptz not null default now(),
  primary key (user_id, video_id)
);

-- ============================================================
-- Row Level Security (RLS) — políticas básicas
-- Leitura pública; escrita apenas do próprio usuário logado.
-- ============================================================
alter table public.profiles      enable row level security;
alter table public.channels      enable row level security;
alter table public.videos        enable row level security;
alter table public.likes         enable row level security;
alter table public.comments      enable row level security;
alter table public.subscriptions enable row level security;
alter table public.watch_later   enable row level security;
alter table public.history       enable row level security;

-- Leitura pública
create policy "leitura publica profiles"      on public.profiles      for select using (true);
create policy "leitura publica channels"      on public.channels      for select using (true);
create policy "leitura publica videos"        on public.videos        for select using (true);
create policy "leitura publica likes"         on public.likes         for select using (true);
create policy "leitura publica comments"      on public.comments      for select using (true);
create policy "leitura publica subscriptions" on public.subscriptions for select using (true);

-- Perfis: cada um mexe no seu
create policy "perfil proprio insert" on public.profiles for insert with check (auth.uid() = id);
create policy "perfil proprio update" on public.profiles for update using (auth.uid() = id);

-- Canais: dono cria/edita o seu
create policy "canal proprio insert" on public.channels for insert with check (auth.uid() = owner_id);
create policy "canal proprio update" on public.channels for update using (auth.uid() = owner_id);
create policy "canal proprio delete" on public.channels for delete using (auth.uid() = owner_id);

-- Vídeos: dono do canal posta/edita/apaga
create policy "video do dono insert" on public.videos for insert
  with check (exists (select 1 from public.channels c where c.id = channel_id and c.owner_id = auth.uid()));
create policy "video do dono update" on public.videos for update
  using (exists (select 1 from public.channels c where c.id = channel_id and c.owner_id = auth.uid()));
create policy "video do dono delete" on public.videos for delete
  using (exists (select 1 from public.channels c where c.id = channel_id and c.owner_id = auth.uid()));

-- Interações pessoais
create policy "likes proprios"         on public.likes         for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "subscriptions proprias" on public.subscriptions for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "watch_later proprio"    on public.watch_later   for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "history proprio"        on public.history       for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- Comentários: logado comenta, dono apaga o seu
create policy "comentario insert logado" on public.comments for insert with check (auth.uid() = user_id);
create policy "comentario delete proprio" on public.comments for delete using (auth.uid() = user_id);

-- ============================================================
-- Storage (criar pela interface ou descomentar abaixo)
-- Buckets públicos para leitura:
--   videos      -> arquivos de vídeo enviados
--   thumbnails  -> capas dos vídeos e avatares
-- ============================================================
-- insert into storage.buckets (id, name, public) values ('videos', 'videos', true)
--   on conflict (id) do nothing;
-- insert into storage.buckets (id, name, public) values ('thumbnails', 'thumbnails', true)
--   on conflict (id) do nothing;
--
-- create policy "leitura publica videos bucket" on storage.objects
--   for select using (bucket_id in ('videos', 'thumbnails'));
-- create policy "upload logado videos bucket" on storage.objects
--   for insert with check (bucket_id in ('videos', 'thumbnails') and auth.role() = 'authenticated');
-- create policy "delete proprio videos bucket" on storage.objects
--   for delete using (bucket_id in ('videos', 'thumbnails') and owner = auth.uid());
