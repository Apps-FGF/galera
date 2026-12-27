// Telas do Gatilho. O endereço diz onde a pessoa está:
//   #  início · #tv  abre uma sala nova para assistir · #tv-CODE  assiste · #xerife  digita o código · #xerife-CODE  comanda
// Escrito sem recursos novos do JavaScript (?. ?? replaceChildren), para abrir no navegador de TVs antigas.
{
const $ = id => document.getElementById(id);
const E = CONFIG.equipes;
const GUARDA = 'glab-gatilho';
const SVG = 'http://www.w3.org/2000/svg';

let sala = null, est = null, papel = '', codigo = '', conectado = false, vazia = false, nova = false;
let sel = null, chaveVisivel = true, abertasAntes = null, trava = null, foco = '';
const escolha = { pacote: 'classico', tempo: 0 };

const el = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; };
const troca = (pai, filhos) => { pai.textContent = ''; for (const f of filhos) pai.appendChild(f); };
const icone = id => { const s = document.createElementNS(SVG, 'svg'), u = document.createElementNS(SVG, 'use'); s.setAttribute('aria-hidden', 'true'); u.setAttribute('href', '#' + id); s.appendChild(u); return s; };
const botao = (txt, cls, fn) => { const b = el('button', cls, txt); b.type = 'button'; b.onclick = fn; return b; };
const botaoIcone = (id, rotulo, fn) => { const b = botao(null, 'ic botao', fn); b.appendChild(icone(id)); b.setAttribute('aria-label', rotulo); return b; };
const guarda = () => { try { localStorage.setItem(GUARDA, JSON.stringify(est)); } catch (e) { /* sem armazenamento */ } };
const guardado = () => { try { return JSON.parse(localStorage.getItem(GUARDA)); } catch (e) { return null; } };
const base = () => location.href.split('#')[0];
const tabuleiro = () => Regras.tabuleiro(est.semente, est.rodada, est.pacote);
const aleatorio = () => Math.random().toString(36).slice(2, 10) || 'a';

/* ===== endereço e sala ===== */
function rota() {
  const h = location.hash.slice(1);
  let m;
  if (h === 'tv') return location.replace('#tv-' + novoCodigo());
  if (h === 'xerife-nova') return location.replace('#xerife-' + novoCodigo());
  if ((m = /^(tv|xerife)-([a-z]{4})$/i.exec(h)) && Regras.valido(m[2].toUpperCase())) return entra(m[1].toLowerCase(), m[2].toUpperCase());
  sai();
  mostra(h === 'xerife' ? 't-codigo' : 't-inicio');
  if (h !== 'xerife' && innerWidth > 900) $('ir-tv').focus(); // controle remoto
}
function novoCodigo() { const c = Regras.novoCodigo(); nova = c; return c; }
function sai() {
  if (sala) sala.fecha();
  sala = null; est = null; papel = ''; codigo = ''; sel = null; abertasAntes = null; conectado = false; vazia = false;
  $('rede').hidden = true;
}
function entra(p, c) {
  sai();
  papel = p; codigo = c; chaveVisivel = true;
  const g = nova === c ? null : Sala.limpa(guardado(), c);
  est = g;
  const desde = Date.now();
  sala = Sala.entra(c, g, {
    estado: e => { est = e; vazia = false; guarda(); desenha(); },
    conexao: sim => { conectado = sim; rede(); desenha(); },
    vazia: () => { vazia = true; desenha(); },
  });
  setTimeout(() => { if (Date.now() - desde > 5000) rede(); }, 6000);
  if (nova === c) publica({ fase: 'espera' });
  nova = false;
  desenha();
}
let caiu = 0;
function rede() {
  if (conectado) { caiu = 0; $('rede').hidden = true; return; }
  if (!caiu) caiu = Date.now();
  // um tropeço curto não precisa de aviso
  setTimeout(() => { $('rede').hidden = !(sala && !conectado && est); }, 3000);
}
function publica(muda) { est = sala.publica(muda); guarda(); desenha(); }

