# Frontend AI Handoff

Este arquivo existe para orientar a IA que vai refatorar ou reconstruir o frontend.

## Contexto

O sistema atual mistura frontend Next.js com backend acoplado em:

- `src/app/api/*`
- `src/app/actions/*`
- `src/lib/*`

O objetivo futuro e separar completamente o frontend do backend.
O novo frontend pode ser web temporariamente, mas no futuro pode virar um `.exe`.

Por isso, a regra de negocio deve sair do frontend e ficar no backend.

## Fonte de verdade atual

Enquanto o backend novo nao estiver completo, a referencia real do dominio esta nestes pontos:

- auth Steam: `src/auth/auth.ts`
- schema do banco: `src/db/schema.ts`
- fila: `src/app/actions/queue-actions.ts`
- admin e criacao de partidas: `src/app/actions/admin-actions.ts`
- aceite de partida: `src/app/actions/player-actions.ts`
- substituicoes: `src/lib/substitution-service.ts`
- leitura de fila e partidas: `src/app/api/queue/route.ts`, `src/app/api/match/public/route.ts`, `src/app/api/match/[id]/route.ts`
- realtime: `src/app/api/events/stream/route.ts`, `src/lib/realtime-events.ts`, `src/lib/realtime-notify.ts`

## O que o frontend novo nao deve fazer

- nao deve conter regra de matchmaking
- nao deve decidir balanceamento
- nao deve recalcular MMR
- nao deve decidir fluxo de veto
- nao deve manter estado de lobby como fonte de verdade
- nao deve depender de Next Server Actions
- nao deve depender de acesso direto ao banco

## O que o frontend novo deve fazer

- consumir API HTTP
- consumir SSE ou WebSocket para eventos em tempo real
- iniciar login apenas via Steam
- exibir fila, partida ativa, historico, leaderboard e admin
- tratar estados de erro de forma previsivel
- aceitar que o backend seja a unica fonte de verdade

## Login

Login sera apenas via Steam.

Fluxo esperado:

1. frontend abre `GET /auth/steam/login`
2. usuario autentica na Steam
3. Steam redireciona para callback do backend
4. backend cria sessao local
5. frontend consulta `GET /auth/session`

Nao implementar:

- cadastro local
- email e senha
- Google
- Discord

## Modulos que o frontend novo precisa ter

- `auth`
- `queue`
- `match`
- `leaderboard`
- `history`
- `admin`
- `realtime`

## Dados minimos que o frontend deve entender

### Usuario Steam

```json
{
  "id": "7656119...",
  "name": "Player",
  "avatarUrl": "https://...",
  "isAdmin": false,
  "mmr": 1000,
  "wins": 0,
  "losses": 0,
  "matchesPlayed": 0,
  "currentStreak": 0,
  "bestStreak": 0,
  "isSub": false
}
```

### Fila

```json
{
  "id": "7656119...",
  "name": "Player",
  "avatarUrl": "https://...",
  "mmr": 1000,
  "joinedAt": "2026-03-21T00:00:00.000Z",
  "isSub": false
}
```

### Partida

```json
{
  "id": "match-id",
  "mode": "RANDOM",
  "status": "ACCEPTING",
  "map": null,
  "team1Name": "Time do A",
  "team2Name": "Time do B",
  "serverIp": null,
  "scoreA": null,
  "scoreB": null,
  "winnerTeam": null,
  "players": []
}
```

## Ciclo de vida da partida

Estados observados no codigo atual:

- `SCHEDULED`
- `ACCEPTING`
- `VETO`
- `LIVE`
- `FINISHED`

Fluxo esperado:

1. fila fecha 10 players
2. partida e criada
3. jogadores aceitam
4. veto de mapas
5. partida vai para live
6. admin finaliza
7. backend atualiza MMR e streak

## Realtime

O frontend novo precisa ouvir eventos por canal.

Canais atuais/esperados:

- `queue`
- `admin`
- `user:{steamId}`
- `match:{matchId}`

Eventos sao usados para:

- atualizar fila
- mostrar partida ativa
- atualizar lobby
- refletir acoes admin

## Rotas que o frontend novo vai precisar

As rotas exatas devem ser mantidas ou recriadas pelo backend novo:

- `GET /auth/steam/login`
- `GET /auth/session`
- `POST /auth/logout`
- `GET /queue`
- `POST /queue/join`
- `POST /queue/leave`
- `GET /matches/public`
- `GET /matches/:id`
- `GET /matches/me/active`
- `POST /matches/:id/accept`
- `POST /matches/:id/veto`
- `GET /matches/:id/substitutions`
- `POST /matches/:id/substitutions`
- `GET /players/leaderboard`
- `GET /players/:id/history`
- `GET /events?channel=queue`
- `GET /events?channel=match:{id}`
- `GET /events?channel=user`
- `GET /events?channel=admin`

## Consideracoes para o futuro `.exe`

O cliente desktop deve ser tratado como um consumidor normal da API.

Por isso:

- nada importante deve depender de Next.js
- sessao precisa ser resolvida no backend
- endpoints devem ser claros e estaveis
- o cliente deve conseguir operar por HTTP + realtime sem acesso direto ao banco

## Ordem recomendada para a refatoracao do frontend

1. isolar auth Steam
2. isolar consumo da fila
3. isolar partida ativa
4. isolar lobby/match page
5. isolar leaderboard e historico
6. isolar admin
7. remover toda dependencia de Server Actions
8. remover toda dependencia de fetchers acoplados ao Next

## Risco principal

O maior risco nao e visual. E de contrato.

Se o frontend novo assumir um schema ou payload diferente do backend real, o sistema quebra.
Entao a IA do frontend deve sempre tratar o backend como fonte de verdade e seguir contrato de API, nao o estado atual dos componentes React.
