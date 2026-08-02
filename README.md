# CSPLAY

Plataforma de matchmaking competitivo para CS2. Ver `docs/brief.md` para a visão de produto completa.

## Stack e justificação

| Camada | Escolha | Porquê |
|---|---|---|
| Frontend | Next.js 15 (App Router) + TypeScript + Tailwind CSS | SSR/streaming para os ecrãs de torneio/perfil (SEO e first paint), App Router para layouts partilhados entre `play`/`veto`/`lobby`, Tailwind mapeado diretamente aos tokens da secção 2 do brief (cores, tipografia) em vez de inline styles. |
| Estado de servidor (frontend) | TanStack Query + um WebSocket client fino | A maior parte do estado (fila, veto, lobby, notificações) é servidor-autoritativo e muda em tempo real; React Query trata do fetch/cache, o WebSocket empurra invalidações/eventos. |
| Backend | NestJS (TypeScript) | Módulos com fronteiras claras (auth, queue, veto, lobby, matches, tournaments, teams, social, reports, notifications) mapeiam 1:1 para os domínios da secção 6. DI e guards facilitam impor que timers/joins nunca são decididos pelo cliente. |
| Realtime | Socket.io (gateway dedicado no Nest) | Push de mudanças de estado (turno de veto, countdown de lobby, posição na fila) sem polling. |
| Jobs agendados | BullMQ sobre Redis | Auto-pick de veto ao expirar o turno e expiração da janela de lobby são *timers do servidor*, implementados como jobs atrasados — nunca como `setTimeout` no cliente. |
| Base de dados | PostgreSQL + Prisma ORM | O modelo da secção 6 é relacional por natureza (integridade referencial entre partidas, torneios, equipas, penalizações). Prisma dá migrations versionadas e tipos gerados partilháveis com o DTO layer. |
| Cache / efémero | Redis | `queue_tickets` e estado de veto/lobby em curso vivem aqui (TTL natural, pub/sub para o gateway realtime), evitando escrever estado transitório em Postgres. |
| Auth | Steam OpenID 2.0 | É o único identity provider que faz sentido para CS2 — o `steam_id` é a chave de identidade do jogador. |
| Monorepo | pnpm workspaces | `apps/web`, `apps/api`, `packages/shared` (tipos/DTOs/schemas Zod partilhados) sem necessidade de um build system mais pesado nesta fase. |

Pagamentos/subscrição: **não implementados** (decisão explícita do brief, secção 4.3). Anti-cheat kernel-level: **fora de âmbito** (secção 4.7).

## Estrutura do repositório

```
apps/
  web/      # Next.js — todas as páginas do inventário da secção 3
  api/      # NestJS — módulos de domínio + Prisma schema
packages/
  shared/   # tipos e schemas Zod partilhados entre web e api
docs/
  brief.md  # este documento de produto, para referência
```

## Decisões em aberto (secção 5) — resolvidas com o autor do brief

| # | Decisão | Resolução |
|---|---|---|
| 1 | Janela de reset de reincidência de penalizações | 7 dias, com **teto de 24h** (1h → 2h → 4h → 8h → 16h → 24h, estabiliza) |
| 2 | Medalha individual + troféu de equipa em vitória de torneio | **Ambos** são atribuídos |
| 3 | Fluxo de pedido de amizade | **Aceitação explícita** (pendente até o destinatário responder) |
| 4 | Fórmula de variação de Elo | **Elo clássico, K fixo** |
| 5 | Falhas técnicas contam para "Presença"? | **Sim**, contam da mesma forma que uma falta normal |
| 6 | Histórico de nomes visível para moderação? | **Visível publicamente** no perfil |

Nota: os ficheiros de protótipo `.jsx` e o anexo `requisitos-backend.md` mencionados no brief original não estavam presentes no repositório no arranque deste projeto; a implementação segue as secções 2–6 do brief tal como escritas.

## Desenvolvimento local

```bash
pnpm install
docker compose up -d          # Postgres + Redis
pnpm --filter @csplay/api prisma:migrate
pnpm dev:api                  # http://localhost:3001
pnpm dev:web                  # http://localhost:3000
```
