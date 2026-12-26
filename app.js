const C=Core,$=id=>document.getElementById(id),stage=$('stage'),pageEl=$('page'),nodesEl=$('nodes'),ghost=$('ghost'),STORE='sweetpi';
let doc=load(),sel=new Set(),undo=[],redo=[],view={x:0,y:0,z:1},snap=localStorage.getItem(STORE+'-snap')!=='0';
let armed=null,held=null,used=false,lastTap={},chord=null,drag=null,mouse=null,space=false,alt=false,erase=false,msg='';
let binds=loadKeys(),config=false,capture=null,sure=false,hold=false;
let copying=null,fresh=new Set(),shifted=false;
function loadKeys(){try{const b=Keys.upgrade(JSON.parse(localStorage.getItem(STORE+'-binds')));if(Keys.valid(b))return b}catch{}return Keys.defaults()}
function load(){try{const d=JSON.parse(localStorage.getItem(STORE));if(d&&Array.isArray(d.nodes))return d}catch{}return C.create()}
const chosen=()=>doc.nodes.filter(n=>sel.has(n.id));
const pick=(...n)=>{sel=new Set(n.map(m=>m.id))};
const label=t=>t==='h'?'h'+C.level(doc):t;
const pt=e=>{const r=stage.getBoundingClientRect();return{x:(e.clientX-r.left-view.x)/view.z,y:(e.clientY-r.top-view.y)/view.z}};
const save=()=>{try{localStorage.setItem(STORE,JSON.stringify(doc))}catch{msg='No se pudo guardar en este navegador'}sync()};
// Abierto desde el servidor local, deja el layout donde el MCP lo lee. En otro lado no envía nada.
const LOCAL=location.protocol==='http:'&&['localhost','127.0.0.1'].includes(location.hostname);let syncing=0;
function sync(){if(!LOCAL)return;clearTimeout(syncing);syncing=setTimeout(async()=>{let ok=false;try{ok=(await fetch('/layout',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(doc)})).ok}catch{}
  $('synced').hidden=false;$('synced').textContent=ok?'Listo para el agente':'Sin conexión con el agente'},250)}
// fn devuelve false si no hizo nada; así no ensucia el historial.
function edit(fn,fail){const before=JSON.stringify(doc);const ok=fn();if(ok===false||ok==null){doc=JSON.parse(before);msg=fail||'';}else{undo.push(before);if(undo.length>200)undo.shift();redo=[];msg=typeof ok==='string'?ok:'';save()}draw()}
function travel(from,to,none){if(!from.length){msg=none;return draw()}const h=doc.h;to.push(JSON.stringify(doc));doc=JSON.parse(from.pop());sel=new Set([...sel].filter(id=>doc.nodes.some(n=>n.id===id)));msg='';save();h===doc.h?draw():fit()}
function fit(){const r=stage.getBoundingClientRect(),z=Math.min((r.width-64)/doc.w,(r.height-48)/doc.h);view={z,x:(r.width-doc.w*z)/2,y:(r.height-doc.h*z)/2};draw()}

