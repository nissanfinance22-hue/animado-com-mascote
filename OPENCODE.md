# Guia para integrar ao Star Rangers original
 
**Pacote integrado.** O jogo usa imagens comprimidas em WebP. A pasta kit inclui os mapas em JSON e as 56 imagens PNG para edição e integração.

Este pacote contém uma implementação independente em Canvas 2D e JavaScript clássico. O repositório anterior não foi fornecido. Preserve os sistemas existentes de inventário, missões, grupo, equipamentos, progresso e áudio do jogo original. Compare as respectivas APIs antes de adaptar o conteúdo.

## Pedido para o OpenCode

> Analise o jogo original e este pacote. Integre a exploração em pixel art vista de cima, a água e a vegetação animadas, o menu, a câmera nos dois eixos, as patrulhas de ação e os chefes em turnos. Use as peças do kit para o terreno e os objetos. Reserve os panoramas para batalhas e vistas opcionais. Preserve os comandos e as funções do projeto original, adapte os nomes de recursos e crie uma migração explícita se houver alterações no salvamento. Teste colisões, pontes, rotas, missões e a volta ao mapa depois de vencer ou perder.

## Arquivos

| Local | Função |
| --- | --- |
| index.html | Carrega o jogo na ordem correta. Sem instalação de bibliotecas |
| js/game.js | Estados, transições, entrada, movimentação, encontros e progresso |
| js/maps.js | Define as cinco regiões, gera o terreno, obstáculos e rotas. Edite aqui para alterar a versão jogável |
| js/field.js | Desenho dos tiles, profundidade por posição dos pés, folhagem, vento, reflexos, fontes, pontes e luzes |
| js/region.js | Mapa geral com legenda e trilha até o objetivo |
| js/world.js | Sprites de personagens, chuva, partículas e vistas panorâmicas |
| js/combat.js | Inimigos, colisão de golpes e habilidades das patrulhas |
| js/turns.js | Quatro guardiões, intenção de ataque, fraqueza, defesa, feitiços e efeitos |
| js/interface.js | Menu, HUD, diálogos, pausa e telas finais |
| js/audio.js | Trilha original local e efeitos sintetizados |
| assets | Arquivos efetivamente carregados pelo navegador |
| kit | Exportação das peças em PNG e dos dados de cada mapa em JSON para reutilização externa |

## Como reconstruir o mundo em outro motor

- A região tem **80 colunas e 54 linhas de 40 px**, totalizando 3200 × 2160 px lógicos. A janela lógica tem 960 × 540 px, dos quais 461 de altura são visíveis na exploração. O Canvas usa escala interna de 2×.
- Cada JSON da pasta kit/mapas contém grid, props, objects, spawn e tileSize. É um formato simples do projeto. Leia grid como linhas de caracteres. O ponto indica terreno natural, o sinal de igual indica estrada, a letra o indica praça ou tapete, o til indica água, o cerquilha indica ponte horizontal e a barra vertical indica ponte vertical.
- Em kit/tiles, cada textura de 320 × 320 contém um padrão de 4 × 4 tiles de 80 px. Use a coluna e a linha do mapa módulo 4 para escolher o recorte. Desenhe cada recorte a 40 × 40. A folha agua_32_quadros tem 8 colunas e 4 linhas de quadros de 320 × 320, em ordem de leitura, a 12 quadros por segundo.
- Em kit/objetos, os PNGs transparentes têm o nome do campo type e resolução dupla. Ancore pelo centro inferior nas coordenadas x e y em pixels lógicos. Use os tamanhos de field.js e os retângulos de base de maps.js. Copas e telhados permitem passagem por trás. A colisão usa os pés.
- Em kit/ari e kit/personagens, use os quadros e pontos de apoio declarados em world.js. As expressões de vento, gotas, brilho e folhas são calculadas a cada quadro pelo código. Os PNGs isolados não incluem esses efeitos.
- A sequência dos IDs de região é 0, 1, 3, 4, 2. Os marcadores battle0 a battle2 ligam as patrulhas à arena. battle3 inicia o chefe e travel aciona a passagem. No duelo, atualizar apenas Turns.update. O combate por turnos espera a escolha do jogador.
- As chaves de progresso são locais. A chave desta edição é StarRangers.despertar.tiles.v2. Não a reutilize para dados incompatíveis.

## Edição e teste

Para editar as duas folhas de personagens originais, execute `node tools/atlas.mjs exportar`. Edite assets/ari.webp e assets/cast.webp mantendo as dimensões. Depois execute `node tools/atlas.mjs importar`. As folhas de objetos e pisos ficam em assets/tiles.js e os recortes correspondentes estão em field.js. O kit é uma exportação para outros projetos. Editá-lo não altera automaticamente os dados usados em execução.

Com Node instalado, rode `node tools/verificar.mjs` para conferir a estrutura e a conexão entre os objetivos. No navegador, faça um novo jogo, pressione M, siga as rotas com R e confirme diálogos com Enter. Valide a volta do combate e o menu Continuar. Teste o clima com C em área externa. A versão principal usa teclado e mouse.