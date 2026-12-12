/* =====================================================================
   RecGO · app.js
   Mesma lógica e mesmas rotas do front antigo (backend FastAPI sem
   alterações), com as telas do RecGO App v2.
   ===================================================================== */
'use strict';

const API = 'https://programando-o-futuro-6zpg.onrender.com';
const RAIO = 200;            // raio de proximidade em metros (igual ao front antigo)
const PTS_NIVEL = 100;       // sobe de nível a cada 100 pontos (igual ao front antigo)
const IMG = {
  logo: 'assets/recgo-logo.png',
  cidade: 'assets/login-cidade.png',
  rodOlinda: 'assets/rodape-olinda.png',
  rodRecife: 'assets/rodape-recife.png',
  mon: id => `assets/monumentos/${id}.jpg`,
  selo: id => `assets/selos/${id}.png`,
};
const CORES = ['#3E86B5', '#E07A5F', '#4E9A72', '#C46A9C', '#F2B53A'];   // cores de fachada

/* ---------------------------------------------------------------- estado */
const S = {
  tok: localStorage.getItem('access_token') || sessionStorage.getItem('access_token'),
  me: null, mons: [], conqs: [], favs: new Set(), favsLoaded: false, saved: new Set(), savedLoaded: false,
  pos: null, realPos: null, heading: null, gps: 'wait', demo: false, gpsOn: false,
  near: false, list: false, q: '', oxeClosed: null, nextClosed: false, awakeKey: '',
  preview: null, cur: null, story: null, layer: 1, Q: null, qa: null, quizOk: false,
  view: null, up: null, diarioTab: 'historias', redeeming: false, gpsAsked: false,
};
let map = null, mapReady = false, mapFail = false, userMk = null, pins = {}, raf = 0, qr = null;

/* ---------------------------------------------------------------- utilitários */
const $ = s => document.querySelector(s);
const scr = $('#scr'), bar = $('#bar'), tabs = $('#tabs'), mapui = $('#mapui'), modal = $('#modal');
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const ic = (n, cls = '') => `<span class="ms ${cls}" aria-hidden="true">${n}</span>`;
const img = (src, alt = '') => `<img src="${esc(src)}" alt="${esc(alt)}" loading="lazy" onerror="this.remove()">`;
const lvl = p => Math.floor(p / PTS_NIVEL) + 1;
const fmtN = n => Number(n || 0).toLocaleString('pt-BR');
const nm = m => m?.nome_monumento || m?.nome || '';
const ds = m => m?.descricao_monumento || m?.descricao || '';
const CID = {};   // cidade por id, vinda do /diario (o /monumentos não traz a cidade)
const cidadeOf = m => m?.cidade || CID[m?.id_monumento] || (m?.latitude == null ? 'Pernambuco' : (+m.latitude > -8.035 ? 'Olinda' : 'Recife'));
const corOf = id => CORES[(+id || 0) % CORES.length];
const iniciais = n => String(n || '?').split(/\s+/).filter(Boolean).map(w => w[0]).slice(0, 2).join('').toUpperCase() || '?';
const excerpt = (t, n = 110) => { t = String(t || ''); return t.length > n ? t.slice(0, t.lastIndexOf(' ', n) > 0 ? t.lastIndexOf(' ', n) : n) + '…' : t; };
const hav = (a, b, c, d) => { const r = Math.PI / 180, x = Math.sin((c - a) * r / 2) ** 2 + Math.cos(a * r) * Math.cos(c * r) * Math.sin((d - b) * r / 2) ** 2; return 12742000 * Math.asin(Math.sqrt(x)); };
const dist = m => S.pos && m.latitude != null ? hav(S.pos.lat, S.pos.lng, +m.latitude, +m.longitude) : null;
const fmtDist = d => d == null ? '' : d < 1000 ? 'a ' + Math.max(10, Math.round(d / 10) * 10) + ' m de você' : 'a ' + (d / 1000).toFixed(1).replace('.', ',') + ' km de você';
const feitos = () => new Set(S.conqs.map(c => c.id_monumento));
const byId = id => S.mons.find(m => m.id_monumento === +id);
const stateOf = m => feitos().has(m.id_monumento) ? 'col' : ((S.gps !== 'denied' || S.demo) && dist(m) != null && dist(m) <= RAIO ? 'awake' : 'sleep');
const ptsLabel = p => fmtN(p) + ' pts';
/* datas do backend vêm sem fuso (UTC) e às vezes com microssegundos */
const fmtData = s => { if (!s) return ''; let t = String(s).replace(/(\.\d{3})\d+/, '$1'); if (!/[zZ]|[+-]\d\d:?\d\d$/.test(t)) t += 'Z'; const d = new Date(t); return isNaN(d) ? '' : d.toLocaleDateString('pt-BR'); };

function toast(t) {
  const e = $('#toast'); e.textContent = t; e.hidden = false;
  e.style.animation = 'none'; void e.offsetWidth; e.style.animation = '';
  clearTimeout(toast.t); toast.t = setTimeout(() => e.hidden = true, 3800);
}
function waking(v) { $('#waking').hidden = !v; }

/* ---------------------------------------------------------------- API (mesma do front antigo) */
class Offline extends Error {}
let slow = 0;   // quantas chamadas estão demorando (a tela "acordando" só some quando todas acabam)
async function api(p, o = {}) {
  let isSlow = false;
  const t = setTimeout(() => { isSlow = true; slow++; waking(true); }, 1500);
  const done = () => { clearTimeout(t); if (isSlow) { isSlow = false; slow = Math.max(0, slow - 1); } if (!slow) waking(false); };
  try {
    const r = await fetch(API + p, { ...o, headers: { 'Content-Type': 'application/json', ...(S.tok ? { Authorization: 'Bearer ' + S.tok } : {}) } });
    done(); $('#offline').hidden = true;
    let d = null; try { d = await r.json(); } catch (e) { }
    if ((r.status === 401 || r.status === 403) && p !== '/login') {
      if (S.tok) { out(true); throw new Error('Sessão expirada. Entre novamente.'); }
      throw new Error('Entre na sua conta para continuar.');
    }
    if (!r.ok) { const e = new Error(typeof d?.detail === 'string' ? d.detail : d?.detail?.[0]?.msg || 'Erro ' + r.status); e.status = r.status; throw e; }
    return d;
  } catch (e) {
    done();
    if (e instanceof TypeError) { $('#offline').hidden = false; throw new Offline('Sem conexão ou servidor acordando. Tente de novo.'); }
    throw e;
  }
}
const run = f => Promise.resolve().then(f).catch(e => { if (!(e instanceof Offline)) toast(e.message); });

async function loadMons() { if (!S.mons.length) S.mons = await api('/monumentos'); }
async function loadConqs() {
  const d = await api('/diario').catch(e => { if (e instanceof Offline) throw e; return { conquistas: [] }; });
  S.conqs = d.conquistas || [];
  [...S.conqs, ...(d.favoritos || [])].forEach(x => { if (x.cidade) CID[x.id_monumento] = x.cidade; });
  return d;
}
async function loadFavs(force) { if (S.favsLoaded && !force) return; S.favs = new Set((await api('/favoritos')).map(f => f.id_monumento)); S.favsLoaded = true; }
async function loadSaved(force) { if (S.savedLoaded && !force) return []; const l = await api('/narrativas/salvas'); S.saved = new Set(l.map(s => s.id_narrativa_monumento)); S.savedLoaded = true; return l; }

/* ---------------------------------------------------------------- navegação */
/* desliga a câmera; a próxima leitura espera esta terminar de soltar o aparelho */
let qrStopping = Promise.resolve();
function stopQr() { if (qr) { const q = qr; qr = null; qrStopping = q.stop().catch(() => { }).then(() => { try { q.clear(); } catch (e) { } }); } }
function show(html, o = {}) {
  stopQr(); modal.hidden = true; modal.innerHTML = '';
  S.up = o.up || null; if (S.up) arm();
  scr.hidden = false; scr.className = 'scroll' + (o.night ? ' night' : '');
  scr.innerHTML = html; scr.scrollTop = 0;
  if (o.bar) { bar.innerHTML = o.bar; bar.hidden = false; bar.className = o.night ? 'night' : ''; } else { bar.hidden = true; bar.innerHTML = ''; }
  setTabs(o.tab);
  mapui.hidden = true;
}
function setTabs(on) {
  if (!on) { tabs.hidden = true; return; }
  tabs.hidden = false;
  tabs.innerHTML = [['mapa', 'Mapa', 'map'], ['missoes', 'Missões', 'flag'], ['album', 'Álbum', 'photo_album'], ['perfil', 'Perfil', 'person']]
    .map(([k, l, i]) => `<button type="button" class="tab ${k === on ? 'on' : ''}" data-a="tab" data-v="${k}" aria-label="${l}"${k === on ? ' aria-current="page"' : ''}><span class="tarch">${ic(i)}</span><b>${l}</b></button>`).join('');
}
function out(expired) {
  stopQr(); S.tok = S.me = null; S.conqs = []; S.favsLoaded = S.savedLoaded = false;
  S.demo = false; S.pos = S.realPos; S.cur = S.story = S.preview = null; S.oxeClosed = null; S.nextClosed = false;
  localStorage.removeItem('access_token'); sessionStorage.removeItem('access_token');
  auth('login', expired);
}

/* =====================================================================
   01 LOGIN  ·  02 CADASTRO
   ===================================================================== */
