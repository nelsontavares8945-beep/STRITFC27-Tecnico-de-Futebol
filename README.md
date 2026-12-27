# STRITFC27 — Técnico de Futebol

Jogo de gerenciamento de clube de futebol para celular na horizontal.

## Jogar

- Online: https://tecnico-de-futebol-yq3g9a.freebuff.site
- Offline: baixe o repositório, abra a pasta `tecnico-futebol` e abra o `index.html` no navegador (ou sirva a pasta com um servidor local).

## Estrutura

- `tecnico-futebol/` — o jogo (HTML, CSS, JS e dados de clubes, elencos e escudos)
- `server/` — servidor online em Node.js (login, ligas, WebSocket, simulação e banco). Veja `server/README.md`.
- `worker.js` e `site-manifest.json` — o backend do online (login, ligas, estado da sala e simulação), hospedado no Cloudflare com banco D1
- `server/` — servidor Node.js alternativo, em aposentadoria (o jogo usa o `worker.js`)

As carreiras ficam salvas no próprio navegador (armazenamento local).

## Online e segurança

Variáveis de ambiente do site (Cloudflare):

- `JWT_SECRET` — obrigatório (16+ caracteres). Sem ele o login fica desligado (resposta 503). Não existe segredo padrão no código.
- `GUEST_ACCESS_CODE` — opcional. Se definido, o convidado precisa enviar o código para entrar.
- `ADMIN_TOKEN` — opcional. Liga a rota de limpeza de salas de teste.

Regras do worker:

- Senhas com PBKDF2-SHA256 (100 mil iterações, sal aleatório). Senhas antigas gravadas em texto puro passam a hash no primeiro login. Convidas nunca entram por senha e nunca assumem conta com senha.
- Token JWT com validade de 7 dias; segredo só pela variável de ambiente.
- Limites: 20 pedidos de login/registro por IP a cada 15 min, 12 convidados por IP a cada 15 min, 8 falhas de login por IP + usuário a cada 15 min, 240 gravações por IP por minuto.
- Estado da sala conferido por schema antes de gravar; limite de 4 MB.
- Gravação só aceita a versão seguinte (`atual + 1`); outra recebe 409. Só o dono do time grava. O time dos outros técnicos humanos não muda e nenhum time some do estado.
- Rodada simulada uma vez só, sempre na ordem, com a força dos times lida do estado guardado no banco.

## Limpeza de salas de teste

Salas de teste antigas podem ser removidas com segurança. A rota fica desativada até você configurar um segredo `ADMIN_TOKEN` (16+ caracteres) nas variáveis de ambiente do site.

1. Liste as salas e veja códigos antigos:
   `SITE_URL=https://tecnico-de-futebol-yq3g9a.freebuff.site ADMIN_TOKEN=... node scripts/cleanup-test-leagues.mjs --list`
2. Simule a remoção (nada é apagado):
   `... node scripts/cleanup-test-leagues.mjs` (padrão: salas com nome começando com "Teste" ou "Test" e com 1+ dia)
3. Confirme a remoção:
   `... node scripts/cleanup-test-leagues.mjs --confirm`

Para remover códigos específicos, use `--codes CODIGO1,CODIGO2 --confirm`. A remoção sempre exige o token, nunca apaga sala de jogador pela regra automática e apaga também membros, partidas e reservas da sala.
