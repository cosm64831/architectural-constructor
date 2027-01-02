// Sunset district. Metres, Y up, Z along the avenue. A single static mesh
// with procedural windows and street markings, sampled only during camera moves.
function createDistrict(surface){
 const gl=surface.getContext('webgl',{alpha:false,antialias:true,preserveDrawingBuffer:true})
 let seed=12297
 const rand=()=> (seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296
 const data=[],blocks=[],lamps=[],obstacles=[]
 
 let carOrigin=0
 const quad=(a,b,c,d,w,h,kind,k=0,light=1)=>{
  for(const [p,u,v] of [[a,0,0],[b,w,0],[c,w,h],[c,w,h],[d,0,h],[a,0,0]])data.push(...p,u,v,kind,k,kind===6?carOrigin:light)
 }
 const flat=(x,z,w,d,y,kind,k,l)=>quad([x,y,z],[x+w,y,z],[x+w,y,z+d],[x,y,z+d],w,d,kind,k,l)
 function box(x,z,w,d,y,h,k,kind=1){
  if(w>1&&d>1&&kind!==6&&Math.abs(x)<650&&Math.abs(z)<650){
   const x0=x+54,x1=x0+w,z0=-z-d,z1=-z,y1=y+h
   obstacles.push({x0,x1,z0,z1,y1,range:Math.hypot(Math.max(0,x0,-x1),Math.max(0,z0,-z1)),
    planes:[[0,x0,1],[0,x1,-1],[2,z0,1],[2,z1,-1],[1,y1,-1],[1,y,1]]})
  }
  const a=[x,y,z],b=[x+w,y,z],c=[x+w,y,z+d],e=[x,y,z+d],up=p=>[p[0],y+h,p[2]]
  quad(a,b,up(b),up(a),w,h,kind,k,.22)
  quad(b,c,up(c),up(b),d,h,kind,k,.06)
  quad(c,e,up(e),up(c),w,h,kind,k,.5)
  quad(e,a,up(a),up(e),d,h,kind,k,1)
  flat(x,z,w,d,y+h,kind===6?6:2,k,.87)
 }
 // Avenue and parallel service streets
 flat(-1900,-1500,3800,3800,-.12,0)
 function tree(x,z,r){
  const seed=rand()*55,near=Math.abs(x+54)<160&&Math.abs(z)<150
  rand() // preserve district generation order
  const n=near?6:4
  if(!near){
   const tip=[x,2.55*r,z],foot=[x,.22*r,z]
   const rim=[[x-r,r,z],[x,1.35*r,z-r],[x+r,r,z],[x,1.35*r,z+r]]
   for(let i=0;i<4;i++){
    const a=rim[i],b=rim[(i+1)%4]
    for(const p of [a,b,tip])data.push(...p,0,0,5,seed,.42+.15*i)
    for(const p of [a,b,foot])data.push(...p,0,0,5,seed,.2)
   }
   return
  }
  if(near)box(x-.16,z-.16,.32,.32,0,r*1.3,seed,5.1)
  function crown(X,Z,y,w,h){
   const ring=(i,t)=>{
    const a=i*2*Math.PI/n,scale=w*(1+.09*Math.sin(3*a+seed))*(t?.8:1)
    return [X+scale*Math.cos(a),y+h*(t?.42:-.33)+.08*h*Math.cos(seed+2*a),Z+scale*Math.sin(a)]
   }
   for(let i=0;i<n;i++){
    const a=ring(i,0),b=ring(i+1,0),c=ring(i+1,1),d=ring(i,1)
    const sun=.45+.35*Math.cos((i+.5)*2*Math.PI/n+.6)
    quad(a,b,c,d,2,2,5,seed,sun)
    const top=[X,y+h,Z],bottom=[X,y-h*.82,Z]
    for(const p of [d,c,top])data.push(...p,0,0,5,seed,.66+sun*.49)
    for(const p of [b,a,bottom])data.push(...p,0,0,5,seed,sun*.31)
   }
  }
  crown(x,z,r*1.48,r*.8,r*1.02)
  if(near)crown(x+Math.cos(seed)*r*.48,z+Math.sin(seed)*r*.48,r*1.25,r*.56,r*.68)
 }
 function park(x,z,w){
  flat(x,z,w,w,.08,3,73)
  flat(x+w*.46,z,w*.068,w,.11,3,74)
  flat(x,z+w*.46,w,w*.068,.12,3,74)
  for(let i=0;i<w*w/78;i++){
   const a=rand(),b=rand()
   if(Math.abs(a-.5)<.06||Math.abs(b-.5)<.06)continue
   tree(x+3+a*(w-6),z+3+b*(w-6),2.6+rand()*3.5)
  }
 }
 for(let i=-13;i<=13;i++){
  for(let j=-15;j<=15;j++){
   const x=108*i+15,z=92*j-39
   flat(x,z,78,78,0,3,0,.8)
   const remote=Math.abs(i)>5||Math.abs(j)>6
   if(remote){
    const h=18+rand()**2*164
    box(x+5,z+3,31+rand()*10,36,0,h,rand()*80)
    box(x+40,z+42,32,31,0,20+rand()*98,rand()*70)
    continue
   }
   const special=i===-1&&j===0||i===0&&j===0
   if(!special&&(rand()<.043||i===-2&&j===1)){park(x+3,z+3,72);continue}
   if(!special)for(let k=0;k<7;k++)tree(x+4+k*11,z+1.4,2+rand()*1.45)
   for(let a=0;a<2;a++)for(let b=0;b<2;b++){
    if(i===-1&&j===0)continue
    if((j===1&&i===-1&&a===1&&b===0)||(!special&&rand()<.036)){park(x+2+39*a,z+2+39*b,35);continue}
    const X=x+2+39*a,Z=z+2+39*b
    const w=24+rand()*10,d=26+rand()*8
    const k=rand()*100
    let h=Math.round((14+rand()**1.5*145)/3.5)*3.5
    if(Math.abs(X+w/2)<50&&j<4)h=(j<0?12:[0,68,39,98][j])*(.78+.48*rand())
    if(Math.abs(X+w/2)<100&&j===0)h=46+rand()*42
    if(j===0&&i===0&&a===0)h=b?28:24
    const near=Math.abs(i)<4&&Math.abs(j)<6
    blocks.push([X,Z,w,d,h,k])
    box(X,Z,w,d,0,h,k)
    if(!near)continue
    box(X-.35,Z-.35,w+.7,d+.7,h,.85,k,2)
    const pent=2+Math.floor(rand()*7)*2
    box(X+4,Z+4,w-8,d-8,h+.86,pent,k,pent>7?1:2)
    box(X+7,Z+7,w*.32,d*.32,h+pent+.9,2.8,k,2)
    if(h>95&&k%2<1)box(X+9,Z+9,.5,.5,h+pent+3,13,k,2)
    for(let n=0;n<3;n++)box(X+w-8,Z+6+n*4,2,2,h+pent+.9,.8,k,2)
   }
  }
 }
 flat(-91,-37,74,74,.04,4)
 for(let side of [-1,1]){
  for(let j=-3;j<43;j++){
   const z=j*13
   if(Math.abs(z-92*Math.round(z/92))>38)continue
   const x=side*15.5
   box(x,z,.16,.16,0,6,0,2)
   lamps.push([x,6,z,1.15,1])
   // Rounded crowns with irregular edges
   for(let i=0;i<3;i++){
    const X=x+side*1.8+rand()*1.7,Z=z+3+i*3.5,r=2.4+rand()*2
    tree(X,Z,r)
   }
  }
 }
 // Stop lines are 14 m and 18 m from the junction centre.
 for(let ix=-2;ix<=1;ix++)for(let iz=-3;iz<=2;iz++){
  const X=ix*108,Z=iz*92+46
  for(const axis of [0,1])for(const dir of [-1,1]){
   const point=(across,y,along)=>axis?[X+dir*along,y,Z+dir*across]:[X-dir*across,y,Z+dir*along]
   const stop=axis?18:14
   const post=axis?6.4:13.4
   const [px,,pz]=point(post,0,-stop)
   box(px-.09,pz-.09,.18,.18,0,4.8,0,5.1)
   box(px-.31,pz-.31,.62,.62,3.1,1.72,0,5.1)
   quad(point(post-.29,3.12,-stop-.32),point(post+.29,3.12,-stop-.32),point(post+.29,4.8,-stop-.32),point(post-.29,4.8,-stop-.32),1,3,5.3,axis,1)
   for(let lane=0;lane<(axis?2:3);lane++){
    const row=axis?iz:ix
    const offset=(axis?1.53:2.3)+lane*(axis?3:3.65)
    const number=1+Math.floor(rand()*4)
    for(let j=0;j<number;j++){
     if(rand()<.13)continue
     const start=-stop-3-6.5*j
     const pos=point(offset,0,start)
     const lag=lane*.32+j*.46+Math.abs(row%3)*.16
     carOrigin=(axis?-1:1)*(600+pos[axis?0:2]+1024*Math.round(lag*50))
     const paint=dir*(.01+rand()*.98)
     function body(bottom,top,w1,w2,l1,l2){
      const ring=(y,w,l)=>[point(offset-w,y,start-l),point(offset+w,y,start-l),point(offset+w,y,start+l),point(offset-w,y,start+l)]
      const a=ring(bottom,w1,l1),b=ring(top,w2,l2)
      for(let i=0;i<4;i++){
       const h=(i+1)%4
       quad(a[i],a[h],b[h],b[i],i%2?4.5:i===0?-1.85:1.85,1,6,paint)
      }
      quad(...b,1.85,4.5,6,paint)
     }
     body(.08,.88,.91,.94,2.2,2.22)
     body(.89,1.38+rand()*.22,.87,.72,1.62,1.08)
     for(const delta of [-.66,.66]){
      const [x,,z]=point(offset+delta,.59,start+2.25)
      lamps.push([x,.59,z,.48,dir,carOrigin])
     }
    }
   }
  }
 }
 const solid=data.length/8
 for(const [x,y,z,r,k,motion=0] of lamps){
  const a=r*5
  if(motion<0)quad([x,y-a,z-a],[x,y-a,z+a],[x,y+a,z+a],[x,y+a,z-a],2,2,7,k,motion)
  else quad([x-a,y-a,z],[x+a,y-a,z],[x+a,y+a,z],[x-a,y+a,z],2,2,7,k,motion)
 }
 const vertex=`
 attribute vec3 point;
 uniform float clock;
 uniform vec3 focus;
 attribute vec2 uv;
 attribute vec3 material;
 uniform vec4 camera;
 uniform vec4 frame;
 varying vec2 v;
 varying vec3 m,p;
 varying float dist;
 void main(){
  float s=sin(camera.x),c=cos(camera.x),a=cos(camera.y),b=sin(camera.y);
  vec3 pos=point;
  if((material.x==6.||material.x==7.)&&material.z!=0.){
   float axis=step(material.z,0.);
   float encoded=abs(material.z),start=mod(encoded,1024.)-600.;
   float seconds=clock+axis*16.;
   float lagSeconds=floor(encoded/1024.)*.02;
   float progress=floor(seconds/32.)+smoothstep(lagSeconds,lagSeconds+12.,mod(seconds,32.));
   float block=mix(92.,108.,axis),span=mix(552.,432.,axis);
   float boundary=span*.5+axis*54.;
   float dest=mod(start+sign(material.y)*block*progress+boundary,span)-boundary;
   pos.xz+=vec2(axis,1.-axis)*(dest-start);
  }
  vec2 xz=mat2(a,b,-b,a)*(pos.xz+vec2(54.,0.)-focus.xz);
  float height=point.y-focus.y;
  dist=camera.z+c*xz.y-s*height;
  vec2 plane=vec2(xz.x,c*height+s*xz.y);
  gl_Position=vec4(plane*frame.xy+frame.zw*dist,dist*1.0008-2.,dist);
  v=uv;m=material;p=pos;
 }`
 const aa=gl&&gl.getExtension('OES_standard_derivatives')
 const pixel=(aa?'#extension GL_OES_standard_derivatives : enable\n#define USE_AA\n':'')+`
 precision highp float;
 varying vec2 v;
 varying vec3 m,p;
 varying float dist;
 uniform vec4 camera;
 uniform vec4 damage;
 uniform float clock;
 uniform float storey;
 uniform vec3 eye;
 // Intersect each view ray with a room and solid furniture in facade coordinates.
 void furnishing(vec3 origin,vec3 inv,vec3 lo,vec3 hi,vec3 paint,inout float nearest,inout vec3 shade){
  vec3 a=(lo-origin)*inv,b=(hi-origin)*inv;
  vec3 l=min(a,b),r=max(a,b);
  float nearT=max(max(l.x,l.y),l.z);
  if(nearT>=0. && nearT<nearest && nearT<min(min(r.x,r.y),r.z)){
   nearest=nearT;
   shade=paint*(nearT==l.y?1.18:nearT==l.x?.67:.88);
  }
 }
 vec3 suite(vec2 grid,vec2 dir,float seed){
  vec3 origin=vec3(fract(grid),0.);
  vec3 inv=1./vec3(mix(vec2(-1.),vec2(1.),step(vec2(0.),dir))*max(abs(dir),vec2(.0001)),1.);
  vec3 end=(step(vec3(0.),inv)-origin)*inv;
  float t=min(1.,min(end.x,end.y));
  vec3 q=origin+t/inv;
  vec3 wall=mix(vec3(.46,.52,.54),vec3(.89,.79,.65),seed);
  vec3 shade=wall*(t==end.x?.66:1.);
  if(t==end.y){
   shade=q.y<.5?vec3(.35,.22,.14):vec3(.87,.84,.77);
   if(q.y>.5 && abs(q.x-.5)<.21 && abs(q.z-.55)<.045)shade=vec3(1.85,1.6,1.14);
  }else if(t==1. && abs(q.x-.37)<.19 && abs(q.y-.59)<.14){
   shade=abs(q.x-.37)<.17&&abs(q.y-.59)<.117?vec3(.15,.31,.35):vec3(.13,.09,.07);
  }
  vec3 fabric=mix(vec3(.13,.31,.34),vec3(.64,.31,.16),seed);
  if(seed>.45){
   furnishing(origin,inv,vec3(.09,0.,.61),vec3(.67,.16,.86),fabric,t,shade);
   furnishing(origin,inv,vec3(.09,.15,.81),vec3(.67,.31,.88),fabric,t,shade);
   furnishing(origin,inv,vec3(.2,.1,.31),vec3(.54,.14,.51),vec3(.76,.54,.32),t,shade);
   furnishing(origin,inv,vec3(.32,0.,.36),vec3(.42,.1,.47),vec3(.21,.16,.12),t,shade);
  }else{
   furnishing(origin,inv,vec3(.1,.22,.45),vec3(.74,.25,.72),vec3(.68,.46,.3),t,shade);
   furnishing(origin,inv,vec3(.15,0.,.49),vec3(.26,.22,.69),wall,t,shade);
   furnishing(origin,inv,vec3(.61,0.,.49),vec3(.65,.22,.69),wall,t,shade);
   furnishing(origin,inv,vec3(.32,.25,.57),vec3(.53,.39,.595),vec3(.09,.13,.16),t,shade);
   furnishing(origin,inv,vec3(.35,0.,.33),vec3(.5,.27,.43),fabric,t,shade);
  }
  furnishing(origin,inv,vec3(.79,0.,.59),vec3(.95,.68,.93),vec3(.31,.2,.13),t,shade);
  return shade*(seed>.61?vec3(1.12,.84,.52):vec3(.38,.53,.67));
 }

 float hash(vec2 a){
  vec3 q=fract(vec3(a.xyx)*vec3(.1031,.1030,.0973));
  q+=dot(q,q.yzx+33.33);
  return fract((q.x+q.y)*q.z);
 }
 float footprint(float x){
 #ifdef USE_AA
  return max(.001,fwidth(x));
 #else
  return .025;
 #endif
 }
 float stripe(float x,float w){
  float px=footprint(x);
  float d=abs(fract(x-.5*w+.5)-.5);
  float cover=clamp((.5*(w+px)-d)/px,0.,min(1.,w/px));
  return mix(cover,w,smoothstep(.35,1.,px));
 }
 void main(){
  float k=m.y;
  if(m.x>11.5){
   vec3 concrete=mix(vec3(.3,.34,.36),vec3(.68,.57,.43),m.z);
   concrete+=(.018+.018*hash(floor(v*3.)));
   if(m.x<12.5){
    concrete*=.57+.43*smoothstep(.04,1.25,p.y);
    if(fract(v.x/3.)<.018||fract(v.y)<.035)concrete*=.72;
   }else if(m.x>14.5){
    vec2 q=fract(v*.65)-.5;
    concrete=length(q)<.415?vec3(.095,.125,.14)+.21*stripe(length(q)*16.,.38):vec3(.65,.64,.59);
   }else if(m.x>13.5)concrete*=.6+.4*stripe(v.y*6.,.45);
   else concrete+=.1;
   gl_FragColor=vec4(concrete,1.);return;
  }
  if(m.x>10.5){
   gl_FragColor=vec4(vec3(.66,.84,.93)*m.y,1.);
   return;
  }
  
  vec3 color;
  vec3 amber=vec3(1.,.58,.24);
  float haze=1.-exp(-max(0.,dist-camera.z+45.)*.0026);
  float rim=smoothstep(2.,78.,p.y+16.*sin(k));
  if(m.x<.5){
   vec2 q=mod(p.xz+vec2(54.,46.),vec2(108.,92.))-vec2(54.,46.);
   float road=abs(q.x),crossing=abs(q.y);
   if(crossing<5.8&&road>15.){
    color+=amber*.38*step(crossing,.12);
    color+=.19*stripe(crossing/3.,.04)*stripe(p.x/5.,.52);
    if(abs(road-18.)<.22)color+=.36;
   }
   if(abs(crossing-32.)<.21&&road<12.)color+=.36;
   float reflection=mix(pow(hash(floor(p.xz*vec2(1.4,.18))),4.),.2,smoothstep(.3,1.4,footprint(p.x*1.4)));
   color=vec3(.105,.15,.164)+vec3(.065,.066,.075)*sin(road*1.8)+.019;
   color+=vec3(.58,.26,.08)*reflection*step(road,13.);
   if(crossing>40.)color*=.8;
   if(road<13.&&crossing<32.){
    color+=.22*stripe(road/3.65,.04)*stripe(p.z/6.,.47);
    color+=amber*.35*step(road,.22);
   }
   if(abs(crossing-35.)<1.65&&road<14.)color+=.39*stripe(p.x/1.2,.56);
   if(abs(road-12.)<1.1&&crossing>39.)color+=.36*stripe(p.z/1.2,.56);
  }else if(m.x>7.5){
   vec2 uv=v/vec2(1.68,storey);
   vec2 st=fract(uv);
   float room=hash(floor(uv)+k);
   float light=step(.77,room);
   vec3 pane=mix(vec3(.025,.094,.142),vec3(.40,.58,.67),smoothstep(0.,65.,p.y));
   pane=mix(pane,vec3(.99,.56,.23),m.z*.69);
   color=pane*(.71+room*.35);
   if(light>.5)color=mix(color,vec3(1.,.81,.44),room);
   color*=1.-.74*stripe(uv.y,.18);
   color=mix(color,vec3(.78,.74,.59),max(stripe(uv.x,.059),stripe(uv.y,.035)));
   color=mix(color,pane*.73+vec3(.17,.14,.08),smoothstep(.45,1.6,max(footprint(uv.x),footprint(uv.y))));
   if(m.x<8.5){
    vec2 grid=uv*vec2(.33333333,1.);
    vec2 ray=vec2(0.);
    #ifdef USE_AA
     vec3 dx=dFdx(p),dy=dFdy(p),normal=normalize(cross(dx,dy));
     vec3 tangent=normalize(dx*dFdy(v.y)-dy*dFdx(v.y)+vec3(.0000001));
     vec3 up=normalize(dy*dFdx(v.x)-dx*dFdy(v.x)+vec3(.0000001));
     float orientation=sign(dFdx(v.x)*dFdy(v.y)-dFdx(v.y)*dFdy(v.x));
     vec3 look=normalize(p-eye);
     ray=orientation*vec2(dot(look,tangent)*.86,dot(look,up)*1.3)/max(.17,abs(dot(look,normal)));
    #endif
    float detail=1.-smoothstep(.07,.25,max(footprint(grid.x),footprint(grid.y)));
    float seam=max(stripe(uv.x,.047),stripe(uv.y,.039));
    float slab=max(stripe(uv.y,.097),stripe(grid.x,.029));
    if(detail>.001){
     vec3 inside=suite(grid,ray,hash(floor(grid)+k));
     float openBay=damage.w*(1.-smoothstep(3.,9.,distance(p,damage.xyz)));
     color=mix(color,inside,detail*(.77+.23*openBay));
     color=mix(color,vec3(.17,.19,.18),slab*detail);
     color=mix(color,vec3(.73,.7,.57),seam*detail*(1.-openBay));
    }
   }
   if(m.x>8.5){
    color=vec3(.27,.315,.33)+.095*hash(floor(v/2.4))+.0175;
    color*=1.-.52*max(stripe(v.x/2.4,.022),stripe(v.y/2.4,.022));
   }
   if(m.x>9.5)color=vec3(.20,.24,.25)+.045*hash(floor(v*.8));
   if(damage.w>0.){
    float reach=distance(p,damage.xyz)+room*3.;
    if(reach<9.&&room>.28)color*=.24+.6*hash(floor(v*2.));
    if(reach<12.&&room<.21&&m.x>8.5)discard;
   }
   gl_FragColor=vec4(color,1.);return;
  }else if(m.x<1.5){
   vec2 tile=v/vec2(1.34+fract(k)*1.4,3.5);
   vec2 cell=floor(tile),st=fract(tile);
   float room=hash(cell+k),floorTint=hash(vec2(cell.y,k));
   float sun=m.z*smoothstep(.12,.85,rim)*(.4+.6*fract(k));
   float glass=(1.-stripe(tile.x,.09+mod(floor(k),3.)*.055))*stripe(tile.y-.22,.72);
   vec3 stone=mix(vec3(.085,.128,.146),vec3(.35,.355,.34),fract(k*.61));
   vec3 wall=stone*(.54+.35*m.z)+sun*vec3(.78,.415,.15);
   vec3 pane=mix(vec3(.018,.056,.07),vec3(.215,.33,.355),.18+.49*rim+.2*room);
   pane*=.43+.35*floorTint+.32*room;
   pane+=vec3(.53,.235,.07)*sun*(.5+.45*room);
   float lit=step(.92+.066*sin(k),room);
   pane=mix(pane,vec3(1.,.65+.22*floorTint,.32+.34*room)*(.56+floorTint*.66),lit);
   pane*=1.-.35*stripe(tile.y-.85,.15);
   float farFade=smoothstep(.32,1.2,max(footprint(tile.x),footprint(tile.y)));
   pane=mix(pane,vec3(.095,.145,.17)+vec3(.48,.24,.10)*sun,farFade);
   color=mix(wall,pane,glass);
   color+=.05*stripe(tile.x,.032)+.055*stripe(tile.y,.033);
   color*=.6+.4*smoothstep(0.,24.,p.y);
   if(fract(k)>.53&&mod(cell.y,8.)<1.)color*=.64;
  }else if(m.x<2.5){
   color=vec3(.095,.15,.16)+m.z*rim*vec3(.68,.32,.095);
   color*=.78+.09*hash(floor(v*1.8)+k);
   if(min(v.x,v.y)<.45)color+=.16;
  }else if(m.x<4.5){
   color=vec3(.14,.194,.20)*(.86+.12*hash(floor(v/2.5)));
   color-=.035*max(stripe(v.x/2.5,.047),stripe(v.y/2.5,.047));
   if(k==73.)color=vec3(.09,.21,.13)*.975;
   if(k==74.)color=vec3(.43,.365,.29);
   if(m.x>3.5){
    color+=.06+vec3(.075,.038,.01)*smoothstep(-30.,27.,p.x);
    if(abs(abs(p.x+54.)-36.)<.12||abs(abs(p.z)-36.)<.12)color+=amber*.67;
    vec2 local=p.xz+vec2(54.,0.);
    color*=.41+.59*smoothstep(6.,21.,length(local));
    color*=1.-.5*(1.-smoothstep(5.,14.,abs(local.x-.35*local.y)))*smoothstep(0.,6.,local.y);
   }
  }else if(m.x<5.05){
   float noise=hash(floor(p.xz*3.)+floor(p.y*4.)+k);
   color=mix(vec3(.016,.059,.048),vec3(.25,.345,.125),m.z*m.z)*(.79+.3*noise);
   color+=vec3(.072,.024,.003)*fract(k)*m.z;
  }else if(m.x<5.2){
   color=vec3(.105,.083,.068)*(.6+.45*m.z);
  }else if(m.x<5.5){
   float phase=mod(clock+16.*k,32.);
   float lamp=floor(v.y);
   vec3 bulb=lamp<1.?vec3(.06,1.,.54):lamp<2.?vec3(1.,.64,.04):vec3(1.,.045,.012);
   float onLamp=phase<12.?0.:phase<14.?1.:2.;
   color=vec3(.034)+bulb*(lamp==onLamp?1.8:.09)*(1.-smoothstep(.21,.41,length(fract(v)-.5)));
   haze*=.24;
  }else if(m.x<6.5){
   float paint=abs(k);
   vec3 enamel=paint<.18?vec3(.75,.76,.72):paint<.35?vec3(.14,.23,.31):paint<.47?vec3(.55,.085,.04):paint<.67?vec3(.49,.52,.53):paint<.84?vec3(.045,.059,.066):vec3(.95,.48,.052);
   color=enamel*(.48+.46*p.y);
   if(p.y>.88&&p.y<1.38&&v.x>.09&&abs(v.x-2.25)>.075)color=vec3(.055,.105,.147)+.19*v.y;
   if(p.y<.88){
    if(abs(p.y-.72)<.034)color+=.23;
    if(p.y<.22||length(vec2(abs(v.x-2.25)-1.43,p.y-.2))<.36)color=vec3(.033);
    if(abs(p.y-.59)<.096&&abs(abs(abs(v.x)-.925)-.65)<.19)color=v.x<0.?vec3(1.,.05,.015):vec3(1.,.87,.58);
   }
  }else{
   float r=length(v-1.);
   float shine=exp(-r*5.)*.84+exp(-r*18.)*3.4;
   gl_FragColor=vec4((k>0.?vec3(1.,.59,.25):vec3(1.,.13,.024))*shine*(1.-haze),1.);
   return;
  }
  vec3 fog=mix(vec3(.27,.345,.39),vec3(1.,.625,.36),smoothstep(.45,1.,haze));
  color=mix(color,fog,haze);
  color+=vec3(.36,.157,.039)*smoothstep(33.,110.,p.y)*m.z*step(m.x,2.5)*(1.-haze);
  
  gl_FragColor=vec4(color,1.);
 }`

 // Sweep the camera with a small clearance. Consume the normal component
 // of each collision but keep the motion parallel to the facade or roof.
 let previousEye,framing,framingTime=0
 const walls=obstacles.map(b=>[[b.x0-1.4,-2,b.z0-1.4],[b.x1+1.4,b.y1+1.4,b.z1+1.4]])
 function slide(start,goal){
  let p=start.slice()
  for(let pass=0;pass<3;pass++){
   const delta=goal.map((v,i)=>v-p[i])
   let time=1,axis=-1
   for(const [min,max] of walls){
    let lo=-Infinity,hi=1,normal=-1
    for(let i=0;i<3;i++){
     if(Math.abs(delta[i])<1e-9){
      if(p[i]<min[i]||p[i]>max[i]){hi=-Infinity;break}
      continue
     }
     const a=(min[i]-p[i])/delta[i],b=(max[i]-p[i])/delta[i]
     if(Math.min(a,b)>lo){lo=Math.min(a,b);normal=i}
     hi=Math.min(hi,Math.max(a,b))
     if(hi<lo)break
    }
    if(lo>=0&&lo<=hi&&lo<time){axis=normal;time=lo}
   }
   if(axis<0)return goal
   p=p.map((v,i)=>v+delta[i]*time)
   p[axis]-=Math.sign(delta[axis])*.001
   goal[axis]=p[axis]
  }
  return p
 }
 function camera(t,W,H,x,y,size,model){
  const {view}=model
  const now=performance.now()
  const desired=[...model.target,model.radius]
  if(!framing||view.instant||t!==1||model.moving)framing=desired
  else{
   const blend=1-Math.exp(-Math.min(32,now-framingTime)/115)
   framing=framing.map((v,i)=>{
    const d=desired[i]-v
    if(Math.abs(d)<.015)return desired[i]
    view.again=true
    return v+d*blend
   })
  }
  framingTime=now
  const target=framing.slice(0,3),radius=framing[3]
  const pitch=Math.max(0,view.pitch)*t+1.4*(1-t),yaw=view.turn-.42*(1-t)
  const orbit=Math.max(radius+1.6,radius*2.7/view.zoom)+640*(1-t)**1.55
  const height=target[1]+orbit*Math.sin(pitch)
  const ground=Math.min(1,Math.max(0,-view.pitch*6/Math.PI))*t
  const goal=[target[0]-orbit*Math.cos(pitch)*Math.sin(yaw),
    Math.max(1.6,height+(1.6-height)*ground),
    target[2]+orbit*Math.cos(pitch)*Math.cos(yaw)]
  let eye=slide(previousEye||[0,450,0],goal)
  // Ease out of contact instead of snapping to the full orbit past a corner.
  if(previousEye&&t===1&&!view.instant){
   const delta=eye.map((v,i)=>v-previousEye[i])
   const limit=Math.max(1.5,orbit*.065)
   const travel=Math.hypot(...delta)
   if(travel>limit){
    eye=slide(previousEye,previousEye.map((v,i)=>v+delta[i]*limit/travel))
    if(Math.hypot(...eye.map((v,i)=>v-previousEye[i]))>.0001)view.again=true
   }
  }
  previousEye=eye
  const [dx,dy,dz]=eye.map((v,i)=>v-target[i])
  const span=Math.hypot(dx,dz)
  const angle=Math.atan2(dy,span),turn=span<1e-6?yaw:Math.atan2(-dx,dz)
  return {angle,turn,distance:Math.max(1.1,Math.hypot(span,dy)),lens:size*1.02,x,y,focus:[target[0],target[1],-target[2]]}
 }
 function projection(cam,[X,Y,Z]){
  const [fx,fy,fz]=cam.focus
  const a=cam.angle,b=cam.turn
  const x=(X-fx)*Math.cos(b)+(Z+fz)*Math.sin(b)
  const z=(X-fx)*Math.sin(b)-(Z+fz)*Math.cos(b)
  const d=cam.distance+z*Math.cos(a)-(Y-fy)*Math.sin(a)
  if(d<=1)return null
  return [cam.x+x*cam.lens/d,cam.y-((Y-fy)*Math.cos(a)+z*Math.sin(a))*cam.lens/d]
 }
 function renderer(fn){
  fn.obstacles=obstacles;fn.traffic=!!gl
  return fn
 }
 if(!gl){
  // A painter's projection for browsers with hardware acceleration disabled.
  const ctx=surface.getContext('2d')
  return renderer((t,W,H,x,y,size,model)=>{
   const cam=camera(t,W,H,x,y,size,model),a=cam.angle
   const project=([X,Y,Z])=>projection(cam,[X+54,Y,-Z])
   const bg=ctx.createLinearGradient(0,0,0,H)
   bg.addColorStop(0,'#f6b077');bg.addColorStop(.37,'#43545d');bg.addColorStop(1,'#111f26')
   ctx.fillStyle=bg;ctx.fillRect(0,0,W,H)
   function poly(points,color){
    if(points.includes(null))return
    ctx.beginPath();points.forEach(p=>ctx.lineTo(...p));ctx.closePath();ctx.fillStyle=color;ctx.fill()
   }
   poly([[-15,0,-130],[15,0,-130],[15,0,1150],[-15,0,1150]].map(project),'#515456')
   for(const [X,Y,Z,r,k] of lamps){
    let pos=project([X,Y,Z]);if(!pos)continue
    ctx.fillStyle=k>0?'#ffe7a4':'#ff7044'
    ctx.fillRect(...pos,2,3)
   }
   for(let i=blocks.length-1;i>=0;i--){
    const [X,Z,w,d,h,k]=blocks[i]
    if(Math.abs(X)>410||Z>860)continue
    const top=[[X,h,Z],[X+w,h,Z],[X+w,h,Z+d],[X,h,Z+d]]
    const lower=top.map(([x,_,z])=>project([x,0,z])),upper=top.map(project)
    ctx.globalAlpha=Math.min(1,1.15-Z/1000)
    for(const j of [0,X>0?3:1]){
     const b=(j+1)%4
     poly([lower[j],lower[b],upper[b],upper[j]],j===3?'#9c7350':j?'#17272e':'#24353c')
     const l=upper[j],m=upper[b],n=lower[j],o=lower[b]
     if(!l||!m||!n||!o)continue
     for(let r=0;r<h/4;r++)for(let col=0;col<10;col++){
      const u=(col+.5)/10,v=(r+.5)*4/h
      const px=(l[0]*(1-u)+m[0]*u)*(1-v)+(n[0]*(1-u)+o[0]*u)*v
      const py=(l[1]*(1-u)+m[1]*u)*(1-v)+(n[1]*(1-u)+o[1]*u)*v
      ctx.fillStyle=Math.sin(r*73+col*89+k)>.9?'#ffcd83':'#07181e99'
      ctx.fillRect(px,py,(m[0]-l[0])*.067,Math.max(1,(n[1]-l[1])*2/h))
     }
    }
    poly(upper,'#b08e6c')
   }
   ctx.globalAlpha=1
   const screen=p=>projection(cam,p)
   const sorted=model.world.map(face=>({face,level:face.reduce((n,[X,Y,Z])=>n+X*Math.sin(cam.turn)-Z*Math.cos(cam.turn)-Y*Math.tan(cam.angle),0)/face.length}))
   for(const {face} of sorted.sort((a,b)=>b.level-a.level)){
    poly(face.map(screen),face.finish?'#8f8275':'#36576a')
    ctx.strokeStyle='#f8c88c';ctx.stroke()
   }
   return screen
  })
 }
 const program=gl.createProgram()
 for(const [type,src] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,pixel]]){
  const shader=gl.createShader(type)
  gl.shaderSource(shader,src);gl.compileShader(shader)
  if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(shader))
  gl.attachShader(program,shader);gl.deleteShader(shader)
 }
 gl.linkProgram(program)
 if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program))
 gl.useProgram(program)
 const buffer=gl.createBuffer()
 gl.bindBuffer(gl.ARRAY_BUFFER,buffer)
 gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(data),gl.STATIC_DRAW)
 function bind(buf){
 gl.bindBuffer(gl.ARRAY_BUFFER,buf)
 for(const [name,n,offset] of [['point',3,0],['uv',2,12],['material',3,20]]){
  const location=gl.getAttribLocation(program,name)
  gl.enableVertexAttribArray(location);gl.vertexAttribPointer(location,n,gl.FLOAT,false,32,offset)
 }
 }
 const dynamic=gl.createBuffer()
 const cameraLoc=gl.getUniformLocation(program,'camera'),frameLoc=gl.getUniformLocation(program,'frame')
 const count=data.length/8
 data.length=0
 gl.clearColor(1,.72,.47,1);gl.enable(gl.DEPTH_TEST)
 gl.blendFunc(gl.ONE,gl.ONE)
 return renderer((t,W,H,x,y,size,model)=>{
  const cam=camera(t,W,H,x,y,size,model)
  gl.uniform1f(gl.getUniformLocation(program,'clock'),model.view.instant?0:performance.now()*.001)
  gl.uniform3fv(gl.getUniformLocation(program,'focus'),cam.focus)
  const horizontal=cam.distance*Math.cos(cam.angle)
  gl.uniform3f(gl.getUniformLocation(program,'eye'),cam.focus[0]-54-horizontal*Math.sin(cam.turn),cam.focus[1]+cam.distance*Math.sin(cam.angle),cam.focus[2]-horizontal*Math.cos(cam.turn))
  gl.uniform1f(gl.getUniformLocation(program,'storey'),model.storey)
  const [ix,iy,iz]=model.impact
  gl.uniform4f(gl.getUniformLocation(program,'damage'),ix-54,iy,-iz,model.hit?1:0)
  bind(buffer)
  gl.viewport(0,0,W,H)
  gl.uniform4f(cameraLoc,cam.angle,cam.turn,cam.distance,0)
  gl.uniform4f(frameLoc,2*cam.lens/W,2*cam.lens/H,2*cam.x/W-1,1-2*cam.y/H)
  gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)
  gl.drawArrays(gl.TRIANGLES,0,solid)
  const vertices=[]
  for(let k=0;k<model.faces.length;k++){
   const pts=model.faces[k],world=model.world[k],a=pts[0],b=pts[1]
   const cap=pts.every(p=>p[1]===a[1])
   const len=Math.hypot(b[0]-a[0],b[2]-a[2])||1
   const sun=Math.max(0,(b[2]-a[2])/len)
   function add(i){
    const [X,Y,Z]=world[i],p=pts[i]
    const u=pts.ribbon?pts.ribbon[+(i===1||i===2)]:pts.arc?p[2]:pts.arch?p[0]+40:cap?p[0]:((p[0]-a[0])*(b[0]-a[0])+(p[2]-a[2])*(b[2]-a[2]))/len
    vertices.push(X-54,Y,-Z,u*model.unit,(pts.arc?pts.arc[+(i>=2)]:cap?p[2]:p[1])*model.unit,pts.finish||(cap?9:8),pts.arch||pts.arc||pts.ribbon?1:k+1,sun)
   }
   for(let i=2;i<pts.length;i++){add(0);add(i-1);add(i)}
  }
  bind(dynamic)
  gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(vertices),gl.DYNAMIC_DRAW)
  gl.drawArrays(gl.TRIANGLES,0,vertices.length/8)
  gl.enable(gl.BLEND);gl.depthMask(false)
  if(model.wind){
   const streams=windStreams(model.wind)
   gl.bufferData(gl.ARRAY_BUFFER,streams,gl.DYNAMIC_DRAW)
   gl.drawArrays(gl.LINES,0,streams.length/8)
  }
  bind(buffer)
  gl.drawArrays(gl.TRIANGLES,solid,count-solid)
  gl.depthMask(true);gl.disable(gl.BLEND)
  return point=>projection(cam,point)
 })
}
// Clip actual facade polygons against the walls and roofs of nearby solids.
function contactPolygon(face,box){
 let points=face
 for(const [k,bound,sign] of box){
  const next=[]
  let a=points.at(-1),da=(a[k]-bound)*sign
  for(const b of points){
   const db=(b[k]-bound)*sign
   if((da<0)!==(db<0))next.push(a.map((x,i)=>x+(b[i]-x)*da/(da-db)))
   if(db>=0)next.push(b)
   a=b;da=db
  }
  if(!next.length)return null
  points=next
 }
 return points[0]
}
function towerPose(faces,unit,u,edge,fall,obstacles){
 const [nx,nz]=edge
 const vertices=faces.flat()
 const along=p=>nx*p[0]+nz*p[2]
 const foot=Math.max(...vertices.filter(p=>p[1]<1e-7).map(along))
 let end=Math.PI/2
 for(const p of vertices)if(p[1]>1e-6)end=Math.min(end,Math.atan2(p[1],along(p)-foot))
 const reach=Math.max(...vertices.map(p=>Math.hypot(...p)))*unit+2*Math.abs(foot)*unit+1
 const near=obstacles.filter(b=>b.range<reach)
 function pose(t,angle=u){
  const theta=t*end,tilt=angle*(1-t)
  const a=Math.sin(tilt),b=Math.cos(tilt),s=Math.sin(theta),c=Math.cos(theta)
  function raw([x,y,z]){
   const X=x*b+y*a,Y=y*b-x*a
   const d=nx*X+nz*z-foot
   const offset=d*(c-1)+Y*s
   return [(X+nx*offset)*unit,(Y*c-d*s)*unit,(z+nz*offset)*unit]
  }
  let bottom=Infinity,low
  for(const p of vertices){
   const v=raw(p)
   if(v[1]<bottom){bottom=v[1];low=v}
  }
  // Soil compression grows with lean, then settles as the wall lands.
  const lean=Math.abs(Math.sin(tilt))+s
  const depth=Math.min(1.2,Math.max(.12,foot*unit*.12))
  const sink=depth*(1-Math.exp(-lean*5))*(1-.72*t*t)
  const bearing=.04+Math.max(2*(b*c-a*s*nx),-bottom-sink)
  const transform=p=>{const v=raw(p);v[1]+=bearing;return v}
  return transform
 }
 function hit(t){
  const transform=pose(t)
  for(const face of faces){
   const pts=face.map(transform)
   for(const box of near){
    if(pts.every(p=>p[0]<box.x0)||pts.every(p=>p[0]>box.x1)||pts.every(p=>p[2]<box.z0)||pts.every(p=>p[2]>box.z1)||pts.every(p=>p[1]>box.y1))continue
    const point=contactPolygon(pts,box.planes)
    if(point){return point}
   }
  }
 }
 let stop=1,impact=null
 if(fall){
  for(let i=1;i<=100;i++){
   const at=hit(i/100)
   if(!at)continue
   let lo=(i-1)/100,hi=i/100
   impact=at
   for(let j=0;j<14;j++){
    const mid=(lo+hi)/2,p=hit(mid)
    if(p){hi=mid;impact=p}else lo=mid
   }
   stop=lo;break
  }
 }
 const resting=pose(stop)
 if(!impact){
  const settled=vertices.map(resting),floor=Math.min(...settled.map(p=>p[1]))
  const low=settled.filter(p=>p[1]<=floor+.02)
  impact=low.reduce((a,b)=>along(a)>along(b)?a:b)
 }
 return {pose,stop,impact,supported:stop<.99999}
}
function makeTownModel(faces,unit,tilt,edge,progress,obstacles,cache,key,planTilt=tilt){
 if(!cache.plan||cache.key!==key){
  cache.plan=towerPose(faces,unit,planTilt,edge,progress>0,obstacles)
  cache.key=key
 }
 const plan=cache.plan
 const transform=plan.pose(progress*plan.stop,tilt)
 const world=faces.map(f=>f.map(transform))
 const bounds=[Infinity,Infinity,Infinity],max=[-Infinity,-Infinity,-Infinity]
 for(const face of world)for(const p of face)for(let i=0;i<3;i++){
  bounds[i]=Math.min(bounds[i],p[i]);max[i]=Math.max(max[i],p[i])
 }
 const target=bounds.map((x,i)=>(x+max[i])/2)
 const radius=Math.hypot(...target.map((x,i)=>x-bounds[i]))
 return {faces,world,unit,transform,target,radius,impact:plan.impact,supported:plan.supported}
}
function impactFX(ctx,project,point,age){
 const [x,y,z]=point,ground=.06
 const rand=i=>Math.abs(Math.sin(i*78.123)*10007)%1
 let active=false
 ctx.save()
 for(let i=1;i<90;i++){
  const puff=i<44
  const angle=i*2.39996,dx=Math.cos(angle),dz=Math.sin(angle)
  const v=1+rand(i+3)*(puff?3:7),gravity=puff?4.6+rand(i+9)*2:9.81
  const fall=(v+Math.sqrt(v*v+2*gravity*Math.max(0,y+.16-ground)))/gravity
  const t=Math.min(age,fall),after=age-fall
  if(puff&&after>=1.35)continue
  if(after<(puff?1.35:.52))active=true
  const bounce=after>0&&after<.52&&!puff?1.7*after*(.52-after):0
  const h=after>=0?ground+bounce:y+.16+v*t-.5*gravity*t*t
  const d=(2+rand(i)*7)*(1-Math.exp(-t*1.8))+t*(.28+rand(i+5))+
   (after>0?(puff?after*2.3:Math.min(after,.52)*1.6):0)
  const pos=[x+dx*d,h,z+dz*d],a=project(pos)
  if(!a||a[0]<-150||a[1]<-150)continue
  const b=project([pos[0]+1,h,pos[2]]),c=project([pos[0],h,pos[2]+1])
  const scale=Math.min(22,Math.max(.6,Math.hypot(b[0]-a[0],b[1]-a[1]),Math.hypot(c[0]-a[0],c[1]-a[1])))
  ctx.save();ctx.translate(...a)
  if(puff){
   const r=Math.min(130,scale*(.45+rand(i)*1.2+Math.min(t,2)*.85+Math.max(0,after)*3))
   const cloud=ctx.createRadialGradient(0,0,0,0,0,r)
   cloud.addColorStop(0,'#ead2b4');cloud.addColorStop(1,'#a7958400')
   ctx.globalAlpha=(.19+.08*rand(i))*Math.min(1,age*8)*(1-Math.max(0,after)/1.35)
   ctx.fillStyle=cloud;ctx.fillRect(-r,-r,2*r,2*r)
  }else{
   const size=Math.max(1.25,scale*(.12+rand(i+2)*.48))
   ctx.rotate((t+Math.min(.52,Math.max(0,after)))*(2+i%8))
   ctx.fillStyle=i%4?'#594e45':'#bb9976'
   ctx.fillRect(-size/2,-size*.32,size,size*.64)
   ctx.fillStyle='#d6c4a8';ctx.fillRect(-size/2,-size*.32,size,size*.14)
  }
  ctx.restore()
 }
 ctx.restore()
 return active
}

