# Star Rangers — O Despertar
 
**Pacote integrado.** O jogo usa imagens comprimidas em WebP. A pasta kit inclui os mapas em JSON e as 56 imagens PNG para edição e integração.

Uma aventura curta em português para computador, com exploração por tiles, batalhas em tempo real contra as patrulhas e duelos por turnos contra os chefes. Esta edição é independente e foi criada a partir das referências visuais. Nenhum arquivo do projeto anterior é necessário.

## Como jogar

Extraia a pasta inteira. Abra **index.html** no Chrome, Edge ou Firefox recente. Caso o navegador limite arquivos locais, abra um terminal dentro da pasta StarRangers e rode `python -m http.server 4178 --bind 127.0.0.1`. No Windows com Python instalado, também funciona `py -m http.server 4178 --bind 127.0.0.1`. Acesse http://127.0.0.1:4178/ e mantenha o terminal aberto enquanto joga.

Escolha **Novo jogo**. Desça até a fonte, aproxime-se da astrônoma Celina e pressione **E**. Depois vá ao porto a leste. Abra o mapa com **M** ou siga automaticamente até o próximo objetivo com **R**. Para interromper a rota, use as teclas de movimento.

## Controles

| Ação | Teclas |
| --- | --- |
| Andar em oito direções | WASD ou setas. Também é possível clicar no chão |
| Conversar, abrir um baú ou começar uma batalha | E ou Enter perto do alvo, ou clique nele |
| Mapa e rota automática | M e R |
| Esquiva | Shift |
| Espada nas patrulhas | Segure Espaço para encadear três golpes |
| Fogo, gelo, cura e raio | 1, 2, 3 e 4 |
| Usar poção | H |
| Clima nas áreas externas | C alterna automático, sol, chuva e crepúsculo |
| Admirar paisagem | B, setas laterais para alternar e Esc para sair |
| Pausa, áudio, tela cheia | Esc, V e F |

**Contra os chefes**, escolha uma ação pelas setas e Enter, clique no comando ou use sua tecla. O tempo de decisão é livre. Veja a fraqueza sob a barra do chefe e o dano do próximo golpe. Use Shift para defender e recuperar energia. O gelo também reduz o ataque seguinte.

## Campanha e salvamento

A rota passa pela Cidade Estelar, Bosque de Íris, Cavernas de Lúmen, Castelo de Aurora e Ruínas do Sol. Vença três patrulhas em cada região hostil para desbloquear o guardião. Ao derrotá-lo, procure o portal. Os cristais de recuperação e os baús são de uso único.

O jogo salva periodicamente na exploração, antes de entrar em batalha e depois da vitória. Sair durante uma luta faz você voltar ao ponto anterior ao encontro. Para retomar, escolha **Continuar** no mesmo navegador e endereço. Alterar o endereço, limpar dados do navegador ou usar uma janela privada pode deixar o progresso indisponível.

A pasta **kit** reúne peças reutilizáveis e mapas. Consulte **OPENCODE.md** para integrar o material ao projeto principal. A fonte Pixelify Sans está sob a licença em assets/OFL.txt.