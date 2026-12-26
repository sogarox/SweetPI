const port=+process.env.PORT||4173;
require('../server.js').start(port,err=>{if(err){console.error(err.message);process.exit(1)}console.log(`SweetPI en http://localhost:${port}`)});