function auth(m, expired) {
  S.view = () => auth(m);
  const c = m === 'cad';
  if (!c) {
    show(`<div class="pg" style="padding-top:0;padding-bottom:120px">
      <div class="login-hero">
        <img class="logo" src="${IMG.logo}" alt="RecGO">
        <p>Recife e Olinda têm muito para você descobrir.</p>
        <img class="city" src="${IMG.cidade}" alt="Ilustração de Olinda e Recife: casario colorido, ponte sobre o rio e a rosa dos ventos do Marco Zero">
      </div>
      ${expired ? `<div class="notice n-info">${ic('schedule')}<span>Sua sessão expirou. Entre de novo para continuar de onde parou; seus selos estão guardados.</span></div>` : ''}
      <form id="f" class="col gap12" novalidate>
        <div class="field"><label for="em">E-mail</label><div class="inp">${ic('mail')}<input id="em" name="email" type="email" autocomplete="email" placeholder="voce@email.com" required></div></div>
        <div class="field"><label for="pw">Senha</label><div class="inp pw">${ic('lock')}<input id="pw" name="senha" type="password" autocomplete="current-password" placeholder="Sua senha" required><button type="button" class="ico-btn" data-a="pw" aria-label="Mostrar senha">${ic('visibility', 'ic22')}</button></div></div>
        <div class="between"><label class="check"><input type="checkbox" id="keep" checked> Manter conectado</label><button type="button" class="lnk plain" style="font-size:14px" data-a="toast" data-v="Recuperação de senha em breve.">Esqueci minha senha</button></div>
        <div id="ferr" class="err-line" hidden></div>
      </form>
      <div class="or">ou continue com</div>
      <button type="button" class="btn-g" disabled><b style="font-size:18px">G</b> Google (em breve)</button>
      <div class="center label" style="font-size:15px">Ainda não tem conta? <button type="button" class="lnk" data-a="auth" data-v="cad">Criar conta</button></div>
      <div class="safe-note">${ic('auto_stories')}<span>Suas histórias e conquistas ficam guardadas no seu perfil.</span></div>
      <div class="center"><button type="button" class="lnk plain" style="font-size:14px" data-a="toast" data-v="Ajuda em breve.">Precisa de ajuda?</button></div>
    </div>`, { bar: `<button class="btn" type="submit" form="f" id="fbtn">Entrar</button>` });
  } else {
    show(`<div class="pg">
      <div class="auth-top"><button type="button" class="round" data-a="auth" data-v="login" aria-label="Voltar">${ic('arrow_back', 'ic24')}</button><img src="${IMG.logo}" alt="RecGO"></div>
      <div class="col gap8"><span class="tag">Sua primeira camada</span><div class="h-title" style="font-size:25px">Toda cidade tem camadas. Qual vai ser a sua primeira?</div>
      <p class="label" style="margin:0">Crie sua conta e guarde cada descoberta.</p></div>
      <form id="f" class="col gap12" novalidate>
        <div class="field"><label for="nm">Nome</label><div class="inp">${ic('person')}<input id="nm" name="nome" autocomplete="name" placeholder="Como quer ser chamado" required></div></div>
        <div class="field"><label for="em">E-mail</label><div class="inp">${ic('mail')}<input id="em" name="email" type="email" autocomplete="email" placeholder="voce@email.com" required></div></div>
        <div class="field"><label for="pw">Senha</label><div class="inp pw">${ic('lock')}<input id="pw" name="senha" type="password" autocomplete="new-password" placeholder="Crie uma senha" minlength="6" maxlength="72" required data-in="senha"><button type="button" class="ico-btn" data-a="pw" aria-label="Mostrar senha">${ic('visibility', 'ic22')}</button></div>
        <div class="hint" id="pwh">${ic('info')}De 6 a 72 caracteres</div></div>
        <div id="ferr" class="err-line" hidden></div>
        <button class="btn" type="submit" id="fbtn" style="margin-top:4px">Criar conta</button>
      </form>
      <div class="center label" style="font-size:15px">Já tem conta? <button type="button" class="lnk" data-a="auth" data-v="login">Entrar</button></div>
      <div class="safe-note">${ic('auto_stories')}<span>Suas histórias e conquistas ficam guardadas no seu perfil.</span></div>
    </div>`, { up: () => auth('login') });
  }
  $('#f').onsubmit = e => {
    e.preventDefault();
    const d = Object.fromEntries(new FormData(e.target)), err = $('#ferr'), b = $('#fbtn');
    const fail = t => { err.innerHTML = ic('error', 'ic18') + esc(t); err.hidden = false; };
    err.hidden = true;
    if (c && !String(d.nome || '').trim()) return fail('Diga como quer ser chamado.');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.email || '')) return fail('Confira o e-mail.');
    if (c && (d.senha.length < 6 || d.senha.length > 72)) return fail('A senha precisa ter de 6 a 72 caracteres.');
    if (!d.senha) return fail('Digite sua senha.');
    b.disabled = true; b.innerHTML = `<span class="spin"></span>${c ? 'Criando conta…' : 'Entrando…'}`;
    (async () => {
      if (c) await api('/cadastrar', { method: 'POST', body: JSON.stringify({ nome: d.nome.trim(), email: d.email, senha: d.senha }) });
      const r = await api('/login', { method: 'POST', body: JSON.stringify({ email: d.email, senha: d.senha }) });
      S.tok = r.access_token; (c || $('#keep')?.checked ? localStorage : sessionStorage).setItem('access_token', S.tok);
      S.me = null; await mapv();
    })().catch(e => { b.disabled = false; b.textContent = c ? 'Criar conta' : 'Entrar'; if (!(e instanceof Offline)) fail(e.message); });
  };
}

/* =====================================================================
   03 MAPA  (MapLibre + OpenFreeMap, pins com foto, anel de proximidade)
   ===================================================================== */
async function mapv() {
  S.view = mapv;
  const [u] = await Promise.all([api('/usuarios/me'), loadConqs(), loadMons()]);
  S.me = u;
  stopQr(); scr.hidden = true; bar.hidden = true; modal.hidden = true; mapui.hidden = false; S.up = null;
  setTabs('mapa');
  initMap(); gps();
  renderMapUI();
  if (map) { map.resize(); syncPins(); }
}

function renderMapUI() {
  const me = S.me;
  mapui.innerHTML = `
    <div class="map-top">
      <button type="button" class="logo-pill" data-a="center" aria-label="RecGO · centralizar"><img src="${IMG.logo}" alt="RecGO"></button>
      <button type="button" class="lv-pill" data-a="tab" data-v="perfil"><span>Nível ${lvl(me.pontos_totais)}</span>${ptsLabel(me.pontos_totais)}</button>
    </div>
    <div class="search-card" id="sc">
      <div class="search-row">
        <div class="hello grow"><b>Olá, ${esc(me.nome.split(' ')[0])}!</b><span>Que camada você vai descobrir?</span></div>
        <button type="button" class="chip terra ${S.near ? 'on' : ''}" data-a="near" aria-pressed="${S.near}">${ic('near_me')}Perto de mim</button>
      </div>
      <div class="search-row">
        <label class="search">${ic('search')}<input id="q" type="search" placeholder="Buscar lugar" value="${esc(S.q)}" data-in="busca" aria-label="Buscar lugar"></label>
        <button type="button" class="chip ${S.list ? 'on' : ''}" data-a="list">${ic(S.list ? 'map' : 'list')}${S.list ? 'Mapa' : 'Lista'}</button>
      </div>
    </div>
    <div id="lst" class="list-panel" ${S.list ? '' : 'hidden'}></div>
    <div id="dyn"></div>`;
  renderDyn(); lista(); layout();
}

/* Partes que mudam com o GPS: cartões, botão de centralizar, lista */
function renderDyn() {
  const d = $('#dyn'); if (!d || mapui.hidden) return;
  tabs.hidden = !!S.preview;
  if (S.list) { setDyn(d, S.preview ? sheetHTML() : '', null); return; }
  const f = feitos(), awake = S.mons.filter(m => stateOf(m) === 'awake').sort((a, b) => dist(a) - dist(b));
  const ox = awake[0] && S.oxeClosed !== awake[0].id_monumento ? awake[0] : null;
  let card = '';
  if (S.gps === 'denied' && !S.demo) {
    card = `<div class="gps-card" id="card"><div class="row" style="align-items:flex-start">${ic('location_off', 'ic24')}<div class="col gap6"><span class="h-card" style="font-size:16px">Localização desligada</span><span class="label">Dá para explorar o mapa e ler as histórias. Para acordar os monumentos, o RecGO precisa saber onde você está.</span></div></div>
      <button type="button" class="btn" data-a="gpsOn">${ic('my_location', 'ic20')}Ativar localização</button></div>`;
  }
  let bottom = '';
  if (ox) {
    bottom = `<div class="float-card oxe" id="bcard"><div class="thumb" style="background-color:${corOf(ox.id_monumento)}"><div>${img(IMG.mon(ox.id_monumento))}</div></div>
      <div class="grow col gap6" style="gap:4px;padding-right:18px"><div class="oxe-t">Oxe, você chegou!</div><div class="label">${esc(nm(ox))} acordou.</div>
      <button type="button" class="btn-mini" data-a="mon" data-v="${ox.id_monumento}">Ver história</button></div>
      <button type="button" class="x" data-a="oxeX" data-v="${ox.id_monumento}" aria-label="Fechar">${ic('close', 'ic20')}</button></div>`;
  } else if (!S.nextClosed && S.mons.length) {
    const i = prox(), m = S.mons[i], ja = f.has(m.id_monumento), tudo = f.size >= S.mons.length;
    bottom = `<div class="float-card next-card" id="bcard"><div class="arch-mini">${img(IMG.mon(m.id_monumento))}</div>
      <div class="grow col" style="gap:3px;padding-right:18px"><span class="cap" style="color:var(--janela)">${tudo ? 'Roteiro concluído!' : ja ? 'Local já explorado' : 'Próxima descoberta'}</span>
      <b style="font-size:17px;font-weight:800;line-height:1.2">${esc(nm(m))}</b><span class="label" style="font-size:13px">${esc(cidadeOf(m))}${dist(m) != null ? ' · ' + fmtDist(dist(m)) : ''}</span>
      <div class="between" style="margin-top:4px"><span class="tag ${ja ? 'green' : ''}" style="font-size:11px;padding:3px 9px">${ja ? '✓ Visitado' : '+ Novo local'}</span><button type="button" class="lnk plain" style="font-size:14px" data-a="pv" data-v="${m.id_monumento}">Ver local →</button></div></div>
      <button type="button" class="x" data-a="nextX" aria-label="Fechar">${ic('close', 'ic20')}</button></div>`;
  }
  const html = card + bottom +
    (S.demo ? `<button type="button" class="demo-chip" id="demo" data-a="demoOff">${ic('bolt', 'ic18')}Modo demo · voltar ao GPS</button>` : '') +
    `<button type="button" class="fab" id="fab" data-a="center" aria-label="Centralizar em mim">${ic('my_location')}</button>
     <div class="attr" id="attr">© OpenStreetMap · OpenFreeMap</div>` +
    (S.preview ? sheetHTML() : '');
  setDyn(d, html, ox ? ox.id_monumento : null);
}
/* troca o HTML só se mudou; a animação de entrada só roda quando o cartão ou a bandeja são novos */
function setDyn(d, html, oxId) {
  if (d._html === html) return;
  d._html = html; d.innerHTML = html;
  const o = d.querySelector('.oxe'); if (o && oxId === d._oxe) o.style.animation = 'none';
  const sh = d.querySelector('.sheet'); if (sh && S.preview === d._sheet) sh.style.animation = 'none';
  d._oxe = oxId; d._sheet = S.preview;
  layout();
}

