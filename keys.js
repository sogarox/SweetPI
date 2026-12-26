// Qué tecla hace qué. Sin DOM: guarda códigos físicos y un nombre para mostrar.
(function(root){
const NAMES={q:'ir al padre',w:'envolver',e:'estirar',r:'cambiar tag',t:'texto y nota',a:'agregar adentro',s:'dividir',d:'duplicar (sostén)',f:'fila o columna',g:'snap',z:'deshacer',x:'texto exacto o guía',c:'copiar para el agente',v:'ver todo',b:'alargar página',m:'título siguiente',n:'título anterior',h:'mostrar teclas',hold:'no igualar'};
// Lo que hace la misma tecla con Shift: la pista corta y el texto completo mientras lo sostienes.
const SHIFT={q:['a los hijos','ir a los hijos'],e:['con los hijos','estirar con los hijos'],s:['en filas','dividir en filas'],z:['rehacer','rehacer'],b:['acortar','acortar página']};
const defaults=()=>{const b={};for(let i=0;i<10;i++)b['tag'+i]={code:'Digit'+(i+1)%10,key:String((i+1)%10)};
  for(const a in NAMES)if(a!=='hold')b[a]={code:'Key'+a.toUpperCase(),key:a.toUpperCase()};b.hold={code:'Backquote',key:'º'};return b};
// Letras, números y signos. El resto ya tiene un uso fijo o lo ocupa el navegador.
const FREE=/^(Key[A-Z]|Digit\d|Numpad(\d|Add|Subtract|Multiply|Divide|Decimal)|Minus|Equal|BracketLeft|BracketRight|Semicolon|Quote|Backquote|Backslash|Comma|Period|Slash|Intl\w+)$/;
const allowed=code=>FREE.test(code);
const show=(code,key)=>code.startsWith('Key')?code[3]:code.startsWith('Digit')?code[5]:(code.startsWith('Numpad')?'Num ':'')+(key&&key.length===1&&key!==' '?key.toUpperCase():code.replace('Numpad',''));
const find=(b,code)=>Object.keys(b).find(a=>b[a].code===code)||'';
// Si la tecla está ocupada, las dos acciones se intercambian. Devuelve la otra acción o ''.
function rebind(b,action,code,key){if(!allowed(code))return null;const other=find(b,code);if(other===action)return'';
  const old=b[action];b[action]={code,key:other?b[other].key:show(code,key)};if(other)b[other]=old;return other}
function valid(b){const d=defaults(),names=Object.keys(d);return!!b&&names.every(a=>b[a]&&allowed(b[a].code)&&typeof b[a].key==='string')&&new Set(names.map(a=>b[a].code)).size===names.length}
// Completa una configuración guardada antes de que existiera una acción, sin tocar las demás.
function upgrade(b){if(!b||typeof b!=='object')return b;const d=defaults();for(const a in d)if(!b[a]){const spare=[d[a],{code:'Backslash',key:'\\'},{code:'Slash',key:'/'},{code:'Minus',key:'-'}].find(o=>!find(b,o.code));if(spare)b[a]=spare}return b}
const api={NAMES,SHIFT,upgrade,defaults,allowed,find,rebind,valid};
if(typeof module!=='undefined')module.exports=api;else root.Keys=api;
})(this);
