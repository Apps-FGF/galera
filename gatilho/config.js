// Nomes fáceis de trocar. As cores ficam no estilo.css (--a, --b, --n).
const CONFIG = {
  equipes: {
    a: { nome: 'Cascavéis', da: 'das Cascavéis', as: 'As Cascavéis' },
    b: { nome: 'Coiotes', da: 'dos Coiotes', as: 'Os Coiotes' },
  },
  tempos: [0, 1, 2, 3], // minutos por vez; 0 = sem tempo
  // Serviços públicos e gratuitos que levam as jogadas de um aparelho para o outro (MQTT).
  // O jogo usa todos ao mesmo tempo: se um cair, o outro segura a partida.
  servidores: ['wss://broker.emqx.io:8084/mqtt', 'wss://broker.hivemq.com:8884/mqtt'],
  topico: 'glab-galera/gatilho/1/',
};