function mostra(id) {
  for (const t of document.querySelectorAll('.tela')) t.hidden = t.id !== id;
  if (foco !== id) { foco = id; scrollTo(0, 0); }
  acorda();
}
async function acorda() { // tela sempre acesa durante a partida, quando o navegador deixa
  try {
    if (sala && !trava && navigator.wakeLock) { trava = await navigator.wakeLock.request('screen'); trava.addEventListener('release', () => { trava = null; }); }
    else if (!sala && trava) await trava.release();
  } catch (e) { /* sem suporte */ }
}
document.addEventListener('visibilitychange', () => { if (!document.hidden) acorda(); });

/* ===== telas da sala ===== */
function desenha() {
  if (!sala) return;
  if (!est) {
    $('a-tit').textContent = vazia ? `Não achei a sala ${codigo}` : `Procurando a sala ${codigo}`;
    $('a-txt').textContent = vazia ? 'Confira as 4 letras com quem abriu a sala.' : conectado ? 'Só um instante.' : 'Conectando. Se demorar, veja se este aparelho está com internet.';
    $('a-ir').hidden = !vazia;
    $('a-ir').href = papel === 'xerife' ? '#xerife' : '#';
    $('a-ir').textContent = papel === 'xerife' ? 'Digitar de novo' : 'Voltar ao início';
    return mostra('t-aviso');
  }
  if (est.fase === 'jogo') { mostra('t-jogo'); return desenhaJogo(); }
  sel = null; abertasAntes = null;
  if (papel === 'tv') {
    if ($('e-cod').textContent !== codigo) {
      $('e-cod').textContent = codigo;
      const q = qrcode(0, 'M'); q.addData(base() + '#xerife-' + codigo); q.make();
      $('qr').innerHTML = q.createSvgTag({ cellSize: 4, margin: 0, scalable: true });
      const r = $('qr').querySelector('rect'), d = $('qr').querySelector('path');
      if (r) r.setAttribute('fill', '#f3d9a4');
      if (d) d.setAttribute('fill', '#2b120c');
    }
    $('e-txt').textContent = 'Cada Xerife aponta a câmera do celular para o quadrado, ou digita este código. O duelo aparece aqui quando um deles começar.';
    return mostra('t-espera');
  }
  $('p-cod').textContent = codigo;
  segmento('pacotes', [['classico', 'Todas'], ['facil', 'Fáceis']], 'pacote');
  segmento('tempos', CONFIG.tempos.map(t => [t, t ? t + ' min' : 'Livre']), 'tempo');
  mostra('t-preparo');
}
function segmento(id, opcoes, campo) {
  troca($(id), opcoes.map(o => {
    const b = botao(o[1], '', () => { escolha[campo] = o[0]; segmento(id, opcoes, campo); });
    b.setAttribute('aria-pressed', escolha[campo] === o[0]);
    return b;
  }));
}
$('comecar').onclick = () => publica({ fase: 'jogo', pacote: escolha.pacote, tempo: escolha.tempo, semente: aleatorio(), rodada: 1, jogadas: [], vitorias: { a: 0, b: 0 }, inicio: Date.now() });
for (const f of document.querySelectorAll('.f-codigo')) f.onsubmit = ev => {
  ev.preventDefault();
  const i = f.querySelector('input'), c = Regras.arruma(i.value), ok = Regras.valido(c);
  f.querySelector('.erro').textContent = ok ? '' : 'Esse código não existe. Confira as 4 letras.';
  if (ok) { i.value = ''; i.blur(); location.hash = `${f.dataset.papel}-${c}`; }
};

