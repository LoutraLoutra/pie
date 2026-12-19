// Reads prototype/index.html (or $HTML) and inlines the game's own scripts
// (<script src="js/...">), so jsdom runs them in order, synchronously, like a browser.
// home-scene.js stays external, as before.
const fs=require('fs'),path=require('path');
module.exports=function loadPage(file){
  file=file||process.env.HTML||path.join(__dirname,'..','prototype','index.html');
  const dir=path.dirname(file);
  return fs.readFileSync(file,'utf8').replace(/<script src="(js\/[^"]+)"><\/script>/g,(_,src)=>
    '<script>'+fs.readFileSync(path.join(dir,src),'utf8').replace(/<\/script/gi,'<\\/script')+'</script>');
};