// Split the two concave end faces into solid piers and strips above the vault.
// All strips use the same facade coordinates to keep window rows continuous.
function openArch(faces){
 // Run the horizontal texture axis through the depth of the opening.
 let distance=0
 const out=faces.slice(2).map(([a,b,c,d],i)=>{
  const face=[a,d,c,b]
  if(i>=1&&i<=faces[0].length-5){
   face.arc=[distance,distance+=Math.hypot(a[0]-b[0],a[1]-b[1])]
  }
  return face
 })
 for(const face of faces.slice(0,2)){
  const roof=face.at(-1)[1],up=([x,y,z])=>[x,roof,z]
  function strip(a,b){
   let carOrigin=0
 const quad=[a,b,up(b),up(a)]
   quad.arch=true
   out.push(quad)
  }
  strip(face[0],face[1])
  for(let i=2;i<face.length-5;i++)strip(face[i],face[i+1])
  strip(face.at(-4),face.at(-3))
 }
 return out
}

// Streamlines stay in horizontal planes and pass the depth test of the city.
function windStreams({wx,wy,speed,time,H,span,center,baseY=0}){
 const out=[]
 const r=span*.65+1
 const intensity=.19+.42*Math.min(1,speed/42)
 for(let i=0;i<32;i++){
  const h=.09+.78*((i*.61803)%1)
  const y=Math.max(.35,baseY+h*H)
  const phase=(i*.38197+time*(5+Math.min(80,speed)*.37)/(6*r))%1
  const side=i%2?1:-1
  const drift=(i*.223)%1
  let prev
  for(let j=0;j<=16;j++){
   const f=j/16
   const u=(phase*6-3+(f-.5)*1.25)
   const curl=Math.max(0,1-Math.abs(u-1.45)*1.32)
   const bend=Math.exp(-u*u*.88)
   const a=u*8-time*1.7+i
   const along=r*(u+.23*curl*Math.sin(a))
   const across=side*r*(.13+drift*.77+bend*(1-drift*.55)+curl*.31*Math.cos(a))
   const p=[center[0]*h*2+wx*along-wy*across-54,y,-(center[2]*h*2+wy*along+wx*across),0,0,11,
    intensity*Math.sin(Math.PI*f)*Math.sin(Math.PI*phase),0]
   if(prev)out.push(...prev,...p)
   prev=p
  }
 }
 return new Float32Array(out)
}
// Each sector of the courtyard wall has a matching lintel and soffit.
function courtyard(r,inner,H){
 const result=[],n=96,angle=Math.PI/2
 const steps=Math.max(3,Math.min(10,Math.round(48*Math.asin(Math.min(.58,2.6/r))/Math.PI)))
 const opening=Math.min(5.8,H*.78)
 function point(i,R,y){const a=angle+i*Math.PI*2/n;return [R*Math.cos(a),y,R*Math.sin(a)]}
 function sill(i){return opening*(.57+.43*Math.sqrt(Math.max(0,1-(i/steps)**2)))}
 for(let i=-n/2;i<n/2;i++){
  const gap=i>=-steps&&i<steps
  const a=gap?sill(i):0,b=gap?sill(i+1):0
  const quad=(R,S,y,z)=>[point(i,R,y),point(i+1,R,z),point(i+1,S,z),point(i,S,y)]
  for(const R of [r,inner]){
   const f=[point(i,R,a),point(i+1,R,b),point(i+1,R,H),point(i,R,H)]
   f.ribbon=[i*Math.PI*2*R/n,(i+1)*Math.PI*2*R/n]
   result.push(f)
  }
  result.push(quad(r,inner,H,H),quad(r,inner,a,b))
 }
 for(const i of [-steps,steps])result.push([point(i,r,0),point(i,inner,0),point(i,inner,sill(i)),point(i,r,sill(i))])
 return result
}
function finishBuilding(model,hull,H,tube){
 model.storey=H/Math.max(1,Math.round(H/3.22))
 const {transform}=model
 const keep=model.faces.map((f,i)=>f.every(p=>p[1]===0)?-1:i).filter(i=>i>=0)
 model.faces=keep.map(i=>model.faces[i])
 model.world=keep.map(i=>model.world[i])
 const push=(f,w,kind)=>{f.finish=kind;w.finish=kind;model.faces.push(f);model.world.push(w)}
 // One rigid square footing, 2 m above grade and 15 m below it.
 const half=Math.min(36,Math.max(...hull.map(([x,z])=>Math.max(Math.abs(x),Math.abs(z))))+.52)
 const rim=[[-half,-half],[half,-half],[half,half],[-half,half]]
 const ring=y=>rim.map(([x,z])=>[x,y,z])
 const top=ring(0),heel=ring(-17)
 const up=top.map(transform),down=heel.map(transform)
 function clip(face,world,kind){
  const f=[],w=[]
  for(let i=0;i<world.length;i++){
   const j=(i+1)%world.length,a=world[i],b=world[j]
   if(a[1]>=.04){f.push(face[i]);w.push(a)}
   if((a[1]<.04)!==(b[1]<.04)){
    const t=(.04-a[1])/(b[1]-a[1])
    const mix=(p,q)=>p.map((v,k)=>v+t*(q[k]-v))
    const point=mix(a,b);point[1]=.04
    f.push(mix(face[i],face[j]));w.push(point)
   }
  }
  if(w.length>2)push(f,w,kind)
 }
 clip(top,up,13)
 clip(heel,down,12)
 for(let i=0;i<rim.length;i++){
  const j=(i+1)%rim.length
  clip([top[i],top[j],heel[j],heel[i]],[up[i],up[j],down[j],down[i]],12)
 }
 const lift=Math.min(2,Math.max(0,transform([0,0,0])[1]-.04))
 model.target[1]-=lift/2;model.radius+=lift/2
 // Place roof plant only on a flat usable roof, leaving the courtyard open.
 if(model.hit)return
 const roof=model.faces.filter(f=>f.every(p=>Math.abs(p[1]-H)<.0001)).flat()
 if(!roof.length)return
 const xs=roof.map(p=>p[0]),zs=roof.map(p=>p[2])
 const x0=Math.min(...xs),x1=Math.max(...xs),z0=Math.min(...zs),z1=Math.max(...zs)
 let x=(x0+x1)/2,z=(z0+z1)/2
 let size=Math.min(.95,(x1-x0)/14,(z1-z0)/14,H*.08)
 if(tube){x=x1-tube/2;size=Math.min(size,tube/11)}
 if(size<.12)return
 const inside=(x,z)=>{
  let odd=false
  for(let i=0,j=roof.length-1;i<roof.length;j=i++){
   const [a,,b]=roof[i],[c,,d]=roof[j]
   if((b>z)!==(d>z)&&x<(c-a)*(z-b)/(d-b)+a)odd=!odd
  }
  return odd
 }
 if(!tube){
  if(!inside(x,z)){
   const p=roof.find(p=>inside(.73*p[0]+.27*x,.73*p[2]+.27*z))
   if(!p)return
   x=.73*p[0]+.27*x;z=.73*p[2]+.27*z
  }
  while(size>.1&&![-1,1].every(i=>[-1,1].every(j=>inside(x+4.2*i*size,z+3.5*j*size))))size*=.8
  if(size<=.1)return
 }
 function box(a,b,y,w,d,h,kind){
  const bottom=[[a,b],[a+w,b],[a+w,b+d],[a,b+d]].map(([u,v])=>[x+size*u,H+y*size,z+size*v])
  const top=bottom.map(([X,Y,Z])=>[X,Y+size*h,Z])
  push(top,top.map(transform),kind)
  bottom.forEach((p,i)=>{const j=(i+1)%4,f=[p,bottom[j],top[j],top[i]];push(f,f.map(transform),14)})
 }
 box(-3.8,-3,0,4.6,3,1.7,14)
 box(-3.95,-3.15,1.7,4.9,3.3,.15,13)
 for(const a of [1.5,-.8,-3.1])box(a,1,0,2,2,.84,15)
 box(2.15,-2.7,0,1,3.7,.53,14)
 box(-2.4,.23,0,4.9,.57,.32,14)
 // Test each unit against the usable roof, including the inner courtyard.
 const cx=x,cz=z,baseSize=size
 const fits=(u,v)=>tube?Math.hypot(u,v)<x1-.12&&Math.hypot(u,v)>x1-tube+.12:inside(u,v)
 const spacing=tube?Math.max(3.6,tube*.8):8
 const columns=Math.min(10,Math.max(1,Math.floor((x1-x0)/spacing))),rows=Math.min(10,Math.max(1,Math.floor((z1-z0)/spacing)))
 size=Math.min(.85,spacing/8)
 for(let i=0;i<columns;i++)for(let j=0;j<rows;j++){
  x=x0+(i+.5)*(x1-x0)/columns
  z=z0+(j+.5)*(z1-z0)/rows
  if(Math.abs(x-cx)<4*baseSize+2.4*size&&Math.abs(z-cz)<3.2*baseSize+1.8*size)continue
  if(![-1,0,1].every(a=>[-1,0,1].every(b=>fits(x+a*2.4*size,z+b*1.8*size))))continue
  const type=(i*3+j*7)%5
  if(type===0){
   box(-1.9,-1.4,0,3.8,2.8,1.75,14)
   box(-2,-1.5,1.75,4,3,.16,13)
  }else if(type<3){
   box(-1.85,-.95,0,3.7,1.9,.91,15)
   box(-2,1,0,4,.32,.45,14)
  }else{
   box(-1.7,-1.45,0,.91,2.9,.65,14)
   box(-.79,.32,0,2.74,.75,.59,14)
   box(1.18,.32,.59,.77,.75,1.15,13)
  }
 }
}
