// Sunset district. Metres, Y up, Z along the avenue. A single static mesh
// with procedural windows and street markings, sampled only during camera moves.
function createDistrict(surface){
 const gl=surface.getContext('webgl',{alpha:false,antialias:true,preserveDrawingBuffer:true})
 let seed=12297
 const rand=()=> (seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296
 const data=[],blocks=[],lamps=[],obstacles=[]
 let blockCenter=[0,0]
 const quad=(a,b,c,d,w,h,kind,k=0,light=1)=>{
  for(const [p,u,v] of [[a,0,0],[b,w,0],[c,w,h],[c,w,h],[d,0,h],[a,0,0]])data.push(...p,u,v,kind,k,light,...blockCenter)
 }
 const flat=(x,z,w,d,y,kind,k,l)=>quad([x,y,z],[x+w,y,z],[x+w,y,z+d],[x,y,z+d],w,d,kind,k,l)
 function box(x,z,w,d,y,h,k,kind=1){
  if(w>1&&d>1&&kind!==6){
   const x0=x+33,x1=x0+w,z0=-z-d,z1=-z,y1=y+h
   obstacles.push({blockCenter,x0,x1,z0,z1,y1,range:Math.hypot(Math.max(0,x0,-x1),Math.max(0,z0,-z1)),
    planes:[[0,x0,1],[0,x1,-1],[2,z0,1],[2,z1,-1],[1,y1,-1],[1,y,1]]})
  }
  const a=[x,y,z],b=[x+w,y,z],c=[x+w,y,z+d],e=[x,y,z+d],up=p=>[p[0],y+h,p[2]]
  quad(a,b,up(b),up(a),w,h,kind,k,.22)
  quad(b,c,up(c),up(b),d,h,kind,k,.06)
  quad(c,e,up(e),up(c),w,h,kind,k,.5)
  quad(e,a,up(a),up(e),d,h,kind,k,1)
  flat(x,z,w,d,y+h,2,k,.87)
 }
 // Avenue and parallel service streets
 flat(-1900,-1500,3800,3800,-.12,0)
 for(let i=-7;i<=7;i++){
  for(let j=-2;j<13;j++){
   const x=108*i+15,z=92*j-39
   flat(x,z,78,78,0,3,0,.8)
   for(let a=0;a<2;a++)for(let b=0;b<2;b++){
    if(j<1&&Math.abs(x+18+39*a+33)<45)continue
    if(j===1&&i===-1&&a===1&&b===0)continue
    const X=x+2+39*a,Z=z+2+39*b
    const w=24+rand()*10,d=26+rand()*8
    const k=rand()*100
    let h=Math.round((14+rand()**1.5*145)/3.5)*3.5
    if(Math.abs(X+w/2)<50&&j<4)h=(j<0?12:[0,68,39,98][j])*(.78+.48*rand())
    if(Math.abs(X+w/2)<100&&j===0)h=46+rand()*42
    if(j===0&&i===0&&a===0)h=b?28:24
    const near=Math.abs(i)<4&&j<7
    blocks.push([X,Z,w,d,h,k])
    blockCenter=[X+33+w/2,Z+d/2]
    box(X,Z,w,d,0,h,k)
    if(!near){blockCenter=[0,0];continue}
    box(X-.35,Z-.35,w+.7,d+.7,h,.85,k,2)
    const pent=2+Math.floor(rand()*7)*2
    box(X+4,Z+4,w-8,d-8,h+.86,pent,k,pent>7?1:2)
    box(X+7,Z+7,w*.32,d*.32,h+pent+.9,2.8,k,2)
    if(h>95&&k%2<1)box(X+9,Z+9,.5,.5,h+pent+3,13,k,2)
    for(let n=0;n<3;n++)box(X+w-8,Z+6+n*4,2,2,h+pent+.9,.8,k,2)
    blockCenter=[0,0]
   }
  }
 }
 flat(-54,-20,39,40,.02,4)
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
    quad([X-r,1,Z],[X+r,1,Z],[X+r,1+2*r,Z],[X-r,1+2*r,Z],2,2,5,rand()*100,1)
   }
  }
  for(let j=0;j<130;j++){
   const z=(j+rand()*.37)*4.4-95
   if(Math.abs(z-92*Math.round(z/92))>35)continue
   const x=side*(2.3+3.65*((j+Math.floor(rand()*1.4))%3))
   const k=rand()
   box(x-1,z,2,4.6,.04,1.05,k,6)
   box(x-.84,z+.82,1.68,2.75,1.06,.56,k,6)
   for(let offset of [-.69,.69])lamps.push([x+offset,.77,z-.05,.9,side])
  }
 }
 const solid=data.length/10
 for(const [x,y,z,r,k] of lamps){
  const a=r*5
  quad([x-a,y-a,z],[x+a,y-a,z],[x+a,y+a,z],[x-a,y+a,z],2,2,7,k,1)
 }
 const vertex=`
 attribute vec3 point;
 attribute vec2 districtBlock;
 uniform vec2 support;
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
  vec2 xz=mat2(a,b,-b,a)*(point.xz+vec2(33.,0.)-focus.xz);
  vec2 center=mat2(a,b,-b,a)*(districtBlock-focus.xz);
  float height=point.y-focus.y;
  dist=camera.z+c*xz.y-s*height;
  vec2 plane=vec2(xz.x,c*height+s*xz.y);
  gl_Position=vec4(plane*frame.xy+frame.zw*dist,dist*1.0008-2.,dist);
  if(distance(districtBlock,support)>0.1 && length(districtBlock)>1. && center.y < -16. && abs(center.x)<min(58.,camera.z*.26+16.) && camera.x<1.24)
    gl_Position=vec4(2.,2.,2.,1.);
  v=uv;m=material;p=point;
 }`
 const pixel=`
 precision highp float;
 varying vec2 v;
 varying vec3 m,p;
 varying float dist;
 uniform vec4 camera;
 uniform vec4 damage;
 float hash(vec2 a){
  vec3 q=fract(vec3(a.xyx)*vec3(.1031,.1030,.0973));
  q+=dot(q,q.yzx+33.33);
  return fract((q.x+q.y)*q.z);
 }
 float stripe(float x,float w){return step(fract(x),w);}
 void main(){
  float k=m.y;
  float grain=hash(gl_FragCoord.xy);
  vec3 color;
  vec3 amber=vec3(1.,.58,.24);
  float haze=1.-exp(-max(0.,dist-camera.z+45.)*.0026);
  float rim=smoothstep(2.,78.,p.y+16.*sin(k));
  if(m.x<.5){
   vec2 q=mod(p.xz+vec2(54.,46.),vec2(108.,92.))-vec2(54.,46.);
   float road=abs(q.x),crossing=abs(q.y);
   float reflection=pow(hash(floor(p.xz*vec2(3.,.18))),4.);
   color=vec3(.105,.15,.164)+vec3(.065,.066,.075)*sin(road*1.8)+grain*.038;
   color+=vec3(.58,.26,.08)*reflection*step(road,13.);
   if(crossing>40.)color*=.8;
   if(road<13.&&crossing<32.){
    color+=.22*stripe(road/3.65,.04)*stripe(p.z/6.,.47);
    color+=amber*.35*step(road,.22);
   }
   if(abs(crossing-35.)<1.65&&road<14.)color+=.39*stripe(p.x/1.2,.56);
   if(abs(road-12.)<1.1&&crossing>39.)color+=.36*stripe(p.z/1.2,.56);
  }else if(m.x>7.5){
   vec2 uv=v/vec2(1.68,3.22);
   vec2 st=fract(uv);
   float room=hash(floor(uv)+k);
   float light=step(.77,room);
   vec3 pane=mix(vec3(.025,.094,.142),vec3(.40,.58,.67),smoothstep(0.,65.,p.y));
   pane=mix(pane,vec3(.99,.56,.23),m.z*.69);
   color=pane*(.71+room*.35);
   if(light>.5)color=mix(color,vec3(1.,.81,.44),room);
   if(st.y<.18)color*=.26;
   if(st.x<.059||st.y<.035)color=vec3(.78,.74,.59);
   if(m.x>8.5)color=vec3(.36,.42,.44)+.065*hash(floor(v));
   if(damage.w>0.){
    float reach=distance(p,damage.xyz)+room*3.;
    if(reach<9.)color*=.19+.6*hash(floor(v*2.));
    if(reach<12.&&room<.21)discard;
   }
   gl_FragColor=vec4(color,1.);return;
  }else if(m.x<1.5){
   vec2 tile=v/vec2(1.34+fract(k)*1.4,3.5);
   vec2 cell=floor(tile),st=fract(tile);
   float room=hash(cell+k),floorTint=hash(vec2(cell.y,k));
   float sun=m.z*smoothstep(.12,.85,rim)*(.4+.6*fract(k));
   float glass=step(.09+mod(floor(k),3.)*.055,st.x)*step(.22,st.y)*step(st.y,.94);
   vec3 stone=mix(vec3(.085,.128,.146),vec3(.35,.355,.34),fract(k*.61));
   vec3 wall=stone*(.54+.35*m.z)+sun*vec3(.78,.415,.15);
   vec3 pane=mix(vec3(.018,.056,.07),vec3(.215,.33,.355),.18+.49*rim+.2*room);
   pane*=.43+.35*floorTint+.32*room;
   pane+=vec3(.53,.235,.07)*sun*(.5+.45*room);
   float lit=step(.92+.066*sin(k),room);
   pane=mix(pane,vec3(1.,.65+.22*floorTint,.32+.34*room)*(.56+floorTint*.66),lit);
   if(st.y>.85)pane*=.65;
   color=mix(wall,pane,glass);
   color+=.05*stripe(tile.x,.032)+.055*stripe(tile.y,.033);
   color*=.6+.4*smoothstep(0.,24.,p.y);
   if(fract(k)>.53&&mod(cell.y,8.)<1.)color*=.64;
  }else if(m.x<2.5){
   color=vec3(.095,.15,.16)+m.z*rim*vec3(.68,.32,.095);
   color*=.7+.25*hash(floor(v*1.8)+k);
   if(min(v.x,v.y)<.45)color+=.16;
  }else if(m.x<4.5){
   color=vec3(.14,.194,.20)*(.77+.3*hash(floor(v/2.5)));
   color-=.035*max(stripe(v.x/2.5,.047),stripe(v.y/2.5,.047));
   if(m.x>3.5){
    color+=.06+vec3(.075,.038,.01)*smoothstep(-30.,27.,p.x);
    if(abs(abs(p.x+34.5)-18.)<.12||abs(abs(p.z)-18.)<.12)color+=amber*.67;
    vec2 local=p.xz+vec2(33.,0.);
    color*=.41+.59*smoothstep(6.,21.,length(local));
    color*=1.-.5*(1.-smoothstep(5.,14.,abs(local.x-.35*local.y)))*smoothstep(0.,6.,local.y);
   }
  }else if(m.x<5.5){
   float n=hash(floor(v*15.)+k);
   if(length(v-1.)>.83+n*.17)discard;
   color=vec3(.027,.09,.078)*(.4+.85*n)+vec3(.17,.089,.008)*n*v.y*(1.-v.x*.46);
  }else if(m.x<6.5){
   color=p.y>1.1?vec3(.14,.19,.2):k>.8?amber*.9:vec3(.16,.19,.19)*(.45+1.4*k);
  }else{
   float r=length(v-1.);
   float shine=exp(-r*5.)*.84+exp(-r*18.)*3.4;
   gl_FragColor=vec4((k>0.?vec3(1.,.59,.25):vec3(1.,.13,.024))*shine*(1.-haze),1.);
   return;
  }
  vec3 fog=mix(vec3(.27,.345,.39),vec3(1.,.625,.36),smoothstep(.45,1.,haze));
  color=mix(color,fog,haze);
  color+=vec3(.36,.157,.039)*smoothstep(33.,110.,p.y)*m.z*step(m.x,2.5)*(1.-haze);
  color+=(grain-.5)*.032;
  gl_FragColor=vec4(color,1.);
 }`

 function camera(t,W,H,x,y,size,model){
  const {target,radius,view}=model
  const angle=view.pitch*t+1.4*(1-t),turn=view.turn-.42*(1-t)
  const distance=radius*4.5+390*(1-t)**1.55
  const lens=size*1.72*view.zoom
  return {angle,turn,distance,lens,x,y,focus:[target[0],target[1],-target[2]]}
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
  fn.obstacles=obstacles
  return fn
 }
 if(!gl){
  // A painter's projection for browsers with hardware acceleration disabled.
  const ctx=surface.getContext('2d')
  return renderer((t,W,H,x,y,size,model)=>{
   const cam=camera(t,W,H,x,y,size,model),a=cam.angle
   const project=([X,Y,Z])=>projection(cam,[X+33,Y,-Z])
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
    poly(face.map(screen),'#36576a')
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
 for(const [name,n,offset] of [['point',3,0],['uv',2,12],['material',3,20],['districtBlock',2,32]]){
  const location=gl.getAttribLocation(program,name)
  gl.enableVertexAttribArray(location);gl.vertexAttribPointer(location,n,gl.FLOAT,false,40,offset)
 }
 }
 const dynamic=gl.createBuffer()
 const cameraLoc=gl.getUniformLocation(program,'camera'),frameLoc=gl.getUniformLocation(program,'frame')
 const count=data.length/10
 data.length=0
 gl.clearColor(1,.72,.47,1);gl.enable(gl.DEPTH_TEST)
 gl.blendFunc(gl.ONE,gl.ONE)
 return renderer((t,W,H,x,y,size,model)=>{
  const cam=camera(t,W,H,x,y,size,model)
  gl.uniform3fv(gl.getUniformLocation(program,'focus'),cam.focus)
  gl.uniform2fv(gl.getUniformLocation(program,'support'),model.support)
  const [ix,iy,iz]=model.impact
  gl.uniform4f(gl.getUniformLocation(program,'damage'),ix-33,iy,-iz,model.hit?1:0)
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
    const u=cap?p[0]:((p[0]-a[0])*(b[0]-a[0])+(p[2]-a[2])*(b[2]-a[2]))/len
    vertices.push(X-33,Y,-Z,u*model.unit,(cap?p[2]:p[1])*model.unit,cap?9:8,k+1,sun,0,0)
   }
   for(let i=2;i<pts.length;i++){add(0);add(i-1);add(i)}
  }
  bind(dynamic)
  gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(vertices),gl.DYNAMIC_DRAW)
  gl.drawArrays(gl.TRIANGLES,0,vertices.length/10)
  bind(buffer)
  gl.enable(gl.BLEND);gl.depthMask(false)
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
 const near=obstacles.filter(b=>b.range<100)
 function pose(t){
  const theta=t*end,tilt=u*(1-t)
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
  const transform=p=>{const v=raw(p);v[1]+=.06-bottom;return v}
  return transform
 }
 let support=[0,0]
 function hit(t){
  const transform=pose(t)
  for(const face of faces){
   const pts=face.map(transform)
   for(const box of near){
    if(pts.every(p=>p[0]<box.x0)||pts.every(p=>p[0]>box.x1)||pts.every(p=>p[2]<box.z0)||pts.every(p=>p[2]>box.z1)||pts.every(p=>p[1]>box.y1))continue
    const point=contactPolygon(pts,box.planes)
    if(point){support=box.blockCenter;return point}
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
  const low=vertices.map(resting).filter(p=>p[1]<.08)
  impact=low.reduce((a,b)=>along(a)>along(b)?a:b)
 }
 return {pose,stop,support,impact,supported:stop<.99999}
}
function makeTownModel(faces,unit,tilt,edge,progress,obstacles,cache,key){
 if(!cache.plan||cache.key!==key){
  cache.plan=towerPose(faces,unit,tilt,edge,progress>0,obstacles)
  cache.key=key
 }
 const plan=cache.plan
 const transform=plan.pose(progress*plan.stop)
 const world=faces.map(f=>f.map(transform))
 const bounds=[Infinity,Infinity,Infinity],max=[-Infinity,-Infinity,-Infinity]
 for(const face of world)for(const p of face)for(let i=0;i<3;i++){
  bounds[i]=Math.min(bounds[i],p[i]);max[i]=Math.max(max[i],p[i])
 }
 const target=bounds.map((x,i)=>(x+max[i])/2)
 const radius=Math.hypot(...target.map((x,i)=>x-bounds[i]))
 return {faces,world,unit,transform,target,radius,support:plan.support,impact:plan.impact,supported:plan.supported}
}
function impactFX(ctx,project,point,age){
 const [x,y,z]=point
 const rand=i=>Math.abs(Math.sin(i*78.123)*10007)%1
 ctx.save()
 for(let i=1;i<76;i++){
  const dx=rand(i)*2-1,dz=rand(i+83)*2-1
  const t=Math.min(1,age/(.46+rand(i+19)*.45))
  const puff=i<38
  if(puff&&age>=1.65)continue
  const h=puff?age*(3+rand(i+1)*6):4*t*(1-t)*(2+rand(i+7)*5)
  const d=puff?age*10:12*t
  const a=project([x+dx*d,y+h+.22,z+dz*d])
  ctx.translate(...a)
  if(puff){
   const r=(4+age*22)*(.6+rand(i))
   const cloud=ctx.createRadialGradient(0,0,0,0,0,r)
   cloud.addColorStop(0,'#f1d2ad');cloud.addColorStop(1,'#beada000')
   ctx.globalAlpha=.27*Math.pow(1-age/1.65,1.4)
   ctx.fillStyle=cloud;ctx.fillRect(-r,-r,2*r,2*r)
  }else{
   ctx.globalAlpha=.92;ctx.fillStyle=i%4?'#55483c':'#ddaa71'
   ctx.save();ctx.rotate(t*i);ctx.fillRect(-1,-1,1.2+rand(i+2)*4,2.4);ctx.restore()
  }
  ctx.translate(-a[0],-a[1])
 }
 ctx.restore()
}
