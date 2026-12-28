// NB: TradingView uslubidagi boshqaruv. index.html dagi asosiy skriptdan KEYIN ulanadi.
(()=>{
const fxGroup=$('sym').querySelector('optgroup');
['NZD/USD','EUR/GBP','EUR/JPY','GBP/JPY','EUR/CHF','AUD/JPY','CAD/JPY','CHF/JPY','EUR/AUD','GBP/CHF','USD/TRY'].forEach(s=>fxGroup.appendChild(new Option(s)));

let zy=1, py=0, sel=null, g=null; // narx masshtabi, vertikal surish, tanlangan chizma, chizma geometriyasi
const AXIS=70;
const list=()=>lines[$('sym').value]||[];
const time=t=>new Date(t).toLocaleString('ru-RU',{day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'});
const span=()=>{const n=data.length;return n>1?data[n-1].t-data[n-2].t:36e5};
const tAt=i=>i<data.length?data[Math.max(0,i)].t:data[data.length-1].t+(i-data.length+1)*span();
const clamp=o=>Math.min(Math.max(0,data.length-count),Math.max(-Math.floor(count*.6),o));
const auto=()=>{zy=1;py=0};

// Har bir chizmani kesmalarga aylantiradi (chizish va barmoq bilan topish uchun bitta manba)
function shape([a,b,type,extra]){
  const {X,Y,w,h}=g, ax=X(a.t), bx=X(b.t), ay=Y(a.p), by=Y(b.p), s=[], txt=[];
  if(type==='h'){s.push([0,ay,w,ay]);txt.push([fmt(a.p),4,ay-4])}
  else if(type==='v')s.push([ax,0,ax,h]);
  else if(type==='x')txt.push([extra,ax,ay]);
  else if(type==='r')s.push([ax,ay,bx,ay],[bx,ay,bx,by],[bx,by,ax,by],[ax,by,ax,ay]);
  else if(type==='f')[0,.236,.382,.5,.618,.786,1].forEach(q=>{const p=b.p+(a.p-b.p)*q,l=Math.min(ax,bx);s.push([l,Y(p),w,Y(p)]);txt.push([q+'  '+fmt(p),Math.max(2,l),Y(p)-3])});
  else if(type==='n'){const far=bx>=ax?w:0;s.push(bx===ax?[ax,ay,bx,by]:[ax,ay,far,ay+(by-ay)*(far-ax)/(bx-ax)])}
  else{
    s.push([ax,ay,bx,by]);
    if(type==='c'&&extra){const q=bx===ax?0:(X(extra.t)-ax)/(bx-ax),d=Y(extra.p)-(ay+(by-ay)*q);s.push([ax,ay+d,bx,by+d])}
    if(type==='a'||type==='m'){const r=Math.atan2(by-ay,bx-ax);[-.5,.5].forEach(k=>s.push([bx,by,bx-10*Math.cos(r+k),by-10*Math.sin(r+k)]))}
    if(type==='m'){const pc=(b.p-a.p)/a.p*100;txt.push([(pc>0?'+':'')+pc.toFixed(2)+'%  '+fmt(b.p-a.p),Math.min(bx+4,w-110),by-6])}
  }
  return {s,txt,ax,ay,bx,by,type};
}
const near=(px,qy,[x1,y1,x2,y2])=>{const dx=x2-x1,dy=y2-y1,k=Math.max(0,Math.min(1,((px-x1)*dx+(qy-y1)*dy)/(dx*dx+dy*dy||1)));return Math.hypot(px-x1-k*dx,qy-y1-k*dy)};
const hit=(px,qy)=>g&&[...list()].reverse().find(it=>{const m=shape(it);return m.s.some(q=>near(px,qy,q)<14)||(m.type==='x'&&Math.hypot(px-m.ax,qy-m.ay)<30)});

draw=function(){
  const d=devicePixelRatio||1,W=c.clientWidth,H=c.clientHeight;
  c.width=W*d;c.height=H*d;x.scale(d,d);g=null;view=null;
  if(!data.length)return;
  const css=getComputedStyle(document.documentElement),col=n=>css.getPropertyValue(n).trim();
  const start=Math.max(0,data.length-offset-count),v=data.slice(start,Math.max(0,data.length-offset));
  if(!v.length)return;
  const w=W-AXIS,full=H-22,h=full*.72,step=w/count;
  let lo=Math.min(...v.map(k=>k.l)),hi=Math.max(...v.map(k=>k.h));
  const pad=(hi-lo)*.08||1;lo-=pad;hi+=pad;
  const half=(hi-lo)/2*zy,mid=(hi+lo)/2+py;lo=mid-half;hi=mid+half;
  const Y=p=>h-(p-lo)/(hi-lo)*h;
  const X=t=>{let i=data.length-1;while(i>0&&data[i].t>t)i--;const n=data[i+1];return (i+(t-data[i].t)/(n?n.t-data[i].t:span())-start)*step+step/2};
  g={X,Y,w,h};view={start,step,h,lo,hi};
  const line=(x1,y1,x2,y2)=>{x.beginPath();x.moveTo(x1,y1);x.lineTo(x2,y2);x.stroke()};
  const tag=(text,cx,cy,bg,fg)=>{const tw=x.measureText(text).width+10;x.fillStyle=bg;x.fillRect(cx,cy-9,tw,18);x.fillStyle=fg;x.fillText(text,cx+5,cy+4)};
  x.font='11px system-ui';x.lineWidth=1;
  for(let i=1;i<6;i++){const gy=h*i/6,gx=w*i/6;x.strokeStyle=col('--line');line(0,gy,w,gy);line(gx,0,gx,full);x.fillStyle=col('--fg');x.fillText(fmt(hi-(hi-lo)*i/6),w+6,gy+4)}
  const mv=Math.max(...v.map(k=>k.v));
  x.save();x.beginPath();x.rect(0,0,w,h);x.clip();
  if(mv){x.globalAlpha=.25;v.forEach((k,i)=>{const bh=k.v/mv*h*.18;x.fillStyle=col(k.c>=k.o?'--up':'--down');x.fillRect(i*step+step*.15,h-bh,step*.7,bh)});x.globalAlpha=1}
  v.forEach((k,i)=>{const cx=i*step+step/2;x.strokeStyle=x.fillStyle=col(k.c>=k.o?'--up':'--down');line(cx,Y(k.h),cx,Y(k.l));x.fillRect(cx-step*.35,Y(Math.max(k.o,k.c)),step*.7,Math.max(1,Math.abs(Y(k.o)-Y(k.c))))});
  if(showMA){x.strokeStyle=col('--ac');x.lineWidth=2;x.beginPath();let go=false;v.forEach((k,i)=>{const n=start+i;if(n<19)return;const m=data.slice(n-19,n+1).reduce((s,a)=>s+a.c,0)/20;x[go?'lineTo':'moveTo'](i*step+step/2,Y(m));go=true});x.stroke()}
  list().forEach(it=>{
    const m=shape(it);x.strokeStyle=x.fillStyle=it===sel?'#fff':col('--ac');x.lineWidth=it===sel?3:2;
    if(m.type==='r'){x.globalAlpha=.12;x.fillRect(m.ax,m.ay,m.bx-m.ax,m.by-m.ay);x.globalAlpha=1}
    m.s.forEach(q=>line(...q));m.txt.forEach(t=>x.fillText(...t));
    if(it===sel)[[m.ax,m.ay],[m.bx,m.by]].forEach(([px,qy])=>{x.beginPath();x.arc(px,qy,5,0,7);x.fill()});
  });
  x.fillStyle=col('--ac');[first,second].forEach(p=>{if(p){x.beginPath();x.arc(X(p.t),Y(p.p),4,0,7);x.fill()}});
  x.restore();
  // RSI (14) va uning o‘rtachasi
  const rsi=[];let gn=0,ls=0;
  for(let i=1;i<data.length;i++){const df=data[i].c-data[i-1].c,n=Math.min(i,14);gn+=(Math.max(df,0)-gn)/n;ls+=(Math.max(-df,0)-ls)/n;if(i>=14)rsi[i]=ls?100-100/(1+gn/ls):100}
  const ry=r=>full-4-r/100*(full-h-10);
  x.lineWidth=1;x.setLineDash([8,6]);x.strokeStyle='#777';[30,70].forEach(r=>{line(0,ry(r),w,ry(r));x.fillStyle=col('--fg');x.fillText(r,w+6,ry(r)+4)});x.setLineDash([]);
  const curve=(f,color)=>{x.strokeStyle=color;x.lineWidth=2;x.beginPath();let go=false;v.forEach((k,i)=>{const r=f(start+i);if(r===undefined)return;x[go?'lineTo':'moveTo'](i*step+step/2,ry(r));go=true});x.stroke()};
  curve(n=>rsi[n],'#9b30ff');curve(n=>n<27?undefined:rsi.slice(n-13,n+1).reduce((a,b)=>a+b,0)/14,'#ff9800');
  // Joriy narx chizig‘i
  const last=data[data.length-1],lc=col(last.c>=last.o?'--up':'--down'),ly=Math.max(9,Math.min(h-9,Y(last.c)));
  x.lineWidth=1;x.strokeStyle=lc;x.setLineDash([2,3]);line(0,ly,w,ly);x.setLineDash([]);tag(fmt(last.c),w,ly,lc,'#000');
  x.fillStyle=col('--fg');x.fillText(time(v[0].t),4,H-7);x.textAlign='right';x.fillText(time(v[v.length-1].t),w,H-7);x.textAlign='left';
  let k=v[v.length-1];
  if(hover){
    const i=Math.max(0,Math.floor(Math.min(hover.x,w-1)/step)),cx=i*step+step/2,t=time(tAt(start+i));
    k=v[Math.min(i,v.length-1)];
    x.setLineDash([4,4]);x.strokeStyle=col('--fg');line(cx,0,cx,full);line(0,hover.y,w,hover.y);x.setLineDash([]);
    if(hover.y<=h)tag(fmt(hi-hover.y/h*(hi-lo)),w,hover.y,'#eee','#000');
    const tw=x.measureText(t).width+10;tag(t,Math.max(0,Math.min(w-tw,cx-tw/2)),H-11,'#eee','#000');
  }
  $('price').textContent=fmt(last.c);$('price').style.color=lc;
  $('info').textContent=`${time(k.t)}  Ochilish ${fmt(k.o)}  Yuqori ${fmt(k.h)}  Past ${fmt(k.l)}  Yopilish ${fmt(k.c)}`;
};

zoom=f=>{count=Math.round(Math.min(500,Math.max(20,count*f)));offset=clamp(offset);draw()};
pan=n=>{offset=clamp(offset+n);draw()};

const P=new Map();let mode='',sx=0,sy=0,lx=0,ly=0,acc=0,dist=0,timer=0,orig=null,lastTap=0;
const gap=()=>{const [a,b]=[...P.values()];return Math.hypot(a.x-b.x,a.y-b.y)};
const point=(px,qy)=>({t:tAt(view.start+Math.floor(px/view.step)),p:view.hi-qy/view.h*(view.hi-view.lo)});

c.onpointerdown=e=>{
  if(!view)return;
  const px=e.offsetX,qy=e.offsetY;
  c.setPointerCapture(e.pointerId);P.set(e.pointerId,{x:px,y:qy});clearTimeout(timer);
  if(P.size===2){mode='pinch';dist=gap();return}
  sx=lx=px;sy=ly=qy;acc=0;
  if(px>g.w){mode='scale';return}
  if(drawing){mode='draw';hover={x:px,y:qy};draw();return}
  sel=hit(px,qy)||null;
  if(sel){mode='move';orig=sel.map((q,i)=>i===2||typeof q!=='object'?q:{...q});draw();return}
  mode='pan';hover=e.pointerType==='mouse'?{x:px,y:qy}:null;draw();
  timer=setTimeout(()=>{mode='cross';hover={x:px,y:qy};draw()},350); // bosib turish = kursor
};
c.onpointermove=e=>{
  const px=e.offsetX,qy=e.offsetY;
  if(!P.has(e.pointerId)){if(e.pointerType==='mouse'){hover={x:px,y:qy};draw()}return}
  P.set(e.pointerId,{x:px,y:qy});
  if(Math.hypot(px-sx,qy-sy)>8)clearTimeout(timer);
  if(mode==='pinch'&&P.size===2){const n=gap();if(n>0){zoom(dist/n);dist=n}return}
  if(!view)return;
  if(mode==='scale'){zy=Math.min(20,Math.max(.1,zy*Math.exp((qy-ly)/150)));draw()}
  else if(mode==='pan'){
    if(qy!==ly&&(zy!==1||py!==0||Math.abs(qy-sy)>30))py+=(qy-ly)/view.h*(view.hi-view.lo);
    acc+=(px-lx)/view.step;const n=Math.trunc(acc);acc-=n;pan(n);
  }else if(mode==='move'){
    const dt=Math.round((px-sx)/view.step)*span(),dp=-(qy-sy)/view.h*(view.hi-view.lo);
    [0,1,3].forEach(i=>{const o=orig[i];if(o&&typeof o==='object')sel[i]={t:o.t+dt,p:o.p+dp}});draw();
  }else if(mode==='cross'||mode==='draw'){hover={x:px,y:qy};draw()}
  lx=px;ly=qy;
};
function place(px,qy){
  if(px>g.w||qy>view.h)return;
  const pt=point(px,qy),type=$('tool').value,l=(lines[$('sym').value]||=[]);
  const add=it=>{l.push(it);saveLines();setDrawing(false)};
  if(type==='h'||type==='v')add([pt,pt,type]);
  else if(type==='x'){const text=prompt('Yozuvni kiriting:');if(text)add([pt,pt,type,text]);else setDrawing(false)}
  else if(!first)first=pt;
  else if(type==='c'){if(!second)second=pt;else add([first,second,type,pt])}
  else add([first,pt,type]);
}
c.onpointerup=c.onpointercancel=e=>{
  if(!P.delete(e.pointerId))return;
  clearTimeout(timer);
  if(P.size){mode='';return}
  const tap=e.type==='pointerup'&&Math.hypot(e.offsetX-sx,e.offsetY-sy)<8;
  if(mode==='draw'&&e.type==='pointerup'&&view){place(e.offsetX,e.offsetY);hover=null}
  if(mode==='move')saveLines();
  if(tap&&(mode==='pan'||mode==='scale')){if(Date.now()-lastTap<300){auto();offset=0}lastTap=Date.now()} // ikki marta bosish = tiklash
  if(e.pointerType!=='mouse')hover=null;
  mode='';draw();
};
c.onpointerleave=e=>{if(e.pointerType==='mouse'&&!P.size){hover=null;draw()}};

$('undo').textContent='O‘chirish';
$('undo').onclick=()=>{const l=list(),i=l.indexOf(sel);if(i>=0)l.splice(i,1);else l.pop();sel=null;saveLines();setDrawing(false);draw()};
['sym','tf'].forEach(id=>$(id).addEventListener('change',()=>{sel=null;auto()}));
document.querySelectorAll('#ranges button').forEach(b=>b.addEventListener('click',()=>{auto();offset=0}));
onresize=draw;draw();
})();
