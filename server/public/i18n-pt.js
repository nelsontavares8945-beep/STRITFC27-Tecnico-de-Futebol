/* =====================================================================
   STRITFC27 — Módulo de Internacionalização (i18n) - PT-BR
   Especialidade R8: Extração de strings e suporte a múltiplos idiomas.
   ===================================================================== */
(function(root) {
  'use strict';

  const strings = {
    app_title: "STRITFC27 Técnico de Futebol",
    menu_career: "Modo Carreira",
    menu_competitions: "Competições",
    menu_settings: "Configurações",
    lbl_clubs: "Clubes",
    lbl_players: "Jogadores",
    lbl_countries: "Países",
    btn_start: "Iniciar Jogo",
    btn_save: "Salvar Jogo",
    btn_load: "Carregar Jogo",
    err_unknown_division: "Divisão desconhecida",
    err_not_enough_teams: "Poucos clubes para esta fase",
    msg_season_start: "Início da nova temporada de futebol."
  };

  function t(key) {
    return strings[key] || key;
  }

  const i18n = {
    locale: 'pt-BR',
    t: t,
    strings: strings
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = i18n;
  if (root) root.SFC_I18N = i18n;
})(typeof window !== 'undefined' ? window : (typeof globalThis !== 'undefined' ? globalThis : this));
