const fs=require('fs'),read=f=>fs.readFileSync(f,'utf8').trim()
const rows=JSON.parse(read('translations.json'))
const codes={tmw:'Temuan',ber:'Berber',hoc:'Ho',nst:'Tangsa',gos:'Gronings',cbk:'Chavacano',cmn:'Mandarin Chinese',tgl:'Tagalog',kzj:'Central Dusun'}
const names=new Intl.DisplayNames('en',{type:'language'})
let blocks={}
for(let f of ['words.txt','more.txt']){
 let lines=read(f).split(/\r?\n/)
 while(lines.length){
  let lang=lines.shift(),bank=lines.splice(0,3).map(l=>l.split('|'))
  if(bank.map(a=>a.length).join()!= '16,16,10') throw Error(lang)
  blocks[lang]=bank
 }
}
for (let row of read('feelings.txt').split(/\r?\n/)){
 let [code,...extra]=row.split('|')
 if(extra.length!==14)throw Error(code)
 blocks[code][1].push(...extra)
}
for(let row of read('wishes.txt').split(/\r?\n/)){
 let [code,...wishes]=row.split('|')
 if(wishes.length!==16) throw Error(code)
 blocks[code][3]=wishes
}
for(let r of rows)codes[r[0]]??=names.of(r[0])
for(let k in blocks)codes[k]=names.of(k)
const packed='const corpus='+JSON.stringify({rows,codes,blocks}).replaceAll('<','\\u003c')+';\n'+read('collection.js')
let phrases=Function(packed+'\nreturn entries')()
if(phrases.length!==20000||new Set(phrases.map(x=>x.text.normalize('NFC'))).size!==20000||phrases.some(x=>!x.en||!x.language))throw Error('Invalid phrase bank')
console.log(phrases.length,new Set(phrases.map(x=>x.language)).size,rows.length)
fs.writeFileSync('index.html',read('page.html.in').replace('/*ROSE*/',()=>read('rose.js')).replace('/*STYLE*/',()=>read('styles.css')).replace('/*SCRIPT*/',()=>packed+'\n'+''+'\n'+read('app.js')))
fs.writeFileSync('.nojekyll','')
