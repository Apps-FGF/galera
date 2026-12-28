// Palavras do Gatilho, por tema. Uma por espaço, até 9 letras.
// O tema serve só para organizar: o jogador escolhe Fácil (todas as listas "facil") ou Difícil (o catálogo inteiro).
// Mudar as listas muda os tabuleiros: todos os aparelhos precisam abrir a mesma versão.
const PALAVRAS = {
  geral: {
    facil: `abacaxi abelha água anel aranha arroz árvore avião bala balão balde baleia banana banco banheira barata barco batata bicicleta bola bolo boneca
bota botão braço bruxa cabelo cabra cachorro cadeira café caixa cama camelo caminhão caneta carta casa castelo cavalo cebola celular cenoura
chapéu chave chuva circo cobra coelho cola colher copo coração coroa coruja dado dente dinheiro dragão elefante escada escola escova espelho
estrela faca fada farol fogo foguete folha formiga galinha garfo gato gelo girafa golfinho igreja ilha janela jardim jacaré lago lápis laranja
leão leite limão livro lobo lua luva maçã macaco mágico mala mapa mar martelo melancia mesa milho morcego mosca navio neve ninho nuvem óculos
olho orelha ovelha ovo palhaço panela pão parede pato pé peixe pena pente pérola pinguim pipa pirata pizza polvo ponte porco porta praia prato
presente princesa queijo rainha rato rei relógio rio robô roda sapato sapo sereia sino sofá sol sopa sorvete tambor tapete tartaruga telefone
tesoura tesouro tigre tomate torre trem trenó tubarão urso uva vaca vaso vassoura vela vento vulcão zebra`,
    dificil: `acordo agência agulha alfândega altar âncora antena arco areia armário arquivo asa aula bactéria baixo banda bandeira banho barra base bateria
batida bicho bico bloco bolsa bomba borracha cabeça cabo caça cadeia calda câmara campo canal canela cano canto capa capital cara carga carnaval
carteira cartola cassino cela cena centro cerca chama chapa chefe cientista cigarra cinema cinto clima clube cobertura código coluna comando
cometa concha conta copa corda corrente corte costa crédito crise cruz cruzeiro cura curso curva dama deserto detetive diamante diário disco doce
eixo enigma ensaio escala espinho espião estação estado estampa faixa falta fantasma farinha feira ferro festa ficha figura fila filme fio fita
floresta foca fonte força forma forno fortuna forró fumaça furo futebol galeria galo ganso garganta garrafa gênio gigante globo gol golpe grade
grama gravata greve grilo gruta guarda guerra guitarra herança herói hospital hotel imã império inferno inverno isca jogo jornal juiz júri lã
laço ladrão lança lenda lente letra liga limpeza língua linha lista loja lupa luz macarrão madeira mancha manga manta máquina marca maré máscara
massa mata medalha meia memória mercado mestre metrô microfone mina ministro missão moda modelo moeda molde molho mosaico motor muro museu música
nave nó nota novela número onda ópera ordem órgão osso ouro padrão palco palma papel parque partida passagem passe pasta pata peça pedal pedra
pescador piada piano pilha piloto pingo pintura piscina pista placa planeta planta ponto porto posto praça prata prêmio prova pulso quadra quadro
quarto rádio raio raiz ramo rede regra remédio reserva retrato revista rocha rosa roteiro rua saia sal salto samba sangue satélite saudade seca
segredo selo selva sentença serra seta sinal sombra sorte teatro tecla tela tempo terno terra teste teto time tinta tiro título toque touro
trança trilha tropa trunfo túnel turno vale vampiro vara veneno verão vila violão vírus volante volta voto`,
  },
  locais: {
    facil: `aeroporto aquário banheiro castelo caverna cidade cinema circo cozinha escola estádio fazenda feira floresta garagem hospital hotel igreja ilha
lago mercado montanha museu padaria parque piscina ponte praça praia quintal shopping sítio teatro vulcão zoológico`,
    dificil: `academia açougue aldeia bar boate cachoeira cemitério clube delegacia deserto fábrica farmácia livraria mirante oficina porão porto presídio
quartel represa sala saloon sótão templo trilha varanda vila`,
  },
  profissoes: {
    facil: `ator bailarina bombeiro cantor carteiro cientista dentista detetive fotógrafo garçom jogador mágico mecânico médico motorista músico padeiro
palhaço pescador piloto pintor policial professor soldado vaqueiro vendedor`,
    dificil: `advogado alfaiate árbitro arquiteto astrônomo atleta babá banqueiro barbeiro biólogo capitão contador dançarino diretor encanador escritor
estilista faxineiro ferreiro general geólogo gerente juiz maestro pedreiro poeta político porteiro prefeito psicólogo químico sapateiro técnico`,
  },
  datas: {
    facil: `janeiro fevereiro março abril maio junho julho agosto setembro outubro novembro dezembro segunda terça quarta quinta sexta sábado domingo manhã
tarde noite ontem hoje amanhã semana primavera verão outono inverno férias natal páscoa carnaval`,
    dificil: `madrugada meio-dia aurora dia quinzena mês bimestre semestre ano década século feriado véspera réveillon hora minuto`,
  },
  universo: {
    facil: `terra marte júpiter saturno sol lua touro leão peixes estrela planeta galáxia cometa meteoro satélite eclipse foguete`,
    dificil: `mercúrio vênus urano netuno plutão ceres titã europa calisto ganimedes órion andrômeda pégaso fênix centauro cruzeiro áries gêmeos câncer virgem
libra escorpião aquário sirius vega antares rigel polaris nebulosa asteroide órbita cratera supernova pulsar quasar cosmos`,
  },
};