function draw(){
  pageEl.style.cssText=`width:${doc.w}px;height:${doc.h}px;transform:translate(${view.x}px,${view.y}px) scale(${view.z});--z:${view.z}`;
  nodesEl.replaceChildren();
  const order=doc.nodes.map((n,i)=>[n,i]).sort((a,b)=>b[0].w*b[0].h-a[0].w*a[0].h||a[1]-b[1]);
  const tips=new Map();C.lint(doc).forEach(t=>tips.has(t.id)||tips.set(t.id,t));
  const depth=n=>{const p=C.parent(doc,n);return p?depth(p)+1:0};
  for(const [n] of order){const e=document.createElement('div'),s=document.createElement('span');e.className=`node ${C.kind(n.tag)} t-${n.tag}${sel.has(n.id)?' sel':''}${depth(n)%2?' odd':''}${tips.has(n.id)?tips.get(n.id).grave?' bad':' odd-use':''}`;
    e.style.cssText=`left:${n.x}px;top:${n.y}px;width:${n.w}px;height:${n.h}px`;s.textContent=C.name(n);if(n.text){const b=document.createElement('b');b.textContent=n.text;if(n.guide)b.className='guide-text';s.append(b)}if(n.note){const m=document.createElement('em');m.textContent=`(${n.note})`;s.append(m)}e.append(s);nodesEl.append(e)}
  const one=chosen();if(one.length&&!armed&&!erase&&!copying&&drag?.type!=='marquee'){const n=C.bounds(one);if(one.length>1){const e=document.createElement('div');e.className='group';e.style.cssText=`left:${n.x}px;top:${n.y}px;width:${n.w}px;height:${n.h}px`;nodesEl.append(e)}
    for(const h of ['nw','n','ne','e','se','s','sw','w']){const e=document.createElement('div');e.className='handle';e.dataset.h=h;
    e.style.cssText=`left:${n.x+n.w*(h.includes('w')?0:h.includes('e')?1:.5)}px;top:${n.y+n.h*(h.includes('n')?0:h.includes('s')?1:.5)}px;cursor:${h}-resize`;nodesEl.append(e)}}
  const doomed=target();if(doomed){const e=document.createElement('div');e.className='doomed';e.style.cssText=`left:${doomed.x}px;top:${doomed.y}px;width:${doomed.w}px;height:${doomed.h}px`;nodesEl.append(e)}
  const dest=copying&&!erase&&showCopy();
  stage.classList.toggle('erase',erase);stage.classList.toggle('copying',!!copying);stage.classList.toggle('armed',!!armed);stage.classList.toggle('pan',space);
  const on=snap!==alt;$('snap').setAttribute('aria-pressed',on);$('snap').innerHTML=`Snap ${on?'activado':'apagado'} <kbd></kbd>`;$('snap').querySelector('kbd').textContent=binds.g.key;
  const wait={s:'Dividir en columnas: 2 al 9',S:'Dividir en filas: 2 al 9',a:'Agregar adentro: elige un tag',r:'Cambiar tag: elige el nuevo'};
  $('state').textContent=config?msg||(capture?`Presiona la tecla nueva para: ${title(capture)}. Esc cancela`:'Haz clic en lo que quieras cambiar'):copying&&!erase?dest:hold?msg||`Sin igualar: ${binds.f.key} cambia filas por columnas y conserva las proporciones`:erase?doomed?eraseText(doomed):'Borrar: haz clic en un bloque o arrastra por encima':chord?wait[chord]:msg||(armed?`${label(armed)}: arrastra, o haz clic para llenar el hueco`:one.length===1&&tips.has(one[0].id)?tips.get(one[0].id).text:one.length>1?`${one.length} seleccionados`:one.length?`${C.name(one[0])}  ${Math.round(one[0].w)} x ${Math.round(one[0].h)}`:doc.nodes.length?'':`Presiona ${binds.tag1.key} y arrastra en la página`);
  showLevel();document.querySelectorAll('#tags button').forEach(b=>b.classList.toggle('on',b.dataset.a===armed||b.dataset.b===armed));
}
// Duplicar: mientras sostienes la tecla, la flecha sigue al mouse y el clic pone la copia de ese lado.
const SIDES={right:['a la derecha',0],down:['abajo',90],left:['a la izquierda',180],up:['arriba',270]};
function copyDir(){const s=chosen();if(!s.length||!over(mouse))return copying.dir;const b=C.bounds(s),p=pt(mouse),x=(p.x-b.x-b.w/2)/(b.w/2),y=(p.y-b.y-b.h/2)/(b.h/2);
  // Dentro del bloque se mantiene el último lado, para poder encadenar clics sin mover el mouse.
  if(copying.dir&&Math.abs(x)<=1&&Math.abs(y)<=1)return copying.dir;
  const ox=Math.max(0,Math.abs(x)-1)*b.w,oy=Math.max(0,Math.abs(y)-1)*b.h,side=ox||oy?ox>=oy:Math.abs(x)>=Math.abs(y);return copying.dir=side?x<0?'left':'right':y<0?'up':'down'}
function showCopy(){const s=chosen(),dir=copyDir();if(!dir)return'Mueve el mouse hacia donde quieras la copia';
  const spot=C.copySpot(doc,s,dir),b=C.bounds(s),[name,turn]=SIDES[dir];
  if(spot){const g=document.createElement('div'),q=spot.rect;g.className='copy-spot';g.style.cssText=`left:${q.x}px;top:${q.y}px;width:${q.w}px;height:${q.h}px`;nodesEl.append(g)}
  const a=document.createElement('div'),x=dir==='left'?b.x:dir==='right'?b.x+b.w:b.x+b.w/2,y=dir==='up'?b.y:dir==='down'?b.y+b.h:b.y+b.h/2;a.className='copy-arrow'+(spot?'':' blocked');
  a.style.cssText=`left:${x}px;top:${y}px;transform:translate(-50%,-50%) rotate(${turn}deg)`;a.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h15M12 5l7 7-7 7"/></svg>';nodesEl.append(a);
  return spot?`Clic para copiar ${name}`:`No cabe una copia ${name}`}
