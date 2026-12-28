// Palavras do Gatilho. Uma por espaço, até 9 letras, sem repetir na mesma lista, e pelo menos 40 por lista.
// Categoria nova: crie a lista aqui e acrescente uma linha em "categorias", no config.js.
// Mudar a lista muda os tabuleiros: todos os aparelhos precisam abrir a mesma versão.
const PALAVRAS = {
  // concretas, boas para jogar com crianças (também entram na lista completa)
  facil: `abacaxi abelha água anel aranha arroz árvore avião bala balão balde baleia banana banco banheira barata barco batata bicicleta
bola bolo boneca bota botão braço bruxa cabelo cabra cachorro cadeira café caixa cama camelo caminhão caneta carta casa castelo cavalo cebola
celular cenoura chapéu chave chuva circo cobra coelho cola colher copo coração coroa coruja dado dente dinheiro dragão elefante escada escola
escova espelho estrela faca fada farol fogo foguete folha formiga galinha garfo gato gelo girafa golfinho igreja ilha janela jardim jacaré
lago lápis laranja leão leite limão livro lobo lua luva maçã macaco mágico mala mapa mar martelo melancia mesa milho morcego mosca navio
neve ninho nuvem óculos olho orelha ovelha ovo palhaço panela pão parede pato pé peixe pena pente pérola pinguim pipa pirata pizza polvo
ponte porco porta praia prato presente princesa queijo rainha rato rei relógio rio robô roda sapato sapo sereia sino sofá sol sopa sorvete
tambor tapete tartaruga telefone tesoura tesouro tigre tomate torre trem trenó tubarão urso uva vaca vaso vassoura vela vento vulcão zebra`,
  // mais abstratas ou com vários sentidos
  resto: `acordo agência agulha alfândega altar âncora antena arco areia armário arquivo asa aula bactéria baixo banda bandeira banho barra base
bateria batida bicho bico bloco bolsa bomba borracha cabeça cabo caça cadeia calda câmara campo canal canela cano canto capa capital cara
carga carnaval carteira cartola cassino cela cena centro cerca chama chapa chefe cientista cigarra cinema cinto clima clube cobertura código
coluna comando cometa concha conta copa corda corrente corte costa crédito crise cruz cruzeiro cura curso curva dama deserto detetive diamante
diário disco doce eixo enigma ensaio escala espinho espião estação estado estampa faixa falta fantasma farinha feira ferro festa ficha figura
fila filme fio fita floresta foca fonte força forma forno fortuna forró fumaça furo futebol galeria galo ganso garganta garrafa gênio gigante
globo gol golpe grade grama gravata greve grilo gruta guarda guerra guitarra herança herói hospital hotel imã império inferno inverno isca jogo
jornal juiz júri lã laço ladrão lança lenda lente letra liga limpeza língua linha lista loja lupa luz macarrão madeira mancha manga manta
máquina marca maré máscara massa mata medalha meia memória mercado mestre metrô microfone mina ministro missão moda modelo moeda molde molho
mosaico motor muro museu música nave nó nota novela número onda ópera ordem órgão osso ouro padrão palco palma papel parque partida passagem
passe pasta pata peça pedal pedra pescador piada piano pilha piloto pingo pintura piscina pista placa planeta planta ponto porto posto praça
prata prêmio prova pulso quadra quadro quarto rádio raio raiz ramo rede regra remédio reserva retrato revista rocha rosa roteiro rua saia sal
salto samba sangue satélite saudade seca segredo selo selva sentença serra seta sinal sombra sorte teatro tecla tela tempo terno terra teste
teto time tinta tiro título toque touro trança trilha tropa trunfo túnel turno vale vampiro vara veneno verão vila violão vírus volante volta voto`,
  locais: `academia açougue aeroporto aldeia aquário bar banheiro boate cachoeira castelo caverna cemitério cidade cinema circo clube cozinha delegacia
deserto escola estádio fábrica farmácia fazenda feira floresta garagem hospital hotel igreja ilha lago livraria mercado mirante montanha museu oficina
padaria parque piscina porão porto praça praia presídio quartel quintal represa sala saloon shopping sítio sótão teatro templo trilha varanda vila vulcão zoológico`,
  profissoes: `advogado alfaiate árbitro arquiteto astrônomo ator atleta babá bailarina banqueiro barbeiro biólogo bombeiro cantor capitão carteiro cientista
contador dançarino dentista detetive diretor encanador escritor estilista faxineiro ferreiro fotógrafo garçom general geólogo gerente jogador juiz maestro
mágico mecânico médico motorista músico padeiro palhaço pedreiro pescador piloto pintor poeta policial político porteiro prefeito professor psicólogo
químico sapateiro soldado técnico vaqueiro vendedor`,
  datas: `janeiro fevereiro março abril maio junho julho agosto setembro outubro novembro dezembro segunda terça quarta quinta sexta sábado domingo
manhã tarde noite madrugada meio-dia aurora ontem hoje amanhã dia semana quinzena mês bimestre semestre ano década século primavera verão outono inverno
feriado férias véspera natal páscoa carnaval réveillon hora minuto`,
  universo: `mercúrio vênus terra marte júpiter saturno urano netuno plutão ceres sol lua titã europa calisto ganimedes órion andrômeda pégaso fênix centauro
cruzeiro áries touro gêmeos câncer leão virgem libra escorpião aquário peixes sirius vega antares rigel polaris estrela planeta galáxia nebulosa cometa
asteroide meteoro satélite eclipse órbita cratera supernova pulsar quasar cosmos foguete`,
};
