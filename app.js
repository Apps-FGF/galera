{
const $ = id => document.getElementById(id);
const E = CONFIG.equipes;
const GUARDA = 'glab-jogos-codenames'; // só para não perder a partida se a página recarregar

// Para incluir um jogo novo: uma tela <main id="..."> no index.html e uma linha aqui.
const JOGOS = [{ id: 'codenames', nome: 'Codenames', texto: 'Para jogar em equipes, a partir de 4 pessoas', icone: 'i-agente' }];

const inicial = () => ({ tela: 'hub', pacote: 'classico', tempo: 0, mesa: null, chave: null });
let est = inicial();
let sel = null, relogio = null, trava = null;
// mesa: {codigo, rodada, jogadas, vitorias:{a,b}, inicio} · chave: {codigo, rodada, riscadas:[], visivel}

const salva = () => { try { localStorage.setItem(GUARDA, JSON.stringify(est)); } catch {} };
const el = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; };
const icone = id => { const t = document.createElement('template'); t.innerHTML = `<svg aria-hidden="true"><use href="#${id}"/></svg>`; return t.content.firstChild; };
const tipo = { a: `equipe ${E.a}`, b: `equipe ${E.b}`, n: 'neutra', x: 'assassino' };

function carta(palavra, cor) {
  const b = el('button', 'p' + (cor ? ' ' + cor : ''));
  b.type = 'button';
  b.style.setProperty('--len', Math.max(5, palavra.length));
  if (cor) b.append(cor === 'x' ? icone('i-caveira') : el('em'));
  b.append(el('span', '', palavra[0].toUpperCase() + palavra.slice(1)));
  if (cor) b.setAttribute('aria-label', `${palavra}, ${tipo[cor]}`);
  return b;
}

/* ===== telas ===== */
function mostra(tela, historico = true) {
  if (tela === 'mesa' && !est.mesa || tela === 'chave' && !est.chave || !$(tela)?.classList.contains('tela')) tela = 'codenames';
  est.tela = tela; sel = null;
  for (const t of document.querySelectorAll('.tela')) t.hidden = t.id !== tela;
  if (historico && location.hash.slice(1) !== tela) location.hash = tela;
  if (tela === 'codenames') desenhaEntrada();
  if (tela === 'mesa') desenhaMesa();
  if (tela === 'chave') desenhaChave();
  scrollTo(0, 0); salva(); acorda();
}
// tela sempre acesa durante a partida, quando o navegador deixa
async function acorda() {
  const quer = ['mesa', 'chave'].includes(est.tela);
  try {
    if (quer && !trava) { trava = await navigator.wakeLock.request('screen'); trava.addEventListener('release', () => trava = null); }
    else if (!quer && trava) { await trava.release(); trava = null; }
  } catch {}
}
document.addEventListener('visibilitychange', () => { if (!document.hidden) acorda(); });
addEventListener('hashchange', () => { const h = location.hash.slice(1) || 'hub'; if (h !== est.tela) mostra(h, false); });

/* ===== hub e entrada ===== */
$('nome').replaceChildren(CONFIG.nome[0], el('span', '', CONFIG.nome[1]), CONFIG.nome[2]);
for (const j of JOGOS) {
  const b = el('button', 'poster'), c = el('div', 'cartas');
  for (let i = 0; i < 63; i++) c.append(el('i'));
  b.append(c, icone(j.icone), el('b', '', j.nome), el('small', '', j.texto));
  b.onclick = () => mostra(j.id);
  $('jogos').append(b);
}
function segmento(id, opcoes, campo) {
  $(id).replaceChildren(...opcoes.map(([v, txt]) => {
    const b = el('button', '', txt);
    b.type = 'button'; b.setAttribute('aria-pressed', est[campo] === v);
    b.onclick = () => { est[campo] = v; salva(); segmento(id, opcoes, campo); };
    return b;
  }));
}
function desenhaEntrada() {
  segmento('pacotes', [['classico', 'Todas'], ['facil', 'Fáceis']], 'pacote');
  segmento('tempos', CONFIG.tempos.map(t => [t, t ? t + ' min' : 'Livre']), 'tempo');
  $('continuar').hidden = !est.mesa;
  if (est.mesa) $('continuar').textContent = `Continuar a partida ${est.mesa.codigo}`;
  $('nova').className = est.mesa ? 'cinza' : 'cheio';
  $('erro').textContent = '';
}
function novaPartida() {
  est.mesa = { codigo: Regras.novoCodigo(est.pacote), rodada: 1, jogadas: [], vitorias: { a: 0, b: 0 }, tempo: est.tempo, inicio: Date.now() };
  mostra('mesa');
}
$('continuar').onclick = () => mostra('mesa');
$('nova').onclick = () => est.mesa ? $('d-nova').showModal() : novaPartida();
$('nova-sim').onclick = () => { $('d-nova').close(); novaPartida(); };
$('entrar').onsubmit = ev => {
  ev.preventDefault();
  const c = Regras.arruma($('codigo').value);
  if (!Regras.valido(c)) { $('erro').textContent = 'Esse código não existe. Confira as 4 letras na mesa.'; return; }
  $('codigo').value = ''; $('codigo').blur();
  if (est.chave?.codigo !== c) est.chave = { codigo: c, rodada: 1, riscadas: [] };
  est.chave.visivel = false;
  mostra('chave');
};

