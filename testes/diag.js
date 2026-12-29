const url='wss://broker.emqx.io:8084/mqtt';const pausa=ms=>new Promise(r=>setTimeout(r,ms));const enc=new TextEncoder();const tx=s=>{const b=enc.encode(s);return[b.length>>8,b.length&255,...b]};
const pk=(t,c)=>{const o=[t];let n=c.length;do{let d=n%128;n=Math.floor(n/128);if(n)d|=128;o.push(d)}while(n);return new Uint8Array(o.concat(c))};const T0=Date.now();
function cli(nome,top,aoOla){return new Promise(ok=>{const ws=new WebSocket(url,'mqtt');ws.binaryType='arraybuffer';const L=(...a)=>console.log('DIAG',nome,Date.now()-T0,...a);
const pub=(s,r,k)=>ws.send(pk(r?0x31:0x30,[...tx(k||top),...enc.encode(s)]));
ws.onopen=()=>ws.send(pk(0x10,[...tx('MQTT'),4,2,0,60,...tx('d'+Math.random().toString(36).slice(2))]));
ws.onclose=e=>L('FECHOU',e.code,e.reason);ws.onerror=()=>L('erro');
ws.onmessage=e=>{const b=new Uint8Array(e.data),t=b[0]>>4;if(t===2){L('connack',b[3]);ws.send(pk(0x82,[0,1,...tx(top),0]))}else if(t===9){L('suback',b[4]);ok({pub,L,fecha:()=>{ws.onclose=null;ws.close()}})}else if(t===3){const s=Buffer.from(b).toString('latin1').replace(/[^ -~]/g,'').split('/').pop().slice(10);L('recebeu',b[0].toString(16),b.length,s.slice(-14));if(aoOla&&/ola/.test(s))aoOla(pub)}else L('tipo',t)}})}
async function fase(n,ret){const b='glab-galera/diag/'+Math.random().toString(36).slice(2,12).padEnd(10,'z');let i=0;
const x=await cli(n+'x',b,p=>setTimeout(()=>p('resp'+i++,ret),300)),y=await cli(n+'y',b);x.pub('viva',ret);await pausa(1500);
const z=await cli(n+'z',b);z.pub('ola',0);for(let k=0;k<4;k++){await pausa(2000);z.pub('ola'+k,0)}await pausa(1500);x.fecha();y.fecha();z.fecha()}
Promise.all([fase('R',1),fase('S',0)]).then(()=>process.exit());