/* posiciona os elementos flutuantes de acordo com a altura dos cartões */
function layout() {
  const base = (tabs.hidden ? 0 : tabs.offsetHeight) + 12, bc = $('#bcard'), fab = $('#fab'), attr = $('#attr'), demo = $('#demo');
  let y = base;
  if (bc) { bc.style.bottom = y + 'px'; y += bc.offsetHeight + 12; }
  if (fab) fab.style.bottom = y + 'px';
  if (demo) { demo.style.bottom = y + 7 + 'px'; y += 58; }
  if (attr) attr.style.bottom = (demo ? y : y + 15) + 'px';
  const sc = $('#sc'), l = $('#lst'), gc = $('#card');
  if (sc && l) l.style.top = (sc.offsetTop + sc.offsetHeight + 10) + 'px';
  if (sc && gc) gc.style.top = (sc.offsetTop + sc.offsetHeight + 10) + 'px';
}

function prox() {
  const f = feitos();
  let best = -1, bd = Infinity;
  S.mons.forEach((m, i) => { if (f.has(m.id_monumento)) return; const d = dist(m); if (d != null && d < bd) { bd = d; best = i; } });
  if (best >= 0) return best;
  const i = S.mons.findIndex(m => !f.has(m.id_monumento));
  return i >= 0 ? i : 0;
}

