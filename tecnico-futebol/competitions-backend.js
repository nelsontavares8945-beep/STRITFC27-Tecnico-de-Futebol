/* =====================================================================
   STRITFC27 — Módulo Backend de Validação, Rotas e Persistência de Competições
   Especialidade R5: Backend (APIs REST, Validação, Banco de Dados, Auth, Logs)
   ===================================================================== */
(function (root) {
  'use strict';

  class CompetitionBackendService {
    constructor(dbConnection) {
      this.db = dbConnection || { query: async () => [] };
      this.logger = {
        info: (msg, meta) => console.log(`[INFO] ${new Date().toISOString()} - ${msg}`, meta || ''),
        error: (msg, err) => console.error(`[ERROR] ${new Date().toISOString()} - ${msg}`, err || '')
      };
    }

    async authenticateRequest(authHeader) {
      if (!authHeader || !authHeader.startsWith('Bearer ')) {
        throw new Error('Unauthorized: Token ausente ou inválido');
      }
      const token = authHeader.split(' ')[1];
      // Validação simulada de JWT / Token de sessão Backend
      if (token !== 'sfc-secure-backend-token-2027') {
        throw new Error('Forbidden: Token inválido');
      }
      return { userId: 'admin_backend', role: 'system_admin' };
    }

    validateCompetitionPayload(payload) {
      if (!payload || typeof payload !== 'object') {
        throw new Error('Payload inválido: esperado objeto JSON');
      }
      if (!payload.divisionId || typeof payload.divisionId !== 'string') {
        throw new Error('Campo obrigatório ausente ou inválido: divisionId');
      }
      if (!payload.teamNames || !Array.isArray(payload.teamNames) || payload.teamNames.length === 0) {
        throw new Error('Campo obrigatório ausente ou inválido: teamNames (deve ser um array não vazio)');
      }
      return true;
    }

    async handlePostSchedule(req, res) {
      try {
        this.logger.info('Recebida requisição POST /api/competitions/schedule');
        await this.authenticateRequest(req.headers['authorization']);
        
        const body = req.body;
        this.validateCompetitionPayload(body);

        const compEngine = root.SFC_COMP;
        if (!compEngine) {
          throw new Error('Motor de competições (SFC_COMP) não carregado no escopo');
        }

        const schedule = compEngine.buildLeagueSchedule(body.divisionId, body.teamNames, body.season, body.opts);
        const validation = compEngine.validateLeagueSchedule(schedule);

        this.logger.info(`Calendário gerado com sucesso para ${body.divisionId}`, validation);

        return {
          status: 200,
          success: true,
          data: {
            schedule,
            validation
          }
        };
      } catch (err) {
        this.logger.error('Erro ao processar criação de calendário', err);
        return {
          status: err.message.includes('Unauthorized') ? 401 : err.message.includes('Forbidden') ? 403 : 400,
          success: false,
          error: err.message
        };
      }
    }
  }

  const backendApi = {
    CompetitionBackendService
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = backendApi;
  if (root) root.SFC_BACKEND = backendApi;
})(typeof window !== 'undefined' ? window : (typeof globalThis !== 'undefined' ? globalThis : this));
