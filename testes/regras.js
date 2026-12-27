// Confere as regras do Gatilho: node testes/regras.js
const fs=require('fs'),vm=require('vm'),d=require('path').join(__dirname,'..','gatilho')+'/';
const R=vm.runInNewContext(fs.readFileSync(d+'palavras.js','utf8')+fs.readFileSync(d+'regras.js','utf8')+';Regras',{});
const A=require('assert');
console.log(R.LISTAS.facil.length,R.LISTAS.classico.length,'longas:',R.LISTAS.classico.filter(w=>w.length>9));
const st={a:0,b:0};
for(let k=0;k<3000;k++){const tipo=k%2?'facil':'classico',c=R.novoCodigo();A(R.valido(c));
 const t=R.tabuleiro(c,1+k%40,tipo);A.equal(JSON.stringify(t),JSON.stringify(R.tabuleiro(c,1+k%40,tipo)));A.equal(new Set(t.palavras).size,25);st[t.comeca]++;
 const n=x=>t.chave.filter(y=>y==x).length;A(n(t.comeca)==9&&n('x')==1&&n('n')==7);
 // partida aleatória sempre termina
 const js=[];let s;const o=[...Array(25).keys()].sort(()=>Math.random()-.5);for(const i of o){js.push({t:'abre',i});s=R.situacao(t,js);if(s.vencedor)break}A(s.vencedor);
 if(s.motivo=='dinamite')A.notEqual(s.vencedor,R.situacao(t,js.slice(0,-1)).vez);
 const me=t.chave.map((x,i)=>x==t.comeca?i:-1).filter(i=>i>=0);
 const w=R.situacao(t,me.map(i=>({t:'abre',i})));A(w.vencedor==t.comeca&&w.motivo=='palavras');
 let q=R.situacao(t,[{t:'dica',texto:'x',n:1},{t:'abre',i:me[0]}]);A(q.vez==t.comeca);
 q=R.situacao(t,[{t:'dica',texto:'x',n:1},{t:'abre',i:me[0]},{t:'abre',i:me[1]}]);A(q.vez!=t.comeca&&!q.dica);
 q=R.situacao(t,[{t:'dica',texto:'x',n:0},...me.slice(0,5).map(i=>({t:'abre',i}))]);A(q.vez==t.comeca);
 q=R.situacao(t,[{t:'abre',i:t.chave.indexOf('n')}]);A(q.vez!=t.comeca)}
const u=new Set();for(let r=1;r<=8;r++)R.tabuleiro('BOLA',r,'classico').palavras.forEach(p=>u.add(p));A.equal(u.size,200);console.log(st,'ok');
{const c={};for(const cod of ['BOLA','NAVE','DORA','LIMA','RITA','SAPO'])console.log(cod,Array.from({length:30},(_,i)=>R.tabuleiro(cod,i+1,'classico').comeca).join(''))
let pos=Array(25).fill(0);for(let k=0;k<20000;k++)pos[R.tabuleiro(R.novoCodigo(),1+k%9,'classico').chave.indexOf('x')]++;console.log(Math.min(...pos),Math.max(...pos))}