function lista() {
  const l = $('#lst'); if (!l) return;
  const norm = s => (s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
  const q = norm(S.q.trim());
  let a = S.mons.map(m => ({ m, d: dist(m), st: stateOf(m) })).filter(x => !q || norm(`${nm(x.m)} ${cidadeOf(x.m)}`).includes(q));
  if (S.near) a = a.filter(x => x.d != null).sort((x, y) => x.d - y.d);
  const html = a.map(({ m, d, st }) => `<button type="button" class="li-mon" data-a="pv" data-v="${m.id_monumento}">
      <div class="pic ${st}">${img(IMG.mon(m.id_monumento))}</div>
      <div class="grow"><b>${esc(nm(m))}</b><small>${esc(cidadeOf(m))}${d != null ? ' · ' + fmtDist(d) : ''}${st === 'awake' ? ' · <span class="here">você está aqui</span>' : ''}${st === 'col' ? ' · ✓ visitado' : ''}</small></div>${ic('chevron_right', 'ic22')}</button>`).join('')
    || `<p class="empty">Nenhum lugar encontrado.${S.near ? ' Ative o GPS para ver os lugares perto de você.' : ''}</p>`;
  if (l._html !== html) { l._html = html; l.innerHTML = html; }
  // a busca também apaga os pins que não combinam
  Object.entries(pins).forEach(([id, p]) => p.el.classList.toggle('dim', !!q && !a.some(x => x.m.id_monumento === +id)));
}

/* ---------------------------------------------------------------- MapLibre */
function initMap() {
  if (map || mapFail) return;
  if (!window.maplibregl) { mapFail = true; S.list = true; return; }
  try {
    map = new maplibregl.Map({
      container: 'map', style: 'https://tiles.openfreemap.org/styles/positron',
      center: [-34.87, -8.04], zoom: 12.4, attributionControl: false, dragRotate: false, pitchWithRotate: false,
    });
    map.touchZoomRotate.disableRotation(); map.keyboard.disableRotation();
    map.on('error', e => console.warn('Mapa:', e?.error?.message || e));
    map.on('load', () => {
      recolor();
      const empty = { type: 'FeatureCollection', features: [] };
      map.addSource('ring', { type: 'geojson', data: empty });
      map.addSource('pulse', { type: 'geojson', data: empty });
      map.addLayer({ id: 'ring-fill', type: 'fill', source: 'ring', paint: { 'fill-color': '#027A9A', 'fill-opacity': 0.09 } });
      map.addLayer({ id: 'ring-line', type: 'line', source: 'ring', paint: { 'line-color': '#027A9A', 'line-width': 2, 'line-opacity': 0.55 } });
      map.addLayer({ id: 'pulse', type: 'line', source: 'pulse', paint: { 'line-color': '#027A9A', 'line-width': 3, 'line-opacity': 0.6 } });
      mapReady = true;
      syncPins(); placeUser(); lista();
      const pts = S.mons.filter(m => m.latitude != null);
      if (S.pos) map.jumpTo({ center: [S.pos.lng, S.pos.lat], zoom: 15.5 });
      else if (pts.length) { const b = new maplibregl.LngLatBounds(); pts.forEach(m => b.extend([+m.longitude, +m.latitude])); map.fitBounds(b, { padding: { top: 200, bottom: 220, left: 40, right: 40 }, duration: 0 }); }
      pulse();
    });
    map.on('click', () => { if (S.preview) closePreview(); });
    setTimeout(() => { if (!mapReady && !S.list) { S.list = true; if (!mapui.hidden) renderMapUI(); toast('O mapa está demorando para carregar. Mostrando a lista.'); } }, 15000);
  } catch (e) {
    console.warn('Mapa indisponível', e); mapFail = true; map = null; S.list = true;
    toast('Não foi possível abrir o mapa neste aparelho. Mostrando a lista.');
  }
}
function recolor() {
  map.getStyle().layers.forEach(l => {
    const sl = l['source-layer'], id = l.id;
    const set = (p, v) => { try { map.setPaintProperty(id, p, v); } catch (e) { } };
    const hide = () => { try { map.setLayoutProperty(id, 'visibility', 'none'); } catch (e) { } };
    if (l.type === 'background') set('background-color', '#F5EFE0');
    else if (sl === 'water' && l.type === 'fill') set('fill-color', '#BCDDE4');
    else if (sl === 'waterway' && l.type === 'line') set('line-color', '#BCDDE4');
    else if (sl === 'park' || (sl === 'landcover' && /wood|grass|park|forest|scrub|meadow/.test(id))) { if (l.type === 'fill') { set('fill-color', '#D3E2C2'); set('fill-opacity', 0.9); } }
    else if ((sl === 'landuse' || sl === 'landcover') && l.type === 'fill') set('fill-color', '#EFE6D1');
    else if (sl === 'building') { if (l.type === 'fill') { set('fill-color', '#EADCC2'); set('fill-outline-color', '#E0CFAF'); } else hide(); }
    else if (sl === 'transportation' && l.type === 'line') set('line-color', /casing|outline/.test(id) ? '#E2D2B2' : '#FFFBF1');
    else if (sl === 'boundary' || sl === 'aeroway') hide();
    else if (l.type === 'symbol') {
      if (sl === 'place' || sl === 'water_name') { set('text-color', sl === 'water_name' ? '#027A9A' : '#02495B'); set('text-halo-color', '#F5EFE0'); }
      else hide();
    }
  });
}
function pinHTML(m, st) {
  const S0 = st === 'awake' ? 60 : 52, tl = S0 / 2 - 8;
  const z = (i, sz, l, t) => `<span class="z" style="left:${l}px;top:${t}px;font-size:${sz}px;animation-delay:${i * 0.6}s">z</span>`;
  return `<div class="pin ${st}" style="width:${S0}px;height:${S0 + 10}px">
    ${st === 'awake' ? `<div class="ring" style="width:${S0}px;height:${S0}px"></div>` : ''}
    <div class="tip" style="left:${tl}px;top:${S0 - 5}px"></div>
    <div class="ph" style="width:${S0}px;height:${S0}px">${img(IMG.mon(m.id_monumento))}</div>
    ${st === 'col' ? `<div class="ok">${ic('check')}</div>` : ''}
    ${st === 'sleep' ? `<div class="zb1"></div><div class="zb2"></div><div class="zb3">${z(0, 8, 6, 18)}${z(1, 10, 14, 16)}${z(2, 12, 23, 14)}</div>` : ''}
  </div>`;
}
function makePins() {
  if (!mapReady) return;
  S.mons.forEach(m => {
    if (m.latitude == null || pins[m.id_monumento]) return;
    const el = document.createElement('div');
    el.setAttribute('role', 'button'); el.tabIndex = 0;
    const open = e => { e.stopPropagation(); run(() => openPreview(m.id_monumento)); };
    el.addEventListener('click', open);
    el.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') open(e); });
    const mk = new maplibregl.Marker({ element: el, anchor: 'bottom' }).setLngLat([+m.longitude, +m.latitude]).addTo(map);
    pins[m.id_monumento] = { el, mk, st: null };
  });
}
function syncPins() {
  if (!mapReady) return;
  makePins();
  S.mons.forEach(m => {
    const p = pins[m.id_monumento]; if (!p) return;
    const st = stateOf(m); if (p.st === st) return;
    p.st = st; p.el.innerHTML = pinHTML(m, st);
    p.el.setAttribute('aria-label', nm(m) + (st === 'col' ? ', resgatado' : st === 'awake' ? ', acordado' : ', adormecido'));
    p.el.style.zIndex = st === 'awake' ? 5 : st === 'col' ? 2 : 1;
  });
}
function circle(c, r, n = 72) {
  const k = Math.cos(c.lat * Math.PI / 180), pts = [];
  for (let i = 0; i <= n; i++) { const a = i / n * 2 * Math.PI; pts.push([c.lng + r * Math.cos(a) / (111320 * k), c.lat + r * Math.sin(a) / 110540]); }
  return { type: 'Feature', properties: {}, geometry: { type: 'Polygon', coordinates: [pts] } };
}
function placeUser() {
  if (!mapReady) return;
  const on = S.pos && (S.gps !== 'denied' || S.demo);
  if (on && !userMk) {
    const el = document.createElement('div'); el.className = 'user-mk'; el.innerHTML = '<div class="cone"></div><div class="dot"></div>';
    userMk = new maplibregl.Marker({ element: el }).setLngLat([S.pos.lng, S.pos.lat]).addTo(map);
  }
  if (userMk) {
    userMk.getElement().style.visibility = on ? 'visible' : 'hidden';
    if (on) userMk.setLngLat([S.pos.lng, S.pos.lat]);
    const cone = userMk.getElement().querySelector('.cone');
    cone.style.display = S.heading == null || S.demo ? 'none' : '';
    if (S.heading != null) cone.style.transform = `rotate(${S.heading}deg)`;
  }
  try {
    map.getSource('ring').setData(on ? circle(S.pos, RAIO) : { type: 'FeatureCollection', features: [] });
    ['ring-fill', 'ring-line', 'pulse'].forEach(id => map.setLayoutProperty(id, 'visibility', on ? 'visible' : 'none'));
  } catch (e) { }
}
function pulse() {
  cancelAnimationFrame(raf);
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let last = 0;
  const loop = now => {
    if (S.pos && !mapui.hidden && !reduce && now - last > 50) {
      last = now;
      const t = (now % 2600) / 2600;
      try { map.getSource('pulse').setData(circle(S.pos, RAIO * t, 48)); map.setPaintProperty('pulse', 'line-opacity', 0.7 * (1 - t)); } catch (e) { }
    }
    raf = requestAnimationFrame(loop);
  };
  raf = requestAnimationFrame(loop);
}

/* ---------------------------------------------------------------- GPS */
function gps() {
  if (S.gpsOn) return;
  if (!navigator.geolocation) { S.gps = 'denied'; return; }
  S.gpsOn = true;
  navigator.geolocation.watchPosition(p => {
    S.realPos = { lat: p.coords.latitude, lng: p.coords.longitude };
    S.heading = Number.isFinite(p.coords.heading) ? p.coords.heading : null;
    S.gps = 'ok';
    if (!S.demo) { const first = !S.pos; S.pos = S.realPos; onPos(first); }
  }, e => {
    if (e.code === 1) {
      if (S.gpsAsked) toast('A localização está bloqueada. Libere no cadeado ao lado do endereço ou nas configurações do navegador.');
      S.gps = 'denied'; S.gpsOn = false; S.gpsAsked = false; if (!S.demo) { S.pos = null; onPos(); }
    }
  }, { enableHighAccuracy: true, maximumAge: 5000 });
}
function onPos(first) {
  placeUser(); syncPins();
  const now = S.mons.filter(m => stateOf(m) === 'awake').map(m => m.id_monumento), before = (S.awakeKey || '').split(',');
  if (now.some(id => !before.includes(String(id)))) { try { navigator.vibrate && navigator.vibrate([80, 40, 120]); } catch (e) { } }
  S.awakeKey = now.join(',');
  if (!mapui.hidden) {
    if (first && map && S.pos) map.easeTo({ center: [S.pos.lng, S.pos.lat], zoom: 15.5, duration: 900 });
    renderDyn(); lista();
  }
}

/* =====================================================================
   04 PRÉVIA (bandeja sobre o mapa)
   ===================================================================== */
async function openPreview(id) {
  S.preview = +id; arm();
  renderDyn();
  if (!S.favsLoaded) loadFavs().then(() => { if (S.preview === +id) renderDyn(); }).catch(() => { });
  if (S.list) return;
  const m = byId(id);
  if (map && m?.latitude != null) map.easeTo({ center: [+m.longitude, +m.latitude], zoom: Math.max(15.5, map.getZoom()), padding: { top: 0, bottom: 380, left: 0, right: 0 }, duration: 700 });
}
function closePreview() {
  S.preview = null; renderDyn();
  if (map) map.easeTo({ padding: { top: 0, bottom: 0, left: 0, right: 0 }, duration: 500 });
}
function sheetHTML() {
  const m = byId(S.preview); if (!m) return '';
  const st = stateOf(m), d = dist(m), fav = S.favs.has(m.id_monumento), off = S.gps === 'denied' && !S.demo;
  return `<div class="sheet-bg" data-a="closePv"></div>
  <div class="sheet" role="dialog" aria-label="${esc(nm(m))}">
    <div class="grab"></div>
    <div class="pv-head">
      <div class="pv-arch"><div>${img(IMG.mon(m.id_monumento), nm(m))}</div></div>
      <div class="grow col gap6" style="padding-bottom:4px">
        <div class="between"><span class="tag">${esc(cidadeOf(m))}</span><button type="button" class="ico-btn" style="margin:-10px -10px -10px 0" data-a="fav" aria-label="${fav ? 'Remover dos favoritos' : 'Favoritar'}" aria-pressed="${fav}">${ic('favorite', 'ic30' + (fav ? ' fill' : ''))}</button></div>
        <div style="font-size:22px;font-weight:800;line-height:1.15;letter-spacing:-.01em">${esc(nm(m))}</div>
        ${d != null ? `<div class="dist">${ic('near_me', 'ic18')}${fmtDist(d)}</div>` : ''}
      </div>
    </div>
    <div class="meta"><span class="tag gold">+${fmtN(m.pontos || 10)} pontos possíveis</span><span class="tag soft">${ic('schedule', 'ic18')}3 min · 1 missão</span><span class="tag ${st === 'col' ? 'green' : 'soft'}">${st === 'col' ? '✓ Visitado' : '+ Novo local'}</span></div>
    <div class="body">${esc(ds(m)) || 'Um lugar cheio de histórias esperando por você.'}</div>
    ${st === 'col' ? `<div class="notice n-ok">${ic('verified')}<span>Este selo já está no seu álbum.</span></div>`
      : st === 'awake' ? `<div class="notice n-awake">${ic('wb_sunny')}<span>Acordado! Você está dentro do anel dele.</span></div>`
        : `<div class="notice n-sleep">${ic('bedtime')}<span>${off ? 'Sua localização está desligada. Ative-a para acordar este monumento quando estiver perto dele.' : `Este monumento está dormindo. Chegue a ${RAIO} m dele para acordá-lo.`}</span></div>`}
    <div class="col gap10">
      <button type="button" class="btn" data-a="mon" data-v="${m.id_monumento}">Ver história</button>
      ${st === 'sleep' ? `<button type="button" class="btn-demo" data-a="teleport" data-v="${m.id_monumento}">${ic('bolt', 'ic20')}Teleportar · modo demo</button>` : ''}
    </div>
    <p class="cap center muted" style="margin:0;font-weight:600">Você pode explorar sem compartilhar sua localização exata.</p>
  </div>`;
}
function teleport(id) {
  const m = byId(id); if (!m || m.latitude == null) return;
  S.demo = true; S.pos = { lat: +m.latitude - 0.00014, lng: +m.longitude + 0.00016 }; S.oxeClosed = null; S.preview = null;
  if (map) map.flyTo({ center: [S.pos.lng, S.pos.lat], zoom: 16.6, duration: 1600, padding: { top: 0, bottom: 0, left: 0, right: 0 } });
  onPos(); renderDyn();
}

/* =====================================================================
   05/06 MONUMENTO  (arco, camadas da história, desafio, rodapé)
   ===================================================================== */
async function monv(id, more, nome) {
  await loadMons();
  const m = byId(id) || (S.cur?.id_monumento === +id ? S.cur : { id_monumento: +id, nome_monumento: nome || 'Monumento', latitude: null, longitude: null });
  const changed = !S.cur || S.cur.id_monumento !== m.id_monumento;
  S.cur = m; S.preview = null;
  const ex = more && S.story && !changed ? '?excluir=' + S.story.id_narrativa_monumento : '';
  await Promise.all([loadFavs(), loadSaved()]).catch(e => { if (e instanceof Offline) throw e; });
  S.story = await api(`/monumentos/${m.id_monumento}/narrativa${ex}`);
  S.layer = more && !changed ? (S.layer % S.story.total_variantes) + 1 : 1;
  renderMon();
}
function renderMon() {
  S.view = renderMon; S.preview = null;
  const m = S.cur, st = stateOf(m), n = S.story.total_variantes, fav = S.favs.has(m.id_monumento), saved = S.saved.has(S.story.id_narrativa_monumento);
  const cid = cidadeOf(m), off = S.gps === 'denied' && !S.demo;
  show(`
    <div class="mon-head">
      <button type="button" class="back-txt" data-a="tab" data-v="mapa" aria-label="Voltar ao mapa">${ic('chevron_left')}Mapa</button>
      <div class="ttl">Detalhe do local</div>
      <div class="acts">
        <button type="button" class="ico-btn" data-a="save" aria-label="${saved ? 'História salva' : 'Salvar história'}" aria-pressed="${saved}">${ic('bookmark', 'ic30' + (saved ? ' fill' : ''))}</button>
        <button type="button" class="ico-btn" data-a="fav" aria-label="${fav ? 'Remover dos favoritos' : 'Favoritar'}" aria-pressed="${fav}">${ic('favorite', 'ic30' + (fav ? ' fill' : ''))}</button>
      </div>
    </div>
    <div class="arch-wrap"><div class="azulejo l"></div><div class="azulejo r"></div>
      <div class="arch"><div>${img(IMG.mon(m.id_monumento), 'Foto de ' + nm(m))}</div></div></div>
    <div class="mon-body">
      <div class="col gap6"><span class="tag">${esc(cid)}</span><div class="h-big">${esc(nm(m))}</div></div>
      ${st === 'awake' ? `<div class="notice n-awake">${ic('wb_sunny')}<span>Oxe, você chegou! Este monumento acordou.</span></div>`
      : st === 'col' ? `<div class="notice n-ok">${ic('verified')}<span>Este selo já está no seu álbum.</span></div>`
        : `<div class="notice n-sleep">${ic('bedtime')}<span>${off ? 'Localização desligada. Você pode ler a história e fazer o desafio.' : `Dormindo. Chegue a ${RAIO} m para acordá-lo. A história e o desafio já estão liberados.`}</span></div>`}
      <div class="between" style="margin-top:4px"><div class="upper">Camada ${S.layer} de ${n}</div><div class="dots">${Array.from({ length: n }, (_, i) => `<i class="${i < S.layer ? 'on' : ''}"></i>`).join('')}</div></div>
      <div class="lore">${esc(S.story.texto_narrativa)}</div>
      ${n > 1 ? `<button type="button" class="btn2 sm" data-a="layer">Próxima camada${ic('arrow_forward', 'ic20')}</button>` : ''}
      <button type="button" class="save-row" data-a="save">${ic('bookmark', 'ic24' + (saved ? ' fill' : ''))}<span class="grow" style="text-align:left">${saved ? 'Salva no seu diário' : 'Salvar no diário'}</span>${ic(saved ? 'check' : 'add', 'ic22')}</button>
      ${S.story.desafio ? `<div class="desafio"><div class="upper">${ic('visibility', 'ic20')}Desafio de observação</div><p>${esc(S.story.desafio)}</p></div>` : ''}
      ${ds(m) ? `<div class="card tight"><span class="upper" style="font-size:12px">Sobre o lugar</span><span class="body">${esc(ds(m))}</span></div>` : ''}
    </div>
    ${cid === 'Olinda' ? `<div class="rodape"><img src="${IMG.rodOlinda}" alt="Olinda: o mar em ondas, a igreja no Alto da Sé e o casario entre as árvores"></div>`
      : `<div class="rodape recife"><img src="${IMG.rodRecife}" alt="Recife: prédios do Recife Antigo, ponte sobre o Capibaribe e a rosa dos ventos do Marco Zero"></div>`}
    <div style="height:110px"></div>`,
    { up: () => mapv(), bar: `<button type="button" class="btn" data-a="chal">Ir para o desafio${ic('arrow_forward', 'ic22')}</button>` });
}
async function salvar() {
  if (S.saved.has(S.story.id_narrativa_monumento)) return toast('Essa história já está no seu diário.');
  try { await api(`/narrativas/${S.story.id_narrativa_monumento}/salvar`, { method: 'POST' }); }
  catch (e) { if (e.status !== 400 && e.status !== 409) throw e; }
  S.saved.add(S.story.id_narrativa_monumento); toast('História salva no seu diário.');
  if (S.view === renderMon) { const y = scr.scrollTop; renderMon(); scr.scrollTop = y; }
}
async function fav() {
  const m = S.preview ? byId(S.preview) : S.cur, id = m.id_monumento, h = S.favs.has(id);
  try { await api('/favoritos/' + id, { method: h ? 'DELETE' : 'POST' }); }
  catch (e) { if (!((!h && e.status === 400) || (h && e.status === 404))) throw e; }   // já estava como o usuário quer
  h ? S.favs.delete(id) : S.favs.add(id);
  if (!h) toast('Nos seus favoritos');
  if (S.preview) renderDyn(); else if (S.view === renderMon) { const y = scr.scrollTop; renderMon(); scr.scrollTop = y; }
}

/* =====================================================================
   DESAFIO  (quiz do backend antigo, ou desafio de observação)
   ===================================================================== */
async function chal() {
  let q = null; try { q = await api(`/monumentos/${S.cur.id_monumento}/quiz`); } catch (e) { if (e instanceof Offline) throw e; }
  S.Q = q; S.qa = null; S.quizOk = false;
  renderChal();
}
function renderChal(fb = '') {
  S.view = renderChal;
  const q = S.Q, m = S.cur;
  show(`<div class="pg" style="padding-bottom:130px">
    <div class="row" style="justify-content:space-between"><button type="button" class="round" data-a="backMon" aria-label="Voltar à história">${ic('arrow_back', 'ic24')}</button><span class="tag gold">${q ? 'Quiz · responda e avance' : 'Missão · 1/1'}</span></div>
    <div class="col gap8"><span class="tag">${q ? 'Desafio' : 'Desafio de observação'} · ${esc(nm(m))}</span><div class="h-title">${q ? 'Mostre que você conhece este lugar' : 'Olhe de novo para o lugar'}</div></div>
    <div class="ch-photo">${img(IMG.mon(m.id_monumento))}</div>
    ${q ? `<div style="font-size:19px;font-weight:800;line-height:1.3;text-wrap:pretty">${esc(q.pergunta)}</div>
      <div class="col gap10" id="ops">${q.opcoes.map(o => {
        const cls = S.quizOk ? (o.letra === S.qa ? 'ok' : '') : (o.letra === S.qa ? 'sel' : '');
        return `<button type="button" class="opt ${cls}" data-a="pick" data-v="${esc(o.letra)}" ${S.quizOk ? 'disabled' : ''}><span class="lt">${esc(o.letra)}</span><span class="tx">${esc(o.texto)}</span>${S.quizOk && o.letra === S.qa ? ic('check', 'ic22') : ''}</button>`;
      }).join('')}</div>`
      : `<div class="desafio"><div class="upper">${ic('visibility', 'ic20')}Desafio de observação</div><p>${esc(S.story?.desafio || 'Observe o lugar com calma e encontre um detalhe que só você notou.')}</p></div>
         <p class="label" style="margin:0">Faça com calma. Errar faz parte da descoberta.</p>`}
    <div id="fb">${fb}</div>
    <p class="cap center muted" style="margin:0;font-weight:600">Dica: você pode voltar à história a qualquer momento.</p>
  </div>`, {
    up: () => renderMon(),
    bar: q && !S.quizOk ? `<button type="button" class="btn" data-a="resp">Responder</button>`
      : `<button type="button" class="btn" data-a="qr">${ic('qr_code_scanner', 'ic22')}${q ? 'Registrar a descoberta' : 'Concluí o desafio'}</button>`
  });
}
async function resp() {
  if (!S.qa) return toast('Escolha uma alternativa.');
  const r = await api(`/quiz/${S.Q.id_quiz}/responder`, { method: 'POST', body: JSON.stringify({ resposta: S.qa }) });
  if (r.correta) {
    S.quizOk = true;
    renderChal(`<div class="notice n-ok">${ic('check_circle')}<span>Acertou! Agora registre a descoberta: leia o QR Code do local ou digite o código.</span></div>`);
    $('#fb').scrollIntoView({ behavior: 'smooth', block: 'center' });
  } else {
    const bad = S.qa; S.qa = null; renderChal(`<div class="notice n-err">${ic('sentiment_neutral')}<span>Visse? Quase. Tenta de novo.${r.dica ? `<br><span style="font-weight:600">${esc(r.dica)}</span>` : ''}</span></div>`);
    document.querySelectorAll('.opt').forEach(b => { if (b.dataset.v === bad) { b.classList.add('bad'); b.insertAdjacentHTML('beforeend', ic('close', 'ic22')); } });
    $('#fb').scrollIntoView({ behavior: 'smooth', block: 'center' });
  }
}

/* =====================================================================
   07 ESCANEAR QR  (câmera com html5-qrcode ou código digitado)
   ===================================================================== */
function qrv(err = '', already = false, typed = '') {
  S.view = () => qrv();
  const m = S.cur, st = stateOf(m);
  show(`<div class="pg" style="padding-bottom:130px">
    <div class="row gap12"><button type="button" class="round" data-a="backChal" aria-label="Voltar">${ic('arrow_back', 'ic24')}</button><div class="h-title">Escanear QR</div></div>
    <div id="camBox"><div class="cam"><div id="reader"></div><div class="lbl">visão da câmera</div><div class="frame"><i></i><i></i><i></i><i></i><div class="scan"></div></div></div></div>
    <div class="notice n-warn-dark">${ic('wb_sunny')}<span>${st === 'awake' ? esc(nm(m)) + ' está acordado. Aponte para o QR da placa.' : 'Aponte a câmera para o QR Code da placa de ' + esc(nm(m)) + '.'}</span></div>
    <div class="or" id="orl">ou digite o código da placa</div>
    <form id="cf" class="col gap10" novalidate>
      <div class="inp code">${ic('password')}<input id="cod" placeholder="Código do local" value="${esc(typed)}" autocomplete="off" autocapitalize="characters" spellcheck="false" aria-label="Código do QR Code"></div>
    </form>
    ${err ? `<div class="notice n-err-dark">${ic('wrong_location')}<span>${esc(err)}</span></div>` : ''}
    ${already ? `<div class="already"><div class="row" style="font-size:16px;font-weight:800">${ic('verified', 'ic24')}Você já tem este selo</div><div class="label">Esse selo já está no seu álbum. Cada monumento conta pontos uma vez só.</div><button type="button" data-a="tab" data-v="album">Ver no álbum</button></div>` : ''}
    <div class="privacy">${ic('shield_lock')}<span>Sua localização não sai do seu aparelho. O código da placa é o que confirma que você esteve no local.</span></div>
  </div>`, { night: true, up: () => (S.Q || S.story ? renderChal() : renderMon()), bar: `<button class="btn" type="submit" form="cf" id="rbtn">${ic('qr_code_scanner', 'ic22')}Resgatar selo</button>` });
  $('#cf').onsubmit = e => { e.preventDefault(); run(() => resg($('#cod').value.trim())); };
  startCam();
}
/* Leitura do QR pela câmera com html5-qrcode (a mesma biblioteca do front antigo) */
function startCam() {
  if (!window.Html5Qrcode) return camOff();
  stopQr();
  const el = $('#reader');
  qrStopping.then(() => {
    if (!el || !el.isConnected || qr) return;   // o usuário já saiu da tela
    try {
      const q = qr = new Html5Qrcode('reader', { verbose: false });
      q.start({ facingMode: 'environment' }, { fps: 10 }, t => { if (qr !== q) return; stopQr(); run(() => resg(String(t).trim())); }, () => { })
        .catch(() => { if (qr === q) qr = null; camOff(); });
    } catch (e) { qr = null; camOff(); }
  });
}
function camOff() {
  const b = $('#camBox'); if (!b) return;
  b.innerHTML = `<div class="cam-off">${ic('no_photography')}<div style="font-size:19px;font-weight:800">Sem acesso à câmera</div>
    <div class="label">Sem problema: digite abaixo o código impresso na placa do monumento.</div>
    <button type="button" data-a="camRetry">Permitir câmera</button></div>`;
  const o = $('#orl'); if (o) o.textContent = 'digite o código da placa';
}
async function resg(code) {
  if (!code) return toast('Informe o código do QR Code.');
  if (S.redeeming) return; S.redeeming = true;
  const b = $('#rbtn'); if (b) { b.disabled = true; b.innerHTML = '<span class="spin"></span>Confirmando…'; }
  try {
    const r = await api('/conquistas/resgatar', { method: 'POST', body: JSON.stringify({ qrcode_hash: code }) });
    const lv0 = lvl(S.me?.pontos_totais || 0);
    S.me = await api('/usuarios/me'); await loadConqs();
    Object.values(pins).forEach(p => p.st = null); syncPins();
    reward(r, lvl(S.me.pontos_totais) > lv0);
  } catch (e) {
    if (e instanceof Offline) { if (b) { b.disabled = false; b.innerHTML = ic('qr_code_scanner', 'ic22') + 'Resgatar selo'; } return; }
    if (e.status === 400 && /já resgatou/i.test(e.message)) qrv('', true);
    else qrv(e.status === 404 ? 'Esse código não foi encontrado. Confira as letras e tente de novo.' : e.message, false, code);
  } finally { S.redeeming = false; }
}

/* =====================================================================
   08 RECOMPENSA
   ===================================================================== */
function reward(r, leveled) {
  S.view = () => reward(r, leveled);
  const me = S.me, m = S.mons.find(x => nm(x) === r.monumento) || (nm(S.cur) === r.monumento ? S.cur : null);
  const br = (me.brindes || []).find(b => b.nome_brinde === r.brinde_desbloqueado);
  const src = br?.imagem_url || (m ? IMG.selo(m.id_monumento) : '');
  const p = me.pontos_totais, lv = lvl(p);
  show(`<div class="pg reward" style="padding-bottom:190px">
    <span class="tag" style="align-self:center">Selo resgatado</span>
    <div class="col gap6"><div class="h-display" style="color:var(--terra)">Cabra da peste!</div><div class="label" style="font-size:15px">Você acabou de descobrir uma nova história de Pernambuco.</div></div>
    <div class="orbit"><div class="o1"></div>
      <button type="button" class="tile big" style="--tc:${corOf(m?.id_monumento)};border:none" data-a="zoom" data-v="${m?.id_monumento || ''}" aria-label="Ver selo ampliado"><div>${r.brinde_desbloqueado && src ? `<img src="${esc(src)}" alt="Selo ${esc(r.brinde_desbloqueado)}" onerror="this.outerHTML='<span class=&quot;ms ic30&quot;>military_tech</span>'">` : ic('star', 'ic30 fill')}</div></button>
      <div class="o2"></div></div>
    <div class="h-card">${esc(r.brinde_desbloqueado || r.monumento)}</div>
    <div class="pts-pill">+${fmtN(r.pontos_ganhos)} pontos</div>
    <div class="card" style="width:100%;text-align:left">
      <div class="between" style="align-items:baseline"><span class="label">Total</span><span style="font-size:20px;font-weight:800">${fmtN(p)} pontos</span></div>
      <div class="between"><span style="font-size:16px;font-weight:800">Nível ${lv}</span>${leveled ? '<span class="tag green">Subiu de nível!</span>' : ''}</div>
      <div class="prog"><i style="width:${p % PTS_NIVEL}%"></i></div>
      <div class="label" style="font-size:13px">${fmtN(PTS_NIVEL - p % PTS_NIVEL)} pontos para o nível ${lv + 1}</div>
    </div>
    ${(r.missoes_concluidas || []).map(x => `<div class="mission-done">${ic('flag')}<div class="grow col" style="gap:2px"><span style="font-size:16px;font-weight:800">Missão concluída!</span><span class="label">${esc(x.titulo || x.nome || x)}</span></div>${x.pontos_recompensa ? `<em>+${fmtN(x.pontos_recompensa)}</em>` : ''}</div>`).join('')}
    <p class="label muted" style="margin:0;font-size:13px">Seu progresso fica salvo no seu perfil.</p>
  </div>`, {
    up: () => mapv(),
    bar: `<button type="button" class="btn" data-a="tab" data-v="mapa">Voltar ao mapa</button>
          <button type="button" class="btn2" data-a="tab" data-v="album">Ver minhas conquistas${ic('arrow_forward', 'ic20')}</button>`
  });
}

/* =====================================================================
   10 ÁLBUM  (selos, estatísticas e selo ampliado)
   ===================================================================== */
async function albumv() {
  S.view = albumv;
  const [u] = await Promise.all([api('/usuarios/me'), loadConqs(), loadMons()]); S.me = u;
  const f = feitos(), bs = u.brindes || [];
  show(`<div class="pg tabs-pad" style="gap:18px">
    <div class="title-row"><div class="rosa"><div><div></div></div></div><div class="h-big">Álbum</div><span class="tag blue" style="margin-left:auto;align-self:center">${f.size} de ${S.mons.length} selos</span></div>
    <p class="body" style="margin:-8px 0 0">Cada lugar deixa uma marca. Você está construindo sua própria coleção.</p>
    <div class="stats"><div class="stat"><b>${u.monumentos_conquistados}</b>Lugares visitados</div><div class="stat"><b>${bs.length}</b>Selos</div><div class="stat"><b>${fmtN(u.pontos_totais)}</b>Pontos</div></div>
    <div class="album">${S.mons.map(m => {
      const c = f.has(m.id_monumento);
      return `<button type="button" class="al-item ${c ? '' : 'locked'}" data-a="zoom" data-v="${m.id_monumento}">
        <div class="tile ${c ? '' : 'lock'}" style="--tc:${corOf(m.id_monumento)}"><div>${c ? img(IMG.selo(m.id_monumento), 'Selo ' + nm(m)) : ic('lock')}</div></div>
        <b>${esc(nm(m))}</b><small>${esc(cidadeOf(m))}</small></button>`;
    }).join('') || '<p class="empty" style="grid-column:1/-1">Visite um lugar e leia o QR Code para ganhar seu primeiro selo.</p>'}</div>
  </div>`, { tab: 'album', up: () => mapv() });
}
function zoom(id) {
  const m = byId(id); if (!m) return;
  const c = feitos().has(m.id_monumento);
  modal.innerHTML = `<div class="modal-bg" data-a="closeModal"><div class="modal-card" role="dialog" aria-label="${esc(nm(m))}">
    <div class="tile xl ${c ? '' : 'lock'}" style="--tc:${corOf(m.id_monumento)};margin:6px 0"><div>${c ? img(IMG.selo(m.id_monumento), 'Selo ' + nm(m)) : ic('lock', 'ic30')}</div></div>
    <div style="font-size:22px;font-weight:800">${esc(nm(m))}</div>
    <div class="label">${c ? esc(cidadeOf(m)) + ' · resgatado' : `Ainda dormindo. Vá até ${esc(nm(m))}, em ${esc(cidadeOf(m))}, para acordar este selo.`}</div>
    <button type="button" class="btn2" style="margin-top:6px;height:50px;font-size:16px">Fechar</button></div></div>`;
  modal.hidden = false; arm();
}

/* =====================================================================
   11 MISSÕES  (+ trilhas do front antigo)
   ===================================================================== */
async function missoesv() {
  S.view = missoesv;
  const [ms, ts] = await Promise.all([api('/missoes'), api('/trilhas')]);
  const pg = await Promise.all(ts.map(t => api(`/trilhas/${t.id_trilha}/progresso`).catch(e => { if (e instanceof Offline) throw e; return null; })));
  show(`<div class="pg tabs-pad">
    <div class="title-row"><div class="rosa"><div><div></div></div></div><div class="h-big">Missões</div></div>
    <div class="body" style="margin-top:-6px">Duas cidades, vários caminhos. Cada missão concluída vale pontos extras.</div>
    ${ms.map(m => {
      const pc = m.total ? Math.round(100 * m.progresso / m.total) : 0;
      return `<div class="mi-card"><div class="row" style="align-items:flex-start"><div class="grow col" style="gap:3px"><span style="font-size:17px;font-weight:800">${esc(m.titulo)}</span><span class="label">${esc(m.descricao_missao)}</span></div>
        <span class="chip-s ${m.concluida ? 'done' : ''}">${m.concluida ? 'Concluída' : '+' + fmtN(m.pontos_recompensa) + ' pontos'}</span></div>
        <div class="row"><div class="prog grow ${m.concluida ? 'green' : ''}"><i style="width:${pc}%"></i></div><span class="cap" style="font-size:13px">${m.progresso} de ${m.total}</span></div></div>`;
    }).join('') || '<p class="empty">Nenhuma missão disponível agora.</p>'}
    <div class="sec-t">Trilhas</div>
    <div class="body" style="margin-top:-8px">Roteiros temáticos com ordem de visita. Inicie uma trilha para acompanhar o progresso.</div>
    ${ts.map((t, i) => {
      const p = pg[i];
      return `<div class="mi-card"><div class="row" style="align-items:flex-start"><div class="grow col" style="gap:3px"><span style="font-size:17px;font-weight:800">${esc(t.nome_trilha)}</span><span class="label">${esc(t.descricao_trilha || '')}</span></div>
        ${p ? `<span class="chip-s ${p.etapas_concluidas >= p.total_etapas ? 'done' : ''}">${p.etapas_concluidas >= p.total_etapas ? 'Concluída' : 'Em andamento'}</span>` : t.tema ? `<span class="chip-s" style="background:rgba(2,73,91,.08)">${esc(t.tema)}</span>` : ''}</div>
        ${p ? `<div class="row"><div class="prog grow"><i style="width:${p.total_etapas ? Math.round(100 * p.etapas_concluidas / p.total_etapas) : 0}%"></i></div><span class="cap" style="font-size:13px">${p.etapas_concluidas} de ${p.total_etapas}</span></div>
          <div class="col gap6">${(p.etapas || []).map(e => `<button type="button" class="mi-mon" style="border:none;background:none;padding:2px 0;color:inherit;text-align:left" data-a="mon" data-v="${e.id_monumento}" data-n="${esc(e.nome_monumento)}"><div class="door ${e.concluida ? 'on' : ''}">${e.concluida ? ic('check') : ''}</div><span class="grow">${esc(e.nome_monumento)}</span>${p.proximo_monumento?.id_monumento === e.id_monumento ? '<span class="cap" style="color:var(--terra)">próximo</span>' : ''}</button>`).join('')}</div>`
          : `<button type="button" class="btn2 sm" data-a="iniTrilha" data-v="${t.id_trilha}">${ic('flag', 'ic20')}Iniciar trilha</button>`}
      </div>`;
    }).join('') || '<p class="empty">Nenhuma trilha disponível agora.</p>'}
  </div>`, { tab: 'missoes', up: () => mapv() });
}

/* =====================================================================
   12 PERFIL
   ===================================================================== */
const ROOF = { tri: () => ({ w: 108, h: 18, bg: '#B9542B', clip: 'polygon(0 100%,50% 0,100% 100%)', r: '0' }), arc: bg => ({ w: 56, h: 16, bg, clip: 'none', r: '40px 40px 0 0' }), flat: () => ({ w: 100, h: 0, bg: 'transparent', clip: 'none', r: '0' }), step: bg => ({ w: 44, h: 12, bg, clip: 'polygon(0 100%,0 40%,28% 40%,28% 0,72% 0,72% 40%,100% 40%,100% 100%)', r: '0' }) };
const CASARIO = [[50, 78, '#4E9A72', 'tri', 2, 'wd'], [62, 98, '#F2B53A', 'arc', 3, 'wdw'], [46, 74, '#E07A5F', 'flat', 2, 'dw'], [58, 90, '#3E86B5', 'step', 2, 'wd'], [52, 80, '#C46A9C', 'tri', 2, 'dw'], [60, 94, '#EBD3A0', 'arc', 3, 'wdw'], [48, 76, '#E07A5F', 'flat', 2, 'wd'], [56, 86, '#F2B53A', 'step', 2, 'dw']];
const casario = () => CASARIO.map(([w, h, bg, rf, top, bot]) => {
  const r = ROOF[rf](bg);
  return `<div class="fac" style="width:${w}px"><div class="roof" style="width:${r.w}%;height:${r.h}px;background:${r.bg};clip-path:${r.clip};border-radius:${r.r}"></div>
    <div class="fb" style="height:${h}px;background:${bg}"><div class="w">${'<i></i>'.repeat(top)}</div><div class="d">${[...bot].map(k => `<i style="height:${k === 'd' ? 34 : 22}px;background:${k === 'd' ? '#8E360B' : '#02495B'}"></i>`).join('')}</div></div></div>`;
}).join('');

async function perfilv() {
  S.view = perfilv;
  const [u, fv, sv] = await Promise.all([api('/usuarios/me'), api('/favoritos'), loadSaved(true)]); S.me = u;
  S.favs = new Set(fv.map(f => f.id_monumento)); S.favsLoaded = true;
  const p = u.pontos_totais, lv = lvl(p), last = sv[sv.length - 1];
  const opt = [['person', 'Meus dados', 'Nome, e-mail e senha'], ['location_on', 'Privacidade e localização', 'Controle o que você compartilha'], ['accessibility_new', 'Acessibilidade', 'Preferências de leitura e interface'], ['help', 'Ajuda e sobre o RecGO', 'Suporte e informações do app']];
  show(`<div class="pg tabs-pad" style="padding-top:0">
    <div class="prof-hero">
      <div class="avatar">${esc(iniciais(u.nome))}</div>
      <span class="cap" style="text-transform:uppercase;letter-spacing:.06em;color:var(--janela)">Explorador(a) de Pernambuco</span>
      <div class="h-title" style="margin-top:-6px">${esc(u.nome)}</div>
      <div class="label muted" style="margin-top:-8px">${esc(u.email)}</div>
      <div class="row gap8"><span class="tag gold" style="font-size:13px">Nível ${lv}</span><span class="tag blue" style="font-size:13px">${fmtN(p)} pontos</span></div>
      <div class="casario">${casario()}</div><div class="street"></div>
    </div>
    <div class="card" style="gap:8px"><div class="prog"><i style="width:${p % PTS_NIVEL}%"></i></div><div class="label" style="font-size:13px">${fmtN(PTS_NIVEL - p % PTS_NIVEL)} pontos para o nível ${lv + 1} · ${p % PTS_NIVEL}/${PTS_NIVEL}</div></div>
    <div class="stats"><div class="stat"><b>${u.monumentos_conquistados}</b>Lugares</div><div class="stat"><b>${sv.length}</b>Histórias</div><div class="stat"><b>${(u.brindes || []).length}</b>Selos</div></div>
    ${last ? `<div class="visse"><div class="row gap8"><svg viewBox="0 0 24 24" width="30" height="30" aria-hidden="true"><path d="M12 12 L2 12 A10 10 0 0 1 4.93 4.93 Z" fill="#E2272E"/><path d="M12 12 L4.93 4.93 A10 10 0 0 1 12 2 Z" fill="#F7B22F"/><path d="M12 12 L12 2 A10 10 0 0 1 19.07 4.93 Z" fill="#2E9E4F"/><path d="M12 12 L19.07 4.93 A10 10 0 0 1 22 12 Z" fill="#1D5FB8"/><rect x="11.2" y="12" width="1.6" height="9" rx=".8" fill="#FDF4E1"/></svg><span style="font-size:17px;font-weight:800">Visse?</span><span class="cap muted" style="margin-left:auto">${esc(last.nome_monumento)}</span></div>
      <div class="body">${esc(excerpt(last.texto_narrativa))}</div>
      <button type="button" data-a="mon" data-v="${last.id_monumento}" data-n="${esc(last.nome_monumento)}">Reler a história${ic('arrow_forward', 'ic18')}</button></div>` : ''}
    <div class="menu">
      <button type="button" data-a="diario" data-v="historias">${ic('auto_stories', 'ic')}<span class="grow">Diário de exploração</span><span class="cnt">${sv.length}</span>${ic('chevron_right', 'ic22')}</button>
      <button type="button" data-a="diario" data-v="favoritos">${ic('favorite', 'ic')}<span class="grow">Favoritos</span><span class="cnt">${fv.length}</span>${ic('chevron_right', 'ic22')}</button>
      <button type="button" data-a="diario" data-v="conquistas">${ic('military_tech', 'ic')}<span class="grow">Conquistas</span>${ic('chevron_right', 'ic22')}</button>
    </div>
    <div class="sec-t" style="font-size:17px">Conta e preferências</div>
    <div class="menu">${opt.map(([i, t, s]) => `<button type="button" data-a="toast" data-v="Em breve.">${ic(i, 'ic')}<span class="grow">${t}<small>${s}</small></span>${ic('chevron_right', 'ic22')}</button>`).join('')}
      <button type="button" class="danger" data-a="logout">${ic('logout', 'ic')}<span class="grow">Sair</span></button></div>
    <p class="label muted" style="margin:0;font-size:13px">Sua localização é opcional. Você pode explorar sem compartilhar sua posição exata.</p>
    <p class="foot-tag" style="margin:0">RecGO · Uma cidade, muitas camadas.</p>
  </div>`, { tab: 'perfil', up: () => mapv() });
}

/* =====================================================================
   13 DIÁRIO DE EXPLORAÇÃO
   ===================================================================== */
async function diariov(tab) {
  S.diarioTab = tab || S.diarioTab; S.view = () => diariov();
  const [d, fv, sv] = await Promise.all([loadConqs(), api('/favoritos'), loadSaved(true), loadMons()]);
  const me = S.me || (S.me = await api('/usuarios/me'));
  const t = S.diarioTab, p = me.pontos_totais;
  const conq = [
    ...(d.missoes || []).map(x => ({ i: 'flag', t: x.titulo, s: 'Missão concluída · +' + fmtN(x.pontos_recompensa) + ' pontos', bg: '#366D35', fg: '#FDF4E1' })),
    { i: 'photo_album', t: `${S.conqs.length} de ${S.mons.length} selos`, s: 'no seu álbum', bg: '#F7B22F', fg: '#02495B', a: 'album' },
    ...(d.trilhas || []).map(x => ({ i: 'route', t: x.nome_trilha, s: x.status === 'concluida' ? 'Trilha concluída' : 'Trilha em andamento', bg: '#027A9A', fg: '#FDF4E1' })),
    { i: 'star', t: 'Nível ' + lvl(p), s: fmtN(p) + ' pontos', bg: '#D25316', fg: '#FFFFFF' },
    ...S.conqs.map(c => ({ i: 'verified', t: c.nome_monumento, s: [c.cidade, fmtData(c.data_conquista)].filter(Boolean).join(' · '), bg: 'rgba(2,73,91,.08)', fg: '#02495B', mon: c.id_monumento })),
  ];
  show(`<div class="pg">
    <div class="row gap12"><button type="button" class="round" data-a="tab" data-v="perfil" aria-label="Voltar">${ic('arrow_back', 'ic24')}</button><div class="h-title">Diário de exploração</div></div>
    <div class="seg" role="tablist">${[['historias', 'Histórias'], ['favoritos', 'Favoritos'], ['conquistas', 'Conquistas']].map(([k, l]) => `<button type="button" role="tab" aria-selected="${k === t}" class="${k === t ? 'on' : ''}" data-a="diario" data-v="${k}">${l}</button>`).join('')}</div>
    ${t === 'historias' ? (sv.slice().reverse().map(s => `<button type="button" class="d-item" data-a="mon" data-v="${s.id_monumento}" data-n="${esc(s.nome_monumento)}"><div class="between" style="width:100%"><span style="font-size:16px;font-weight:800">${esc(s.nome_monumento)}</span><span class="cap muted">${fmtData(s.data_salvamento)}</span></div><span class="body">${esc(s.texto_narrativa)}</span>${s.desafio ? `<span class="label" style="color:var(--janela)">${ic('visibility', 'ic18')} ${esc(s.desafio)}</span>` : ''}</button>`).join('') || '<div class="empty">Nenhuma história salva ainda. Toque em “Salvar no diário” num monumento.</div>') : ''}
    ${t === 'favoritos' ? (fv.map(f => `<button type="button" class="d-row" data-a="mon" data-v="${f.id_monumento}" data-n="${esc(f.nome_monumento)}">${'<span class="ms ic24 fill" style="color:var(--terra)" aria-hidden="true">favorite</span>'}<span class="grow col"><span style="font-size:16px;font-weight:800">${esc(f.nome_monumento)}</span><span class="label" style="font-size:13px">${esc(cidadeOf(byId(f.id_monumento) || { id_monumento: f.id_monumento }))}</span></span>${ic('chevron_right', 'ic22')}</button>`).join('') || '<div class="empty">Nenhum favorito ainda. Toque no coração de um monumento.</div>') : ''}
    ${t === 'conquistas' ? conq.map(c => `<${c.mon || c.a ? 'button type="button"' : 'div'} class="d-row" ${c.mon ? `data-a="mon" data-v="${c.mon}" data-n="${esc(c.t)}"` : c.a ? `data-a="tab" data-v="${c.a}"` : ''}><span class="d-ic ms" style="background:${c.bg};color:${c.fg}">${c.i}</span><span class="grow col"><span style="font-size:16px;font-weight:800">${esc(c.t)}</span><span class="label" style="font-size:13px">${esc(c.s)}</span></span></${c.mon || c.a ? 'button' : 'div'}>`).join('') : ''}
  </div>`, { up: () => perfilv() });
}

/* =====================================================================
   AÇÕES  (um único ouvinte de clique para todos os botões)
   ===================================================================== */
const TABS = { mapa: () => mapv(), missoes: () => missoesv(), album: () => albumv(), perfil: () => perfilv() };
const A = {
  tab: v => { S.preview = null; return TABS[v](); },
  auth: v => auth(v),
  toast: v => toast(v),
  pw: (v, el) => { const i = el.parentElement.querySelector('input'), s = i.type === 'password'; i.type = s ? 'text' : 'password'; el.innerHTML = ic(s ? 'visibility_off' : 'visibility', 'ic22'); el.setAttribute('aria-label', s ? 'Esconder senha' : 'Mostrar senha'); },
  near: () => {
    if (!S.pos) return toast('Ative a localização do aparelho para usar “Perto de mim”.');
    S.near = !S.near; if (S.near) { S.list = true; if (map) map.flyTo({ center: [S.pos.lng, S.pos.lat], zoom: 16 }); }
    renderMapUI();
  },
  list: () => { if (mapFail) return toast('O mapa não está disponível neste aparelho.'); S.list = !S.list; renderMapUI(); if (!S.list && map) map.resize(); },
  center: () => {
    if (!S.pos) { if (S.gps === 'denied') return toast('Ative a localização para centralizar'); return toast('Procurando sua localização…'); }
    if (S.list) { S.list = false; renderMapUI(); }
    if (map) map.easeTo({ center: [S.pos.lng, S.pos.lat], zoom: 16.4, padding: { top: 0, bottom: 0, left: 0, right: 0 }, duration: 700 });
  },
  gpsOn: () => { S.gps = 'wait'; S.gpsOn = false; S.gpsAsked = true; gps(); renderDyn(); toast('Pedindo acesso à localização…'); },
  oxeX: v => { S.oxeClosed = +v; renderDyn(); },
  nextX: () => { S.nextClosed = true; renderDyn(); },
  pv: v => openPreview(v),
  closePv: () => closePreview(),
  teleport: v => teleport(v),
  demoOff: () => {
    S.demo = false; S.pos = S.realPos; S.oxeClosed = null; onPos();
    if (map && S.pos) map.easeTo({ center: [S.pos.lng, S.pos.lat], zoom: 15.5 });
    toast(S.pos ? 'De volta ao GPS' : 'Modo demo desligado');
  },
  mon: (v, el) => monv(v, false, el?.dataset.n),
  layer: () => monv(S.cur.id_monumento, 1),
  backMon: () => renderMon(),
  save: () => salvar(),
  fav: () => fav(),
  chal: () => chal(),
  pick: v => { if (S.quizOk) return; S.qa = v; document.querySelectorAll('.opt').forEach(b => { b.classList.toggle('sel', b.dataset.v === v); b.classList.remove('bad'); const x = b.querySelector('.ms'); if (x) x.remove(); }); },
  resp: () => resp(),
  qr: () => qrv(),
  backChal: () => S.Q || S.story ? renderChal() : renderMon(),
  camRetry: () => { const b = $('#camBox'); b.innerHTML = '<div class="cam"><div id="reader"></div><div class="lbl">visão da câmera</div><div class="frame"><i></i><i></i><i></i><i></i><div class="scan"></div></div></div>'; const o = $('#orl'); if (o) o.textContent = 'ou digite o código da placa'; startCam(); },
  zoom: v => zoom(v),
  closeModal: () => { modal.hidden = true; modal.innerHTML = ''; },
  iniTrilha: async v => {
    try { await api(`/trilhas/${v}/iniciar`, { method: 'POST' }); toast('Trilha iniciada!'); }
    catch (e) { if (e.status !== 400) throw e; }   // já tinha iniciado
    await missoesv();
  },
  diario: v => diariov(v),
  logout: () => out(),
  retry: () => {
    $('#offline').hidden = true;
    if (!S.tok) return;                   // no login, só esconde a faixa (não apaga o que foi digitado)
    return S.view ? S.view() : boot();
  },
};
document.addEventListener('click', e => {
  const el = e.target.closest('[data-a]'); if (!el) return;
  if (el.dataset.a === 'closeModal' && e.target.closest('.modal-card') && !e.target.closest('button')) return;
  const f = A[el.dataset.a]; if (!f) return;
  e.preventDefault();
  run(() => f(el.dataset.v, el, e));
});
document.addEventListener('input', e => {
  const k = e.target.dataset?.in;
  if (k === 'busca') { S.q = e.target.value; lista(); if (S.q && !S.list && !mapFail) { /* mantém o mapa, só apaga os pins */ } }
  if (k === 'senha') {
    const v = e.target.value, ok = v.length >= 6 && v.length <= 72, h = $('#pwh');
    if (h) { h.style.color = v ? (ok ? 'var(--verde)' : 'var(--erro)') : ''; h.innerHTML = ic(v ? (ok ? 'check_circle' : 'error') : 'info') + 'De 6 a 72 caracteres'; }
  }
});
document.addEventListener('keydown', e => { if (e.key === 'Escape') { if (!modal.hidden) A.closeModal(); else if (S.preview) closePreview(); } });
window.addEventListener('resize', () => { if (!mapui.hidden) layout(); });
if (document.fonts?.ready) document.fonts.ready.then(() => { if (!mapui.hidden) layout(); });

/* botão "voltar" do Android: fecha bandeja/modal ou sobe uma tela, em vez de sair do app */
let armed = false;
function arm() { if (!armed) { try { history.pushState({ recgo: 1 }, ''); armed = true; } catch (e) { } } }
const rearm = () => { if (S.up || S.preview || !modal.hidden) arm(); };
window.addEventListener('popstate', () => {
  armed = false;
  if (!modal.hidden) { A.closeModal(); return rearm(); }
  if (S.preview) { closePreview(); return rearm(); }
  if (S.up) run(S.up).then(rearm);
});

/* ---------------------------------------------------------------- início */
function boot() {
  return run(async () => {
    if (!S.tok) return auth('login');
    try { await mapv(); } catch (e) { if (e instanceof Offline) throw e; if (S.tok) toast(e.message); }   // sem token, o out() já abriu o login
  });
}
boot();
