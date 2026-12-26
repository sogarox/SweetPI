// Sirve SweetPI en este equipo y guarda el último layout para que el MCP lo lea.
const http=require('http'),fs=require('fs'),path=require('path'),os=require('os'),C=require('./core.js');
const root=__dirname,home=process.env.SWEETPI_HOME||path.join(os.homedir(),'.sweetpi'),file=path.join(home,'layout.json');
const types={'.html':'text/html','.css':'text/css','.js':'text/javascript','.md':'text/plain'},TAGS=new Set([...C.BANK,...C.ALT]);

// Solo pasan los campos conocidos: lo que se guarda aquí lo va a leer un agente.
function clean(d){const num=v=>Number.isFinite(v),size=v=>num(v)&&v>0&&v<=100000,text=v=>typeof v==='string'?v.slice(0,5000):'';
  if(!d||!size(d.w)||!size(d.h)||!Array.isArray(d.nodes)||d.nodes.length>2000)return null;const nodes=[];
  for(const n of d.nodes){if(!n||!num(n.id)||!TAGS.has(n.tag)||![n.x,n.y].every(num)||!size(n.w)||!size(n.h))return null;
    const m={id:n.id,tag:n.tag,x:n.x,y:n.y,w:n.w,h:n.h,note:text(n.note)};if(n.text)m.text=text(n.text);if(n.guide)m.guide=true;if(n.tag==='h')m.level=[1,2,3,4,5,6].includes(n.level)?n.level:2;nodes.push(m)}
  return{w:d.w,h:d.h,nodes}}
function store(doc){fs.mkdirSync(home,{recursive:true});const tmp=file+'.'+process.pid;fs.writeFileSync(tmp,JSON.stringify({savedAt:new Date().toISOString(),doc}));fs.renameSync(tmp,file)}
function read(){try{const s=JSON.parse(fs.readFileSync(file,'utf8')),doc=clean(s.doc);return doc&&{savedAt:s.savedAt,doc}}catch{return null}}

function handle(port){const hosts=[`localhost:${port}`,`127.0.0.1:${port}`];return(req,res)=>{
  const end=(code,body='',type='text/plain')=>{res.writeHead(code,{'Content-Type':type+'; charset=utf-8','Cache-Control':'no-store'});res.end(body)};
  if(!hosts.includes(req.headers.host))return end(403);
  let url;try{url=decodeURIComponent(req.url.split('?')[0])}catch{return end(400)}
  if(url==='/layout'){
    // Solo la propia página puede escribir. Otra web abierta en el navegador no.
    if(req.method!=='POST')return end(405);if(req.headers.origin!=='http://'+req.headers.host||!/^application\/json/.test(req.headers['content-type']||''))return end(403);
    const parts=[];let size=0;req.on('data',c=>{size+=c.length;if(size>2e6){end(413);req.destroy()}else parts.push(c)});
    return req.on('end',()=>{if(size>2e6)return;try{const doc=clean(JSON.parse(Buffer.concat(parts)));if(!doc)return end(400);store(doc);end(204)}catch(e){end(e instanceof SyntaxError?400:500)}})}
  if(req.method!=='GET')return end(405);
  const f=path.join(root,url.endsWith('/')?url+'index.html':url),rel=path.relative(root,f),type=types[path.extname(f)];
  if(!type||path.isAbsolute(rel)||rel.split(path.sep).some(p=>p.startsWith('.')))return end(404,'No existe');
  fs.readFile(f,(err,data)=>err?end(404,'No existe'):end(200,data,type))}}
function start(port,done){const s=http.createServer(handle(port));s.once('error',done);s.listen(port,'localhost',()=>done(null,s))}
module.exports={start,read,clean,file};
