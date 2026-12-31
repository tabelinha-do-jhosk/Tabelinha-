const ARMAS=new Set('Alienbeam Amerilaser Bauble Blaster Blizzard Blossom Borealis CDB CLB CLaser CLuger CSG CShark Constellation Darkbringer Darkshot Elderwood_Revolver Evergun Flowerwood_Gun Ginger_Luger Gingermint Green_Luger Hallowgun Harvester Icebeam Iceblaster Icepiercer Jinglegun Laser Lightbringer Luger Lugercane Makeshift Minty Ocean Pearlshine Plasmabeam Rainbow_Gun Raygun Red_Luger Sands Shark Snowcannon Soul Spectre Sugar Sunrise Swirly_Gun Treat Vampires_Gun Watergun Xenoshot'.split(' '));
const SITE='https://tabelinha-jhosk.netlify.app';
const $=s=>document.querySelector(s),brl=v=>Number(v).toLocaleString('pt-BR',{style:'currency',currency:'BRL'});
const IMG={},ART={paw:''};let GSETS=[],DB={sets:[]},data,full={items:[],sets:[]},tab='items',cart={},names={},last='',cupom=null,tipo='',vistos=8,timer;
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const src=p=>!p?'':/^(data:|https?:)/.test(p)?p:SITE+'/'+p.replace(/^\//,'');
const parado=matchMedia('(prefers-reduced-motion: reduce)').matches;
const anima=(el,f,o)=>parado?null:el.animate(f,o);
const post=async(rota,body)=>{const r=await fetch(SITE+'/api/'+rota,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(body)}),j=await r.json().catch(()=>({}));if(!r.ok)throw Error(j.error||'Não deu certo. Tente de novo.');return j};
const all=()=>[...data.items,...data.sets],achar=id=>all().find(a=>a.id===id),need=x=>x.need||{[x.id]:1};
function fits(c){const used={},have=Object.fromEntries(data.items.map(i=>[i.id,i.qty]));if(cupom?.premio)used[cupom.premio.id]=1;for(const[id,q]of Object.entries(c)){const x=achar(id);if(!x||q>x.qty)return false;for(const[p,n]of Object.entries(need(x)))if((used[p]=(used[p]||0)+n*q)>(have[p]||0))return false}return true}
function warn(t){const a=$('#aviso');(document.querySelector('dialog[open]')||document.body).append(a);a.textContent=t;a.hidden=false;clearTimeout(timer);timer=setTimeout(()=>a.hidden=true,7000)}
const linhas=()=>Object.entries(cart).map(([id,q])=>({x:achar(id),q})).filter(l=>l.x);
const eleg=x=>!!cupom&&(cupom.type==='pct'||cupom.type==='fix')&&(!cupom.itens?.length||cupom.itens.includes(x.id))&&(!cupom.max||x.price<=cupom.max);
const comCupom=x=>cupom.type==='pct'?x.price*(1-cupom.value/100):Math.max(0,x.price-cupom.value);
const oferta=()=>{const nomes=cupom.itens?.length?cupom.itens.map(i=>full.items.find(f=>String(f.id)===i)?.name||i).join(', '):'';return cupom.premio?`Brinde: ${cupom.premio.name}`:`${cupom.type==='pct'?cupom.value+'% de desconto':brl(cupom.value)+' de desconto, uma vez no pedido'}${nomes?' em '+nomes:''}${cupom.max?' (itens de até '+brl(cupom.max)+')':''}`};
function faixa(){const f=$('#faixa');$('#temCupom').hidden=!!cupom;if(!cupom){if(!$('#abrirCupom'))f.innerHTML='<button id="abrirCupom">Tem um cupom? Toque para resgatar</button>';return}
 const k=cupom.code+(cupom.premio?.id||'');if(f.dataset.k===k)return;f.dataset.k=k;f.innerHTML=`<div id="ativo"><span><b>Cupom ${esc(cupom.code)}</b>${cupom.demo?' (teste)':''}<br><small>${esc(oferta())}</small></span>${cupom.demo?'<button id="tirar">Remover</button>':''}</div>`}
