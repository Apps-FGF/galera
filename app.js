{
const el = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt) e.textContent = txt; return e; };
const nome = document.getElementById('nome');
nome.textContent = '';
nome.append(CONFIG.nome[0], el('span', '', CONFIG.nome[1]), CONFIG.nome[2]);
for (const j of JOGOS) {
  const a = el('a', 'poster ' + j.classe);
  a.href = j.pasta;
  a.style.backgroundImage = `url(${j.capa})`;
  a.append(el('b', '', j.nome), el('small', '', j.texto));
  document.getElementById('jogos').append(a);
}
if ('serviceWorker' in navigator && location.hostname.endsWith('.github.io')) navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).catch(() => {});
}