function copyTo(dir){copying.dir=dir;copying.used=true;edit(()=>{const c=C.duplicate(doc,chosen(),dir);if(c)pick(...c);return !!c})}
// Modo borrado: vive solo mientras Ctrl está presionado.
const over=e=>e&&!(e.target instanceof Element&&!stage.contains(e.target));
function target(){if(!erase||drag&&drag.type!=='erase'||!over(mouse))return null;const n=C.hit(doc,pt(mouse));return n&&drag&&!drag.can.has(n.id)?null:n}
function eraseText(n){const k=C.descendants(doc,n).length;return`Borrar ${C.name(n)}${k?` y ${k} ${k===1?'bloque':'bloques'} adentro`:''}`}
function setErase(v){if(erase===v)return;erase=v;if(v&&!drag)armed=chord=copying=null;draw()}
function wipe(n){const gone=new Set([n,...C.descendants(doc,n)]);doc.nodes=doc.nodes.filter(m=>!gone.has(m));gone.forEach(m=>sel.delete(m.id));drag.go=true;draw()}
function guides(list){$('guides').replaceChildren(...list.map(([axis,v])=>{const e=document.createElement('div'),t=1.5/view.z;e.className='guide';e.style.cssText=axis==='x'?`left:${v}px;top:0;width:${t}px;height:${doc.h}px`:`top:${v}px;left:0;height:${t}px;width:${doc.w}px`;return e}))}
function lines(skip){const x=[0,doc.w/2,doc.w],y=[0,doc.h/2,doc.h];doc.nodes.forEach(n=>{if(skip.has(n))return;for(const [a,p,s] of [[x,n.x,n.w],[y,n.y,n.h]]){a.push(p,p+s/2,p+s,p-C.GAP,p+C.GAP,p+s-C.GAP,p+s+C.GAP)}});return{x,y}}
// Imanta valores a bordes cercanos y, si no hay, a la rejilla de 8.
function pull(axis,vals,L){if(snap===alt)return{d:0};let best=null;vals.forEach(v=>L[axis].forEach(t=>{const d=t-v;if(Math.abs(d)<=7/view.z&&(!best||Math.abs(d)<Math.abs(best.d)))best={d,g:t}}));return best||{d:Math.round(vals[0]/8)*8-vals[0]}}
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
const box=(a,b)=>({x:Math.min(a.x,b.x),y:Math.min(a.y,b.y),w:Math.abs(a.x-b.x),h:Math.abs(a.y-b.y)});
function snapped(p,L,g){const a=pull('x',[p.x],L),b=pull('y',[p.y],L);if(g){a.g!=null&&g.push(['x',a.g]);b.g!=null&&g.push(['y',b.g])}return{x:clamp(p.x+a.d,0,doc.w),y:clamp(p.y+b.d,0,doc.h)}}

stage.addEventListener('pointerdown',e=>{
  if(!$('editor').hidden)return closeEditor(true);
  if(!$('warn').hidden)closeWarn();
  if(document.activeElement!==document.body)document.activeElement.blur();
  if(drag||config)return;e.preventDefault();stage.setPointerCapture(e.pointerId);mouse=e;msg='';chord=null;const p=pt(e);
  if(e.button===1||space){drag={type:'pan',x:e.clientX-view.x,y:e.clientY-view.y};return}
  if(e.button)return;
  if(copying){const dir=copyDir();return dir?copyTo(dir):draw()}
  if(erase){const n=C.hit(doc,p);
    // Al barrer solo caen los bloques sin contenido, para no llevarse una columna entera al pasar.
    drag={type:'erase',before:JSON.stringify(doc),can:new Set(doc.nodes.filter(m=>!C.children(doc,m).length).map(m=>m.id))};if(n)wipe(n);return}
  if(armed){const L=lines(new Set());drag={type:'draw',L,a:snapped(p,L),raw:p};return draw()}
  const h=e.target.dataset?.h,before=JSON.stringify(doc);
  if(h){const s=chosen(),solo=C.resizer(doc,s,h),whole=C.resizer(doc,s,h,true);drag={type:'size',h,solo,whole,all:e.shiftKey,before,L:lines(new Set(whole.nodes)),p};return}
  const n=C.hit(doc,p);fresh.clear();
  if(!n){if(!e.shiftKey)sel.clear();drag={type:'marquee',p,keep:new Set(sel)};return draw()}
  if(e.shiftKey){sel.has(n.id)?sel.delete(n.id):sel.add(n.id);return draw()}
  if(!sel.has(n.id))pick(n);
  const all=[...new Set(chosen().flatMap(m=>[m,...C.descendants(doc,m)]))],x=Math.min(...all.map(m=>m.x)),y=Math.min(...all.map(m=>m.y));
  drag={type:'move',p,all,before,o:all.map(m=>({x:m.x,y:m.y})),r:{x,y,w:Math.max(...all.map(m=>m.x+m.w))-x,h:Math.max(...all.map(m=>m.y+m.h))-y},L:lines(new Set(all))};draw()});
