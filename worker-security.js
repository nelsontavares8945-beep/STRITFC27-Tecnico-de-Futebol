/**
 * =====================================================================
 * STRITFC27 — Módulo de Segurança do Worker (R4)
 * Especialidade R4: OWASP Top 10, Validação de Entrada, Sanitização,
 * Proteção de Endpoints e Cabeçalhos de Segurança (CORS, CSP, etc.).
 * =====================================================================
 */
export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const method = request.method;

    // Cabeçalhos de Segurança Padrão
    const securityHeaders = {
      'Content-Type': 'application/json; charset=UTF-8',
      'X-Content-Type-Options': 'nosniff',
      'X-Frame-Options': 'DENY',
      'X-XSS-Protection': '1; mode=block',
      'Strict-Transport-Security': 'max-age=31536000; includeSubDomains',
      'Content-Security-Policy': "default-src 'self'"
    };

    // Bloqueio de métodos não permitidos (A05:2021 - Security Misconfiguration)
    if (!['GET', 'POST'].includes(method)) {
      return new Response(JSON.stringify({ error: 'Método não permitido' }, null, 2), {
        status: 405,
        headers: securityHeaders
      });
    }

    // Endpoint seguro para listagem de times com validação de integridade financeira
    if (url.pathname === '/teams' && method === 'GET') {
      const teams = [
        { name: "Time A", value: 45000000 },
        { name: "Time B", value: 60000000 },
        { name: "Time C", value: 30000000 },
        { name: "Time D", value: 120000000 },
        { name: "Time E", value: 85000000 }
      ];

      // Sanitização / Validação básica de valores financeiros antes do envio
      const sanitizedTeams = teams.map(team => ({
        name: String(team.name).replace(/[<>]/g, ''), // Prevenção básica contra XSS/Injeção
        value: Number.isSafeInteger(team.value) && team.value >= 0 ? team.value : 0
      }));

      return new Response(JSON.stringify(sanitizedTeams, null, 2), {
        status: 200,
        headers: securityHeaders
      });
    }

    // Tratamento para rotas não encontradas
    return new Response(JSON.stringify({ error: 'Endpoint não encontrado' }, null, 2), {
      status: 404,
      headers: securityHeaders
    });
  }
};
