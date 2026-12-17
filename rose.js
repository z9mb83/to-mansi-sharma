// Hooks used by the original Three.js rose. Each instance carries three line IDs.
// Shared lines keep the entire multilingual atlas within one 4096px texture.
function makeRose(){
 const tex=document.createElement('canvas')
 tex.width=4096;tex.height=4096
 const g=tex.getContext('2d'),slots=new Map()
 g.fillStyle='white';g.textBaseline='middle';g.textAlign='center'
 function tile(text){
  if(slots.has(text))return slots.get(text)
  let n=slots.size
  if(n>=12*93)throw Error('Too many lines in atlas')
  slots.set(text,n)
  g.direction=/[\u0590-\u08ff]/.test(text)?'rtl':'ltr'
  g.font='bold 30px "Nirmala UI","Noto Sans",Georgia,serif'
  g.fillText(text,n%12*340+170,Math.floor(n/12)*44+22,329)
  return n
 }
 const labels=window.wishes.entries.map(p=>{
  let lines=[p.text]
  if(!p.source){
   const [wish,feeling]=p.text.split(p.code==='hi'?'। ':'. ')
   const cut=feeling.indexOf(', ')
   lines=[wish+(p.code==='hi'?'।':'.'),...(cut<0?[feeling]:[feeling.slice(0,cut+1),feeling.slice(cut+2)])]
  }
  const ids=lines.map(tile)
  return [ids[0],ids[1]??0,ids[2]??0,ids.length]
 })
 const texture=new Q0(tex);texture.anisotropy=4;texture.needsUpdate=true
 const flower=kH([{aspect:5,lang:'mixed',uv:[0,0,0,0]}],{density:2})
 const total=flower.count
 if(total<labels.length)throw Error('Insufficient rose surfaces')
 for(const [key,array] of Object.entries(flower.attributes)){
  const width=array.length/total
  const result=new Float32Array(labels.length*width)
  for(let i=0;i<labels.length;i++){
   const offset=Math.floor((i+.5)*total/labels.length)*width
   result.set(key==='iUV'?labels[i]:array.subarray(offset,offset+width),i*width)
  }
  flower.attributes[key]=result
 }
 flower.count=labels.length
 return {atlas:{texture,canvas:tex},flower}
}
// Render a small region with the very same animation shader and a unique
// colour per phrase. This works on the moving bud and folded backs of petals.
function usePicking(geometry,material){
 const {gl,camera}=qi()
 xe.useEffect(()=>{
  const canvas=gl.domElement,scene=new Rn(geometry,material)
  const side=19,target=new an(side,side),pixels=new Uint8Array(side*side*4)
  const shader=new wn({
    vertexShader:_G.replace('void main() {','flat out int wishID; void main() { wishID=gl_InstanceID+1;'),
    fragmentShader:y3+'flat in int wishID; void main(){ if(vVis<0.08 || texture2D(uMap,atlasUv()).a<0.045)discard; gl_FragColor=vec4(float(wishID%256)/255.,float(wishID/256)/255.,0.,1.);}',
    uniforms:material.uniforms,side:xi
  })
  scene.frustumCulled=false;scene.material=shader
  let start=null
  function down(e){start=e.isPrimary?[e.clientX,e.clientY]:null}
  function move(e){if(start&&Math.hypot(e.clientX-start[0],e.clientY-start[1])>7)start=null}
  function up(e){
   move(e)
   const tap=!!start
   start=null
   if(!tap){if(window.wishes.controls)window.wishes.inspect();return}
   select(e,true)
  }
  function select(e,tap){
   const rect=canvas.getBoundingClientRect(),cam=camera.clone()
   const w=canvas.width,h=canvas.height,px=(e.clientX-rect.left)*w/rect.width,py=(e.clientY-rect.top)*h/rect.height
   cam.setViewOffset(w,h,Math.round(px)-9,Math.round(py)-9,side,side)
   const old=gl.getRenderTarget(),clear=gl.getClearColor(new Fe()),alpha=gl.getClearAlpha()
   try{
    gl.setRenderTarget(target);gl.setClearColor(0,0);gl.clear();gl.render(scene,cam)
    gl.readRenderTargetPixels(target,0,0,side,side,pixels)
   }finally{gl.setRenderTarget(old);gl.setClearColor(clear,alpha)}
   let best=Infinity,found=0
   for(let i=0;i<side*side;i++){
    const id=pixels[4*i]+256*pixels[4*i+1],d=(i%side-9)**2+(Math.floor(i/side)-9)**2
    if(id&&id<=20000&&d<best){found=id;best=d}
   }
   if(found){
    if(tap)window.wishes.open(found-1)
    else window.wishes.preview(found-1)
   }
  }
  window.wishes.inspect=()=>{
   const rect=canvas.getBoundingClientRect()
   select({clientX:rect.left+rect.width/2,clientY:rect.top+rect.height/2},false)
  }
  let wheelTimer
  function wheel(){clearTimeout(wheelTimer);wheelTimer=setTimeout(()=>window.wishes.inspect?.(),240)}
  canvas.addEventListener('wheel',wheel,{passive:true})
  canvas.addEventListener('pointerdown',down)
  canvas.addEventListener('pointermove',move)
  canvas.addEventListener('pointerup',up)
  return ()=>{clearTimeout(wheelTimer);window.wishes.inspect=null;canvas.removeEventListener('wheel',wheel);canvas.removeEventListener('pointerdown',down);canvas.removeEventListener('pointermove',move);canvas.removeEventListener('pointerup',up);target.dispose();shader.dispose()}
 },[gl,camera,geometry,material])
}
