// Avatares da versão online: 12 personagens do velho oeste, montados com as mesmas poucas peças.
// Para incluir outro, acrescente uma linha no fim de LISTA (a ordem é o número que vai na ficha do jogador).
const Avatares = (() => {
  const T = '#2b120c';
  const PECAS = {
    // chapéus: vêm por cima de tudo
    caubói: c => `<path d="M8 40c10 7 74 7 84 0-4 11-15 13-42 13S12 51 8 40z" fill="${c}"/><path d="M28 43c0-18 4-29 11-29 5 0 7 4 11 4s6-4 11-4c7 0 11 11 11 29-9 4-35 4-44 0z" fill="${c}"/><path d="M28.500 37c10 4 33 4 43 0l.5 6c-9 4-35 4-44 0z" fill="${T}"/>`,
    coco: c => `<path d="M16 43c12 6 56 6 68 0-2 7-12 9-34 9s-32-2-34-9z" fill="${c}"/><path d="M28 44c0-20 8-29 22-29s22 9 22 29c-9 3-35 3-44 0z" fill="${c}"/><path d="M28 38c10 3 34 3 44 0v6c-9 3-35 3-44 0z" fill="#f3d9a4"/>`,
    sombreiro: c => `<path d="M2 36c6 14 90 14 96 0 1 14-14 19-48 19S1 50 2 36z" fill="${c}"/><path d="M33 44c1-22 8-34 17-34s16 12 17 34c-8 3-26 3-34 0z" fill="${c}"/><path d="M33 37c9 3 25 3 34 0l.4 7c-8 3-27 3-35 0z" fill="#d8452a"/><path d="M8 45l5 3M20 50l5 2M75 52l5-2M87 48l5-3" stroke="#ffc23d" stroke-width="3" stroke-linecap="round"/>`,
    cartola: c => `<path d="M18 43c12 5 52 5 64 0-2 7-10 9-32 9s-30-2-32-9z" fill="${c}"/><path d="M29 8c10-3 32-3 42 0l-2 36c-9 3-29 3-38 0z" fill="${c}"/><path d="M30.500 35c9 3 30 3 39 0l-.5 8c-9 3-29 3-38 0z" fill="#ffc23d"/>`,
    lenço: c => `<path d="M24 52c0-22 9-34 26-34s26 12 26 34c-12-13-40-13-52 0z" fill="${c}"/><path d="M34 32h.1M46 26h.1M58 28h.1M66 38h.1M40 40h.1M54 38h.1" stroke="#f3d9a4" stroke-width="5" stroke-linecap="round"/>`,
    // atrás do rosto
    longo: c => `<path d="M24 44h52c4 18 4 32 2 44H22c-2-12-2-26 2-44z" fill="${c}"/>`,
    tranças: c => `<path d="M26 46h48v22H26z" fill="${c}"/><path d="M25 60c-6 8-7 20-4 30M75 60c6 8 7 20 4 30" stroke="${c}" stroke-width="10" stroke-linecap="round" fill="none"/><path d="M16 84h10M74 84h10" stroke="#ffc23d" stroke-width="4"/>`,
    curto: c => `<path d="M26 44h48v19H26z" fill="${c}"/>`,
    cachos: c => `<g fill="${c}"><circle cx="25" cy="54" r="10"/><circle cx="75" cy="54" r="10"/><circle cx="23" cy="68" r="9"/><circle cx="77" cy="68" r="9"/></g>`,
    // no rosto
    bigode: c => `<path d="M50 69c-5-4-13-3-19 4 7 4 15 3 19-1 4 4 12 5 19 1-6-7-14-8-19-4z" fill="${c}"/>`,
    barba: c => `<path d="M29 58c2 6 8 8 12 8 5-2 13-2 18 0 4 0 10-2 12-8 1 22-7 34-21 34S28 80 29 58z" fill="${c}"/><path d="M43 73c4 3 10 3 14 0" stroke="#f3d9a4" stroke-width="2.500" fill="none" stroke-linecap="round"/>`,
    bandana: c => `<path d="M29 64c12-5 30-5 42 0 0 10-8 20-21 27-13-7-21-17-21-27z" fill="${c}"/><path d="M40 72h.1M50 70h.1M60 72h.1M45 80h.1M55 80h.1" stroke="#f3d9a4" stroke-width="4" stroke-linecap="round"/>`,
    óculos: () => `<g fill="none" stroke="${T}" stroke-width="2.600"><circle cx="41" cy="60" r="7"/><circle cx="59" cy="60" r="7"/><path d="M48 60h4"/></g>`,
    'tapa-olho': () => `<path d="M30 54l40 4" stroke="${T}" stroke-width="2.500"/><path d="M34 55h14c0 8-3 11-7 11s-7-3-7-11z" fill="${T}"/>`,
    sorriso: () => `<path d="M42 72c4 5 12 5 16 0" stroke="${T}" stroke-width="3" fill="none" stroke-linecap="round"/>`,
    palha: () => `<path d="M42 73c5 3 11 3 16-1" stroke="${T}" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M57 73l16 5" stroke="#ffc23d" stroke-width="3" stroke-linecap="round"/>`,
  };
  // nome (para quem usa leitor de tela), fundo, pele, roupa, peças
  const LISTA = [
    ['Vaqueiro', '#e7a13c', '#e3a876', '#7a3b1e', ['curto #4a2413', 'palha', 'caubói #8a4b22']],
    ['Vaqueira', '#c9573a', '#f0c09a', '#1c7f86', ['tranças #a5421d', 'sorriso', 'caubói #f0dfbd']],
    ['Foragido', '#6f8f86', '#c98a5b', '#24140a', ['curto #24140a', 'bandana #d8452a', 'caubói #3a2418']],
    ['Garimpeiro', '#d9b981', '#e9b48a', '#51688a', ['curto #e8e0d2', 'barba #e8e0d2', 'caubói #b08450']],
    ['Pianista', '#8c4a5c', '#7a4a2b', '#f3d9a4', ['bigode #1c0f08', 'sorriso', 'coco #24140a']],
    ['Cantora do saloon', '#3f7d7a', '#8a5533', '#d8452a', ['cachos #1c0f08', 'sorriso', 'cartola #8c2a4a']],
    ['Mariachi', '#f0c152', '#c98a5b', '#24140a', ['curto #1c0f08', 'bigode #1c0f08', 'sombreiro #9a5a26']],
    ['Doutora', '#7fa3a8', '#c98a5b', '#f0dfbd', ['longo #2b160c', 'óculos', 'sorriso', 'coco #6d3320']],
    ['Caolho', '#a5341d', '#eab98f', '#3a2418', ['curto #8a4b22', 'tapa-olho', 'barba #8a4b22', 'caubói #1c0f08']],
    ['Cozinheira', '#e2c07c', '#7a4a2b', '#1c7f86', ['longo #1c0f08', 'sorriso', 'lenço #d8452a']],
    ['Prefeito', '#55708f', '#f0c09a', '#24140a', ['curto #cfc6b8', 'óculos', 'bigode #cfc6b8', 'cartola #24140a']],
    ['Justiceira', '#b7683a', '#e3a876', '#24140a', ['longo #c98a35', 'bandana #1c7f86', 'caubói #7a2a1a']],
  ];
  const ATRAS = ['longo', 'tranças', 'curto', 'cachos'];
  function svg(n) {
    const [, fundo, pele, roupa, pecas] = LISTA[n] || LISTA[0];
    const p = quais => pecas.map(x => x.split(' ')).filter(x => ATRAS.includes(x[0]) === quais).map(x => PECAS[x[0]](x[1])).join('');
    return `<svg viewBox="0 0 100 100" aria-hidden="true"><path d="M0 0h100v100H0z" fill="${fundo}"/>${p(true)}<path d="M14 100c2-12 16-16 36-16s34 4 36 16z" fill="${roupa}"/><path d="M42 74h16v13c-4 5-12 5-16 0z" fill="${pele}"/><path d="M29 48c0-10 42-10 42 0 1 22-7 36-21 36S28 70 29 48z" fill="${pele}"/><path d="M42 60h.1M58 60h.1" stroke="${T}" stroke-width="6" stroke-linecap="round"/>${p(false)}</svg>`;
  }
  return { total: LISTA.length, nome: n => (LISTA[n] || LISTA[0])[0], svg };
})();
