const panel=$('panel')
let saved=new Set(),current=0,subset=entries,page=0,onlySaved=false,onlyWeb=false,fromList=false
try{saved=new Set(JSON.parse(localStorage.getItem('mansi-wishes-v1')||'[]'))}catch{}
function stopVoice(){window.speechSynthesis?.cancel()}
function show(id){
 stopVoice()
 for(const k of ['card','library','note'])$(k).hidden=k!==id
 if(!panel.open)panel.showModal()
 panel.scrollTop=0
}
$('close').onclick=()=>panel.close()
panel.onclose=()=>{stopVoice();hover=-1}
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
 g.drawImage(sky,0,0,1080,1920)
 g.save();g.translate(540,635)
 for(let d of dots){g.fillStyle=colors[d.col];g.fillRect(d.x*456,d.y*456,3,3)}
 g.restore();g.fillStyle='#ffe5c2';g.textAlign='center';g.font='italic 53px Georgia'
 const lines=[];let l=''
 for(let word of p.text.split(' ')){
  if(l&&g.measureText(l+' '+word).width>920){lines.push(l);l=''}
  l+=(l?' ':'')+word
 }
 lines.push(l);lines.forEach((t,i)=>g.fillText(t,540,1270+i*72,930))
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
let ac,mute=false,beat=0,timer
function play(){
 if(mute||!window.AudioContext)return
 ac??=new AudioContext();ac.resume()
 if(timer)return
 const notes=[50,57,62,66,69,66,64,57,47,54,59,62,66,69,66,62,43,50,59,62,69,66,62,59,45,52,57,61,64,71,69,64]
 function note(){
  if(document.hidden||mute)return
  const t=ac.currentTime,f=440*2**((notes[beat++%notes.length]-69)/12)
  for(const [mul,amp] of [[1,.048],[2.002,.009],[3.01,.003]]){
   let o=ac.createOscillator(),g=ac.createGain()
   o.frequency.value=f*mul;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(amp,t+.045);g.gain.exponentialRampToValueAtTime(.00002,t+3.9)
   o.connect(g).connect(ac.destination);o.start(t);o.stop(t+4)
  }
 }
 note();timer=setInterval(note,510)
}
$('sound').onclick=()=>{mute=!mute;$('sound').textContent=mute?'♫  Music off':'♫  Music on';if(mute)ac?.suspend();else play()}
let timers=[]
function change(name){
 document.body.dataset.mode=mode=name
 for(const id of ['cover','story','garden'])$(id).hidden=name!==id
}
function clearStory(){timers.forEach(clearTimeout);timers=[]}
function garden(){clearStory();since=performance.now();change('garden')}
function begin(){
 play();clearStory();change('story');ctx.clearRect(0,0,W,H)
 zoom=1;turn=0;tilt=.32;hover=-1;if(space)$('space').click()
 const scenes=[
 [0,'Thank you for watching <i>Doomsday</i> with me.'],
 [3700,'I want to watch the next one with you. <i>And the one after that.</i>'],
 [8800,'I want to share a train window with you somewhere neither of us has been.'],
 [13600,'And a cup of tea on a Sunday with nowhere to be.'],
 [17500,'There are so many little things I still want to do <i>with you.</i>'],
 [22200,'I Will Miss You,<br><i>Mansi Sharma.</i>']]
 $('line').replaceChildren()
 scenes.forEach(([ms,html],i)=>timers.push(setTimeout(()=>{
  $('line').innerHTML=html
  $('line').animate([{opacity:0,transform:'translateY(8px)'},{opacity:1,transform:'none',offset:.16},{opacity:1,offset:.84},{opacity:0}],{duration:reduce?1:(scenes[i+1]?.[0]||26900)-ms,fill:reduce?'none':'forwards'})
 },ms)))
 timers.push(setTimeout(garden,26900))
}
$('begin').onclick=$('replay').onclick=begin;$('skip').onclick=garden
document.addEventListener('keydown',e=>{if(!panel.open&&e.key.toLowerCase()==='r')begin()})
