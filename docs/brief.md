# Brief do projeto — plataforma de matchmaking competitivo (CS2)

> Documento de origem fornecido no arranque do projeto. Guardado aqui para referência; as decisões da secção 5 foram resolvidas e estão registadas no `README.md` da raiz.

Este documento é o ponto de partida para a Claude Code construir o projeto do zero. Consolida todas as decisões de produto e design tomadas até agora. Os ficheiros de protótipo (`.jsx`) mencionados ao longo do documento existem como referência visual/comportamental, não como código para reaproveitar diretamente — a estrutura final do projeto deve ser decidida pela Claude Code de acordo com a stack escolhida.

---

## 1. Visão do produto

Plataforma de matchmaking competitivo para CS2, concorrente direto da FACEIT. Não é um clone frontal — a estratégia é começar por um nicho (região mal servida, formato específico, ou anti-cheat percebido como mais transparente) e crescer a partir daí. O anti-cheat de nível kernel é o fosso competitivo real e fica fora do âmbito deste documento (é trabalho de segurança especializado, não de produto/front-end).

**Diferenciação central face à FACEIT:** UX calma e minimalista (o oposto da densidade "cockpit" da concorrência), transparência nas regras (penalizações, badges de fiabilidade) e foco numa ação clara de cada vez.

---

## 2. Sistema de design

- **Paleta:** fundo quase-preto azulado (`#0A0B0F`), painéis (`#12141A` / `#171A22`), texto principal `#E7E9EE`, um único accent — lima elétrico `#C6F547` — usado com extrema restrição (ação principal, confirmações, destaques de "sou eu"). Cores semânticas: verde `#7BE38B` (vitória/positivo), vermelho `#E3766B` (derrota/perigo/penalização), vermelho vivo `#FF5C5C` (ao vivo), dourado/prata/bronze para medalhas.
- **Tipografia:** sistema nativo (`-apple-system, Segoe UI, Inter...`), sem serifa decorativa — prioriza legibilidade e velocidade de leitura em contexto competitivo.
- **Princípio de layout:** uma ação clara como herói por ecrã (o botão de jogar, o mapa a decidir, o cronómetro a contar). Densidade de informação baixa. Nunca mais do que um foco competindo por atenção ao mesmo tempo.
- **Motion:** funcional, não decorativo — cronómetros, barras de progresso, transições de estado. Sem animação ambiente ou flourish.

---

## 3. Inventário de ecrãs

| Ecrã | Descrição | Ficheiro de referência |
|---|---|---|
| Jogar (dashboard) | Botão de fila como herói, painel de torneios ao vivo/a começar, grupo ativo | `connected-app.jsx` (view `play`) |
| Veto de mapas — Bo1 | Ban alternado até sobrar 1 mapa, cronómetro por turno, auto-pick se expira | `map-veto.jsx`, `connected-app.jsx` (view `veto`) |
| Veto de mapas — Bo3 | ban-ban-pick-pick-ban-ban → decisivo (3 mapas), usado nas fases decisivas de torneio | `map-veto-bo3.jsx` |
| Lobby | Janela de tempo fixa para entrar no servidor, chat de equipa, cancelamento automático | `lobby.jsx`, `connected-app.jsx` (view `lobby`) |
| Pós-jogo | Resultado, scoreboard, variação de Elo, medalha (se aplicável) | `post-match.jsx`, `connected-app.jsx` (view `postmatch`) |
| Torneios (lista) | Ao vivo / a começar em breve (countdown) / próximos | `queue-app.jsx` |
| Detalhe de torneio | Bracket de eliminação direta, classificação, regras | `tournament-detail.jsx` |
| Perfil próprio | Stats, medalhas, badge de fiabilidade (condicional) | `queue-app.jsx`, `connected-app.jsx` (view `profile`) |
| Perfil de outro jogador | Mesma base + ações relacionais (adicionar, convidar) + histórico conjunto | `player-profile-other.jsx` |
| Página de equipa/clã | Identidade persistente, plantel, troféus, histórico | `team-page.jsx` |
| Onboarding | Login Steam, calibração de 5 partidas (com opção de saltar) | `onboarding.jsx` |
| Amigos / Grupo | Lista com presença em tempo real, grupo pré-fila (máx. 5) | `friends-group.jsx` |
| Reportar jogador | Motivos fixos, demo anexada automaticamente, sem feedback pós-decisão | `report-player.jsx` |
| Notificações + estados vazios/erro | Painel de notificações, estados vazios com CTA, erros de fila/ligação | `notifications-empty-states.jsx` |
| Definições — nome | Mudança de nome grátis com cooldown | `settings-name-change.jsx` |

