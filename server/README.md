# STRITFC27 — Servidor online (etapa 1)

Node.js + WebSocket + SQLite. Fornece login, ligas e salas em tempo real.

## Como rodar

```bash
cd server
cp .env.example .env
# edite .env e defina JWT_SECRET
npm install
npm start
```

Acesse http://localhost:3000

## Segurança (protótipo)
- `JWT_SECRET` é obrigatório (mín. 16 caracteres); o servidor não inicia sem ele.
- CORS configurável via `CORS_ORIGIN` (padrão `*` para dev).
- Rate limit básico nas rotas de auth (20 tentativas / 15 min por IP).
- `.env` está no `.gitignore`; nunca commite segredos.

## Próximos passos
- Etapa 2: mover a simulação de partida do `app.js` para o servidor (fonte da verdade).