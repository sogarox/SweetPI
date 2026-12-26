// Modelo puro: sin DOM. El árbol HTML sale siempre de la geometría.
(function(root){
const BANK=['div','header','nav','main','section','h','p','img','button','footer'];
const ALT=['article','aside','form','input','ul','a','table','video','select','dialog'];
const BOXES=new Set(['div','header','nav','main','section','footer','article','aside','form','ul','dialog']);
const KIND={header:'structure',nav:'structure',footer:'structure',aside:'structure',main:'structure',h:'text',p:'text',a:'action',button:'action',input:'action',select:'action',img:'media',video:'media',table:'media'};
const H={header:80,nav:56,footer:160,h:48,p:96,button:48,input:48,select:48,a:32};
const GAP=16,E=.5;
const isBox=n=>BOXES.has(n.tag), kind=t=>KIND[t]||'box';
const inside=(o,i)=>i.x>=o.x-E&&i.y>=o.y-E&&i.x+i.w<=o.x+o.w+E&&i.y+i.h<=o.y+o.h+E;
const hits=(a,b)=>a.x<b.x+b.w-E&&b.x<a.x+a.w-E&&a.y<b.y+b.h-E&&b.y<a.y+a.h-E;
const same=(a,b)=>inside(a,b)&&inside(b,a);
const pageRect=d=>({x:0,y:0,w:d.w,h:d.h});
const rectOf=(d,n)=>n||pageRect(d);
const create=()=>({w:1440,h:1024,next:1,nodes:[]});
function parent(d,n){let best=null,bi=-1;const ni=d.nodes.indexOf(n);
  d.nodes.forEach((c,i)=>{if(c===n||!isBox(c)||!inside(c,n)||(same(c,n)&&i>ni))return;
    const a=c.w*c.h,b=best&&best.w*best.h;if(!best||a<b||(a===b&&i>bi)){best=c;bi=i}});return best}
const children=(d,p)=>d.nodes.filter(n=>n!==p&&parent(d,n)===p);
function descendants(d,p){const out=[];(function go(q){children(d,q).forEach(c=>{out.push(c);go(c)})})(p);return out}
function hit(d,pt,boxes){let best=null;d.nodes.forEach(n=>{if((boxes&&!isBox(n))||pt.x<n.x||pt.y<n.y||pt.x>n.x+n.w||pt.y>n.y+n.h)return;
  if(!best||n.w*n.h<=best.w*best.h)best=n});return best}
// Nivel con el que sale el próximo título. Después de un h1 pasa a h2, porque una página lleva uno solo.
const level=d=>d.level||(d.nodes.some(m=>m.tag==='h'&&m.level===1)?2:1);
function add(d,tag,r,at){const n={id:d.next++,tag,x:r.x,y:r.y,w:r.w,h:r.h,note:''};
  if(tag==='h'){n.level=level(d);d.level=Math.max(2,n.level)}
  d.nodes.splice(at??d.nodes.length,0,n);return n}
function place(n,r,kids){const o={x:n.x,y:n.y,w:n.w,h:n.h};
  kids.forEach(k=>{k.x=r.x+(k.x-o.x)*r.w/o.w;k.y=r.y+(k.y-o.y)*r.h/o.h;k.w*=r.w/o.w;k.h*=r.h/o.h});Object.assign(n,r);delete n.grew}
function grow(d,r,p,skip){const b=rectOf(d,p),pad=p?GAP:0,obs=children(d,p).filter(n=>n!==skip);
  let l=b.x+pad,t=b.y+pad,R=b.x+b.w-pad,B=b.y+b.h-pad;
  obs.forEach(o=>{if(o.y<r.y+r.h&&o.y+o.h>r.y){if(o.x+o.w<=r.x+E)l=Math.max(l,o.x+o.w+pad);if(o.x>=r.x+r.w-E)R=Math.min(R,o.x-pad)}});
  obs.forEach(o=>{if(o.x<R&&o.x+o.w>l){if(o.y+o.h<=r.y+E)t=Math.max(t,o.y+o.h+pad);if(o.y>=r.y+r.h-E)B=Math.min(B,o.y-pad)}});
  return R-l<8||B-t<8?null:{x:l,y:t,w:R-l,h:B-t}}
function cap(tag,r){const o={...r};if(H[tag])o.h=Math.min(r.h,H[tag]);if(tag==='button')o.w=Math.min(r.w,160);if(tag==='footer')o.y=r.y+r.h-o.h;return o}
function drop(d,tag,pt){const p=hit(d,pt,true),r=grow(d,{x:pt.x,y:pt.y,w:0,h:0},p);return r&&add(d,tag,cap(tag,r))}
// Mete un tag en el hueco vertical más grande del contenedor.
function append(d,tag,p){const b=rectOf(d,p),pad=p?GAP:0,k=children(d,p).sort((a,c)=>a.y-c.y);
  let y=b.y+pad,best=null;const end=b.y+b.h-pad,test=(a,z)=>{if(z-a>=16&&(!best||z-a>best.h+E))best={x:b.x+pad,y:a,w:b.w-2*pad,h:z-a}};
  k.forEach(c=>{test(y,c.y-pad);y=Math.max(y,c.y+c.h+pad)});test(y,end);
  if(!best||best.w<16)return null;const r=cap(tag,best);if((tag==='img'||tag==='video')&&p)r.h=Math.min(best.h,Math.max(48,b.h*.45));return add(d,tag,r)}
function split(d,n,count,rows){const box=isBox(n);if(box&&children(d,n).length)return null;
  const pad=box?GAP:0,b={x:n.x+pad,y:n.y+pad,w:n.w-2*pad,h:n.h-2*pad},s=((rows?b.h:b.w)-GAP*(count-1))/count;
  if(s<8||b.w<8||b.h<8)return null;const out=[];
  for(let i=0;i<count;i++){const m=add(d,box?'div':n.tag,rows?{x:b.x,y:b.y+i*(s+GAP),w:b.w,h:s}:{x:b.x+i*(s+GAP),y:b.y,w:s,h:b.h});if(!box){m.note=n.note;if(n.text)m.text=n.text;if(n.guide)m.guide=true;if(n.level)m.level=n.level}out.push(m)}
  if(!box)d.nodes.splice(d.nodes.indexOf(n),1);return out}
function wrap(d,ns){const x=Math.min(...ns.map(n=>n.x)),y=Math.min(...ns.map(n=>n.y)),at=Math.min(...ns.map(n=>d.nodes.indexOf(n)));
  return add(d,'div',{x,y,w:Math.max(...ns.map(n=>n.x+n.w))-x,h:Math.max(...ns.map(n=>n.y+n.h))-y},at)}
// Cambia el ancho de un bloque y reacomoda su contenido sin tocar los altos.
function tree(d,n){const k=children(d,n);return{n,k:k.map(m=>tree(d,m)),lines:lines(k)}}
function shift(t,dx,dy){t.n.x+=dx;t.n.y+=dy;t.k.forEach(m=>shift(m,dx,dy))}
function reflow(t,x,w){const {n}=t,ox=n.x,ow=n.w,q=w/ow;n.x=x;n.w=w;
  t.k.forEach(m=>{const c=m.n,l=c.x-ox,R=ow-l-c.w,alone=t.lines.find(a=>a.includes(c)).length===1;
    if(!alone)return reflow(m,x+l*q,c.w*q);
    if(l<=GAP+E&&R<=GAP+E)return reflow(m,x+l,w-l-R);
    const cw=Math.min(c.w,Math.max(8,w-2*Math.min(l,R,GAP)));
    reflow(m,Math.abs(l-R)<ow*.02?x+(w-cw)/2:l<R?x+Math.min(l,w-cw):x+w-cw-Math.min(R,w-cw),cw)})}
// Cambia el alto de un bloque y empuja lo que está debajo, como en una página real.
function stretch(d,p,delta){if(!p){d.h+=delta;return}
  const up=parent(d,p),k=children(d,up),line=lines(k).find(l=>l.includes(p)),low=()=>Math.max(...line.map(n=>n.y+n.h)),old=low(),below=k.filter(n=>!line.includes(n)&&n.y>=old-E).map(n=>tree(d,n));
  const after=Math.max(p.y+p.h+delta,...line.filter(n=>n!==p).map(n=>n.y+n.h))-old;
  if(delta>0&&after)stretch(d,up,after);
  below.forEach(t=>shift(t,0,after));p.h+=delta;
  if(delta<0&&after)stretch(d,up,after)}
function flow(d,p){const k=children(d,p);if(k.length<2)return null;const row=lines(k).length===1,b=rectOf(d,p),pad=p?GAP:0,box=p||d;
  k.sort((a,c)=>row?a.x-c.x:a.y-c.y||a.x-c.x);const gaps=GAP*(k.length-1),t=k.map(n=>tree(d,n));
  const need=t.map(m=>m.k.length?Math.max(...m.k.map(c=>c.n.y+c.n.h))+GAP-m.n.y:0);
  if(row){const room=b.h-2*pad-gaps,share=room/k.length;let hs=k.map(()=>share);
    if(share<8||need.some(v=>v>share)){hs=need.map((v,i)=>v||Math.max(8,Math.min(k[i].h,share)));const sum=hs.reduce((a,v)=>a+v,0);
      if(sum>room){stretch(d,p,sum-room);box.grew=(box.grew||0)+sum-room}else hs=hs.map(v=>v+(room-sum)/k.length)}
    let y=b.y+pad;t.forEach((m,i)=>{shift(m,0,y-m.n.y);m.n.h=hs[i];reflow(m,b.x+pad,b.w-2*pad);y+=hs[i]+GAP});return'columna'}
  const w=(b.w-2*pad-gaps)/k.length;if(w<8)return null;
  // Si antes creció para caber en columna, vuelve a su alto original.
  t.forEach((m,i)=>{shift(m,0,b.y+pad-m.n.y);m.n.h=Math.max(8,need[i]);reflow(m,b.x+pad+i*(w+GAP),w)});
  if(box.grew){const cut=Math.min(box.grew,box.h-2*pad-Math.max(8,...need));if(cut>0)stretch(d,p,-cut);delete box.grew}
  k.forEach(n=>n.h=box.h-2*pad);return'fila'}
// Agrupa hijos en filas o, si solo así quedan limpios, en columnas de bloques apilados.
const flip=r=>({x:r.y,y:r.x,w:r.h,h:r.w,n:r});
function grid(k){const apart=(l,p,s)=>{const o=l.map(g=>span(g,p,s)).sort((a,b)=>a[0]-b[0]);return o.every((v,i)=>!i||v[0]>=o[i-1][1]-E)};
  const clean=g=>apart(g,'y','h')&&g.every(l=>apart(l.map(n=>[n]),'x','w')),rows=lines(k);if(clean(rows))return{groups:rows,clean:true};
  const cols=lines(k.map(flip));return clean(cols)?{groups:cols.map(c=>c.map(m=>m.n)),cols:true,clean:true}:{groups:rows}}
// Lleva tramos de un eje de largo L a otro de largo M. Las separaciones chicas no cambian; lo demás se escala.
function rescale(spans,L,M){let fixed=0,at=0;const keep=v=>v<=GAP+E,gap=spans.map((s,i)=>s[0]-(i?spans[i-1][1]:0));gap.push(L-spans.at(-1)[1]);
  gap.forEach(v=>{if(keep(v))fixed+=v});const q=(M-fixed)/Math.max(1,L-fixed);
  return spans.map((s,i)=>{const a=at+(keep(gap[i])?gap[i]:gap[i]*q);at=a+(s[1]-s[0])*q;return[a,at]})}
function turn(k,W,H,w,h){const g=grid(k);
  if(!g.clean)return new Map(k.map(n=>[n,{x:n.y*w/H,y:n.x*h/W,w:n.h*w/H,h:n.w*h/W}]));
  if(g.cols){const m=k.map(flip),t=turn(m,H,W,h,w);return new Map(m.map(c=>[c.n,flip(t.get(c))]))}
  const out=new Map(),ext=g.groups.map(l=>span(l,'y','h')),nx=rescale(ext,H,w);
  g.groups.forEach((l,i)=>{const ny=rescale(l.map(n=>[n.x,n.x+n.w]),W,h),[a,z]=ext[i],q=(nx[i][1]-nx[i][0])/(z-a);
    l.forEach((n,j)=>out.set(n,{x:nx[i][0]+(n.y-a)*q,y:ny[j][0],w:n.h*q,h:ny[j][1]-ny[j][0]}))});return out}
// Cambia filas por columnas conservando proporciones. El interior de cada hijo mantiene su acomodo.
function transpose(d,p){const k=children(d,p);if(k.length<2)return null;const b={...rectOf(d,p)},box=p||d,t=k.map(n=>tree(d,n)),base=b.h-(box.grew||0);
  const rel=k.map(n=>({x:n.x-b.x,y:n.y-b.y,w:n.w,h:n.h})),need=t.map(m=>{if(!m.k.length)return 8;const z=Math.max(...m.k.map(c=>c.n.y+c.n.h));return z-m.n.y+Math.min(GAP,Math.max(0,m.n.y+m.n.h-z))});
  const at=h=>{const m=turn(rel,b.w,b.h,b.w,h);return rel.map(r=>m.get(r))},fits=h=>at(h).every((r,i)=>r.h>=need[i]-E);
  if(at(base).some(r=>!(r.w>=8)))return null;
  let lo=base,hi=base;for(let i=0;!fits(hi);i++){if(i>30)return null;lo=hi;hi*=1.5}
  if(hi>base)for(let i=0;i<40;i++){const m=(lo+hi)/2;fits(m)?hi=m:lo=m}
  const res=at(hi);if(Math.abs(hi-b.h)>E)stretch(d,p,hi-b.h);if(hi>base+E)box.grew=hi-base;else delete box.grew;
  t.forEach((m,i)=>{const q=res[i];shift(m,0,b.y+q.y-m.n.y);m.n.h=q.h;reflow(m,b.x+q.x,q.w)});return true}
const bounds=ns=>{const [x,X]=span(ns,'x','w'),[y,Y]=span(ns,'y','h');return{x,y,w:X-x,h:Y-y}};
// Prepara un cambio de tamaño desde un borde o esquina ('e', 'nw'...). Se escalan los bloques elegidos;
// lo que llevan adentro conserva su tamaño, salvo con all. min es lo más chico que puede quedar el grupo.
function resizer(d,ns,side,all){const from=bounds(ns),big=new Set(),kids=new Map();
  const go=(n,s)=>{if(!s||big.has(s)&&(all||ns.includes(n)))big.add(n);else kids.set(n,kids.get(s)||s);children(d,n).forEach(c=>go(c,n))};
  const inner=n=>{for(let p=parent(d,n);p;p=parent(d,p))if(ns.includes(p))return true;return false};ns.filter(n=>!inner(n)).forEach(n=>go(n,null));
  const was=new Map([...big,...kids.keys()].map(n=>[n,{x:n.x,y:n.y,w:n.w,h:n.h}]));
  const axis=(p,s,far)=>{const spans=[];[...big].map(n=>[n[p]-from[p],n[p]-from[p]+n[s]]).sort((a,b)=>a[0]-b[0]).forEach(v=>{const l=spans.at(-1);if(l&&v[0]<=l[1]+E)l[1]=Math.max(l[1],v[1]);else spans.push([...v])});
    const L=from[s],fixed=spans.reduce((a,v,i)=>{const g=i?v[0]-spans[i-1][1]:0;return a+(g<=GAP+E?g:0)},0);
    const q=Math.max(...[...big].map(n=>{const k=[...kids].filter(([,o])=>o===n).map(([m])=>m);let need=Math.min(8,n[s]);
      if(k.length){const [a,z]=span(k,p,s),left=a-n[p],right=n[p]+n[s]-z;need=Math.max(need,far?n[s]-left+Math.min(GAP,left):n[s]-right+Math.min(GAP,right))}return Math.min(1,need/n[s])}));
    const map=M=>{const to=rescale(spans,L,M);return v=>{v-=from[p];const i=Math.max(0,spans.findIndex(a=>v<=a[1]+E)),a=spans[i],b=to[i];return v<a[0]&&i?to[i-1][1]+(v-spans[i-1][1])*(b[0]-to[i-1][1])/(a[0]-spans[i-1][1]):b[0]+(v-a[0])*(b[1]-b[0])/(a[1]-a[0])}};
    return{min:fixed+(L-fixed)*q,map,p,s,far}};
  const X=axis('x','w',side.includes('w')),Y=axis('y','h',side.includes('n'));
  return{from,min:{w:X.min,h:Y.min},nodes:[...was.keys()],apply(r){was.forEach((o,n)=>Object.assign(n,o));
    for(const A of[X,Y]){const m=A.map(r[A.s]);big.forEach(n=>{const o=was.get(n),a=m(o[A.p]);n[A.p]=r[A.p]+a;n[A.s]=m(o[A.p]+o[A.s])-a});
      kids.forEach((s,n)=>{const o=was.get(s);n[A.p]+=s[A.p]-o[A.p]+(A.far?s[A.s]-o[A.s]:0)})}}}}
// Cuánto mover la copia hacia un lado. Si hay bloques en medio los salta; si no cabe en el padre, null.
function copySpot(d,ns,dir){const up=n=>{for(let p=parent(d,n);p;p=parent(d,p))if(ns.includes(p))return true;return false},tops=ns.filter(n=>!up(n));if(!tops.length)return null;
  const b=bounds(tops),side=dir==='left'||dir==='right',sign=dir==='left'||dir==='up'?-1:1,ax=side?'x':'y',sz=side?'w':'h';let v=sign*(b[sz]+GAP);
  const homes=tops.map(n=>{const p=parent(d,n);return{b:rectOf(d,p),k:children(d,p)}});
  for(let i=0;i<=d.nodes.length;i++){const at=tops.map(n=>({x:n.x,y:n.y,w:n.w,h:n.h,[ax]:n[ax]+v}));if(!at.every((r,i)=>inside(homes[i].b,r)))return null;
    const block=at.flatMap((r,i)=>homes[i].k.filter(s=>hits(s,r)).map(s=>sign>0?s[ax]+s[sz]+GAP-tops[i][ax]:s[ax]-GAP-r[sz]-tops[i][ax]));
    if(!block.length)return{tops,dx:side?v:0,dy:side?0:v,rect:{...b,[ax]:b[ax]+v}};v=sign>0?Math.max(...block):Math.min(...block)}return null}
function duplicate(d,ns,dir){const s=copySpot(d,ns,dir);if(!s)return null;const all=new Set(s.tops.flatMap(n=>[n,...descendants(d,n)])),out=[];
  d.nodes.filter(n=>all.has(n)).forEach(n=>{const m={...n,id:d.next++,x:n.x+s.dx,y:n.y+s.dy};d.nodes.push(m);if(s.tops.includes(n))out.push(m)});return out}
// Copia los bloques elegidos con todo lo que llevan adentro.
function clip(d,ns){const all=new Set(ns.flatMap(n=>[n,...descendants(d,n)]));return d.nodes.filter(n=>all.has(n)).map(n=>({...n}))}
// Pega cerca de un punto: en el contenedor de abajo si cabe, y si no, en el que lo rodea. Nunca encima de otro bloque.
function paste(d,items,pt){if(!items.length)return null;const b=bounds(items),at={x:Math.min(d.w,Math.max(0,pt.x)),y:Math.min(d.h,Math.max(0,pt.y))};
  for(let p=hit(d,at,true);;p=parent(d,p)){const o=rectOf(d,p),pad=p?GAP:0,x0=o.x+pad,y0=o.y+pad,x1=o.x+o.w-pad-b.w,y1=o.y+o.h-pad-b.h;
    if(x1>=x0-E&&y1>=y0-E){const near=(v,a,z)=>Math.max(a,Math.min(z,v)),x=near(Math.round((at.x-b.w/2)/8)*8,x0,x1),y=near(Math.round((at.y-b.h/2)/8)*8,y0,y1),k=children(d,p);
      const xs=[x,x0,...k.flatMap(s=>[s.x-GAP-b.w,s.x+s.w+GAP,s.x])],ys=[y,y0,...k.flatMap(s=>[s.y-GAP-b.h,s.y+s.h+GAP,s.y])];let best=null;
      for(const X of new Set(xs))for(const Y of new Set(ys)){if(X<x0-E||Y<y0-E||X>x1+E||Y>y1+E)continue;const far=Math.hypot(X-x,Y-y);if(best&&far>=best.far)continue;const q={x:X,y:Y,w:b.w,h:b.h};if(!k.some(s=>hits(s,q)))best={x:X,y:Y,far}}
      if(best)return items.map(n=>{const m={...n,id:d.next++,x:n.x-b.x+best.x,y:n.y-b.y+best.y};d.nodes.push(m);return m})}
    if(!p)return null}}
function resizePage(d,delta){const foot=d.nodes.filter(n=>n.tag==='footer'&&!parent(d,n)&&Math.abs(n.y+n.h-d.h)<1),move=new Set(foot.flatMap(n=>[n,...descendants(d,n)]));
  const footH=Math.max(0,...foot.map(n=>n.h)),low=Math.max(0,...d.nodes.filter(n=>!move.has(n)).map(n=>n.y+n.h))+footH;
  const h=Math.ceil(Math.max(320,low,d.h+delta)-E),dy=h-d.h;move.forEach(n=>n.y+=dy);d.h=h;return dy}
function lines(k){const out=[];[...k].sort((a,b)=>a.y-b.y||a.x-b.x).forEach(n=>{const l=out.find(l=>l.some(m=>Math.min(m.y+m.h,n.y+n.h)-Math.max(m.y,n.y)>Math.min(m.h,n.h)/2));l?l.push(n):out.push([n])});
  out.forEach(l=>l.sort((a,b)=>a.x-b.x));return out}
// Grave: rompe el estándar HTML o cambia lo que recibe el agente. Leve: válido, pero raro. Los graves salen primero.
function lint(d){const out=[],mains=d.nodes.filter(n=>n.tag==='main');
  for(const n of d.nodes){const up=[];for(let p=parent(d,n);p;p=parent(d,p))up.push(p);
    const bad=n.tag==='main'?up.find(p=>p.tag!=='div'&&p.tag!=='form'):n.tag==='header'||n.tag==='footer'?up.find(p=>p.tag==='header'||p.tag==='footer'):n.tag==='form'?up.find(p=>p.tag==='form'):null;
    if(bad)out.push({id:n.id,grave:true,text:`<${n.tag}> no puede ir dentro de <${bad.tag}>. ${n.tag==='main'?'Es el contenido principal: sácalo de ahí':n.tag==='form'?'Sepáralos o usa un div':'Sácalo o cámbialo por un div'}.`});
    const over=d.nodes.find(o=>o!==n&&!isBox(o)&&o.tag!=='img'&&o.tag!=='video'&&inside(o,n)&&!same(o,n));
    if(over)out.push({id:n.id,grave:true,text:`<${name(n)}> parece estar dentro de <${name(over)}>, pero el agente los recibe como hermanos encimados.`});
    const odd=['header','footer','nav'].includes(n.tag)?up.find(p=>p.tag==='nav'):n.tag==='section'||n.tag==='article'?up.find(p=>['nav','header','footer'].includes(p.tag)):null;
    if(odd&&!bad)out.push({id:n.id,grave:false,text:`<${n.tag}> dentro de <${odd.tag}> es válido, pero raro. ${n.tag==='nav'?'Con un solo nav suele bastar':n.tag==='header'||n.tag==='footer'?'Lo normal es al revés':'Un div suele bastar'}.`})}
  d.nodes.forEach(n=>{if(n.text&&isBox(n))out.push({id:n.id,grave:n.tag!=='div',text:`<${n.tag}> tiene texto suelto. Ponlo en un tag hecho para texto: h1-h6, p, a o button.`})});
  mains.slice(1).forEach(n=>out.push({id:n.id,grave:true,text:'Hay más de un <main>. Deja uno solo por página.'}));return out.sort((a,b)=>b.grave-a.grave)}
const esc=s=>s.replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;').replace(/\n/g,'&#10;');
const name=n=>n.tag==='h'?'h'+n.level:n.tag;
function layout(k){if(k.length<2)return'';const g=grid(k),l=g.groups;if(g.cols)return'columns '+l.map(x=>x.length).join('+');if(l.length===1)return'row';return l.every(x=>x.length===1)?'column':'rows '+l.map(x=>x.length).join('+')}
// Espacios vacíos de un contenedor, en px: antes, entre y después de sus hijos.
function gaps(a,z,spans,names){const px=v=>Math.max(0,Math.round(v)),mid=spans.slice(1).map((s,i)=>px(s[0]-spans[i][1])),out=[names[0]+' '+px(spans[0][0]-a)];
  if(mid.length)out.push('between '+(new Set(mid).size===1?mid[0]:mid.join('/')));out.push(names[1]+' '+px(z-spans.at(-1)[1]));return out.join(', ')}
const span=(l,p,s)=>[Math.min(...l.map(n=>n[p])),Math.max(...l.map(n=>n[p]+n[s]))];
function spaces(b,k,turned){if(!k.length)return[];const g=grid(k);
  if(g.cols&&!turned)return spaces(flip(b),k.map(flip),true).map(s=>s.replace(/data-space-(.)/,(m,a)=>'data-space-'+(a==='y'?'x':'y')).replace(/top|bottom|left|right/g,v=>({top:'left',bottom:'right',left:'top',right:'bottom'})[v]));
  const l=lines(k),y=gaps(b.y,b.y+b.h,l.map(a=>span(a,'y','h')),['top','bottom']);
  const x=l.every(a=>a.length===1)?[gaps(b.x,b.x+b.w,[span(k,'x','w')],['left','right'])]:[...new Set(l.map(a=>gaps(b.x,b.x+b.w,a.map(n=>[n.x,n.x+n.w]),['left','right'])))];
  const some=v=>/[1-9]/.test(v),X=x.length>1?l.map(a=>gaps(b.x,b.x+b.w,a.map(n=>[n.x,n.x+n.w]),['left','right'])).join(' | '):x[0];
  return[some(y)&&`data-space-y="${y}"`,some(X)&&`data-space-x="${X}"`].filter(Boolean)}
function valign(n,line){if(line.length<2)return'';const [t,z]=span(line,'y','h'),a=n.y-t,b=z-n.y-n.h;return a<1&&b<1?'':Math.abs(a-b)<2?'center':a<b?'top':'bottom'}
function exportText(d){const out=[];
  const go=(n,p,depth,sib)=>{const b=rectOf(d,p),k=children(d,n),full=n.x-b.x<=GAP+E&&b.x+b.w-n.x-n.w<=GAP+E,pc=full?100:Math.round(n.w/b.w*100),a=[`data-size="${pc}% x ${Math.round(n.h)}px"`],L=layout(k),i='  '.repeat(depth);
    if(L)a.push(`data-layout="${L}"`);a.push(...spaces(n,k));const stacked=grid(sib).cols,line=lines(sib).find(l=>l.includes(n)),v=stacked?'':valign(n,line);if(v)a.push(`data-valign="${v}"`);
    if(!full&&!stacked&&line.length===1){const c=n.x+n.w/2-b.x-b.w/2;a.push(`data-align="${Math.abs(c)<b.w*.02?'center':c<0?'left':'right'}"`)}
    if(sib.some(s=>s!==n&&hits(s,n)))a.push('data-overlap="true"');
    if(n.note)a.push(`data-note="${esc(n.note)}"`);
    const attr={img:'alt',input:'placeholder',select:'aria-label',video:'aria-label'}[n.tag];let body='';
    if(n.text){if(n.guide)a.push(`data-text-guide="${esc(n.text)}"`);else if(attr)a.push(`${attr}="${esc(n.text)}"`);else{body=esc(n.text).replace(/&quot;/g,'"').replace(/&#10;/g,'<br>');if(n.tag==='table')body=`<caption>${body}</caption>`}}
    const open=`${i}<${name(n)} ${a.join(' ')}>`;
    if(n.tag==='img'||n.tag==='input')out.push(open);else if(!k.length)out.push(`${open}${body}</${name(n)}>`);
    else{out.push(open);if(body)out.push(i+'  '+body);grid(k).groups.flat().forEach(c=>go(c,n,depth+1,k));out.push(`${i}</${name(n)}>`)}};
  const top=children(d,null),L=layout(top);grid(top).groups.flat().forEach(n=>go(n,null,1,top));
  return `Implementa esta página siguiendo el esqueleto.

- La jerarquía, el orden y las proporciones ya los decidió una persona. No agregues, quites ni reordenes bloques.
- data-size es ancho relativo al padre por alto aproximado. 100% es todo el ancho disponible. Son proporciones de escritorio, no píxeles fijos.
- data-layout dice cómo se acomodan los hijos. "rows 3+2" es una fila de 3 y otra de 2. "columns 1+3" es una columna con 1 bloque y otra con 3 apilados.
- data-space-y y data-space-x son los espacios vacíos de un contenedor, en px: antes, entre y después de sus hijos. "between 16/16/120" son tres separaciones en orden. Con varias filas o columnas, | separa cada una.
- Un espacio grande es intencional. Consérvalo donde está: no centres el contenido ni repartas el espacio sobrante.
- data-align es la posición horizontal dentro del padre y data-valign la vertical dentro de su fila. data-overlap marca bloques encimados a propósito.
- El texto escrito dentro de un bloque, o en alt, placeholder o aria-label, es exacto: cópialo tal cual, sin corregirlo, traducirlo ni completarlo.
- data-text-guide es solo una idea: escribe tú el texto final a partir de ella.
- data-note dice qué hace ese bloque o qué debe tener. No es texto visible.
- Los atributos data- son instrucciones: no los dejes en el código final.
- El estilo visual y los bloques sin texto los decides tú, sin preguntar. Pregunta solo si dos instrucciones se contradicen o si falta un dato que no se puede inventar.

\`\`\`html
<body data-size="${Math.round(d.w)} x ${Math.round(d.h)}px"${[L&&`data-layout="${L}"`,...spaces(pageRect(d),top)].filter(Boolean).map(a=>' '+a).join('')}>
${out.join('\n')}
</body>
\`\`\`
`}
const api={BANK,ALT,GAP,isBox,kind,inside,hits,create,parent,children,descendants,hit,level,add,place,grow,drop,append,split,wrap,flow,transpose,bounds,resizer,copySpot,duplicate,clip,paste,resizePage,name,lint,exportText};
if(typeof module!=='undefined')module.exports=api;else root.Core=api;
})(this);
