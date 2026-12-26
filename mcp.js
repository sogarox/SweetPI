#!/usr/bin/env node
// MCP de SweetPI: le da al agente el layout actual, solo para leer. Habla por stdin y stdout, sin dependencias.
const {start,read}=require('./server.js'),C=require('./core.js'),port=+process.env.SWEETPI_PORT||4173,url=`http://localhost:${port}`;
const VERSIONS=['2025-11-25','2025-06-18','2025-03-26','2024-11-05'];
const TOOL={name:'get_layout',title:'Leer el layout de SweetPI',description:'Devuelve el layout que la persona dibujó en SweetPI: un esqueleto HTML con jerarquía, proporciones, espacios, textos y notas, junto con las reglas para implementarlo. Úsala cuando pida construir una página a partir de su layout, o cuando diga que lo cambió. Es de solo lectura.',
  inputSchema:{type:'object',properties:{},additionalProperties:false},annotations:{readOnlyHint:true,openWorldHint:false}};
function ago(iso){const m=Math.max(0,Math.round((Date.now()-new Date(iso))/60000));return m<1?'hace menos de un minuto':m<60?`hace ${m} min`:m<1440?`hace ${Math.round(m/60)} h`:`hace ${Math.round(m/1440)} días`}
function layout(){const s=read();if(!s||!s.doc.nodes.length)return`Todavía no hay ningún layout. Pídele a la persona que lo dibuje en ${url} y vuelve a llamar esta herramienta.`;
  const tips=C.lint(s.doc),list=tips.length?`\nAvisos semánticos que la persona dejó pasar. Menciónalos al terminar, pero no cambies el esqueleto por tu cuenta:\n${[...new Set(tips.map(t=>`- ${t.grave?'Grave':'Leve'}: ${t.text}`))].join('\n')}\n`:'';
  return`Último cambio: ${ago(s.savedAt)}.\n\n${C.exportText(s.doc)}${list}`}
const METHODS={
  initialize:p=>({protocolVersion:VERSIONS.includes(p?.protocolVersion)?p.protocolVersion:VERSIONS[0],capabilities:{tools:{}},serverInfo:{name:'sweetpi',version:'0.1.0'},instructions:`La persona dibuja el esqueleto de sus páginas en ${url}. Usa get_layout para leerlo.`}),
  ping:()=>({}),'tools/list':()=>({tools:[TOOL]}),
  'tools/call':p=>{if(p?.name!==TOOL.name)throw{code:-32602,message:'Herramienta desconocida: '+p?.name};
    try{return{content:[{type:'text',text:layout()}]}}catch(e){return{isError:true,content:[{type:'text',text:'No se pudo leer el layout: '+e.message}]}}}};
const send=m=>process.stdout.write(JSON.stringify({jsonrpc:'2.0',...m})+'\n');
function receive(line){let m;try{m=JSON.parse(line)}catch{return send({id:null,error:{code:-32700,message:'JSON inválido'}})}
  if(!m||typeof m!=='object'||m.id===undefined||!m.method)return;const f=Object.hasOwn(METHODS,m.method)&&METHODS[m.method];
  if(!f)return send({id:m.id,error:{code:-32601,message:'Método no disponible: '+m.method}});
  try{send({id:m.id,result:f(m.params)})}catch(e){send({id:m.id,error:{code:e.code||-32603,message:e.message}})}}
require('readline').createInterface({input:process.stdin}).on('line',l=>l.trim()&&receive(l)).on('close',()=>process.exit(0));
// Si otro agente ya tiene SweetPI abierto en el puerto, se comparte el mismo layout y se reintenta por si se cierra.
(function serve(){start(port,err=>{if(err){if(err.code==='EADDRINUSE')setTimeout(serve,5000).unref();else console.error('SweetPI:',err.message)}})})();
