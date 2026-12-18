(()=>{function flow(foregroundMode){
const root=document.documentElement
const canvas=document.createElement('canvas')
canvas.className=foregroundMode?'roommi-wavefront':'roommi-flow'
canvas.style.cssText='position:absolute;inset:0;width:100%;height:100%;pointer-events:none;color:var(--work-accent)'
if(foregroundMode)canvas.style.cssText+=';position:fixed;z-index:1'
const gl=canvas.getContext('webgl2',{alpha:true,premultipliedAlpha:true,antialias:false})
if(!gl)return
let seed=134,bytes=Uint8Array.from({length:65536},()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)>>>24))
gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());gl.texImage2D(gl.TEXTURE_2D,0,gl.R8,256,256,0,gl.RED,gl.UNSIGNED_BYTE,bytes)
gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR)
const stars=gl.createProgram()
function compile(type,src){
 const s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s)
 if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s))
 gl.attachShader(stars,s)
}
// Evaluate the same Roommi lighting field at every moving point.
const field="#version 300 es\nprecision highp float;\nuniform sampler2D tex;\nuniform vec2 res,mouse;\nuniform float t,k;\nuniform float front; uniform vec3 accent,drift; uniform vec4 route,boxes[6];\nfloat noise(vec2 p){\n vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f);\n return texture(tex,(i+f+.5)/256.).r-.5;\n}\nfloat fb(vec2 p){\n float v=0.,a=.64;\n for(int i=0;i<3;i++){v+=a*noise(p);p=mat2(1.73,1.12,-1.12,1.73)*p+11.9;a*=.51;}\n return v;\n}\nfloat bell(float d){return exp(-d*d);}\nvec3 room(vec2 uv){\n float asp=res.x/res.y;\n vec2 p=(uv-.5)*vec2(asp,1.);\n float u=uv.x,v=uv.y;\n float h=t*6.2831853/20.;\n vec2 orbit=vec2(cos(h),sin(h));\n vec2 q=p+mouse*.024+orbit*.045;\n float edge=.72+.28*bell(length(p)*1.75);\n vec3 wax=vec3(0.),air=vec3(0.);if(k<1.){float sun=.28*sin(h+.7)+mouse.x*.11;\n float horizon=.304+.018*cos(h)+mouse.y*.02;\n float d=horizon-v;\n float ground=smoothstep(-.06,.04,d);\n float z=1./(.10+max(d,0.));\n vec2 stone=vec2((p.x-.04)*z,z)*vec2(2.1,5.5)+orbit*.2;\n float grit=fb(stone)+.37*fb(stone*4.8);\n float sh=bell((p.x-sun+.09*grit)*2.8);\n float gleam=bell((p.x-sun+.21*grit)*9.);\n float occlusion=bell(p.x*3.1)*bell((v-.19)*19.);\n vec3 ember=vec3(1.,.39,.105),milk=vec3(1.,.79,.47);\n vec3 floorCol=vec3(.071,.045,.042)+ember*(.18+.74*sh)*pow(max(.08,.61+grit),2.)+milk*gleam*(.29+grit)*.66;\n floorCol*=1.-.9*occlusion;\n floorCol*=.43+.57*smoothstep(0.,.21,v);\n vec2 cloud=q*vec2(2.7,3.6)+vec2(0.,-1.8)+orbit*.31;\n float m=fb(cloud+fb(cloud*1.9+orbit*.52)*1.45);\n float shaft=bell((q.x-sun-(v-.42)*.55)*3.);\n wax=vec3(.046,.029,.034)+ember*(.44*shaft+.18+.42*m)*(.74+.55*v)+milk*.23*shaft;\n wax=mix(wax,floorCol,ground);\n wax+=ember*.33*bell((v-horizon)*11.)*(.63+sh);\n // Warm compressed vapour catches a grazing light above the lamp.\n vec2 s=q*vec2(2.05,3.2)+vec2(.3,-1.16);\n s.y+=.28*sin(s.x*2.+h)+.1*sin(4.*s.x-h*2.);\n vec2 flow=vec2(fb(s+orbit*.53),fb(s+3.1-orbit*.63));\n vec2 f=s+flow*.92;\n float w=fb(f*1.97+orbit*.74);\n float veil=f.y+.59*w+.12*cos(6.*f.x+h);\n float crest=.32*bell(veil*4.)+.33*bell((veil+.042)*7.);\n wax+=(milk*.74+ember*.4)*crest*(.75+.6*flow.x)*smoothstep(.44,.85,v);\n wax+=ember*.24*bell((veil-.28)*4.)*smoothstep(.5,.9,v);\n // Diagonal wind channel. Curl is strongest outside the central display.\n }if(k>0.){vec2 r=vec2(.805*q.x+.593*q.y,-.593*q.x+.805*q.y);\n r.x+=.055*sin(5.*r.y+h);\n float side=smoothstep(-.18,.18,r.y)*2.-1.;\n float a=r.x*2.4;\n float b=abs(r.y)*3.-1.13+.23*sin(a*1.8+h+side)+.14*cos(a*2.6-2.*h);\n vec2 wind=vec2(a*.78,b*1.3)+.34*orbit*side;\n float pressure=fb(wind+vec2(4.,1.)+orbit*.31);\n float warp=fb(wind*vec2(.96,1.9)+pressure*.9-orbit*.21);\n float core=b+pressure*.69+warp*.29;\n float detail=fb(vec2(a*.92,core*12.)+orbit*.74);\n float fil=core;\n float lift=bell(fil*2.75)*(.73+detail)+.25*bell((fil+.24)*6.);\n float glint=.36*bell(fil*7.);float breeze=.45+.39*cos(a*2.-2.*h+side);\n vec3 blue=vec3(.25,.58,.78),pearl=vec3(.96,.89,.79);\n air=vec3(.023,.038,.063)+blue*(.17+.19*pressure+.16*warp+.45*bell((core+.47)*2.));\n air+=mix(blue,pearl,breeze)*((.63+.35*breeze)*lift+glint)*(.5+.59*breeze);\n air+=vec3(.95,.47,.24)*bell((core-.27)*5.)*(.43+.42*warp)*breeze;\n air+=vec3(.8,.51,.37)*.44*bell(length(q)*2.6);\n }vec3 col=mix(wax,air,k)*edge;\n return col;\n}\n"
compile(gl.VERTEX_SHADER,field+`
out vec3 tint;
out float glow,aspect,defocus,waveFront;
uint seed;
float rand(){seed=1664525u*seed+1013904223u;uint n=seed;n=(n^(n>>16u))*2246822519u;n=(n^(n>>13u))*3266489917u;return float(n^(n>>16u))/4294967296.;}
void main(){
 seed=uint(gl_VertexID)+1u;
 vec2 uv=vec2(rand(),rand())*1.24-.12;
 float z=rand(),size=rand(),b=rand();
 vec2 ar=vec2(res.x/res.y,1.);
 vec2 p=(uv-.5)*ar;

 // Perspective light field below the rotating video deck.
 float h=t*6.2831853/20.;
 vec2 orbit=vec2(cos(h),sin(h));
   glow=smoothstep(.974,1.,size);
   aspect=b<.41?mix(1.8,1.,k):1.;
   defocus=0.;
   waveFront=0.;
   float screen=clamp(sqrt(res.x*res.y)/1050.,.64,1.55);
   gl_PointSize=(1.65+2.7*size*size+glow*(9.+6.*z))*screen*(b>.971?1.85:1.);
   float light=(.23+.77*z*z)*(1.+.53*glow)*(.54+.46*pow(.5+.5*cos(h*(2.+floor(b*5.))+6.28*z),3.));
   vec3 grainColor=mix(accent,vec3(1.),.08+.12*b)*light*(ar.x<1.?1.65:1.);
 if(drift.z<.5){
   float distanceSeed=rand();
   float phase=6.2831853*rand();
   float spread=(rand()+rand()+rand()-1.5);
   float depth=.14+1.04*pow(distanceSeed,1.55);
   depth*=1.+.047*sin(phase+2.*h);
   float row=(1./depth-1.)/.145;
   float pitch=clamp(route.z*res.x/19.,25.*route.w,56.*route.w);
   float col=(uv.x-.5)*res.x/(.58+.42*depth)/pitch;
   float u=col*.22,v=row*.21+.42*spread;
   float wave=.68*sin(u*1.52+v-2.*h)+.32*cos(u*.87-v*1.23+3.*h);
   float lateral=(col*pitch/res.x+.023*sin(phase+h))*depth/route.z;
   float volume=spread*(.13+.16*depth)+.045*sin(phase+3.*h);
   float y=route.y*(.88-.72*depth+wave*(.10+.21*depth)+volume+.14*pow(max(0.,wave),2.)*depth);
   waveFront=.45*smoothstep(.18,.78,wave)*smoothstep(.35,.90,depth);
   float lens=.49+.68*depth+2.65*pow(depth,4.);
   gl_PointSize*=lens;
   float focus=1.-smoothstep(.43,.82,abs(lateral));
   float sx=route.x+lateral*route.z;
   float ui=smoothstep(.21,.40,sx);
   focus*=ar.x<1.?mix(ui,1.,smoothstep(.48,.9,y/max(.001,route.y))):ui;
   float veil=fb(vec2(u*1.9,v*1.5)+orbit*.6);
   float energy=(.22+.78*smoothstep(-.42,.91,wave))*(.52+.48*depth);
   float fade=focus*exp(-1.7*spread*spread)*step(.25,rand());
   gl_Position=vec4(2.*sx-1.,2.*y-1.,1.-1.5*depth,1.);
   tint=grainColor*fade*energy*max(.12,1.35+veil*1.8)/max(1.,lens*.92);

   return;
 }else{
   if(k>.5){
    float theta=6.2831853*rand()-drift.x;
    float radius=sqrt(rand())*(length(route.xy)+.18);
    vec2 screenPos=route.xy+radius*vec2(cos(theta),sin(theta));
    uv=vec2(screenPos.x/ar.x,1.-screenPos.y);
   }else{
    vec2 direction=normalize(vec2(1.,-.175));
    float ease=.012*sin(h+6.2831853*z);
    uv=mod(uv+.12+drift.xy+direction*ease/ar,1.24)-.12;
    uv.y+=.065*(.68*sin(uv.x*9.-2.*h)+.32*cos(uv.x*15.+3.*h))*(1.-smoothstep(.18,.52,uv.y));
    uv.y+=.07*smoothstep(.50,.78,uv.y);
   }
 }
 {
   // Perspective converges toward the work, with opposite near corners.
   float nearDepth=clamp((1.-uv.y)*.78+(k>.5?uv.x:1.-uv.x)*.62-.38,0.,1.);
   defocus=pow(nearDepth,2.);
   gl_PointSize*=.72+8.5*defocus;
   aspect=mix(aspect,1.,defocus);
   vec2 pos=vec2(uv.x*ar.x,1.-uv.y),d=pos-route.xy;
   float across=k>.5?length(d)-route.z:d.y-d.x*route.z;
   float gap=10.;
   gl_Position=vec4(2.*uv-1.,0.,1.);

   gap-=gl_PointSize*.8/res.y;
   if(gap<=0.){tint=vec3(0.);return;}
   float along=k>.5?atan(d.y,d.x):d.x;
   float ripple=fb(vec2(3.*along,6.*across)+orbit*.42);
   bool inner=k>.5&&across<0.;
   float center=-route.w*.08+(k>.5?0.:.045*ripple+.025*sin(6.*along+h));
   float band=bell((abs(across)-route.w-center)*(inner?12.:9.));
   float veil=fb(vec2(along*5.,across*14.)+orbit*.6+ripple);
   float fade=smoothstep(.002,.028,gap);
   float safeText=mix(.14,1.,smoothstep(.16,.43,uv.x));
   if(ar.x<1.)safeText*=mix(.38,1.,smoothstep(.28,.38,pos.y));
   float swell=.68*sin(uv.x*9.-2.*h)+.32*cos(uv.x*15.+3.*h);
   waveFront=k>.5?0.:.45*smoothstep(.18,.78,swell)*smoothstep(.35,.9,nearDepth)*smoothstep(.015,.16,across);
   tint=grainColor*fade*safeText*(.08+band*max(.1,1.5+veil*2.2));
   return;
 }

}`)
compile(gl.FRAGMENT_SHADER,`#version 300 es
precision highp float;
uniform float front,t; uniform vec3 drift; in vec3 tint;
in float glow,aspect,defocus,waveFront;
uniform vec4 route,boxes[6]; uniform vec2 res; out vec4 col;
void main(){
 vec2 d=(gl_PointCoord-.5)*2.;d.y*=aspect;
 float r=dot(d,d);
 float a=exp(-r*(mix(5.+glow*119.,1.6,defocus)))+.18*glow*exp(-r*4.5);
 if(drift.z>.5)a*=1./(1.+14.*defocus)*pow(max(0.,1.-r),2.);
 a*=front>.5?waveFront:1.-waveFront;
 if(drift.z<.5){
   float ceiling=1.-smoothstep(route.y+.035,route.y+.085,gl_FragCoord.y/res.y);
   a*=ceiling;
 }

 col=vec4(tint*a,0.);
}`)
gl.linkProgram(stars)
if(!gl.getProgramParameter(stars,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(stars))
const [st,sk,sm,sr,sa]=['t','k','mouse','res','accent'].map(key=>gl.getUniformLocation(stars,key))
function particles(t,k,x,y){
 gl.useProgram(stars);gl.uniform1f(st,t);gl.uniform1f(sk,k);gl.uniform2f(sm,x,y);gl.uniform2f(sr,canvas.width,canvas.height)
 gl.uniform3fv(sa,rgb);gl.uniform1f(frontUniform,foregroundMode?1:0);gl.uniform3fv(driftUniform,offset);gl.uniform4fv(routeUniform,route);gl.uniform4fv(boxesUniform,boxes)
 gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE)
 gl.drawArrays(gl.POINTS,0,Math.round(Math.min(94000,Math.round(80000*Math.min(1.15,canvas.width/canvas.height)))*(k>.5?Math.PI*Math.pow(Math.hypot(route[0],route[1])+.18,2)/(1.24*1.24*canvas.width/canvas.height):1)))
 gl.disable(gl.BLEND);gl.useProgram(null)
}