function contas(){const l=linhas(),sub=l.reduce((t,{x,q})=>t+x.price*q,0);let d=0;if(cupom&&(cupom.type==='pct'||cupom.type==='fix')){const base=l.filter(({x})=>eleg(x)).reduce((t,{x,q})=>t+x.price*q,0);d=cupom.type==='pct'?base*cupom.value/100:Math.min(cupom.value,base)}return{sub,d,total:sub-d}}
const nick=()=>$('#nick').value.trim();
function texto(){const{d,total}=contas(),out=['💜 Jhosk eu gostaria de:',''];for(const{x,q}of linhas())out.push(`🔹 ${q}x ${x.name} — ${brl(x.price*q)}`);if(cupom){out.push('',`🎟️ Cupom: ${cupom.code}`,`✨ Ganhou: ${cupom.premio?cupom.premio.name+' grátis':(cupom.type==='pct'?cupom.value+'% de desconto':brl(cupom.value)+' de desconto')+` (-${brl(d)})`}`);if(cupom.premio)out.push(`🎁 Brinde: 1x ${cupom.premio.name}`)}out.push('',`💰 TOTAL: ${brl(total)}`);if(nick())out.push(`👤 Nick: ${nick()}`);return out.join('\n')}
function resumo(){const n=linhas().reduce((t,l)=>t+l.q,0),{total}=contas();$('#ver').textContent=n||cupom?.premio?`Meu pedido (${n}) · ${brl(total)}`:'Meu pedido · tem cupom? Toque aqui';$('#txt').textContent=texto();
 $('#info').textContent=cupom?`Cupom ${cupom.code}: ${oferta()}.`:'';faixa()}
