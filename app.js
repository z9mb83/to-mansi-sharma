const $=id=>document.getElementById(id)
const panel=$('panel')
let saved=new Set(),current=0,subset=entries,page=0,onlySaved=false,onlyWeb=false,fromList=false
try{saved=new Set(JSON.parse(localStorage.getItem('mansi-wishes-v1')||'[]'))}catch{}
function stopVoice(){window.speechSynthesis?.cancel()}
function show(id){
 stopVoice()
 for(const k of ['card','library','note'])$(k).hidden=k!==id
 if(window.wishes.controls)window.wishes.controls.autoRotate=false; if(!panel.open)panel.showModal()
 panel.scrollTop=0
}
$('close').onclick=()=>panel.close()
panel.onclose=()=>{stopVoice();if(window.wishes.controls)window.wishes.controls.autoRotate=true}
panel.onclick=e=>{if(e.target===panel){let b=panel.getBoundingClientRect();if(e.x<b.left||e.x>b.right||e.y<b.top||e.y>b.bottom)panel.close()}}
function link(url,title){
 const a=document.createElement('a');a.href=url;a.target='_blank';a.rel='noopener noreferrer';a.textContent=title;return a
}
function favLabel(){$('fav').textContent=saved.has(current)?'♥ Saved':'♡ Save'}
function openEntry(i,listed=false){
 current=i;fromList=listed
 const p=entries[i],s=p.source
 $('count').textContent='✧  '+String(i+1).padStart(5,'0')+' / 20000'
 $('phrase').textContent=p.text;$('phrase').lang=p.code
 $('lang').textContent=p.language
 $('meaning').textContent=p.code==='en'?'Written in English':p.en
 $('source').textContent='Original variation'
 if(s){
  const path='https://tatoeba.org/en/sentences/show/'
  $('source').replaceChildren('Tatoeba · ',link(path+s.id,s.owner),' / ',link(path+s.from,s.author),' · ',link('https://creativecommons.org/licenses/by/2.0/fr/','CC BY 2.0 FR'))
 }
 $('feedback').textContent=''
 $('back').textContent=listed?'Back to results':'Browse all'
 favLabel();show('card')
}
$('fav').onclick=()=>{
 if(saved.has(current))saved.delete(current);else saved.add(current)
 favLabel()
 try{localStorage.setItem('mansi-wishes-v1',JSON.stringify([...saved]))}catch{$('feedback').textContent='Saved for this visit only.'}
}
$('listen').onclick=()=>{
 stopVoice()
 let p=entries[current],tag=Intl.getCanonicalLocales(p.code)[0].split('-')[0]
 let voice=window.speechSynthesis?.getVoices().find(v=>v.lang.toLowerCase().split(/[-_]/)[0]===tag)
 if(!voice){$('feedback').textContent='No '+p.language+' voice installed on this device.';return}
 let u=new SpeechSynthesisUtterance(p.text);u.voice=voice;u.lang=voice.lang;u.rate=.87
 u.onerror=()=>{$('feedback').textContent='Playback unavailable.'}
 speechSynthesis.speak(u)
}
$('image').onclick=()=>{
 let c=document.createElement('canvas');c.width=1080;c.height=1920
 let g=c.getContext('2d'),p=entries[current]
 g.fillStyle='#170b1b';g.fillRect(0,0,1080,1920)
 for(let i=0;i<600;i++){g.fillStyle='#e5b69d';g.fillRect(Math.random()*1080,Math.random()*1900,2,2)}
 g.fillStyle='#ffd2aa';g.font='italic 80px Georgia';g.textAlign='center';g.fillText('I Will Miss You',540,430)
 g.fillStyle='#ffacc7';g.font='italic 92px Georgia';g.fillText('Mansi Sharma',540,565)
 g.font='italic 53px Georgia'
  const lines=[];let l=''
 for(let word of p.text.split(' ')){
  if(l&&g.measureText(l+' '+word).width>920){lines.push(l);l=''}
  l+=(l?' ':'')+word
 }
 lines.push(l);lines.forEach((t,i)=>g.fillText(t,540,900+i*72,930))
 g.font='32px Georgia';g.fillText('For Mansi Sharma  ✧  '+p.language,540,1790)
 let a=document.createElement('a');a.download='wish-'+(current+1)+'.png';a.href=c.toDataURL();a.click()
}
function move(d){
 const arr=fromList?subset:entries
 let ix=(arr.indexOf(entries[current])+d+arr.length)%arr.length
 if(fromList)page=Math.floor(ix/18)
 openEntry(arr[ix].id,fromList)
}
$('prev').onclick=()=>move(-1);$('next').onclick=()=>move(1)
function library(reset=false){
 if(reset)page=0
 show('library')
 const q=$('query').value.trim().toLowerCase()
 const exact=Object.values(codes).some(name=>name.toLowerCase()===q)
 subset=entries.filter(p=>(!onlySaved||saved.has(p.id))&&(!onlyWeb||p.source)&&(exact?p.language.toLowerCase()===q:(!q||p.id+1===Number(q)||[p.language,p.text,p.en].some(t=>t.toLowerCase().includes(q)))))
 page=Math.min(page,Math.max(0,Math.ceil(subset.length/18)-1))
 $('results').textContent=subset.length?(page*18+1)+'–'+Math.min(subset.length,page*18+18)+' of '+subset.length.toLocaleString('en-US'):'No matches. Try another language or clear filters.'
 $('list').replaceChildren()
 for(let p of subset.slice(page*18,page*18+18)){
  let el=document.createElement('button'),label=document.createElement('small')
  label.textContent=p.language+' · '+(p.id+1)+(saved.has(p.id)?' ♥':'')
  el.append(label,p.text);el.onclick=()=>openEntry(p.id,true);$('list').append(el)
 }
 $('older').disabled=!page;$('more').disabled=(page+1)*18>=subset.length
}
$('query').oninput=()=>library(true)
$('saved').onclick=()=>{$('saved').setAttribute('aria-pressed',onlySaved=!onlySaved);library(true)}
$('web').onclick=()=>{$('web').setAttribute('aria-pressed',onlyWeb=!onlyWeb);library(true)}
$('older').onclick=()=>{page--;library()};$('more').onclick=()=>{page++;library()}
$('browse').onclick=()=>library()
$('back').onclick=()=>library()
$('random').onclick=()=>openEntry(Math.floor(Math.random()*entries.length))
$('letter').onclick=()=>show('note')
const focusLine=document.createElement('button')
focusLine.id='focusLine';focusLine.hidden=true;focusLine.dir='auto'
document.body.append(focusLine)
function hidePreview(){focusLine.hidden=true;document.body.classList.remove('reading')}
window.wishes={
 entries,open:openEntry,paused:false,
 reset(){hidePreview();$('tools').hidden=$('guide').hidden=true},
 preview(i){
  if($('tools').hidden||panel.open)return
  document.body.classList.add('reading')
  focusLine.hidden=false
  focusLine.textContent=entries[i].text
  focusLine.onclick=()=>openEntry(i)
 },
 stage(r,done){
  $('jump').hidden=r==='start'||done
  $('jump').textContent=r==='flower'||r==='scatter'?'Explore now →':'Skip to rose →'
  $('tools').hidden=$('guide').hidden=!done
 }
}
$('jump').onclick=()=>{
 const w=window.wishes
 if(w.timeline)w.timeline.progress(1)
 else w.jump?.()
}
function frame(close){
 const controls=window.wishes.controls
 if(!controls)return
 const dist=close?5.3:21/Math.min(1,innerWidth/innerHeight*.95)
 controls.target.set(0,close?6:2.1,0)
 controls.object.position.copy(controls.target)
 controls.object.position.x+=dist*.25
 controls.object.position.y+=dist*(close?.78:.1)
 controls.object.position.z+=dist*(close?.58:.96)
 controls.update()
 if(close)setTimeout(()=>window.wishes.inspect?.(),150)
 else hidePreview()
}
$('zoom').onclick=()=>frame(true)
$('reset').onclick=()=>frame(false)