/* ===== mesa ===== */
const tabMesa = () => Regras.tabuleiro(est.mesa.codigo, est.mesa.rodada);
function joga(j) {
  const m = est.mesa, antes = Regras.situacao(tabMesa(), m.jogadas).trocas;
  m.jogadas.push(j); sel = null;
  if (j.t === 'dica' || Regras.situacao(tabMesa(), m.jogadas).trocas !== antes) m.inicio = Date.now();
  salva(); desenhaMesa();
}
function botao(txt, cls, fn, rotulo) {
  const b = el('button', cls, txt.startsWith('i-') ? null : txt);
  if (txt.startsWith('i-')) { b.append(icone(txt)); b.setAttribute('aria-label', rotulo); }
  b.onclick = fn; return b;
}
function desenhaMesa() {
  const m = est.mesa, t = tabMesa(), s = Regras.situacao(t, m.jogadas), fim = s.vencedor;
  $('m-cod').textContent = m.codigo; $('m-rod').textContent = `rodada ${m.rodada}`;
  $('placar').replaceChildren(...['a', 'b'].map(e => {
    const d = el('div', `eq ${e}` + ((fim || s.vez) === e ? ' vezdela' : '')), x = el('span', '', E[e]);
    const v = m.vitorias[e] + (fim === e ? 1 : 0);
    x.append(el('small', '', v === 1 ? '1 vitória' : `${v} vitórias`));
    d.append(el('strong', '', s.faltam[e]), x);
    d.setAttribute('aria-label', `${E[e]}: faltam ${s.faltam[e]} palavras, ${v} vitórias`);
    return d;
  }));
  const vez = [];
  if (fim) vez.push(el('span', '', s.motivo === 'assassino' ? `${E[fim]} venceu: a outra equipe achou o assassino` : `${E[fim]} venceu: achou todas as palavras`));
  else {
    let txt = `Vez da ${E[s.vez]}`;
    if (s.dica) {
      const resta = s.dica.n + 1 - s.palpites;
      txt = [s.dica.texto, s.dica.n || 'sem limite'].filter(Boolean).join(', ') + (s.dica.n ? ` · ${resta === 1 ? 'resta 1 palpite' : `restam ${resta} palpites`}` : '');
    }
    vez.push(el('span', '', txt));
    if (m.tempo) { const c = el('time'); c.id = 'cron'; c.setAttribute('aria-live', 'off'); vez.push(c); }
  }
  $('vez').replaceChildren(...vez);
  $('tab').replaceChildren(...t.palavras.map((p, i) => {
    const aberta = s.abertas.has(i), b = carta(p, aberta || fim ? t.chave[i] : '');
    if (fim && !aberta) b.classList.add('fora');
    if (sel === i) b.classList.add('sel');
    if (aberta || fim) b.disabled = true, b.style.opacity = fim && !aberta ? '' : 1;
    else { b.setAttribute('aria-pressed', sel === i); b.onclick = () => { sel = sel === i ? null : i; desenhaMesa(); $('tab').children[i].focus({ preventScroll: true }); }; }
    return b;
  }));
  const desfaz = botao('i-desfazer', 'ic cinza', () => { m.jogadas.pop(); sel = null; m.inicio = Date.now(); salva(); desenhaMesa(); }, 'Desfazer última jogada');
  desfaz.disabled = !m.jogadas.length;
  let ac;
  if (fim) ac = [desfaz, botao('Próxima rodada', 'cheio', () => {
    m.vitorias[fim]++; m.rodada++; m.jogadas = []; m.inicio = Date.now(); salva(); desenhaMesa();
  })];
  else if (sel != null) ac = [botao('Cancelar', 'cinza', () => { sel = null; desenhaMesa(); }), botao(`Abrir “${t.palavras[sel]}”`, 'cheio', () => joga({ t: 'abre', i: sel }))];
  else ac = [desfaz, botao('i-chave', 'ic cinza', espiar, 'Ver a chave neste aparelho'),
    botao(s.dica ? 'Trocar dica' : 'Anotar dica', 'cinza', () => { $('dica').value = ''; $('d-dica').showModal(); }),
    botao('Passar a vez', 'cinza', () => joga({ t: 'passa' }))];
  $('acoes').replaceChildren(...ac);
  tique();
}
function tique() {
  const c = $('cron'); if (!c || !est.mesa) return;
  const falta = Math.max(0, Math.ceil(est.mesa.tempo * 60 - (Date.now() - est.mesa.inicio) / 1000));
  const txt = falta ? `${Math.floor(falta / 60)}:${String(falta % 60).padStart(2, '0')}` : 'Tempo esgotado';
  if (c.textContent !== txt) c.textContent = txt;
  c.classList.toggle('fim', !falta);
}
$('nums').replaceChildren(...[1, 2, 3, 4, 5, 6, 7, 8, 9, 0].map(n => {
  const b = el('button', '', n || 'Livre'); b.type = 'button';
  b.onclick = () => { $('d-dica').close(); joga({ t: 'dica', texto: $('dica').value.trim(), n }); };
  return b;
}));
$('f-dica').onsubmit = ev => ev.preventDefault(); // Enter não fecha: falta escolher o número

