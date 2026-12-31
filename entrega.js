async function drawDeliveryImage(d){
 const c=document.createElement('canvas');c.width=1600;c.height=720;const x=c.getContext('2d');
 const load=src=>new Promise(ok=>{const im=new Image();im.crossOrigin='anonymous';im.onload=()=>ok(im);im.onerror=()=>ok(null);im.src=src});
 const bg=await load((typeof SITE==='undefined'?'':SITE)+'/media/receipt-bg.png');x.fillStyle='#080808';x.fillRect(0,0,1600,720);
 if(bg){const k=Math.max(1600/bg.width,720/bg.height);x.drawImage(bg,(1600-bg.width*k)/2,(720-bg.height*k)/2,bg.width*k,bg.height*k)}
 const text=(t,px,py,size,color,align='center',max)=>{x.font=`bold ${size}px Inter, Arial`;x.fillStyle=color;x.textAlign=align;x.fillText(t,px,py,max)};
 const box=(px,py,w,h,r,fill,line)=>{x.beginPath();x.roundRect(px,py,w,h,r);if(fill){x.fillStyle=fill;x.fill()}if(line){x.strokeStyle=line;x.lineWidth=2;x.stroke()}};
 const rule=(a,b,e,f,color,dash=[])=>{x.setLineDash(dash);x.strokeStyle=color;x.lineWidth=2;x.beginPath();x.moveTo(a,b);x.lineTo(e,f);x.stroke();x.setLineDash([])};
 // título com caminhão
 box(495,44,46,42,8,'#c9c9cd');box(541,56,30,30,8,'#77777d');for(const px of[512,556]){x.fillStyle='#222';x.beginPath();x.arc(px,86,10,0,7);x.fill()}text('✓',518,76,32,'#fff');
 text('Entrega',595,92,66,'#bdbdc1','left');text('concluída',595+x.measureText('Entrega ').width+8,92,66,'#fff','left');
 const hidden=d.items.length>3?d.items.length-2:0,shown=d.items.slice(0,hidden?2:3),n=shown.length+(hidden?1:0),k=n===1?1:n===2?.95:.66,gap=24,startX=(1600-n*696*k-(n-1)*gap)/2;
 for(let i=0;i<n;i++){
  x.save();x.translate(startX+i*(696*k+gap),140+(340-340*k)/2);x.scale(k,k);
  const g=x.createLinearGradient(0,0,0,340);g.addColorStop(0,'#fafafc');g.addColorStop(1,'#d6d7db');box(0,0,696,334,24,g,'#fff');box(9,16,678,310,18,null,'#bbbcc2');
  x.fillStyle='#fff';x.beginPath();x.moveTo(2,26);x.bezierCurveTo(10,-6,90,8,160,0);x.bezierCurveTo(250,-8,330,8,390,16);x.bezierCurveTo(430,40,440,6,490,10);x.bezierCurveTo(580,-2,690,-8,694,24);x.bezierCurveTo(600,8,520,18,470,20);x.bezierCurveTo(430,44,400,30,380,26);x.bezierCurveTo(260,14,90,22,2,30);x.fill();
  const it=shown[i];
  if(!it){text('+'+hidden,348,175,96,'#111');text('outros itens',348,235,36,'#555')}else{
   const set=it.kind==='set'?(GSETS.find(q=>String(q.id)===String(it.ref))||DB.sets.find(q=>String(q.id)===String(it.ref))):null;
   const ids=set?.items?.length?set.items.map(String):[String(it.icon||it.ref)];
   const ims=(await Promise.all(ids.slice(0,4).map(id=>load(IMG[id]||IMG[id.replace(/^item\|/,'')]||ART.paw)))).filter(Boolean);
   const size=ims.length>1?165:240,cols=ims.length>2?2:ims.length;
   ims.forEach((im,j)=>{const f=size/Math.max(im.width,im.height);let cx=145,cy=170;if(ims.length===2){cx=j?180:110;cy=j?135:215}else if(cols===2&&ims.length>2){cx=75+(j%2)*145;cy=95+Math.floor(j/2)*150}x.drawImage(im,cx-im.width*f/2,cy-im.height*f/2,im.width*f,im.height*f)});
   rule(289,40,289,304,'#9a9ba1',[8,8]);text(it.name,492,160,54,'#111','center',370);text(brl(it.price*it.qty),492,234,50,'#4a4a50','center',370);
   box(608,38,66,44,12,'#17171a');text(it.qty+'×',641,70,28,'#fff')}
  x.restore();
 }
 const qty=d.items.reduce((a,b)=>a+b.qty,0),nick=String(d.nick||'cliente');
 box(200,510,1200,148,28,'rgba(24,24,27,.96)','#55555a');
 x.beginPath();x.arc(276,584,46,0,7);x.fillStyle='#333338';x.fill();x.strokeStyle='#d5d5d8';x.lineWidth=4;x.stroke();text(nick[0].toUpperCase(),276,599,42,'#fff');
 for(const px of[598,930,1052])rule(px,544,px,624,'#4a4a50');
 text('@'+nick,344,573,36,'#fff','left',235);text('Pedido #'+(d.order||'—'),344,617,25,'#bbb','left',235);
 text('Entrega manual',764,572,30,'#fff');text(`${d.date.split('-').reverse().join('/')} · ${d.time}`,764,615,25,'#bbb');
 text(qty===1?'Item':'Itens',991,569,25,'#bbb');text(String(qty),991,618,40,'#fff');
 text('Total',1360,569,25,'#bbb','right');text(brl(d.items.reduce((a,b)=>a+b.price*b.qty,0)),1360,618,48,'#fff','right',290);
 return c.toDataURL('image/png');
}
