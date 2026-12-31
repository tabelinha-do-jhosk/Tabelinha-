const SITE='https://tabelinha-jhosk.netlify.app';
const pid=Math.random().toString(36).slice(2,12)+Date.now().toString(36);
const $=s=>document.querySelector(s),brl=v=>Number(v).toLocaleString('pt-BR',{style:'currency',currency:'BRL'});
const IMG={},ART={paw:''};let GSETS=[],DB={sets:[]},data,tab='items',cart={},last='',full={items:[],sets:[]},mudo=false,ac;
try{mudo=localStorage.mudo==='1'}catch{}
// Sons curtos gerados no próprio navegador (sem arquivos).
function som(...notas){if(mudo)return;try{ac=ac||new(window.AudioContext||window.webkitAudioContext)();ac.resume();notas.forEach((f,i)=>{const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime+i*.08;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(f*1.25,t+.08);g.gain.setValueAtTime(.12,t);g.gain.exponentialRampToValueAtTime(.001,t+.16);o.connect(g).connect(ac.destination);o.start(t);o.stop(t+.17)})}catch{}}
function festa(x,y){for(let i=0;i<7;i++){const h=document.createElement('span');h.className='heart';h.textContent=['💜','✨','⭐'][i%3];h.style.cssText=`left:${x-8}px;top:${y-8}px;--x:${Math.random()*120-60}px`;document.body.append(h);setTimeout(()=>h.remove(),850)}}
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const src=p=>!p?'':/^(data:|https?:)/.test(p)?p:SITE+'/'+p.replace(/^\//,'');
const all=()=>[...data.items,...data.sets];
const need=x=>x.need||{[x.id]:1};
// Confere se o carrinho cabe no estoque (sets e peças usam as mesmas unidades).
function fits(c){const used={},have=Object.fromEntries(data.items.map(i=>[i.id,i.qty]));for(const[id,q]of Object.entries(c)){const x=all().find(a=>a.id===id);if(!x||q>x.qty)return false;for(const[p,n]of Object.entries(need(x)))if((used[p]=(used[p]||0)+n*q)>(have[p]||0))return false}return true}
let tipo='';const ARMAS=new Set('Alienbeam Amerilaser Bauble Blaster Blizzard Blossom Borealis CDB CLB CLaser CLuger CSG CShark Constellation Darkbringer Darkshot Elderwood_Revolver Evergun Flowerwood_Gun Ginger_Luger Gingermint Green_Luger Hallowgun Harvester Icebeam Iceblaster Icepiercer Jinglegun Laser Lightbringer Luger Lugercane Makeshift Minty Ocean Pearlshine Plasmabeam Rainbow_Gun Raygun Red_Luger Sands Shark Snowcannon Soul Spectre Sugar Sunrise Swirly_Gun Treat Vampires_Gun Watergun Xenoshot'.split(' '));
const ehArma=x=>ARMAS.has(x.id)||/gun|luger|laser|blaster|cannon|revolver|pistol/i.test(x.name);
const doTipo=x=>tab!=='items'||!tipo||(tipo==='arma')===ehArma(x);
function draw(){
 $('#tipos').style.display=tab==='items'?'flex':'none';
 const q=$('#busca').value.toLowerCase(),list=(tab==='sets'?data.sets:data.items).filter(x=>x.name.toLowerCase().includes(q)&&doTipo(x)).sort((a,b)=>{const o=$('#ordem').value;return o==='barato'?a.price-b.price:o==='az'?a.name.localeCompare(b.name):o==='za'?b.name.localeCompare(a.name):b.price-a.price});
 const tem=new Set((tab==='sets'?data.sets:data.items).map(x=>x.id)),fora=!q?[]:(tab==='sets'?full.sets.map(s=>({id:'set:'+s.id,name:s.name,icons:s.items.slice(0,2)})):full.items.map(i=>({id:String(i.id),name:i.name,icons:[i.id]}))).filter(x=>!tem.has(x.id)&&x.name.toLowerCase().includes(q)&&doTipo(x));
 const esgotados=fora.map(x=>`<div class="it out"><div class="foto pair">${x.icons.map(p=>`<img alt="" src="${esc(IMG[p]||'')}">`).join('')}<span class="selo">🚫 ESGOTADO</span></div><b>${esc(x.name)}</b></div>`).join('');
 $('#grid').innerHTML=list.map(x=>`<div class="it${cart[x.id]?' sel':''}"><div class="pair">${Object.keys(need(x)).slice(0,2).map(p=>`<img loading="lazy" alt="" src="${esc(IMG[p]||'')}">`).join('')}</div><b>${esc(x.name)}</b><small>${brl(x.price)} · ${x.qty} disp.</small><div class="q"><button data-id="${esc(x.id)}" data-d="-1" aria-label="Tirar">−</button><b>${cart[x.id]||0}</b><button data-id="${esc(x.id)}" data-d="1" aria-label="Adicionar">+</button></div></div>`).join('')+esgotados||'Nenhum item encontrado.';
 const ids=Object.keys(cart);$('#ver').classList.toggle('tem',!!ids.length);const total=ids.reduce((s,id)=>s+cart[id]*(all().find(a=>a.id===id)?.price||0),0),n=ids.reduce((s,id)=>s+cart[id],0);
 $('#ver').textContent=n?`Ver meu pedido (${n}) · ${brl(total)}`:'Escolha seus itens';
}
let names={},timer;
function warn(t){const a=$('#aviso');a.textContent=t;a.hidden=false;clearTimeout(timer);timer=setTimeout(()=>a.hidden=true,8000)}
async function load(){
 try{const r=await fetch(SITE+'/api/loja',{cache:'no-store'});if(!r.ok)throw 0;const t=await r.text();if(t===last)return true;
  const novo=JSON.parse(t),c=await fetch(SITE+'/api/catalog').then(r=>r.ok?r.json():full).catch(()=>full);full=c;data=novo;last=t;for(const i of data.catalog.items)IMG[i.id]=src(i.img);GSETS=data.catalog.sets;DB.sets=data.mySets;
  const gone=[];for(const id of Object.keys(cart)){const q=cart[id];while(cart[id]&&!fits(cart))cart[id]--;if(cart[id]<q)gone.push(cart[id]?`${names[id]}: só restam ${cart[id]}`:`${names[id]} infelizmente acabou`);if(!cart[id])delete cart[id]}
  if(gone.length){warn(gone.join('\n'));som(400,300);$('#dlg').close()}
  draw();if(tab==='proofs')proofs();return true}
 catch{if(!data)$('#grid').textContent='Não foi possível carregar a loja. Tentando de novo…';return false}
}
async function proofs(){const box=$('#proofs'),imgs=[];for(const d of data.proofs){const i=new Image();i.src=await drawDeliveryImage(d);i.alt='Entrega '+d.order;imgs.push(i)}box.replaceChildren(...imgs);if(!imgs.length)box.textContent='Ainda não há entregas.'}
$('#grid').onclick=e=>{const b=e.target.closest('button');if(!b)return;const{id,d}=b.dataset,c={...cart,[id]:Math.max(0,(cart[id]||0)+ +d)};if(!c[id])delete c[id];if(+d>0&&!fits(c))return som(300,220),warn('Não há mais unidades disponíveis.');if(+d>0){som(660,990);festa(e.clientX,e.clientY)}else som(440,330);cart=c;names[id]=all().find(a=>a.id===id).name;draw()};
document.querySelector('nav').onclick=e=>{const t=e.target.dataset.t;if(!t||!data)return;tab=t;som(587,784);document.querySelectorAll('nav button').forEach(b=>b.classList.toggle('on',b===e.target));$('.tools').style.display=t==='proofs'?'none':'';$('#grid').hidden=$('#busca').hidden=$('#bar').hidden=t==='proofs';$('#proofs').hidden=t!=='proofs';t==='proofs'?proofs():draw()};
$('#busca').oninput=()=>data&&draw();
const text=()=>{let total=0;const lines=Object.entries(cart).map(([id,q])=>{const x=all().find(a=>a.id===id);total+=q*x.price;return`🔹 ${q}x ${x.name} — ${brl(q*x.price)}`});return`💜 Jhosk eu gostaria de:\n\n${lines.join('\n')}\n\n💰 TOTAL: ${brl(total)}`};
$('#ver').onclick=async()=>{await load();if(!Object.keys(cart).length)return;$('#txt').value=text();$('#dlg').showModal();som(523,659,784)};
$('#copiar').onclick=async()=>{try{await navigator.clipboard.writeText($('#txt').value)}catch{$('#txt').select();document.execCommand('copy')}fetch(SITE+'/api/pedido',{method:'POST',keepalive:true,headers:{'content-type':'application/json'},body:JSON.stringify({pid,items:Object.entries(cart).map(([id,qty])=>({id,qty}))})}).catch(()=>{});$('#dlg').close();$('#fim').showModal();som(523,659,784,1047);festa(innerWidth/2,innerHeight/2)};
$('#fechar').onclick=()=>$('#dlg').close();
$('#ordem').onchange=()=>{som(700);data&&draw()};
$('#som').textContent=mudo?'🔇':'🔊';$('#som').onclick=()=>{mudo=!mudo;$('#som').textContent=mudo?'🔇':'🔊';try{localStorage.mudo=mudo?'1':''}catch{}som(660,880)};
$('#ajuda').onclick=()=>{som(587,880);$('#tuto').showModal()};$('#entendi').onclick=()=>{$('#tuto').close();som(523,659,784)};$('#voltar').onclick=()=>$('#fim').close();
$('#tipos').onclick=e=>{const b=e.target.closest('button');if(!b)return;tipo=b.dataset.k;[...$('#tipos').children].forEach(c=>c.classList.toggle('on',c===b));som(587,784);data&&draw()};
let claro=false;try{claro=localStorage.tema==='claro'}catch{}
const tema=()=>{document.body.classList.toggle('claro',claro);$('#tema').textContent=claro?'🌙':'☀️'};tema();
$('#tema').onclick=()=>{claro=!claro;try{localStorage.tema=claro?'claro':''}catch{}tema();som(660,880)};
document.addEventListener('click',e=>{const alvo=e.target.closest('#grid .pair, #proofs img');if(!alvo)return;const c=alvo.cloneNode(true);$('#lente').classList.remove('perto');$('#lente').replaceChildren(c);$('#zoom').showModal();som(700,1050)});
$('#lente').onclick=()=>$('#lente').classList.toggle('perto');$('#fecharZoom').onclick=()=>$('#zoom').close();
$('#tuto').showModal();
load();setInterval(()=>{if(!document.hidden)load()},45000);
