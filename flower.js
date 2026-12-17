const $=id=>document.getElementById(id),sky=$('sky'),canvas=$('bloom'),ctx=canvas.getContext('2d')
const TAU=2*Math.PI, {sin,cos,pow,sqrt}=Math,reduce=matchMedia('(prefers-reduced-motion:reduce)').matches
let W,H,D,R,CY,zoom=1,turn=0,tilt=.32,space=false,mode='cover',since=0,last=0,phase=0,hold=false,hover=-1,spotlights=[]
const dots=[],colors=['#9d3157','#c34a75','#f16688','#fb96a4','#ffc8bf','#fff1cb','#ffd486']
const stars=Array.from({length:850},()=>[rnd(),rnd(),rnd()])
// Curved petal surfaces, sampled both along the rim and across the folds.
for(const [ring,n,size,count,offset] of [[0,9,1,7200,.22],[1,8,.79,5400,.58],[2,7,.57,3850,.01],[3,6,.395,2300,.37],[4,5,.24,950,.77],[5,1,.12,300,0]]){
 for(let i=0;i<count;i++){
  let k=i%n,u=rnd()*2-1,v=rnd(),rim=v<.155
  let t=rim?1-rnd()**3*.04:.065+.935*sqrt(rnd())
  let ang=(k+offset)*TAU/n+.18*t+.25*ring+.13*sin(k*18)
  let radial=size*(t*(1-.21*u*u-.052*cos(u*7)*t**4)+.03*sin(3*k)*t)
  let width=size*u*(.47+ring*.042)*pow(sin(t*2.34),.84)*sqrt(t)
  let height=.34*ring/5+size*(.28*u*u*t+.19*sin(t*4)-.12*t+.055*sin(k*5+u*4)*t*t)
  let col=Math.min(5,Math.max(0,Math.floor((rim?3.6:1.55*t+1.15*u*u)+rnd()*1.7)))
  if(ring===5){ang=TAU*rnd();radial=.115*sqrt(rnd());width=0;col=6;height=.45+rnd()*.1}
  dots.push({x:radial*cos(ang)-width*sin(ang),y:radial*sin(ang)+width*cos(ang),z:height,col,
    size:(rim?.94:.58)+rnd()*.76,ax:rnd()*3-1.5,ay:rnd()*2.8-1.4,sx:0,sy:0})
 }
}
function fit(){
 W=innerWidth;H=innerHeight;D=Math.min(2,devicePixelRatio||1)
 for(const c of [sky,canvas]){c.width=W*D;c.height=H*D;c.getContext('2d').scale(D,D)}
 const g=sky.getContext('2d')
 for(let [a,b,s] of stars){
  const x=a*W,y=b*H
  g.fillStyle=s>.93?'#ffdbad':'#ffe0da';g.globalAlpha=.1+.67*s*s
  g.fillRect(x,y,.4+s,.4+s)
  if(s>.979){g.fillRect(x-4,y,9,.6);g.fillRect(x,y-4,.7,9)}
 }
}
fit();addEventListener('resize',fit)
const visibleWishes=Array.from({length:16},(_,k)=>entries.filter(p=>p.code==='en'&&p.wish===k))
const petalLabels=[]
function render(now){
 requestAnimationFrame(render)
 if(now-last<32||mode==='story'||$('panel').open)return
 let dt=Math.min(50,now-last);last=now
 if(!hold&&!reduce&&hover<0)phase+=dt*.001
 const garden=mode==='garden'
 let appear=garden&&!reduce?Math.min(1,(now-since)/2000):1
 const blend=space?1:(1-appear)**3
 CY=H*(garden?.46:.518)
 R=Math.min(W*(garden?.436:.45),H*(garden?.256:.277))*(1+.014*sin(phase*1.6))*zoom
 const a=turn+phase*.067,b=tilt+.075*sin(phase*.67),ca=cos(a),sa=sin(a),cb=cos(b),sb=sin(b)
 const mid=W/2
 ctx.clearRect(0,0,W,H)
 if(!space){
  ctx.strokeStyle='#e8b67f36';ctx.lineWidth=.7
  for(let f of [1.06,1.095]){
   ctx.beginPath();ctx.arc(mid,CY,R*f,0,TAU);ctx.stroke()
  }
  for(let k=0;k<12;k++){
   const an=k*TAU/12+phase*.04,x=mid+R*1.095*cos(an),y=CY+R*1.095*sin(an)
   ctx.fillStyle='#ffd8a8';ctx.fillRect(x-1,y-1,2,2)
   if(k%3===0){ctx.fillRect(x-4,y,8,.8);ctx.fillRect(x,y-5,.8,10)}
  }
 }
 const scale=Math.max(.65,Math.min(2.6,R/205))
 ctx.globalCompositeOperation='lighter'
 ctx.globalAlpha=space?.76:.69
 for(let i=0;i<dots.length;i++){
  const p=dots[i], x=p.x*ca-p.y*sa,y=p.x*sa+p.y*ca,z=y*sb+p.z*cb
  let m=R/(1.09-z*.21)
  p.sx=mid+(1-blend)*x*m+blend*p.ax*W*.44
  p.sy=CY+(1-blend)*(y*cb-(p.z-.1)*sb)*m+blend*p.ay*H*.37
  if(p.sx<0||p.sx>W||p.sy<0||p.sy>H)continue
  const s=p.size*scale*(space?.62:1)
  ctx.fillStyle=colors[p.col];ctx.fillRect(p.sx,p.sy,s,s*.94)
 }
 ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over'
 spotlights=[]
 if(garden&&appear>.85){
  ctx.textAlign='center'
  // Keep a readable selection attached to the moving surface, even on narrow screens.
  const cycle=Math.floor(phase/6)+Math.round(Math.abs(turn)*2)
  for(let j=0;j<3;j++){
   const k=(cycle*3+j)%16,group=visibleWishes[k]
   const caption=group[0].text.split('.')[0]
   ctx.font='italic '+(W<550?15:18)+'px Georgia'
   const w=Math.min(W-92,ctx.measureText(caption).width+16)
   let label=petalLabels[j],x,y
   if(!label||label.k!==k||label.cycle!==cycle||Math.abs(dots[label.i].sy-(CY+(j-1)*R*.39/zoom))>R*.21/zoom||Math.abs(dots[label.i].sx-mid)>W*.12){
    let dist=Infinity
    for(let m of group){
     let p=dots[m.id],v=Math.abs(p.sx-mid)*.58+Math.abs(p.sy-(CY+(j-1)*R*.39/zoom))
     if(v<dist){dist=v;label={k,cycle,i:m.id}}
    }
    petalLabels[j]=label
   }
   const i=label.i
   x=Math.min(W-42-w/2,Math.max(w/2+6,dots[i].sx));y=CY+(j-1)*R*.39/zoom
   if(space)y=CY+(j-1)*H*.14
   spotlights.push({x,y,w,i})
   ctx.save();ctx.translate(x,y);ctx.scale(w/2+20,23)
   const bg=ctx.createRadialGradient(0,0,0,0,0,1)
   bg.addColorStop(0,'#1a0817ee');bg.addColorStop(.68,'#1a0817ab');bg.addColorStop(1,'#1a081700')
   ctx.fillStyle=bg;ctx.fillRect(-1,-1,2,2);ctx.restore()
   ctx.fillStyle='#fff5df';ctx.shadowColor='#1b0210';ctx.shadowBlur=5
   ctx.fillText(caption,x,y+4,w-10);ctx.shadowBlur=0
  }
  for(let i=0;i<dots.length&&spotlights.length<(zoom>1.4?9:5);i+=13){
   const p=dots[i],msg=entries[i],x=p.sx,y=p.sy
   if(zoom<1.25&&!space)break
   if(!msg.source||msg.text.length>25||y<H*.24||y>H*.68||x<72||x>W-80||Math.hypot(x-mid,y-CY)<39)continue
   const w=ctx.measureText(msg.text).width+14
   if(x-w/2<6||x+w/2>W-40||spotlights.some(l=>Math.abs(l.x-x)<(w+l.w)/2+5&&Math.abs(l.y-y)<53))continue
   spotlights.push({x,y,w,i})
   ctx.shadowColor='#160511';ctx.shadowBlur=6;ctx.fillStyle='#fff5de'
   for(let j=0;j<3;j++)ctx.fillText(msg.text,x,y+4)
   ctx.shadowBlur=0
  }
 }
 if(hover>=0&&garden){
  let p=dots[hover];ctx.strokeStyle='#fff4d6';ctx.beginPath();ctx.arc(p.sx,p.sy,7,0,TAU);ctx.stroke()
 }
}
requestAnimationFrame(render)
const fingers=new Map()
let origin,moved,gap
function pick(x,y){
 for(let l of spotlights)if(Math.abs(l.x-x)<l.w/2&&Math.abs(l.y-y)<13)return l.i
 let chosen=-1,best=24**2
 for(let i=0;i<dots.length;i++){
  let p=dots[i],d=(p.sx-x)**2+(p.sy-y)**2
  if(d<best){chosen=i;best=d}
 }
 return chosen
}
const distance=()=>{let [a,b]=fingers.values();return Math.hypot(a.x-b.x,a.y-b.y)}
function magnify(f){zoom=Math.min(6,Math.max(.65,zoom*f));hover=-1}
canvas.onpointerdown=e=>{
 canvas.setPointerCapture(e.pointerId);fingers.set(e.pointerId,e);hold=true;hover=-1
 if(fingers.size===1){origin=e;moved=false}else{gap=distance();moved=true}
}
canvas.onpointermove=e=>{
 const old=fingers.get(e.pointerId)
 if(!old){if(e.pointerType==='mouse')hover=pick(e.x,e.y);return}
 fingers.set(e.pointerId,e)
 if(fingers.size>1){const d=distance();if(gap)magnify(d/gap);gap=d;return}
 if(Math.hypot(e.x-origin.x,e.y-origin.y)>6)moved=true
 if(moved){turn+=(e.x-old.x)*.008;tilt=Math.min(1.32,Math.max(-1.32,tilt+(e.y-old.y)*.008))}
}
canvas.onpointerleave=()=>hover=-1
canvas.onpointerup=canvas.onpointercancel=e=>{
 fingers.delete(e.pointerId);hold=!!fingers.size;hover=-1
 if(!moved&&!hold&&e.type==='pointerup'){
  if(!space&&Math.hypot(e.x-W/2,e.y-CY)<18&&!spotlights.some(l=>Math.abs(l.x-e.x)<l.w/2&&Math.abs(l.y-e.y)<13))return show('note')
  let i=pick(e.x,e.y);if(i>=0)openEntry(i)
 }
}
canvas.onwheel=e=>{e.preventDefault();magnify(Math.exp(-e.deltaY*.0015))}
$('plus').onclick=()=>magnify(1.3);$('minus').onclick=()=>magnify(1/1.3)
$('space').onclick=()=>{$('space').setAttribute('aria-pressed',space=!space);$('hint').textContent=space?'Tap a star · ✧ returns to the flower':'Tap a petal · Drag to turn · Pinch to zoom'}
