/* SM27 overlay — navegação superior (carregado depois de app.js) */
(function () {
  if (typeof ui === 'undefined') return;
  if (ui.navGroup === undefined) ui.navGroup = null;

  const NAV_GROUPS = [
    { key:'main', label:'Principal', items:[['home','🏠','Central'], ['missions','📋','Missões'], ['inbox','✉️','Mensagens']] },
    { key:'squad', label:'Elenco', items:[['squad','👥','Elenco'], ['lineup','👕','Escalação'], ['medical','🏥','DM'], ['contracts','📝','Contratos']] },
    { key:'tactics', label:'Tática', items:[['tactics','🎯','Tática e treino'], ['skills','🧠','Atributos'], ['stats','📊','Estatísticas']] },
    { key:'comps', label:'Competições', items:[['calendar','📅','Calendário'], ['league','🏆','Campeonato'], ['cup','🏅','Copa'], ['continental','🌎','Continental']] },
    { key:'market', label:'Mercado', items:[['market','🔄','Mercado'], ['youth','🌱','Base'], ['scout','🔭','Olheiros'], ['offers','📨','Propostas']] },
    { key:'club', label:'Clube', items:[['club','🏟️','Meu clube'], ['finance','💰','Finanças'], ['staff','🧑‍🏫','Comissão'], ['fans','🎟️','Torcida'], ['sponsors','🤝','Patrocínios'], ['dressing','🏟️','Vestiário'], ['rivals','⚔️','Rivalidades']] },
    { key:'career', label:'Carreira', items:[['career','📜','Carreira'], ['save','💾','Salvar']] },
  ];

  function cntFor(k) {
    if (!S) return 0;
    const unread = S.inbox.filter((m) => !m.read).length;
    if (k === 'inbox') return unread;
    if (k === 'offers') return S.offers.length;
    if (k === 'missions') return (claimableMissionsCount() + (dailyCanClaim() ? 1 : 0));
    return 0;
  }

  function renderTopNav() {
    const tn = document.getElementById('topnav');
    const dd = document.getElementById('nav-dropdown');
    if (!tn) return;
    if (!S) { tn.innerHTML = ''; if (dd) { dd.hidden = true; dd.innerHTML = ''; } return; }
    const unread = S.inbox.filter((m) => !m.read).length;
    tn.innerHTML = NAV_GROUPS.map((g) => {
      const active = g.items.some(([k]) => ui.screen === k);
      return '<button type="button" class="tn-group ' + (active ? 'on ' : '') + (ui.navGroup === g.key ? 'open' : '') + '" data-action="nav-group" data-group="' + g.key + '">' + esc(g.label) + ' ▾</button>';
    }).join('');
    if (dd) {
      if (!ui.navGroup) { dd.hidden = true; dd.innerHTML = ''; }
      else {
        const g = NAV_GROUPS.find((x) => x.key === ui.navGroup);
        if (g) {
          dd.hidden = false;
          dd.innerHTML = g.items.map(([k, ic, lb]) => {
            const cnt = cntFor(k);
            return '<button type="button" class="tn-item ' + (ui.screen === k ? 'on ' : '') + '" data-action="go" data-screen="' + k + '"><span class="ic">' + ic + '</span>' + esc(lb) + (cnt ? '<span class="cnt">' + cnt + '</span>' : '') + '</button>';
          }).join('');
        }
      }
    }
  }

  // registra handler nav-group
  if (typeof handlers !== 'undefined') {
    handlers['nav-group'] = (el) => {
      const g = el.dataset.group;
      ui.navGroup = (ui.navGroup === g) ? null : g;
      renderTopNav();
    };
    // envolve handler 'go' para fechar dropdown
    if (handlers['go']) {
      const origGo = handlers['go'];
      handlers['go'] = (el) => {
        ui.navGroup = null;
        origGo(el);
      };
    }
  }

  // clique fora fecha dropdown
  document.addEventListener('click', (e) => {
    const inside = !!(e.target.closest('#topnav') || e.target.closest('#nav-dropdown'));
    if (!inside && ui.navGroup) { ui.navGroup = null; renderTopNav(); }
  });

  // Escape fecha dropdown
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && ui.navGroup) { ui.navGroup = null; renderTopNav(); }
  });

  // observer: quando #drawer for repopulado (render() antigo), re-render topnav
  const drawer = document.getElementById('drawer');
  if (drawer) {
    const obs = new MutationObserver(() => { renderTopNav(); });
    obs.observe(drawer, { childList: true, subtree: true });
  }

  // render inicial
  renderTopNav();
})();