function draw(){
 if(!data)return;const q=$('#busca').value.toLowerCase(),t=tipo,o=$('#ordem').value,arma=x=>ARMAS.has(x.id)||/gun|luger|laser|blaster|cannon|revolver/i.test(x.name),ok=x=>x.name.toLowerCase().includes(q)&&(tab!=='items'||!t||(t==='arma')===arma(x));
 const list=data[tab==='sets'?'sets':'items'].filter(ok).sort((a,b)=>o==='barato'?a.price-b.price:o==='az'?a.name.localeCompare(b.name):o==='za'?b.name.localeCompare(a.name):b.price-a.price);
 const tem=new Set(list.map(x=>x.id)),fora=!q?[]:(tab==='sets'?full.sets.map(s=>({id:'set:'+s.id,name:s.name,ic:s.items})):full.items.map(i=>({id:String(i.id),name:i.name,ic:[i.id]}))).filter(x=>!tem.has(x.id)&&ok(x));
 const foto=(ic,extra='')=>`<div class="foto${ic.length>1?' dois':''}">${ic.slice(0,2).map(p=>`<img loading="lazy" alt="" src="${esc(IMG[p]||'')}">`).join('')}${extra}</div>`;
 $('#grid').innerHTML=list.map(x=>`<div class="it${cart[x.id]?' sel':''}">${foto(Object.keys(need(x)),eleg(x)?`<span class="tag">${cupom.type==='pct'?'-'+cupom.value+'%':'-'+brl(cupom.value)}</span>`:'')}<b>${esc(x.name)}</b><span class="preco">${eleg(x)?`<s>${brl(x.price)}</s>${brl(comCupom(x))}`:brl(x.price)}</span><small>${x.qty} em estoque</small><div class="q"><button data-id="${esc(x.id)}" data-d="-1" aria-label="Tirar">−</button><b>${cart[x.id]||0}</b><button data-id="${esc(x.id)}" data-d="1" aria-label="Adicionar">+</button></div></div>`).join('')+fora.map(x=>`<div class="it out">${foto(x.ic,'<span class="selo">ESGOTADO</span>')}<b>${esc(x.name)}</b></div>`).join('')||'Nenhum item encontrado.';
 resumo();
}
const entrada=()=>[...$('#grid').children].slice(0,18).forEach((e,i)=>anima(e,[{opacity:0,transform:'translateY(26px)'},{opacity:1,transform:'none'}],{duration:450,delay:i*35,fill:'backwards',easing:'cubic-bezier(.2,.9,.2,1)'}));
// Toque no item: o card balança como líquido, uma bolha de vidro se espalha e um reflexo passa.
const MOLA='cubic-bezier(.34,1.56,.64,1)';
function gelatina(id,entrou){
 const b=$(`#grid [data-id="${CSS.escape(id)}"][data-d="1"]`);if(!b||parado)return;const card=b.closest('.it'),img=card.querySelector('.foto img'),n=b.previousElementSibling;
 anima(card,entrou?[{scale:'1 1'},{scale:'.93 1.06',offset:.18},{scale:'1.07 .95',offset:.4},{scale:'.98 1.025',offset:.62},{scale:'1.008 .995',offset:.8},{scale:'1 1'}]:[{scale:'1'},{scale:'.95',offset:.35},{scale:'1'}],{duration:entrou?750:400,easing:'ease-out'});
 card.querySelectorAll('.foto img').forEach((m,k)=>anima(m,entrou?[{transform:'none'},{transform:'translateY(-18px) scale(1.28,1.16) rotate(-9deg)',offset:.3},{transform:'translateY(3px) scale(.92,1.08) rotate(6deg)',offset:.55},{transform:'translateY(-4px) scale(1.04) rotate(-2deg)',offset:.75},{transform:'none'}]:[{transform:'none'},{transform:'scale(.82)'},{transform:'none'}],{duration:entrou?800:400,delay:k*60,easing:'ease-in-out'}));
 anima(n,[{transform:'scale(.3)',opacity:0},{transform:'scale(1.8)',color:'var(--a)',opacity:1,offset:.55},{transform:'none'}],{duration:550,easing:MOLA});
 if(!entrou)return;
 const c=card.getBoundingClientRect(),r=b.getBoundingClientRect(),gota=document.createElement('i'),brilho=document.createElement('i');
 gota.className='gota';gota.style.left=r.left-c.left+r.width/2+'px';gota.style.top=r.top-c.top+r.height/2+'px';brilho.className='brilho';card.append(gota,brilho);
 gota.animate([{transform:'translate(-50%,-50%) scale(.2)',opacity:1},{transform:'translate(-50%,-50%) scale(11)',opacity:0}],{duration:700,easing:'cubic-bezier(.2,.7,.2,1)'}).onfinish=()=>gota.remove();
 brilho.animate([{transform:'translateX(-160%) skewX(-18deg)'},{transform:'translateX(320%) skewX(-18deg)'}],{duration:800,delay:80,easing:'cubic-bezier(.4,0,.2,1)',fill:'both'}).onfinish=()=>brilho.remove();
 anima($('#ver'),[{scale:'1 1'},{scale:'1.035 .9',offset:.3},{scale:'.98 1.08',offset:.6},{scale:'1 1'}],{duration:600});
}
async function load(){
 try{const r=await fetch(SITE+'/api/loja',{cache:'no-store'});if(!r.ok)throw 0;const t=await r.text();if(t===last)return;const novo=JSON.parse(t);
  full=await fetch(SITE+'/api/catalog').then(x=>x.ok?x.json():full).catch(()=>full);const primeira=!data;data=novo;last=t;
  for(const i of data.catalog.items)IMG[i.id]=src(i.img);GSETS=data.catalog.sets;DB.sets=data.mySets;
  const gone=[];for(const id of Object.keys(cart)){const q=cart[id];while(cart[id]&&!fits(cart))cart[id]--;if(cart[id]<q)gone.push(cart[id]?`${names[id]}: só restam ${cart[id]}`:`${names[id]} infelizmente acabou`);if(!cart[id])delete cart[id]}
  draw();if(primeira)entrada();if(gone.length)warn(gone.join('\n'));if(tab==='proofs'&&primeira)proofs()}
 catch{if(!data)$('#grid').textContent='Não foi possível carregar a loja. Tentando de novo…'}
}
// Proofs: mostra 8 por vez, em tamanho menor, para o celular aguentar todas.
const prontas=new Map();let vez=0;
// Sons da roleta (gerados no navegador).
let ac;
function bip(f,dur=.05,vol=.12,quando=0){if(!ac)return;const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime+quando;o.type='triangle';o.frequency.value=f;g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+dur);o.connect(g).connect(ac.destination);o.start(t);o.stop(t+dur)}
function tiques(){let ant=0;const passo=()=>{const m=getComputedStyle($('#fita')).transform,x=m==='none'?0:new DOMMatrix(m).m41,n=Math.floor((-x+$('#janela').clientWidth/2)/108);if(n!==ant){ant=n;bip(750+Math.random()*120)}if(girando)requestAnimationFrame(passo)};requestAnimationFrame(passo)}
let girando=false;
// Cupom TESTE1: só demonstração, não dá prêmio nem entra no pedido.
function teste(){if(!data.items.length)return warn('Sem itens em estoque para testar.');const pesos=data.items.map(i=>({id:i.id,name:i.name,p:1+Math.random()*9})),tot=pesos.reduce((t,i)=>t+i.p,0);abrirRoleta({demo:true,pesos});
 $('#chances').innerHTML=[...pesos].sort((a,b)=>b.p-a.p).map(i=>`<div><span>${esc(i.name)}</span><b>${(i.p/tot*100).toFixed(1)}%</b></div>`).join('')}
