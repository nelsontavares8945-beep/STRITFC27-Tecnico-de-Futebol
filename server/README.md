# STRITFC27 — Servidor online

Node.js + WebSocket + SQLite. Serve o jogo (`public/`), login, ligas, estado da sala e simulação de partidas.

## Como rodar

```bash
cd server
cp .env.example .env
# edite .env e defina JWT_SECRET
npm install
npm start
```

Acesse http://localhost:3000

## Rotas

| Rota | Para que serve |
| --- | --- |
| `POST /api/auth/register` | cria conta com usuário e senha |
| `POST /api/auth/login` | entra com usuário e senha |
| `POST /api/auth/guest` | cria conta de convidado (só nome novo ou conta de convidado) |
| `POST /api/realtime/ticket` | devolve `{ websocketUrl, expiresInMs }` para abrir o WebSocket |
| `POST /api/leagues/:code/claim` | trava uma partida para um técnico |
| `PUT /api/leagues/:code/state` | grava o estado da sala |
| `POST /api/leagues/:code/simulate-round` | simula e grava uma rodada no servidor |
| `POST /api/sim/match` | simula um jogo (na liga, a força vem do banco) |

### WebSocket

O `websocketUrl` do ticket é um caminho (`/ws?ticket=...`). Resolva-o contra o mesmo
endereço de API que você usa no jogo. O ticket vale 60 s e funciona uma vez só; a
conexão dura 5 min e o cliente pede outro ticket antes de expirar.

## Segurança

- `JWT_SECRET` é obrigatório (mín. 16 caracteres); o servidor não inicia sem ele.
- Senhas com bcrypt (custo 12). Hashes antigos (scrypt) são trocados no próximo login.
- Limite de tentativas: 8 falhas por IP + usuário travam o par por 15 min; 20 pedidos de auth por IP a cada 15 min.
- O login de convidado não abre conta com senha. Se `GUEST_ACCESS_CODE` estiver definido, o convidado precisa enviar `accessCode`.
- `PUT /state` aceita só a versão seguinte (`atual + 1`): cliente desatualizado recebe 409 e recarrega.
- Só o dono do time (ou o criador da liga) grava o estado, e o time dos outros técnicos humanos é mantido como está no servidor. Os times da IA vão com o estado de quem jogou a rodada.
- Estado limitado a 4 MB; corpo da requisição limitado a 5 MB.
- Gravação da rodada e do estado usam transação (`BEGIN IMMEDIATE`).
- CORS configurável via `CORS_ORIGIN` (padrão `*` para dev).

## Arquivos do jogo

`public/` é uma cópia de `tecnico-futebol/`. Depois de mudar o jogo, rode:

```bash
npm run sync-public    # copia tecnico-futebol/ para server/public/
npm run check-public   # falha se estiver diferente
```

O servidor publica `public/` com `express.static`, então o jogo vai junto com o código do servidor.

## Testes

```bash
npm test
```

Sobe um servidor de verdade com banco temporário e cobre: login, convidado, liga,
estado (dono do time, versão, tamanho, duas gravações ao mesmo tempo), claim,
rodada calculada no servidor e ticket do WebSocket.