const frontUniform=gl.getUniformLocation(stars,'front')
const driftUniform=gl.getUniformLocation(stars,'drift')
const routeUniform=gl.getUniformLocation(stars,'route')
const boxesUniform=gl.getUniformLocation(stars,'boxes[0]')
const boxes=new Float32Array(24),route=new Float32Array(4)
function measureRoute(section,stage){
 const rail=section.querySelector('.scene-stage')
 const r=rail.getBoundingClientRect(), h=innerHeight
 const cards=rail.querySelectorAll('.scene-card')
 if(stage===1){
  const cardHeight=Math.max(...Array.from(cards,c=>c.offsetHeight))*r.width/Math.max(1,rail.offsetWidth)
  const floor=r.top+(r.height+cardHeight)/2
  route.set([(r.left+r.width/2)/innerWidth,Math.max(.22,Math.min(.34,(h-floor)/h+.17)),r.width/innerWidth,canvas.width/innerWidth])
 }else if(stage===2){
  const w=cards[0].offsetWidth
  const slope=Math.min(60,r.height*.16)/Math.max(1,w*.69)
  route.set([(r.x+r.width/2)/h,(r.y+r.height/2)/h,slope,(cards[0].offsetHeight+w*slope)/2/h])
 }else{
  const reach=Math.max(...Array.from(cards,c=>Math.hypot(c.offsetWidth,c.offsetHeight)))/2
  route.set([r.right/h,r.bottom/h,Math.hypot(r.width,r.height)/2/h,reach/h])
 }
 // Cover projected edges during entrances, perspective turns and drag.
 boxes.fill(-5)
 let n=0
 for(const card of cards){
  if(card.style.visibility==='hidden'||card.style.opacity==='0')continue
  const b=card.getBoundingClientRect()
  if(b.right<0||b.left>innerWidth||b.bottom<0||b.top>h)continue
  boxes.set([b.left/h,b.top/h,b.right/h,b.bottom/h],n)
  n+=4
  if(n===boxes.length)break
 }
}
const offsets=[[0,0,0],[0,0,0],[0,0,1],[0,0,1]]
let offset=offsets[1]
function advance(stage,dt,aspect){
 const a=offsets[stage]
 if(stage===3){
  a[0]=(a[0]+.03*dt)%(2*Math.PI);
  return a
 }
 if(stage===2){
  // WebGL y increases upwards. Preserve screen angle on portrait displays.
  const [dx,dy]=stage===3?[-1,-1.25]:[1,-.175]
  const d=.03*dt/Math.hypot(dx,dy)
  a[0]=(a[0]+dx*d/aspect)%1.24
  a[1]=(a[1]+dy*d)%1.24
 }
 return a
}
let rgb,prev=0,t=.7,x=0,y=0,X=0,Y=0,raf=0
function resize(){
 const scale=Math.min(devicePixelRatio,1600/innerWidth,1100/innerHeight)
 canvas.width=Math.round(innerWidth*scale);canvas.height=Math.round(innerHeight*scale)
 gl.viewport(0,0,canvas.width,canvas.height)
}
resize()
function frame(now){
 raf=0
 if(!canvas.isConnected||document.hidden)return
 const paused=root.matches('[data-motion-paused],[data-card],[data-intro]')
 const dt=paused||!prev?0:Math.min(.25,(now-prev)/1000)
 prev=paused?0:now
 t=(t+dt)%20
 x+=(X-x)*(1-Math.exp(-5*dt));y+=(Y-y)*(1-Math.exp(-5*dt))
 const stage=Number(canvas.closest('[data-stage-index]').dataset.stageIndex)
 const k=stage===3?1:0
 measureRoute(canvas.closest('[data-stage-index]'),stage)
 offset=advance(stage,dt,canvas.width/canvas.height)
 rgb=getComputedStyle(canvas).color.match(/[0-9.]+/g).slice(0,3).map(v=>Number(v)/255)
 gl.clear(gl.COLOR_BUFFER_BIT)
 particles(t,k,x,y)

 if(!paused)raf=requestAnimationFrame(frame)
}
function sync(){
 const section=root.matches('[data-stage]:not([data-view="all"])')&&document.querySelector('.scene-section[data-stage-on]')
 const host=section&&(!foregroundMode||Number(section.dataset.stageIndex)<3)&&(foregroundMode?section:section.querySelector('.silk'))
 if(!host){canvas.remove();prev=0;return}
 if(canvas.parentElement!==host)host.append(canvas)
 if(!raf)raf=requestAnimationFrame(frame)
}
addEventListener('resize',()=>{resize();sync()})
addEventListener('pointermove',e=>{X=e.clientX/innerWidth-.5;Y=.5-e.clientY/innerHeight})
document.addEventListener('visibilitychange',()=>{prev=0;sync()})
new MutationObserver(sync).observe(root,{subtree:true,attributes:true,attributeFilter:['data-stage-on','data-stage','data-view','data-card','data-motion-paused','data-intro']})
sync()

}flow(false);flow(true)})()