stage.addEventListener('pointermove',e=>{mouse=e;if(!drag&&erase&&!e.ctrlKey)setErase(false);if(drag)move(e);else if(erase||copying)draw()});
function move(e){const p=pt(e),g=[];
  if(drag.type==='pan'){view.x=e.clientX-drag.x;view.y=e.clientY-drag.y;return draw()}
  if(drag.type==='erase'){const n=target();if(n)wipe(n);return}
  if(drag.type==='draw'){drag.r=box(drag.a,snapped(p,drag.L,g));drag.far=drag.far||Math.hypot(p.x-drag.raw.x,p.y-drag.raw.y)*view.z>5;const r=drag.r;ghost.hidden=!drag.far;ghost.className=C.kind(armed);ghost.style.cssText=`left:${r.x}px;top:${r.y}px;width:${r.w}px;height:${r.h}px`;ghost.textContent=`${label(armed)} ${Math.round(r.w)} x ${Math.round(r.h)}`;return guides(drag.far?g:[])}
  if(drag.type==='marquee'){const r=box(drag.p,p),m=$('marquee');m.hidden=false;m.style.cssText=`left:${r.x*view.z+view.x}px;top:${r.y*view.z+view.y}px;width:${r.w*view.z}px;height:${r.h*view.z}px`;sel=new Set([...drag.keep,...doc.nodes.filter(n=>C.inside(r,n)).map(n=>n.id)]);return draw()}
  let dx=p.x-drag.p.x,dy=p.y-drag.p.y;if(!drag.go&&Math.hypot(dx,dy)*view.z<4)return;drag.go=true;
  if(drag.type==='move'){const r=drag.r,X=r.x+dx,Y=r.y+dy,a=pull('x',[X,X+r.w/2,X+r.w],drag.L),b=pull('y',[Y,Y+r.h/2,Y+r.h],drag.L);a.g!=null&&g.push(['x',a.g]);b.g!=null&&g.push(['y',b.g]);
    dx=clamp(X+a.d,0,doc.w-r.w)-r.x;dy=clamp(Y+b.d,0,doc.h-r.h)-r.y;drag.all.forEach((n,i)=>{n.x=drag.o[i].x+dx;n.y=drag.o[i].y+dy})}
  if(drag.type==='size'){const {h}=drag,plan=drag.all?drag.whole:drag.solo,o=plan.from,m=plan.min;let l=o.x,t=o.y,R=o.x+o.w,B=o.y+o.h;const at=(axis,v,max)=>{const s=pull(axis,[v],drag.L);s.g!=null&&g.push([axis,s.g]);return clamp(v+s.d,0,max)};
    if(h.includes('w'))l=at('x',l+dx,doc.w);if(h.includes('e'))R=at('x',R+dx,doc.w);if(h.includes('n'))t=at('y',t+dy,doc.h);if(h.includes('s'))B=at('y',B+dy,doc.h);
    // El contenido conserva su tamaño, así que el padre no se achica más allá de él.
    msg=!drag.all&&(R-l<m.w-1&&m.w>8||B-t<m.h-1&&m.h>8)&&(m.w>drag.whole.min.w+1||m.h>drag.whole.min.h+1)?'Hasta ahí llega el contenido. Sostén Shift para estirarlo también':'';
    if(h.includes('w'))l=Math.min(l,R-m.w);else R=Math.max(R,l+m.w);if(h.includes('n'))t=Math.min(t,B-m.h);else B=Math.max(B,t+m.h);
    plan.apply({x:l,y:t,w:R-l,h:B-t})}
  guides(g);draw()}
function finish(){if(!drag)return;const d=drag;drag=null;if(d.type==='size')msg='';ghost.hidden=true;$('marquee').hidden=true;guides([]);
  if(d.type==='draw'){const tag=armed;used=true;if(!held)armed=null;
    if(d.far&&d.r.w>=8&&d.r.h>=8)edit(()=>{pick(C.add(doc,tag,d.r));fresh=new Set(sel);return true});else if(!d.far)drop(tag,d.raw);else msg='Muy pequeño, arrastra más'}
  else if(d.go){undo.push(d.before);redo=[];save()}
  draw()}
function cancel(){if(drag?.before){doc=JSON.parse(drag.before)}drag=null;armed=chord=copying=null;ghost.hidden=true;$('marquee').hidden=true;guides([])}
stage.addEventListener('pointerup',finish);stage.addEventListener('pointercancel',()=>{cancel();draw()});
stage.addEventListener('contextmenu',e=>{if(e.ctrlKey)e.preventDefault()});
stage.addEventListener('wheel',e=>{e.preventDefault();if(drag)return;if(e.ctrlKey){const r=stage.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top,z=clamp(view.z*Math.exp(-e.deltaY*.0015),.1,4),k=z/view.z;view={z,x:x-(x-view.x)*k,y:y-(y-view.y)*k}}else if(e.shiftKey)view.x-=e.deltaY||e.deltaX;else{view.x-=e.deltaX;view.y-=e.deltaY}draw()},{passive:false});
function drop(tag,p){edit(()=>{if(p.x<0||p.y<0||p.x>doc.w||p.y>doc.h)return false;const n=C.drop(doc,tag,p);if(n){pick(n);fresh=new Set(sel)}return !!n},'Ahí no hay hueco')}

function digit(i,shift,repeat,code){const tag=(shift?C.ALT:C.BANK)[i];if(repeat)return;msg='';
  if(chord){const c=chord;chord=null;if(c==='a')return append(tag);if(c==='r')return retag(tag);return split(i===9?10:i+1,c==='S')}
  if(drag){if(drag.type==='draw'){armed=tag;held=code;move(mouse);draw()}return}
  const now=performance.now(),twice=lastTap.tag===tag&&now-lastTap.t<300;lastTap=twice?{}:{tag,t:now};
  if(twice){armed=null;held=null;return mouse?drop(tag,pt(mouse)):append(tag)}
  armed=tag;held=code;used=false;draw()}
