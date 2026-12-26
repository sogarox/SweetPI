// Servidor estático para desarrollo. Solo escucha en este equipo.
const http=require('http'),fs=require('fs'),path=require('path');
const root=path.resolve(__dirname,'..'),port=+process.env.PORT||4173;
const types={'.html':'text/html','.css':'text/css','.js':'text/javascript','.md':'text/plain'};
http.createServer((req,res)=>{
  let file;try{file=path.join(root,decodeURIComponent(req.url.split('?')[0]))}catch{res.writeHead(400);return res.end()}
  if(req.url.split('?')[0].endsWith('/'))file=path.join(file,'index.html');
  const rel=path.relative(root,file),type=types[path.extname(file)];
  if(!type||rel.split(path.sep).some(p=>p.startsWith('.'))||path.isAbsolute(rel)){res.writeHead(404);return res.end('No existe')}
  fs.readFile(file,(err,data)=>{if(err){res.writeHead(404);return res.end('No existe')}
    res.writeHead(200,{'Content-Type':type+'; charset=utf-8','Cache-Control':'no-store'});res.end(data)});
}).listen(port,'localhost',()=>console.log(`SweetPI en http://localhost:${port}`));
