// Imagens de entrega com cupom: desconto ganha uma faixa; brinde ganha um visual próprio.
{
const base=drawDeliveryImage,site=()=>typeof SITE==='undefined'?'':SITE;
const load=s=>new Promise(ok=>{const i=new Image();i.crossOrigin='anonymous';i.onload=()=>ok(i);i.onerror=()=>ok(null);i.src=s});
drawDeliveryImage=async d=>{
 const cp=d.cupom;if(!cp)return base(d);
 const c=document.createElement('canvas');c.width=1600;c.height=720;const x=c.getContext('2d');
 const t=(s,px,py,size,cor='#fff',al='center',max)=>{x.font=`800 ${size}px Inter, Barlow, Arial`;x.fillStyle=cor;x.textAlign=al;x.fillText(s,px,py,max)};
 const box=(px,py,w,h,r,f,l)=>{x.beginPath();x.roundRect(px,py,w,h,r);if(f){x.fillStyle=f;x.fill()}if(l){x.strokeStyle=l;x.lineWidth=3;x.stroke()}};
 const total=d.items.reduce((a,i)=>a+i.price*i.qty,0),quando=`${d.date.split('-').reverse().join('/')} · ${d.time}`;
 if(!cp.free){
  const im=await load(await base(d));x.drawImage(im,0,0);
  box(200,662,1200,50,25,'#7c3aed','#d8c4ff');t(`CUPOM ${cp.code}  •  ${cp.label}${cp.off>0?'  •  ECONOMIZOU '+brl(cp.off):''}`,800,696,28,'#fff','center',1160);
  return c.toDataURL('image/png');
 }
 const g=x.createLinearGradient(0,0,1600,720);g.addColorStop(0,'#2a0a5e');g.addColorStop(.5,'#6d28d9');g.addColorStop(1,'#1b063d');x.fillStyle=g;x.fillRect(0,0,1600,720);
 x.save();x.translate(470,360);for(let i=0;i<24;i++){x.rotate(Math.PI/12);x.beginPath();x.moveTo(0,0);x.lineTo(900,-60);x.lineTo(900,60);x.fillStyle='rgba(255,255,255,.045)';x.fill()}x.restore();
 for(let i=0;i<70;i++){x.save();x.translate((i*431)%1600,(i*277)%720);x.rotate(i);x.fillStyle=['#ffd76a','#fff','#c9a5ff','#ff4d6d'][i%4];x.fillRect(-7,-3,14,6);x.restore()}
 const brinde=d.items.find(i=>i.price===0)||d.items[0],set=brinde.kind==='set'?(GSETS.find(q=>String(q.id)===String(brinde.ref))||DB.sets.find(q=>String(q.id)===String(brinde.ref))):null,id=String(set?.items?.[0]||brinde.icon||brinde.ref);
 const rad=x.createRadialGradient(470,360,30,470,360,310);rad.addColorStop(0,'#fff');rad.addColorStop(.62,'#e9ddff');rad.addColorStop(1,'rgba(180,130,255,0)');x.fillStyle=rad;x.fillRect(150,40,640,640);
 const im=await load(IMG[id]||IMG[id.replace(/^item\|/,'')]||'');if(im){const k=360/Math.max(im.width,im.height);x.drawImage(im,470-im.width*k/2,360-im.height*k/2,im.width*k,im.height*k)}
 t('VOCÊ GANHOU!',1160,135,92,'#ffd76a','center',760);t(brinde.name,1160,235,62,'#fff','center',760);
 box(960,268,400,96,48,'#22a866','#b8ffd9');t('GRÁTIS',1160,337,66);
 t('@'+d.nick,1160,452,50,'#fff','center',700);t(`Cupom ${cp.code}`,1160,510,36,'#e2d4ff','center',700);
 const pagos=d.items.filter(i=>i!==brinde).reduce((a,i)=>a+i.qty,0);t(pagos?`Junto com ${pagos} item(ns) comprados · pagou ${brl(total)}`:`Valor pago: ${brl(0)}`,1160,568,30,'#e2d4ff','center',760);
 t(`Pedido #${d.order||'—'}  ·  ${quando}`,1160,650,28,'#bba8e8');
 return c.toDataURL('image/png');
};
}