/* ===== jogo ===== */
function joga(j) {
  const antes = Regras.situacao(tabuleiro(), est.jogadas).trocas, jogadas = est.jogadas.concat(j);
  const mudou = j.t === 'dica' || Regras.situacao(tabuleiro(), jogadas).trocas !== antes;
  sel = null;
  publica(mudou ? { jogadas, inicio: Date.now() } : { jogadas });
}
function carta(palavra, cor, tag) {
  const b = el(tag, 'p' + (cor ? ' ' + cor : ''));
  if (tag === 'button') b.type = 'button';
  if (cor && cor !== 'n') b.appendChild(icone('i-' + cor));
  b.appendChild(el('span', '', palavra[0].toUpperCase() + palavra.slice(1)));
  const dono = { a: E.a.nome, b: E.b.nome, n: 'morador', x: 'dinamite' }[cor];
  if (dono) b.setAttribute('aria-label', `${palavra}, ${dono}`);
  return b;
}
function desenhaJogo() {
  const xerife = papel === 'xerife', t = tabuleiro(), s = Regras.situacao(t, est.jogadas), fim = s.vencedor;
  if (sel !== null && (fim || s.abertas.has(sel))) sel = null;
  $('t-jogo').className = 'tela ' + papel;
  $('j-cod').textContent = codigo; $('j-rod').textContent = `Rodada ${est.rodada}`;
  $('j-conv').style.visibility = xerife ? '' : 'hidden';
  troca($('placar'), ['a', 'b'].map(e => {
    const v = est.vitorias[e] + (fim === e ? 1 : 0);
    const d = el('div', `eq ${e}` + ((fim || s.vez) === e ? ' vezdela' : '')), n = el('span', '', E[e].nome);
    n.appendChild(el('small', '', v === 1 ? '1 vitória' : `${v} vitórias`));
    d.appendChild(el('strong', '', s.faltam[e])); d.appendChild(n); d.appendChild(icone('i-' + e));
    return d;
  }));
  const vez = [];
  if (fim) { vez.push(el('b', '', `${E[fim].as} venceram`)); vez.push(el('span', '', s.motivo === 'dinamite' ? 'O outro bando acertou a dinamite.' : 'Acharam todas as palavras.')); }
  else {
    if (s.dica) {
      vez.push(el('b', '', [s.dica.texto, s.dica.n || 'livre'].filter(Boolean).join(', ')));
      if (s.dica.n) { const r = s.dica.n + 1 - s.palpites; vez.push(el('span', '', r === 1 ? 'Resta 1 tiro' : `Restam ${r} tiros`)); }
    } else vez.push(el('span', '', `Vez ${E[s.vez].da}. ${xerife ? 'Dê a dica.' : 'O Xerife vai dar a dica.'}`));
    if (est.tempo) { const c = el('time'); c.id = 'cron'; vez.push(c); }
  }
  troca($('vez'), vez);
  const novas = abertasAntes && abertasAntes.chave === est.semente + est.rodada ? [...s.abertas].filter(i => !abertasAntes.set.has(i)) : [];
  abertasAntes = { chave: est.semente + est.rodada, set: s.abertas };
  const verChave = xerife && chaveVisivel;
  troca($('grade'), t.palavras.map((p, i) => {
    const aberta = s.abertas.has(i), marca = xerife && !aberta && !fim;
    const b = carta(p, aberta || fim || verChave ? t.chave[i] : '', marca ? 'button' : 'div');
    if (fim ? !aberta : false) b.classList.add('fora');
    if (aberta && verChave && !fim) b.classList.add('saiu');
    if (novas.indexOf(i) >= 0) b.classList.add('nova');
    if (sel === i) b.classList.add('sel');
    if (marca) { b.setAttribute('aria-pressed', sel === i); b.onclick = () => { sel = sel === i ? null : i; desenhaJogo(); $('grade').children[i].focus(); }; }
    return b;
  }));
  if (xerife) desenhaAcoes(t, s, fim);
  ajusta(); tique();
}
function desenhaAcoes(t, s, fim) {
  const desfaz = botaoIcone('i-desfazer', 'Desfazer a última jogada', () => { sel = null; publica({ jogadas: est.jogadas.slice(0, -1), inicio: Date.now() }); });
  desfaz.disabled = !est.jogadas.length;
  let a;
  if (fim) a = [desfaz, botao('Próxima rodada', 'cheio', () => {
    const v = { a: est.vitorias.a, b: est.vitorias.b }; v[fim]++;
    publica({ rodada: est.rodada + 1, jogadas: [], vitorias: v, inicio: Date.now() });
  })];
  else if (sel !== null) a = [botao('Cancelar', 'botao', () => { sel = null; desenhaJogo(); }), botao(`Marcar “${t.palavras[sel]}”`, 'cheio', () => joga({ t: 'abre', i: sel }))];
  else a = [desfaz, botaoIcone('i-chave', chaveVisivel ? 'Esconder o segredo' : 'Mostrar o segredo', () => { chaveVisivel = !chaveVisivel; desenhaJogo(); }),
    botao(s.dica ? 'Trocar dica' : 'Dar a dica', s.dica ? 'botao' : 'cheio', () => { $('dica').value = ''; $('d-dica').showModal(); }),
    botao('Passar a vez', 'botao', () => joga({ t: 'passa' }))];
  troca($('acoes'), a);
}
function ajusta() { // tamanho da letra pela carta e pelo tamanho da palavra
  const g = $('grade'); if (!g.firstChild || $('t-jogo').hidden) return;
  const w = g.firstChild.clientWidth, h = g.firstChild.clientHeight;
  for (const c of g.children) {
    const s = c.lastChild, n = Math.max(5, s.textContent.length);
    s.style.fontSize = Math.max(9, Math.min(w * 1.58 / n, w * .25, h * .42, 72)).toFixed(1) + 'px';
  }
}
addEventListener('resize', ajusta);
if (document.fonts && document.fonts.ready) document.fonts.ready.then(ajusta);
function tique() {
  const c = $('cron'); if (!c || !est) return;
  const f = Math.min(est.tempo * 60, Math.max(0, Math.ceil(est.tempo * 60 - (Date.now() - est.inicio) / 1000)));
  const txt = f ? `${Math.floor(f / 60)}:${String(f % 60).padStart(2, '0')}` : 'Tempo esgotado';
  if (c.textContent !== txt) c.textContent = txt;
  c.classList.toggle('fim', !f);
}
setInterval(tique, 500);