function append(tag){edit(()=>{const s=chosen(),t=s.length?s:[null],v=Math.max(2,C.level(doc));if(s.some(n=>!C.isBox(n)))return false;for(const p of t){const n=C.append(doc,tag,p);if(!n)return false;if(tag==='h'&&t.length>1)n.level=v}return true},'No cabe ahí adentro')}
function retag(tag){edit(()=>{const s=chosen();if(!s.length)return false;const v=Math.max(s.length>1?2:1,C.level(doc));s.forEach(n=>{if(tag==='h')n.level=v;else delete n.level;n.tag=tag});if(tag==='h')doc.level=Math.max(2,v);return true},'Selecciona algo primero')}
function split(c,rows){edit(()=>{const s=chosen();if(!s.length||c<2)return false;const out=[];for(const n of s){const r=C.split(doc,n,c,rows);if(!r)return false;out.push(...r)}pick(...out);return true},'Selecciona un bloque vacío y divide en 2 o más')}
const need='Selecciona algo primero';
// Cambia el nivel con que salen los títulos y el de los elegidos. Uno recién dibujado no cambia:
// así puedes dibujar un h1, avanzar y seguir con el h2 sin soltar la selección.
function setLevel(step){const t=chosen().filter(n=>n.tag==='h'&&!fresh.has(n.id)),v=clamp((t.length?t[0].level:C.level(doc))+step,1,6);
  if(t.some(n=>n.level!==v))return edit(()=>{t.forEach(n=>n.level=v);doc.level=v;return`Ahora es h${v}. Los próximos también`});
  msg=v===C.level(doc)?`Ya está en h${v}`:`Los próximos títulos serán h${v}`;doc.level=v;save();draw()}
// El nivel actual se ve bajo la tecla del título y da un salto al cambiar.
function showLevel(){const e=$('level'),t='h'+C.level(doc);if(!e||e.textContent===t)return;e.textContent=t;play(e,HOP,260)}
function play(e,frames,duration){e.getAnimations().forEach(a=>a.cancel());if(!matchMedia('(prefers-reduced-motion: reduce)').matches)e.animate(frames,{duration})}
const HOP=[{transform:'none',easing:'cubic-bezier(.2,.8,.4,1)'},{transform:'translateY(-5px) scale(1.15)',offset:.4,easing:'cubic-bezier(.6,0,.8,.4)'},{transform:'translateY(0) scale(1.12,.82)',offset:.8},{transform:'none'}];
// Con Shift cambian muchos a la vez, así que se mueven apenas.
const SLIDE=[{opacity:.3,transform:'translateY(3px)',easing:'ease-out'},{opacity:1,transform:'none'}];
// Mientras sostienes Shift, las teclas que hacen otra cosa muestran su otra función.
function setShift(v){if(shifted===v)return;shifted=v;$('keys').classList.toggle('shifted',v);document.querySelectorAll('#keys .swap').forEach(e=>play(e,SLIDE,200))}
// Portapapeles de bloques, aparte del que usa el agente. Se guarda para pegar también tras recargar.
const blocks=n=>n===1?'1 bloque':`${n} bloques`;
function copyBlocks(cut){if(!sel.size){msg=need;return draw()}const items=C.clip(doc,chosen()),tops=sel.size;
  try{localStorage.setItem(STORE+'-clip',JSON.stringify(items))}catch{msg='No se pudo copiar en este navegador';return draw()}
  if(cut)CMD.erase();msg=`${blocks(tops)} ${cut?'cortado':'copiado'}${tops===1?'':'s'}. Ctrl+V pega donde esté el mouse`;draw()}
function pasteBlocks(){let items=[];try{items=JSON.parse(localStorage.getItem(STORE+'-clip'))||[]}catch{}
  if(!items.length){msg='No hay bloques copiados. Usa Ctrl+C';return draw()}
  edit(()=>{const s=chosen(),b=s.length&&C.bounds(s),p=mouse?pt(mouse):b?{x:b.x+b.w/2,y:b.y+b.h/2}:{x:doc.w/2,y:doc.h/2},out=C.paste(doc,items,p);if(!out)return false;const inner=new Set(out.flatMap(n=>C.descendants({...doc,nodes:out},n)));pick(...out.filter(n=>!inner.has(n)));return true},`No hay espacio libre para pegarlo. ${binds.b.key} alarga la página`)}
