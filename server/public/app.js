'use strict';
const API = '';
let token = localStorage.getItem('sfc_token') || '';
let currentUser = null;
let currentLeague = null;
let ws = null;

function log(m){ const el=document.getElementById('log'); el.textContent += m + '\n'; el.scrollTop = el.scrollHeight; }

async function api(path, opts={}){
  const res = await fetch(API + path, {
    ...opts,
    headers: { 'Content-Type':'application/json', ...(token?{Authorization:'Bearer '+token}:{}) , ...(opts.headers||{}) }
  });
  const data = await res.json().catch(()=>({}));
  if (!res.ok) throw new Error(data.error || res.statusText);
  return data;
}

async function register(){
  try {
    const u=document.getElementById('user').value.trim();
    const p=document.getElementById('pass').value;
    const d=await api('/api/auth/register',{method:'POST',body:JSON.stringify({username:u,password:p})});
    token=d.token; currentUser=d.user; localStorage.setItem('sfc_token',token);
    afterAuth();
  } catch(e){ document.getElementById('authMsg').textContent=e.message; }
}
async function login(){
  try {
    const u=document.getElementById('user').value.trim();
    const p=document.getElementById('pass').value;
    const d=await api('/api/auth/login',{method:'POST',body:JSON.stringify({username:u,password:p})});
    token=d.token; currentUser=d.user; localStorage.setItem('sfc_token',token);
    afterAuth();
  } catch(e){ document.getElementById('authMsg').textContent=e.message; }
}

function afterAuth(){
  document.getElementById('auth').classList.add('hidden');
  document.getElementById('app').classList.remove('hidden');
  document.getElementById('who').textContent = currentUser.username;
  connectWs();
  loadMyLeagues();
}

function connectWs(){
  if (ws) ws.close();
  const proto = location.protocol === 'https:' ? 'wss' : 'ws';
  ws = new WebSocket(proto + '://' + location.host + '/ws?token=' + encodeURIComponent(token));
  ws.onopen = () => log('WS conectado');
  ws.onmessage = (e) => { log('WS: ' + e.data); try { const m=JSON.parse(e.data); if (m.type==='league-update'||m.type==='league-started'){ renderMembers(m.members); } } catch{} };
  ws.onclose = () => log('WS desconectado');
}

async function loadMyLeagues(){
  const d=await api('/api/leagues');
  renderList(d.leagues, 'minhas');
}
async function loadOpen(){
  const d=await api('/api/leagues/open');
  renderList(d.leagues, 'abertas');
}
function renderList(leagues, kind){
  const ul=document.getElementById('list');
  ul.innerHTML='';
  leagues.forEach(l=>{
    const li=document.createElement('li');
    li.innerHTML = `${l.name} (${l.code}) - ${l.status} <button onclick="openLeague('${l.code}')">Abrir</button> <button onclick="joinLeagueCode('${l.code}')">Entrar</button>`;
    ul.appendChild(li);
  });
}
function showCreate(){ document.getElementById('createBox').classList.toggle('hidden'); document.getElementById('joinBox').classList.remove('hidden'); }
async function createLeague(){
  const name=document.getElementById('leagueName').value.trim();
  const d=await api('/api/leagues',{method:'POST',body:JSON.stringify({name})});
  log('Liga criada: ' + d.league.code);
  currentLeague=d.league;
  openLeague(d.league.code);
}
async function joinLeague(){ joinLeagueCode(document.getElementById('joinCode').value.trim().toUpperCase()); }
async function joinLeagueCode(code){
  if(!code) return;
  const d=await api('/api/leagues/'+code+'/join',{method:'POST'});
  currentLeague=d.league;
  document.getElementById('teamBox').classList.remove('hidden');
  renderMembers(d.members);
  ws && ws.send(JSON.stringify({type:'join-room',leagueCode:code}));
  log('Entrou na liga ' + code);
}
async function openLeague(code){
  const d=await api('/api/leagues/'+code);
  currentLeague=d.league;
  document.getElementById('teamBox').classList.remove('hidden');
  renderMembers(d.members);
  ws && ws.send(JSON.stringify({type:'join-room',leagueCode:code}));
}
function renderMembers(members){
  const el=document.getElementById('members');
  el.innerHTML = '<h3>Membros</h3><ul>' + members.map(m=>`<li>${m.username} — ${m.team_name||'(sem time)'}</li>`).join('') + '</ul>';
}
async function pickTeam(){
  const name=document.getElementById('teamName').value.trim();
  const d=await api('/api/leagues/'+currentLeague.code+'/team',{method:'POST',body:JSON.stringify({teamName:name})});
  renderMembers(d.members);
  log('Time escolhido: ' + name);
}
async function startLeague(){
  const d=await api('/api/leagues/'+currentLeague.code+'/start',{method:'POST'});
  log('Liga iniciada: ' + d.league.status);
}
async function simMatchDemo(){
  try{
    const d=await api('/api/sim/match',{method:'POST',body:JSON.stringify({homeStrength:80,awayStrength:70})});
    log('Simulação: ' + d.homeGoals + ' x ' + d.awayGoals);
    if (currentLeague){
      const rd=await api('/api/leagues/'+currentLeague.code+'/simulate-round',{method:'POST',body:JSON.stringify({round:0,fixtures:[{home:'0',away:'1',homeStrength:80,awayStrength:72,cup:false}]})});
      log('Rodada simulada: ' + JSON.stringify(rd.results));
    }
  } catch(e){ log('Erro: ' + e.message); }
}

if (token){
  // try me
  api('/api/me').then(d=>{ currentUser={username:d.user.username,id:d.user.sub}; afterAuth(); }).catch(()=>{ token=''; localStorage.removeItem('sfc_token'); });
}