troca($('nums'), [1, 2, 3, 4, 5, 6, 7, 8, 9, 0].map(n => botao(n || 'Livre', '', () => {
  $('d-dica').close(); joga({ t: 'dica', texto: $('dica').value.trim(), n });
})));
$('f-dica').onsubmit = ev => { ev.preventDefault(); $('dica').blur(); }; // falta escolher o número

/* ===== convite e janelas ===== */
function convida() {
  $('c-cod').textContent = codigo;
  $('c-url').textContent = base().replace(/^https?:\/\//, '').replace(/(index\.html|\/)$/, '');
  $('c-msg').textContent = '';
  $('terminar').hidden = est.fase !== 'jogo';
  $('d-convite').showModal();
}
async function manda(p) {
  const url = `${base()}#${p}-${codigo}`, text = p === 'tv' ? 'Assista ao duelo no Gatilho' : 'Entre como Xerife no Gatilho';
  try {
    if (navigator.share) return await navigator.share({ title: 'Gatilho', text, url });
    await navigator.clipboard.writeText(url);
    $('c-msg').textContent = 'Link copiado.';
  } catch (e) { if (e.name !== 'AbortError') $('c-msg').textContent = url; }
}
$('terminar').onclick = () => { $('d-convite').close(); sel = null; publica({ fase: 'espera', jogadas: [] }); };
document.addEventListener('click', ev => {
  const b = ev.target.closest('button'); if (!b) return;
  if (b.dataset.abre) $(b.dataset.abre).showModal();
  if ('convidar' in b.dataset) convida();
  if (b.dataset.link) manda(b.dataset.link);
  if ('fecha' in b.dataset) b.closest('dialog').close();
});
addEventListener('hashchange', rota);
rota();
}
