// Orthographic projection of a tower with rotating square floors.
const blue='#a7d9ff',gold='#ffc462'
let art=''
function path(points,color=blue,width=1,opacity=1,fill='none',dash=''){
 art+='<path d="M'+points.join('L')+'" stroke="'+color+'" stroke-width="'+width+'" opacity="'+opacity+'" fill="'+fill+'" stroke-dasharray="'+dash+'"/>'
}
for(let i=-12;i<=12;i++){
 for(const d of [-1,1]){
 const length=Math.sqrt(144-i*i)*13
 path([[280+i*13-length,500+(i*13+length)*d*.32],[280+i*13+length,500+(i*13-length)*d*.32]],blue,.8,.24)
 }
}
for(const r of [175,213,220])art+='<ellipse cx="280" cy="500" rx="'+r+'" ry="'+r*.32+'" fill="none" stroke="'+blue+'" opacity=".48"/>'
path([[280,5],[280,590]],gold,1,.75,'none','7 5')
function floorAt(z,k){
 const t=z/32,a=.33+1.24*t+k*Math.PI/2,r=153-76*t-31*Math.sin(t*Math.PI)
 return [280+r*Math.cos(a),500-434*t+r*Math.sin(a)*.32]
}
function ring(z){return [0,1,2,3,4].map(k=>floorAt(z,k))}
for(const z of [0,32]){
 const pts=ring(z)
 for(const [x,y] of pts)path([[x,y],[x,z?14:573]],blue,.8,.5,'none','4 4')
}
for(let z=0;z<32;z++){
 const order=[0,1,2,3].sort((a,b)=>floorAt(z,a)[1]+floorAt(z,a+1)[1]-floorAt(z,b)[1]-floorAt(z,b+1)[1])
 for(const k of order){
 const [a,b,c,d]=[floorAt(z,k),floorAt(z,k+1),floorAt(z+1,k+1),floorAt(z+1,k)]
 const light=b[0]<a[0]
 path([a,b,c,d,a],blue,.85,light?.95:.34,light?(k===0?'#37769f':'#143c61'):'#0d2841')
 if(light){
 const mix=(p,q,t)=>p.map((x,j)=>x+(q[j]-x)*t)
 for(let i=1;i<12;i++)path([mix(a,b,i/12),mix(d,c,i/12)],'#e5f6ff',.85,.56)
 path([a,d],'white',1.8)
 path([b,c],'white',1.8)
 path([a,b],z%8===0?gold:'#d5f3ff',z%8===0?2.8:1.2)
 }
 }
}
path(ring(32),'white',2,1,'#528cb3')
for(const k of [0,1])path([floorAt(32,k),floorAt(32,k+2)],blue)
path([[280,14],[280,66]],gold,1.5)
art+='<circle cx="280" cy="66" r="4" fill="'+gold+'"/>'
path([[215,66],[60,66],[60,500],[120,500]],blue,1,.65)
for(const y of [66,500])path([[54,y+6],[66,y-6]],gold,2)
art+='<text x="44" y="286" fill="'+gold+'" font-family="Georgia" font-style="italic" font-size="26">h</text>'
$('#tower').innerHTML=art