const CMD={
  q(){const s=chosen(),p=[...new Set(s.map(n=>C.parent(doc,n)).filter(Boolean))];if(p.length)pick(...p);draw()},
  Q(){const k=chosen().flatMap(n=>C.children(doc,n));if(k.length)pick(...k);draw()},
  w(){edit(()=>{const s=chosen();if(!s.length)return false;pick(C.wrap(doc,s));return true},need)},
  e(){stretch()},E(){stretch(true)},
  r(){wait('r')},a(){chord='a';armed=null;draw()},s(){wait('s')},S(){wait('S')},
  f(){const h=doc.h;edit(()=>{const s=chosen(),t=s.length?s:[null];let r;for(const p of t){r=hold?C.transpose(doc,p):C.flow(doc,p);if(!r)return false}return hold?'Filas y columnas cambiadas, con sus proporciones':'Hijos en '+r},hold?'Necesita al menos dos hijos y espacio para cambiarlos':'Necesita al menos dos hijos');if(h!==doc.h)fit()},
  g(){snap=!snap;localStorage.setItem(STORE+'-snap',snap?'1':'0');draw()},
  t(){openEditor()},
  x(){edit(()=>{const t=chosen().filter(n=>n.text);if(!t.length)return false;const guide=!t[0].guide;t.forEach(n=>{if(guide)n.guide=true;else delete n.guide});return guide?'Texto de guía: el agente puede cambiarlo':'Texto exacto: el agente lo copia tal cual'},sel.size?`Ese bloque no tiene texto. Escríbelo con ${binds.t.key}`:need)},
  z(){travel(undo,redo,'Nada que deshacer')},y(){travel(redo,undo,'Nada que rehacer')},Z(){CMD.y()},
  erase(){edit(()=>{if(!sel.size)return false;const gone=new Set(chosen().flatMap(n=>[n,...C.descendants(doc,n)]));doc.nodes=doc.nodes.filter(n=>!gone.has(n));sel.clear();return true},need)},
  clear(){edit(()=>{if(!doc.nodes.length)return false;doc=C.create();sel.clear();return`Página limpia. ${binds.z.key} la recupera`})},
  c:copy,v:fit,b(){grow(256)},B(){grow(-256)},
  h(){$('keys').hidden=!$('keys').hidden;localStorage.setItem(STORE+'-keys',$('keys').hidden?'0':'1');fit()}
};
const s0=t=>sel.size?t:need;
function stretch(all){edit(()=>{const s=chosen();if(!s.length)return false;for(const n of s){const kids=all?C.descendants(doc,n):[],r=C.grow(doc,n,C.parent(doc,n),n);if(!r)return false;C.place(n,r,kids)}return true},s0('No hay espacio para estirar'))}
const wait=k=>{armed=null;if(sel.size)chord=k;else msg=need;draw()};
function grow(v){edit(()=>C.resizePage(doc,v)!==0&&`Página de ${Math.round(doc.h)} px de alto`,'La página ya llega hasta el contenido');fit()}
function copy(){if(!doc.nodes.length){msg='Todavía no hay nada que copiar';return draw()}
  const all=C.lint(doc),minor=all.filter(t=>!t.grave);if(minor.length===all.length)return send(minor.length);
  const fill=(id,list)=>{const count={};list.forEach(t=>count[t.text]=(count[t.text]||0)+1);$(id).replaceChildren(...Object.entries(count).map(([t,n])=>{const li=document.createElement('li');li.textContent=t+(n>1?` (${n} veces)`:'');return li}))};
  fill('warnList',all.filter(t=>t.grave));fill('warnMinorList',minor);$('warnMinor').hidden=!minor.length;msg='';draw();$('warn').hidden=false;$('warnCopy').focus()}
function closeWarn(){$('warn').hidden=true;document.activeElement.blur()}
function review(){closeWarn();const ids=new Set(C.lint(doc).filter(t=>t.grave).map(t=>t.id));pick(...doc.nodes.filter(n=>ids.has(n.id)));draw()}
$('warnCopy').onclick=()=>{closeWarn();send()};$('warnBack').onclick=review;
async function send(minor=0){const text=C.exportText(doc);let ok=true;
  try{await navigator.clipboard.writeText(text)}catch{const t=document.createElement('textarea');t.value=text;document.body.append(t);t.select();ok=document.execCommand('copy');t.remove()}
  msg=ok?'Layout copiado para el agente. Pégalo en su chat'+(minor?minor===1?'. Quedó 1 aviso leve':`. Quedaron ${minor} avisos leves`:''):'El navegador bloqueó la copia';draw()}
let editing=null;
// Con varios bloques, un campo solo se guarda si lo cambias, para no pisar los demás.
function openEditor(){const s=chosen();if(!s.length){msg=need;return draw()}
  const same=k=>s.every(n=>(n[k]||'')===(s[0][k]||''))?s[0][k]||'':'';editing={ids:new Set(sel),text:same('text'),note:same('note'),guide:!!s[0].guide,was:!!s[0].guide};
  for(const k of ['text','note']){$(k).value=editing[k];$(k).placeholder=s.length>1&&!editing[k]&&s.some(n=>n[k])?'Distinto en cada bloque':''}
  showExact();$('editor').hidden=false;$('text').focus();$('text').select()}
function showExact(){$('exact').textContent=editing.guide?'Texto de guía':'Texto exacto';$('exact').setAttribute('aria-pressed',!editing.guide)}
function closeEditor(ok){const v={text:$('text').value.trim(),note:$('note').value.trim()},ed=editing;$('editor').hidden=true;document.activeElement.blur();if(!ok)return draw();
  edit(()=>{let changed=false;doc.nodes.filter(n=>ed.ids.has(n.id)).forEach(n=>{for(const k of ['text','note'])if(v[k]!==ed[k]){n[k]=v[k];changed=true}
    if(ed.guide!==ed.was){if(ed.guide)n.guide=true;else delete n.guide;changed=true}});return changed})}
$('exact').onclick=()=>{editing.guide=!editing.guide;showExact()};
$('editor').addEventListener('keydown',e=>{e.stopPropagation();if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing&&e.target!==$('exact')){e.preventDefault();closeEditor(true)}if(e.key==='Escape')closeEditor(false)});