async function proofs(){if(!data)return;const box=$('#proofs'),n=++vez,lista=data.proofs.slice(0,vistos);box.textContent=lista.length?'':'Ainda não há entregas.';
 const imgs=lista.map(()=>box.appendChild(new Image()));
 if(data.proofs.length>vistos){const m=document.createElement('button');m.id='mais';m.textContent=`Ver entregas anteriores (${data.proofs.length-vistos})`;m.onclick=()=>{vistos+=8;proofs()};box.append(m)}
 for(let i=0;i<lista.length&&n===vez;i++){const d=lista[i],k=JSON.stringify(d);try{if(!prontas.has(k)){const p=new Image();p.src=await drawDeliveryImage(d);await p.decode();const c=document.createElement('canvas');c.width=960;c.height=432;c.getContext('2d').drawImage(p,0,0,960,432);prontas.set(k,c.toDataURL('image/jpeg',.82))}imgs[i].src=prontas.get(k);imgs[i].alt='Entrega '+d.order}catch{imgs[i].remove()}}}
$('#grid').onclick=e=>{const b=e.target.closest('button');if(!b){const f=e.target.closest('.foto');if(f)ampliar(f);return}
 const{id,d}=b.dataset,c={...cart,[id]:Math.max(0,(cart[id]||0)+ +d)};if(!c[id])delete c[id];if(+d>0&&!fits(c))return warn('Não há mais unidades disponíveis.');
 cart=c;names[id]=achar(id).name;draw();gelatina(id,+d>0)};
const ampliar=el=>{$('#lente').classList.remove('perto');$('#lente').replaceChildren(el.cloneNode(true));$('#zoom').showModal()};
$('#proofs').onclick=e=>{if(e.target.tagName==='IMG')ampliar(e.target)};$('#lente').onclick=()=>$('#lente').classList.toggle('perto');
document.querySelector('nav').onclick=e=>{const b=e.target.closest('button');if(!b)return;tab=b.dataset.t;const i=['items','sets','proofs'].indexOf(tab);const r=$('#risco');r.style.transform=`translateX(${i*100}%)`;r.classList.remove('estica');void r.offsetWidth;r.classList.add('estica');document.querySelectorAll('nav button').forEach(x=>x.classList.toggle('on',x===b));const p=tab==='proofs';$('#grid').hidden=$('.filtros').hidden=$('#bar').hidden=p;$('#proofs').hidden=!p;if(p)proofs();else{draw();entrada()}};
$('#busca').oninput=$('#ordem').onchange=draw;
$('#tipo').onclick=e=>{const b=e.target.closest('button');if(!b)return;tipo=b.dataset.k;const i=['','faca','arma'].indexOf(tipo),p=$('#bolha');p.style.transform=`translateX(${i*100}%)`;p.classList.remove('estica');void p.offsetWidth;p.classList.add('estica');[...$('#tipo').querySelectorAll('button')].forEach(x=>x.classList.toggle('on',x===b));draw();entrada()};
$('#nick').oninput=()=>{if(cupom&&nick().toLowerCase()!==cupom.nick.toLowerCase())$('#nick').value=cupom.nick;resumo()};
$('#ver').onclick=()=>{resumo();$('#dlg').showModal()};
const abrirCupom=()=>{if(cupom)return;$('#dlg').close();$('#cnick').value=nick();$('#cup').showModal()};
$('#temCupom').onclick=abrirCupom;
$('#faixa').onclick=e=>{if(e.target.closest('#abrirCupom'))abrirCupom();if(e.target.closest('#tirar')){cupom=null;delete $('#faixa').dataset.k;$('#faixa').replaceChildren();draw();entrada()}};
function vitoria(){try{ac=ac||new(window.AudioContext||window.webkitAudioContext)();ac.resume()}catch{}[523,659,784,1047,1319].forEach((f,i)=>bip(f,.3,.16,i*.08));[1047,1319,1568,2093].forEach(f=>bip(f,.9,.07,.45));for(let i=0;i<9;i++)bip(2200+Math.random()*1800,.12,.05,.55+i*.07)}
function expirou(){const c=cupom?.code;cupom=null;delete $('#faixa').dataset.k;$('#faixa').replaceChildren();document.querySelectorAll('dialog[open]').forEach(d=>d.close());draw();warn(`O cupom ${c} já expirou.`);bip(220,.4,.2)}
async function conferir(){if(!cupom||cupom.demo)return;try{await post('cupom',{code:cupom.code,nick:cupom.nick,token:cupom.token})}catch(x){if(/expirou|encerrado/.test(x.message))expirou()}}
function festejar(){vitoria();draw();entrada();$('#cup').close();const p=cupom.premio;$('#premio').innerHTML=p?`<img alt="" src="${esc(IMG[p.id]||'')}">`:esc(cupom.type==='pct'?cupom.value+'% OFF':brl(cupom.value)+' OFF');$('#ptexto').textContent=oferta()+(cupom.demo?' (apenas teste)':'');$('#ganhou').showModal()}
// Cupons de teste: mostram a animação e os preços, mas não geram pedido.
function demo(code){const it=[...data.items].sort((a,b)=>a.price-b.price);if(!it.length)return warn('Sem itens em estoque para testar.');
 const m={TESTE20:{type:'pct',value:20},TESTE5:{type:'fix',value:5},TESTEITENS:{type:'pct',value:30,itens:it.slice(-3).map(i=>i.id)},TESTEGRATIS:{type:'item',premio:it[0]}}[code];
 if(code==='TESTE1')return teste();if(!m)return false;cupom={...m,code,demo:true,nick:nick()};festejar()}
