# STRITFC27 — Técnico de Futebol

Jogo de gerenciamento de clube de futebol para celular na horizontal.

## Jogar

- Online: https://tecnico-de-futebol-yq3g9a.freebuff.site
- Offline: baixe o repositório, abra a pasta `tecnico-futebol` e abra o `index.html` no navegador (ou sirva a pasta com um servidor local).

## Estrutura

- `tecnico-futebol/` — o jogo (HTML, CSS, JS e dados de clubes, elencos e escudos)
- `server/` — servidor online em Node.js (login, ligas, WebSocket, simulação e banco). Veja `server/README.md`.
- `worker.js` e `site-manifest.json` — configuração de hospedagem do site

As carreiras ficam salvas no próprio navegador (armazenamento local).

## Limpeza de salas de teste

Salas de teste antigas podem ser removidas com segurança. A rota fica desativada até você configurar um segredo `ADMIN_TOKEN` (16+ caracteres) nas variáveis de ambiente do site.

1. Liste as salas e veja códigos antigos:
   `SITE_URL=https://tecnico-de-futebol-yq3g9a.freebuff.site ADMIN_TOKEN=... node scripts/cleanup-test-leagues.mjs --list`
2. Simule a remoção (nada é apagado):
   `... node scripts/cleanup-test-leagues.mjs` (padrão: salas com nome começando com "Teste" ou "Test" e com 1+ dia)
3. Confirme a remoção:
   `... node scripts/cleanup-test-leagues.mjs --confirm`

Para remover códigos específicos, use `--codes CODIGO1,CODIGO2 --confirm`. A remoção sempre exige o token, nunca apaga sala de jogador pela regra automática e apaga também membros, partidas e reservas da sala.
