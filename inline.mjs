import fs from 'node:fs'
const read = path => fs.readFileSync('dist/'+path,'utf8')
const page = read('index.html').replace('<meta charset="utf-8">','').replace('<html lang="it">','<html lang="it"><meta charset="utf-8">')
  .replace(/<link [^>]*href="\.\/([^"]+\.css)"[^>]*>/, (_,path)=>'<style>'+read(path)+'</style>')
  .replace(/<script [^>]*src="\.\/([^"]+\.js)"[^>]*><\/script>/, (_,path)=>
    '<script type="module">'+read(path).replace(/<\/script/gi,'<\\/script')+'</script>')
if (page.includes('./assets/')) throw Error('Risorse esterne')
fs.writeFileSync('dist/ChordsViewer.html',page)
const license = fs.readFileSync('node_modules/chordsheetjs/LICENSE','utf8')
fs.appendFileSync('dist/ChordsViewer.html','\n<!-- ChordSheetJS 18.0.0 · Martijn Versluis · GPL-2.0-only\n'+license+'\n-->')