$('#usar').onclick=async()=>{try{ac=ac||new(window.AudioContext||window.webkitAudioContext)();ac.resume()}catch{}if(!data||cupom)return warn(cupom?'Já existe um cupom neste pedido.':'Aguarde a loja carregar.');$('#nick').value=$('#cnick').value;const code=$('#cupom').value.replace(/\s/g,'').toUpperCase();if(!code)return warn('Digite o código do cupom.');if(!/^\w{3,20}$/.test(nick()))return warn('Para usar cupom, coloque seu nick do Roblox.');if(code.startsWith('TESTE')&&demo(code)!==false)return;
 const chave='cp:'+code+':'+nick().toLowerCase();let token;try{token=localStorage[chave]}catch{}token=token||Math.random().toString(36).slice(2,14);try{localStorage[chave]=token}catch{}
 $('#usar').disabled=true;try{const r=await post('cupom',{code,nick:nick(),token});if(r.type==='roleta'&&!r.premio)abrirRoleta(r);else{cupom=r;while(!fits(cart)){const id=Object.keys(cart).pop();if(!--cart[id])delete cart[id]}festejar()}}catch(x){warn(x.message)}$('#usar').disabled=false};
function abrirRoleta(r){$('#dlg').close();$('#cup').close();$('#chances').replaceChildren();$('#fita').replaceChildren();$('#fita').style.transform='';let s=40;$('#girar').hidden=false;$('#girar').disabled=false;$('#rfim').hidden=true;
 const rel=setInterval(()=>{$('#rinfo').textContent=`Gire em ${--s}s. Se sair ou o tempo acabar, a roleta é perdida.`;if(s<=0){clearInterval(rel);$('#girar').hidden=true;$('#rfim').hidden=false;$('#rinfo').textContent='O tempo acabou.'}},1000);$('#rinfo').textContent='Gire agora. Se sair desta tela, a roleta é perdida.';
 $('#girar').onclick=async()=>{try{ac=ac||new(window.AudioContext||window.webkitAudioContext)();ac.resume()}catch{}clearInterval(rel);$('#girar').disabled=true;try{let g;if(r.demo){let n=Math.random()*r.pesos.reduce((t,i)=>t+i.p,0);g={itens:r.pesos,premio:r.pesos.find(i=>(n-=i.p)<0)||r.pesos[0]}}else g=await post('girar',{code:r.code,nick:r.nick,token:r.token});const itens=g.itens,fim=44;
   $('#fita').innerHTML=Array.from({length:50},(_,i)=>{const it=i===fim?g.premio:itens[Math.random()*itens.length|0];return`<figure><img alt="" src="${esc(IMG[it.id]||'')}">${esc(it.name)}</figure>`}).join('');
   const x=$('#janela').clientWidth/2-(fim*108+50);$('#rinfo').textContent='Girando…';const an=anima($('#fita'),[{transform:'translateX(0)'},{transform:`translateX(${x}px)`}],{duration:6000,easing:'cubic-bezier(.08,.7,.1,1)'});girando=true;tiques();if(an)await an.finished;girando=false;[523,659,784,1047].forEach((f,i)=>bip(f,.35,.18,i*.11));$('#fita').style.transform=`translateX(${x}px)`;
   anima($('#fita').children[fim],[{transform:'scale(1)'},{transform:'scale(1.12)'},{transform:'scale(1)'}],{duration:700,iterations:3});if(!r.demo)cupom={...r,premio:g.premio};$('#rinfo').textContent=r.demo?`Teste: caiu ${g.premio.name}. Nenhum prêmio real.`:`Você ganhou: ${g.premio.name}!`;draw();$('#rfim').textContent=r.demo?'Fechar':'Ver meu pedido';$('#rfim').onclick=()=>{$('#roleta').close();$('#dlg').showModal()}}
  catch(x){$('#rinfo').textContent=x.message;$('#rfim').onclick=()=>$('#roleta').close()}$('#girar').hidden=true;$('#rfim').hidden=false};
 $('#roleta').showModal()}
