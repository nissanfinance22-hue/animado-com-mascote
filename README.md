# GERA NO GRAU 🏍️🔥

Plataforma de vídeos de grau de moto — a nova plataforma do Grau MS.
Site estático (HTML + CSS + JS, sem build), pronto para GitHub + Vercel,
com a integração ao Supabase já preparada.

## Como rodar

É só abrir o `index.html` no navegador, ou servir a pasta:

```bash
npx serve .
# ou
python3 -m http.server 8000
```

No modo atual (sem Supabase), tudo funciona localmente:
postar vídeo por link ou arquivo, curtir, comentar, inscrever-se,
histórico, assistir depois etc. ficam salvos no `localStorage` do navegador.
Vídeo enviado como **arquivo** fica só na sessão (some ao recarregar) —
vídeo postado por **link** (YouTube/MP4) fica salvo.

## Deploy (GitHub + Vercel)

1. Suba esta pasta para um repositório no GitHub.
2. Na Vercel, importe o repositório (framework: **Other** / site estático).
3. Sem comando de build e sem pasta de saída — a raiz já é o site.

## Como integrar o Supabase

1. Crie um projeto em [supabase.com](https://supabase.com).
2. No **SQL Editor**, rode o arquivo [`supabase/schema.sql`](supabase/schema.sql)
   (cria as tabelas `profiles`, `channels`, `videos`, `likes`, `comments`,
   `subscriptions`, `watch_later`, `history` + políticas RLS básicas).
3. No **Storage**, crie os buckets públicos `videos` e `thumbnails`
   (o SQL comentado no fim do `schema.sql` também cria, se preferir).
4. Preencha [`js/supabase-config.js`](js/supabase-config.js) com a URL e a
   anon key do projeto (Project Settings → API).
5. No `index.html`, a camada de dados está isolada no objeto **`DB`**
   (procure por `TODO SUPABASE`). Troque cada função pelas chamadas ao
   Supabase — a interface não precisa mudar. Exemplo:

```js
// antes (local)
listVideos() { return [...seedVideos, ...state.customVideos]; }

// depois (Supabase)
async listVideos() {
  const { data } = await supabase
    .from('videos')
    .select('*, channels(name, avatar_url)')
    .order('created_at', { ascending: false });
  return data;
}
```

Para o upload de arquivo, envie para o bucket e salve a URL pública:

```js
const path = `${user.id}/${Date.now()}-${file.name}`;
await supabase.storage.from('videos').upload(path, file);
const { data } = supabase.storage.from('videos').getPublicUrl(path);
// data.publicUrl vai para videos.video_url
```

## Estrutura

```
gera-no-grau-site/
├── index.html              # site inteiro (CSS + JS inline)
├── js/
│   └── supabase-config.js  # URL + anon key (preencher na integração)
├── supabase/
│   └── schema.sql          # tabelas, RLS e buckets
└── README.md
```