addEventListener('keydown',e=>{
  if(!$('editor').hidden)return;
  if(config){if(capture){e.preventDefault();assign(e)}else if(e.key==='Escape')leaveConfig();return}
  if(e.key==='Shift')setShift(true);
  // La acción que tiene esa tecla: 'tag0' a 'tag9' o la letra original del comando.
  const k=Keys.find(binds,e.code);
  // Con el aviso abierto: C copia igual, Esc revisa, y cualquier otra tecla sigue de largo.
  if(!$('warn').hidden){if(e.repeat||['Tab','Enter',' ','Shift','Control','Alt','Meta'].includes(e.key)||e.ctrlKey||e.metaKey)return;if(k==='c'){e.preventDefault();closeWarn();return send()}if(e.key==='Escape')return review();closeWarn()}
  if(e.key==='AltGraph'){setErase(false);return}
  if(e.key==='Control'){if(!e.repeat)setErase(true);return}
  if(e.ctrlKey||e.metaKey){if((e.code==='KeyZ'||e.code==='KeyY')&&!drag){e.preventDefault();erase=false;CMD[e.code==='KeyY'||e.shiftKey?'y':'z']()}
    const f={KeyC:()=>copyBlocks(),KeyX:()=>copyBlocks(true),KeyV:pasteBlocks}[e.code];if(f&&!drag&&!e.shiftKey&&!e.altKey){e.preventDefault();if(!e.repeat){erase=false;f()}}return}
  if(k==='hold'){e.preventDefault();if(!hold){hold=true;msg='';draw()}return}
  if(e.key==='Shift'&&drag?.type==='size'){drag.all=true;return move(mouse)}
  if(e.key==='Alt'){e.preventDefault();if(!alt){alt=true;drag&&move(mouse);draw()}return}
  // Al dividir, los números cuentan siempre como números, aunque tengan otra acción.
  if((chord==='s'||chord==='S')&&/^Digit\d$/.test(e.code)){e.preventDefault();if(e.repeat)return;const c=chord;chord=null;msg='';return split(+e.code[5]||10,c==='S')}
  if(k==='m'||k==='n'){e.preventDefault();if(e.repeat||drag&&drag.type!=='draw')return;chord=null;setLevel(k==='m'?1:-1);drag&&move(mouse);return}
  if(k.startsWith('tag')){e.preventDefault();return digit(+k[3],e.shiftKey,e.repeat,e.code)}
  if(e.code==='Space'&&document.activeElement===document.body){e.preventDefault();space=true;return draw()}
  if(e.key==='Escape'){if(drag||armed||chord||copying)cancel();else sel.clear();msg='';return draw()}
  if(k==='g'&&!e.repeat){CMD.g();drag&&move(mouse);return}
  if(drag)return;
  if(k==='d'){e.preventDefault();if(e.repeat)return;armed=chord=null;msg='';if(sel.size)copying={dir:null,used:false};else msg=need;return draw()}
  if(copying){const dir={ArrowLeft:'left',ArrowRight:'right',ArrowUp:'up',ArrowDown:'down'}[e.key];e.preventDefault();if(dir)copyTo(dir);return}
  if(e.key==='Tab'&&doc.nodes.length&&document.activeElement===document.body){e.preventDefault();fresh.clear();const n=chosen()[0],s=C.children(doc,n?C.parent(doc,n):null).sort((a,b)=>a.y-b.y||a.x-b.x);pick(n?s[(s.indexOf(n)+(e.shiftKey?-1:1)+s.length)%s.length]:s.at(e.shiftKey?-1:0));return draw()}
  if(e.key==='Enter'&&document.activeElement===document.body){e.preventDefault();return openEditor()}
  if(e.key==='Delete'||e.key==='Backspace'){if(!e.repeat)e.shiftKey&&e.key==='Delete'?CMD.clear():CMD.erase();return}
  const a={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];
  if(a){e.preventDefault();const step=snap!==alt?8:1;return edit(()=>{const s=chosen();if(!s.length)return false;
    if(e.shiftKey){const q=C.resizer(doc,s,'se'),b=q.from,w=clamp(b.w+a[0]*step,q.min.w,doc.w-b.x),h=clamp(b.h+a[1]*step,q.min.h,doc.h-b.y);if(w===b.w&&h===b.h)return false;q.apply({x:b.x,y:b.y,w,h})}
    else{const all=[...new Set(s.flatMap(n=>[n,...C.descendants(doc,n)]))];if(all.some(n=>n.x+a[0]*step<0||n.y+a[1]*step<0||n.x+n.w+a[0]*step>doc.w||n.y+n.h+a[1]*step>doc.h))return false;all.forEach(n=>{n.x+=a[0]*step;n.y+=a[1]*step})}return true})}
  if(!k||(e.repeat&&k!=='z'&&k!=='y'))return;const f=CMD[e.shiftKey?k.toUpperCase():k]||CMD[k];if(f){e.preventDefault();chord=null;msg='';f()}
});
addEventListener('keyup',e=>{
  if(e.key==='Shift')setShift(false);
  if(e.key==='Control')setErase(false);
  if(e.key==='Shift'&&drag?.type==='size'){drag.all=false;move(mouse)}
  if(e.key==='Alt'){e.preventDefault();alt=false;drag&&move(mouse);draw()}
  if(e.code===binds.d.code&&copying){if(!copying.used)msg=`Sostén ${binds.d.key} y haz clic hacia el lado donde quieras la copia`;copying=null;draw()}
  if(e.code===binds.hold.code&&hold){hold=false;draw()}
  if(e.code==='Space'){space=false;draw()}
  if(e.code===held){held=null;if(used&&!drag){armed=null;draw()}}
});
addEventListener('blur',()=>{setShift(false);alt=space=erase=hold=false;copying=null;held=null;draw()});
addEventListener('resize',fit);

