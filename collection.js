const entries = [], {rows,codes,blocks}=corpus
let seed=53721
function rnd(){seed=seed*16807%2147483647;return seed/2147483647}
function shuffle(a){
 for(let i=a.length-1;i>0;i--){let j=Math.floor(rnd()*(i+1));[a[i],a[j]]=[a[j],a[i]]}
 return a
}
for(let [code,text,en,id,owner,from,author] of rows)
 entries.push({text,en,code,language:codes[code],source:{id,owner,from,author}})
const variations=[]
function line(lang,i,j,k){
 const [a,b,c,w]=blocks[lang],stop=lang==='hi'?'। ':'. '
 const wish=lang==='de'?'Ich möchte '+w[k].slice('möchte ich '.length):w[k][0].toUpperCase()+w[k].slice(1)
 return wish+stop+(i===0?c[j%10]:a[i]+', '+b[j]+stop.trim())
}
for(let code in blocks)for(let i=0;i<16;i++)for(let j=0;j<(i===0?10:blocks[code][1].length);j++)for(let k=0;k<16;k++){
 if([13,14,15].includes(j)&&i!==0)continue
 variations.push({code,language:codes[code],text:line(code,i,j,k),en:line('en',i,j,k),wish:k})
}
entries.push(...shuffle(variations).slice(0,20000-entries.length))
shuffle(entries)
entries.forEach((p,i)=>p.id=i)