/* chave no mesmo aparelho: só aparece enquanto o botão está pressionado */
function espiar() {
  const t = tabMesa(), g = $('e-tab');
  g.classList.remove('ver');
  g.replaceChildren(...t.palavras.map((p, i) => { const b = carta(p, t.chave[i]); b.tabIndex = -1; b.removeAttribute('aria-label'); return b; }));
  $('d-espiar').showModal();
}
const ver = v => $('e-tab').classList.toggle('ver', v), seg = $('segurar');
seg.onpointerdown = ev => { try { seg.setPointerCapture(ev.pointerId); } catch {} ver(true); };
seg.onpointerup = seg.onpointercancel = seg.onlostpointercapture = seg.onblur = seg.onkeyup = () => ver(false);
seg.onkeydown = ev => { if (ev.key === ' ' || ev.key === 'Enter') ver(true); };
seg.oncontextmenu = ev => ev.preventDefault();
$('d-espiar').onclose = () => $('e-tab').replaceChildren();

/* ===== chave do espião-mestre ===== */
function desenhaChave() {
  const c = est.chave, t = Regras.tabuleiro(c.codigo, c.rodada);
  $('c-cod').textContent = c.codigo; $('r-num').textContent = `Rodada ${c.rodada}`; $('r-menos').disabled = c.rodada < 2;
  $('c-info').textContent = c.visivel ? `${E[t.comeca]} começa. Toque nas palavras que já saíram.` : 'Confira se a rodada é a mesma da mesa.';
  $('c-tab').replaceChildren(...t.palavras.map((p, i) => {
    const b = carta(p, c.visivel ? t.chave[i] : '');
    if (!c.visivel) b.disabled = true, b.style.opacity = .5;
    else {
      const r = c.riscadas.includes(i);
      b.classList.toggle('riscada', r); b.setAttribute('aria-pressed', r);
      b.onclick = () => { c.riscadas = r ? c.riscadas.filter(x => x !== i) : [...c.riscadas, i]; salva(); desenhaChave(); };
    }
    return b;
  }));
  $('esconder').textContent = c.visivel ? 'Esconder a chave' : 'Mostrar a chave';
  $('esconder').className = c.visivel ? 'cinza' : 'cheio';
}
const muda = d => { const c = est.chave; c.rodada = Math.max(1, c.rodada + d); c.riscadas = []; c.visivel = false; salva(); desenhaChave(); };
$('r-menos').onclick = () => muda(-1);
$('r-mais').onclick = () => muda(1);
$('esconder').onclick = () => { est.chave.visivel = !est.chave.visivel; salva(); desenhaChave(); };

/* ===== geral ===== */
document.addEventListener('click', ev => {
  const b = ev.target.closest('button'); if (!b) return;
  if (b.dataset.ir) mostra(b.dataset.ir);
  if ('regras' in b.dataset) $('d-regras').showModal();
  if ('fecha' in b.dataset) b.closest('dialog').close();
});
setInterval(tique, 500);

function comeca(dado) {
  let g = dado?.tela ? dado : null;
  if (!g) try { g = JSON.parse(localStorage.getItem(GUARDA)); } catch {}
  if (g && typeof g === 'object') est = { ...inicial(), ...g };
  if (est.chave) est.chave.visivel = false;
  mostra(location.hash.slice(1) || (dado?.tela ? est.tela : 'hub'), false);
}
const hot = window.claude?.hot;
hot?.snapshot?.(() => est);
hot?.ready ? hot.ready(comeca) : comeca(hot?.data);

// abre sem internet no endereço próprio; na página do Claude isso não existe
if ('serviceWorker' in navigator && location.hostname.endsWith('.github.io')) navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).catch(() => {});
}