$('#roleta').addEventListener('cancel',e=>e.preventDefault());
let pid='',feito='';
$('#copiar').onclick=async()=>{if(cupom?.demo)return warn('Cupom de teste não gera pedido. Feche e toque em Remover no topo.');if(!linhas().length&&!cupom?.premio)return warn('Escolha pelo menos um item.');if(nick()&&!/^\w{3,20}$/.test(nick()))return warn('Confira o nick: 3 a 20 letras, números ou _.');
 const t=texto(),pedido={nick:nick(),items:linhas().map(({x,q})=>({id:x.id,name:x.name,qty:q})),cupom:cupom&&{code:cupom.code,nick:cupom.nick,token:cupom.token}};
 // Cada pedido diferente ganha um número próprio, para um não apagar o outro.
 const k=JSON.stringify(pedido);if(k!==feito){feito=k;pid=Date.now().toString(36)+Math.random().toString(36).slice(2,10)}
 const copia=async()=>{try{await navigator.clipboard.writeText(t)}catch{const a=document.createElement('textarea');a.value=t;document.querySelector('dialog[open]').append(a);a.select();document.execCommand('copy');a.remove()}};
 if(cupom){$('#copiar').disabled=true;try{await post('pedido',{...pedido,pid})}catch(x){$('#copiar').disabled=false;return /expirou/.test(x.message)?expirou():warn(x.message)}$('#copiar').disabled=false;
  $('#dlg').close();$('#status').textContent='Cupom garantido. Toque em copiar.';$('#fim').showModal();$('#recopiar').hidden=false;$('#recopiar').onclick=async()=>{await copia();$('#status').textContent='Pedido copiado.'};return}
 $('#recopiar').hidden=true;await copia();
 $('#dlg').close();$('#status').textContent='Enviando o pedido ao Jhosk…';$('#fim').showModal();
 for(let i=0;i<3;i++){try{await post('pedido',{...pedido,pid});$('#status').textContent='Pedido registrado no sistema do Jhosk.';return}catch{await new Promise(r=>setTimeout(r,2000))}}
 $('#status').textContent='Não consegui registrar automaticamente. Mande o texto no privado mesmo.'};
document.addEventListener('click',e=>{if(e.target.closest('.fechar'))e.target.closest('dialog').close()});
let claro=false;try{claro=localStorage.tema==='claro'}catch{}document.body.classList.toggle('claro',claro);
$('#tema').onclick=()=>{claro=document.body.classList.toggle('claro');try{localStorage.tema=claro?'claro':''}catch{}};
$('#ajuda').onclick=()=>$('#tuto').showModal();$('#tuto').showModal();
load();setInterval(()=>{if(!document.hidden){load();conferir()}},30000);