O ficheiro `connected-app.jsx` demonstra o fluxo ligado com estado partilhado (`useReducer`) entre os ecrãs principais — é a referência mais próxima de como os dados devem fluir entre páginas.

---

## 4. Decisões de produto já tomadas

Estas são decisões explícitas — a Claude Code não deve reabri-las sem confirmação, apenas implementá-las:

1. **Formato de torneio:** Melhor de 3 nas fases decisivas (semis/final), restante formato a definir por torneio.
2. **Equipas persistentes (clãs):** sim, com página própria, Elo de equipa separado do Elo individual, plantel com papéis, troféus de equipa distintos das medalhas individuais.
3. **Loja/subscrição:** **adiado**, sem modelo de negócio pago decidido. Não construir infraestrutura de pagamentos ainda.
4. **Mudança de nome:** gratuita, sem custar créditos/dinheiro. Limitada a uma vez a cada 30 dias (cooldown por conta).
5. **Penalização por falta ao lobby:** aplica-se **apenas** a quem não entrou a tempo (nunca à equipa toda, nunca a quem já entrou). Começa em **1 hora** na primeira falta, **duplica por reincidência** (2h, 4h...) dentro de uma janela de 7 dias. Durante a penalização, fila fica bloqueada.
6. **Badge de fiabilidade:** métrica "Presença" = % de partidas em que o jogador entrou a tempo, janela móvel de 30 dias. **Só é visível** (a si próprio e a terceiros) quando abaixo de 90% — acima disso não há badge nenhum. Linguagem sempre neutra/factual, nunca acusatória.
7. **Anti-cheat:** fora do âmbito deste projeto de front-end/produto nesta fase. Abordagem em camadas (server-side + comportamental primeiro, kernel-level como investimento futuro) foi discutida mas não é para implementar agora.

## 5. Decisões em aberto — resolvidas (ver README.md para o registo final)

1. Janela de "reset" da reincidência de penalizações (assumido 7 dias nos mocks, não confirmado como definitivo) e se há um teto máximo de duração.
2. Se uma vitória de torneio em equipa dá medalha individual a cada jogador **e** troféu à equipa, ou só um dos dois.
3. Fluxo de pedido de amizade — com aceitação explícita, ou adição direta?
4. Fórmula de cálculo de variação de Elo (Elo clássico, Glicko-2, outro).
5. Se falhas de causa técnica (servidor não arrancou) contam para a métrica de "Presença" — mocks assumem que não.
6. Se o histórico de nomes anteriores fica visível para efeitos de moderação (evitar fuga de reputação via mudança de nome).

---

## 6. Modelo de dados — resumo

Entidades principais:

- `users` — conta, Elo, nível, região, `last_name_change_at`, estado de calibração, flag de VAC ban
- `queue_tickets` — fila efémera (utilizador ou grupo, modo, região)
- `veto_sessions` / `veto_actions` — máquina de estados do veto, com formato (Bo1/Bo3) e log completo
- `lobby_sessions` / `lobby_joins` — janela de entrada no servidor, confirmação idealmente vinda do próprio servidor de jogo
- `queue_penalties` — penalizações escaladas, com `strike_count` e janela de reincidência
- `matches` / `match_players` / `demos` — resultado de partida, scoreboard, ficheiro de demo
- `tournaments` / `tournament_registrations` / `bracket_matches` — torneios com formato por ronda
- `teams` / `team_members` / `team_trophies` — equipas persistentes
- `tournament_medals` — medalhas individuais
- `reports` — denúncias com motivo, demo anexada, estado de revisão (não exposto ao denunciante)
- `friendships` / `groups` / `group_members` — relações sociais e grupo pré-fila
- `notifications` — tipos extensíveis, estado lido/não lido

**Nota de segurança importante:** a lógica de auto-pick no veto e a confirmação de entrada no lobby nunca devem confiar apenas no cliente — ambas são superfícies óbvias de exploit se o timer ou o "join" forem só eventos do front-end sem confirmação server-side.
