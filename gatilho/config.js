// Tudo que é fácil de trocar. As cores ficam no estilo.css (--a, --b, --n).
const CONFIG = {
  equipes: {
    a: { nome: 'Cascavéis', da: 'das Cascavéis', as: 'As Cascavéis' },
    b: { nome: 'Coiotes', da: 'dos Coiotes', as: 'Os Coiotes' },
  },
  // Para trocar o nome de um modo, mude só o "nome". O "id" é usado pelas regras.
  modos: [
    { id: 'duelo', nome: 'Duelo', texto: 'Ache todas as palavras do seu bando. Tiro que sobra fica guardado.' },
    { id: 'tiroteio', nome: 'Tiroteio', texto: 'Rápido: 5 palavras por rodada e 2 tiros para cada bando.' },
    { id: 'texas', nome: 'Texas', texto: 'O Duelo, mas a cada rodada as palavras trocam de lugar e de dono.' },
  ],
  metas: [4, 6, 8, 10], // acertos para ganhar o Tiroteio
  metaPadrao: 8,
  categorias: [ // o "id" é o nome da lista no palavras.js; "variadas" junta as listas facil e resto
    { id: 'variadas', nome: 'Variadas' },
    { id: 'facil', nome: 'Fáceis' },
    { id: 'locais', nome: 'Locais' },
    { id: 'profissoes', nome: 'Profissões' },
    { id: 'datas', nome: 'Datas' },
    { id: 'universo', nome: 'Universo' },
  ],
  tempos: [0, 1, 2, 3], // minutos por vez; 0 = sem tempo
  // Serviços públicos e gratuitos que levam as jogadas de um aparelho para o outro (MQTT).
  // O jogo usa todos ao mesmo tempo: se um cair, o outro segura a partida.
  servidores: ['wss://broker.emqx.io:8084/mqtt', 'wss://broker.hivemq.com:8884/mqtt'],
  topico: 'glab-galera/gatilho/2/',
};
