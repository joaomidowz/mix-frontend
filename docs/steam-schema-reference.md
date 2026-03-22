# Steam Schema Reference

Este arquivo resume apenas a parte do banco ligada ao novo sistema Steam.

Referencia: tudo abaixo de `// 2. NOVO SISTEMA STEAM (Admin Vargão V2)` em `src/db/schema.ts`.

## Tabela `steam_players`

Representa o jogador autenticado via Steam.

Campos relevantes:

- `id`: SteamID64
- `name`
- `avatar_url`
- `is_admin`
- `mmr`
- `sigma`
- `wins`
- `losses`
- `matches_played`
- `current_streak`
- `best_streak`
- `is_sub`
- `last_played`
- `created_at`

Uso:

- identidade do usuario
- leaderboard
- prioridade de fila
- permissao admin

## Tabela `queue`

Fila oficial.

Campos:

- `player_id`
- `joined_at`

Uso:

- ordem de entrada
- expiracao de fila
- geracao de partidas

## Tabela `steam_matches`

Partidas do sistema Steam.

Campos:

- `id`
- `mode`
- `status`
- `map`
- `team1_name`
- `team2_name`
- `server_ip`
- `sequence_number`
- `winner_team`
- `score_a`
- `score_b`
- `finished_at`
- `created_at`

Uso:

- estado da partida
- agenda de partidas
- historico

## Tabela `steam_match_players`

Vinculo jogador-partida.

Campos:

- `id`
- `match_id`
- `player_id`
- `team`
- `is_captain`
- `has_accepted`
- `mmr_delta`
- `is_substitute`
- `replaced_player_id`

Uso:

- composicao dos times
- aceite
- troca por substituto
- historico de MMR por partida

## Tabela `steam_match_substitutions`

Historico e operacao de substituicoes.

Campos:

- `id`
- `match_id`
- `team`
- `requested_by_player_id`
- `replaced_player_id`
- `substitute_player_id`
- `status`
- `reason`
- `created_at`
- `resolved_at`

## Tabela `steam_match_veto`

Controle do veto de mapa.

Campos:

- `id`
- `match_id`
- `map_name`
- `team`
- `action`
- `pick_order`

Uso:

- ordem de bans/picks
- definicao do mapa final

## Tabela `system_settings`

Configuracoes globais do backend.

Campo principal:

- `auto_queue_enabled`

## Tabela `ip_servers`

Servidores disponiveis para partidas.

Campos:

- `id`
- `name`
- `ip_address`
- `password`
- `is_active`

## Tabelas legadas que nao devem orientar o backend novo

Estas existem, mas nao sao a base do sistema Steam novo:

- `players`
- `maps`
- `matches`
- `tournament_state`

## Conclusao

Para qualquer backend novo ou frontend novo, o dominio real do sistema Steam esta nestas tabelas:

- `steam_players`
- `queue`
- `steam_matches`
- `steam_match_players`
- `steam_match_substitutions`
- `steam_match_veto`
- `system_settings`
- `ip_servers`
