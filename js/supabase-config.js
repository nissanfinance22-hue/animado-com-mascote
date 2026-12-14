// ============================================================
// GERA NO GRAU — Configuração do Supabase
// ------------------------------------------------------------
// Quando for integrar:
// 1. Crie um projeto em https://supabase.com
// 2. Rode o arquivo supabase/schema.sql no SQL Editor
// 3. Crie os buckets "videos" e "thumbnails" no Storage
// 4. Cole abaixo a URL e a anon key do seu projeto
//    (Project Settings > API)
// 5. No index.html, troque as funções do objeto `DB`
//    (marcadas com TODO SUPABASE) pelas chamadas ao Supabase.
//
// Enquanto url/anonKey estiverem vazios, o site roda 100%
// no modo local (localStorage), sem quebrar nada.
// ============================================================
window.SUPABASE_CONFIG = {
  url: '',      // ex.: 'https://xxxxxxxxxxxx.supabase.co'
  anonKey: '',  // ex.: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...'
};