// Cambiar teclas es un modo aparte: fuera de él, ningún clic mueve una tecla.
function leaveConfig(){config=false;capture=null;sure=false;$('keys').hidden=localStorage.getItem(STORE+'-keys')==='0';msg='';panel();fit()}
function enterConfig(){cancel();config=true;capture=null;sure=false;$('keys').hidden=false;msg='';panel();fit()}
const title=a=>a.startsWith('tag')?label(C.BANK[+a[3]]):a==='hold'?`sostén con ${binds.f.key} para no igualar`:Keys.NAMES[a];
function saveKeys(){try{localStorage.setItem(STORE+'-binds',JSON.stringify(binds))}catch{msg='No se pudo guardar en este navegador'}}
function assign(e){if(['Shift','Control','Alt','AltGraph','Meta'].includes(e.key)||e.repeat)return;
  if(e.key==='Escape'){capture=null;msg='';panel();return draw()}
  const a=capture,other=e.ctrlKey||e.altKey||e.metaKey?null:Keys.rebind(binds,a,e.code,e.key);
  if(other===null){msg='Esa tecla no se puede usar. Prueba con una letra, un número o un signo';return draw()}
  capture=null;msg=`${a.startsWith('tag')?title(a):title(a)[0].toUpperCase()+title(a).slice(1)} ahora es ${binds[a].key}`+(other?`, y ${title(other)} pasó a ${binds[other].key}`:'');saveKeys();panel();draw()}
function choose(a){sure=false;capture=capture===a?null:a;msg='';panel();draw()}
function panel(){
  // Los dos textos ocupan el mismo lugar, así el panel no se mueve al cambiar.
  const swap=(plain,other)=>{const s=el('span',null,'swap'),a=el('span',null,'plain');a.append(...plain);s.append(a,el('span',other,'other'));return s};
  const el=(tag,text,cls)=>{const e=document.createElement(tag);if(text!=null)e.textContent=text;if(cls)e.className=cls;return e};
  $('tags').replaceChildren(...C.BANK.map((t,i)=>{const a='tag'+i,b=el('button',null,C.kind(t)+(capture===a?' capture':''));b.type='button';b.dataset.a=t;b.dataset.b=C.ALT[i];
    const name=el('span',label(t));if(t==='h')name.id='level';b.append(el('b',binds[a].key),swap([name],C.ALT[i]),el('br'),el('small','⇧ '+C.ALT[i]));
    b.onclick=e=>{b.blur();if(config)return choose(a);if(chord)digit(i,e.shiftKey);else{armed=(e.shiftKey?C.ALT:C.BANK)[i];used=false;held=null;draw()}};return b}));
  $('cmds').replaceChildren(...Object.keys(Keys.NAMES).map(a=>{const b=el(config?'button':'div',null,capture===a?'capture':'');const alt=Keys.SHIFT[a];b.append(el('kbd',binds[a].key),alt?swap([title(a)+' ',el('small','⇧ '+alt[0])],alt[1]):title(a));if(a==='z'||a==='y')b.append(' ',el('small','o Ctrl+'+a.toUpperCase()));if(config){b.type='button';b.onclick=()=>{b.blur();choose(a)}}return b}));
  if(!config){const d=el('div');d.append(el('kbd','Ctrl'),'sostén para borrar');const u=el('div');u.append(el('kbd','Shift'),'al estirar, incluye los hijos');$('cmds').append(d,u,...[['Ctrl+C','copiar bloques'],['Ctrl+X','cortar bloques'],['Ctrl+V','pegar bloques']].map(([k,t])=>{const e=el('div');e.append(el('kbd',k),t);return e}))}
  $('copy').querySelector('kbd').textContent=$('warnCopy').querySelector('kbd').textContent=binds.c.key;$('help').querySelector('kbd').textContent=binds.h.key;
  $('keys').classList.toggle('config',config);$('config').textContent=config?'Listo':'Cambiar teclas';$('resetKeys').textContent=sure?'¿Seguro? Se pierden tus cambios':'Volver a las originales';
  $('resetKeys').hidden=!config;for(const id of ['snap','copy','help'])$(id).hidden=config}
$('config').onclick=()=>{$('config').blur();config?leaveConfig():enterConfig()};
$('resetKeys').onclick=()=>{$('resetKeys').blur();capture=null;if(sure){binds=Keys.defaults();sure=false;msg='Teclas originales';saveKeys()}else{sure=true;msg=''}panel();draw()};
for(const [id,k] of [['snap','g'],['copy','c'],['help','h']])$(id).onclick=()=>{$(id).blur();CMD[k]()};
$('keys').hidden=localStorage.getItem(STORE+'-keys')==='0';panel();fit();if(doc.nodes.length)sync();
