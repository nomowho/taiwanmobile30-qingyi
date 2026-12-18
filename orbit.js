// Perspective projection of a pleated torus. Sort each facet by depth before painting.
function orbital(cv){
 const ctx=cv.getContext('2d'),TAU=Math.PI*2,cos=Math.cos,sin=Math.sin;
 const colors=['#ee315d','#ed1876','#c22492','#7136aa','#3453a4','#0375ac','#009aa5','#09a97e','#81bf48','#ffbc1c','#ffdc31','#ffb100','#ff8300','#ff6204','#ff3919','#fc313f'];
 const three=new Path2D('M-161 -119 C-131 -176 -64 -199 7 -191 C94 -183 141 -138 140 -81 Q139 -27 80 -4 C134 9 155 47 150 97 C141 174 60 204 -18 194 Q-133 185 -164 100 L-80 64 C-68 99 -39 119 5 116 C68 111 73 40 6 39 L-52 39 L-52 -32 L-1 -32 C55 -33 62 -96 12 -111 Q-48 -128 -81 -80 Z');
 let tx=0,ty=0,x=0,y=0,tm=0,last=0,raf=0,onscreen=true;
 function digit(t){
  ctx.save();ctx.translate(264,320+8*sin(t+1));ctx.transform(.97,-.16,-.025,1.015,0,0);
  ctx.shadowColor='#9a35087d';ctx.shadowBlur=cv.width*.037;ctx.shadowOffsetY=cv.width*.029;
  ctx.fillStyle='#bd4513';ctx.translate(19,20);ctx.fill(three);ctx.translate(-19,-20);ctx.shadowColor='transparent';
  let grad=ctx.createLinearGradient(-15,-186,3,200);
  ['#ffecc9','#ffa540','#ffd8a2','#f28424','#fff0cb','#f99842','#ffc77e','#f69332'].forEach((c,i)=>grad.addColorStop(i/7,c));
  ctx.fillStyle=grad;
  for(let d=22;d>0;d--){ctx.translate(d*.92,d);ctx.fill(three);ctx.translate(-d*.92,-d)}
  grad=ctx.createLinearGradient(-80,-190,105,160);
  ['#fff','#fff','#ffe8c8','#fff6e2','#fff'].forEach((c,i)=>grad.addColorStop(i/4,c));
  ctx.fillStyle=grad;ctx.strokeStyle='white';ctx.lineWidth=3;ctx.stroke(three);ctx.fill(three);
  ctx.restore()
 }
 function ring(t){
  const faces=[], n=32,m=10,ax=-.27+.12*sin(t*.7)+y*.25,ay=.23+.16*cos(t*.55)+x*.29,rot=t*.108-.25;
  function vert(i,j){
   let a=i*TAU/n+rot, b=j*TAU/m+a*.5+.4*sin(t*.6),r=72+(i%2?7:-6);
   const R=156+cos(b)*r; a+=.139*sin(b)+.035*cos(b);
   const u=R*cos(a),v=R*sin(a),w=r*sin(b);
   const vv=v*cos(ax)-w*sin(ax),z=v*sin(ax)+w*cos(ax),uu=u*cos(ay)+z*sin(ay),zz=z*cos(ay)-u*sin(ay),f=1150/(1150-zz);
   return [uu*f,vv*f,zz];
  }
  const grid=Array.from({length:n+1},(_,i)=>Array.from({length:m+1},(_,j)=>vert(i,j)));
  function tri(a,b,c,i,j,k){
   let u=b[0]-a[0],v=b[1]-a[1],w=b[2]-a[2],p=c[0]-a[0],q=c[1]-a[1],r=c[2]-a[2],Z=u*q-v*p;
   if(Z<0)return;
   let X=v*r-w*q,Y=w*p-u*r;
   const light=(-.42*X-.72*Y+.54*Z)/Math.hypot(X,Y,Z);
   let val=light*.25+.04+(i%2?-.09:.04)+(k?-.035:.04);
   let col=parseInt(colors[Math.floor(i/2)].slice(1),16);
   function channel(v){return Math.round(val>0?v+(255-v)*val:v*(1+val*1.53))}
   faces.push([a,b,c,(a[2]+b[2]+c[2])/3,'rgb('+[col>>16,(col>>8)&255,col&255].map(channel).join(',')+')']);
  }
  for(let i=0;i<n;i++)for(let j=0;j<m;j++){
    const a=grid[i][j],b=grid[i+1][j],c=grid[i+1][j+1],d=grid[i][j+1];tri(a,b,c,i,j,0);tri(a,c,d,i,j,1);
  }
  ctx.save();ctx.translate(572,273+10*sin(t));ctx.rotate(-.28);
  faces.sort((a,b)=>a[3]-b[3]);ctx.lineJoin='round';ctx.lineWidth=1.2;
  for(let [a,b,c,z,clr] of faces){ctx.beginPath();ctx.moveTo(a[0],a[1]);ctx.lineTo(b[0],b[1]);ctx.lineTo(c[0],c[1]);ctx.closePath();ctx.fillStyle=ctx.strokeStyle=clr;ctx.fill();ctx.stroke()}
  ctx.restore()
 }
 function orbit(front,t){
  ctx.save();ctx.translate(436,299);ctx.rotate(-.394);
  ctx.lineWidth=1.15;ctx.strokeStyle=front?'#fff9':'#fffd';
  ctx.beginPath();ctx.ellipse(0,0,435,135,0,front?0:Math.PI,front?Math.PI:TAU);ctx.stroke();
  for(let i=0;i<4;i++){
   const a=(i*1.65+t*.23+.37)%TAU;if(front!==(a<Math.PI))continue;
   ctx.fillStyle=['#fff','#ff7b16','#fff','#ff355e'][i];ctx.beginPath();ctx.arc(435*cos(a),135*sin(a),i%2?9:5,0,TAU);ctx.fill()
  }ctx.restore()
 }
 function frame(ts){
  if(!onscreen)return;
  if(!paused)raf=requestAnimationFrame(frame);
  if(ts&&ts-last<31)return;
  if(!paused)tm+=Math.min(.06,(ts-last)/1000);
  last=ts;x+=(tx-x)*.085;y+=(ty-y)*.085;
  const t=tm;
  ctx.setTransform(cv.width/880,0,0,cv.height/630,0,0);ctx.clearRect(0,0,880,630);
  ctx.save();ctx.translate(450,550);ctx.scale(1,.096);let sh=ctx.createRadialGradient(0,0,0,0,0,340);sh.addColorStop(0,'#9c360c61');sh.addColorStop(1,'#ba4a0000');ctx.fillStyle=sh;ctx.fillRect(-340,-340,680,680);ctx.restore();
  ctx.translate(9*x,9*y);orbit(false,t);ring(t);digit(t);orbit(true,t)
 }
 function size(){let d=Math.min(2,devicePixelRatio*1.22);cv.width=Math.round(cv.clientWidth*d);cv.height=Math.round(cv.clientHeight*d);cancelAnimationFrame(raf);frame(0)}
 const rz=new ResizeObserver(size);rz.observe(cv);
 const io=new IntersectionObserver(([i])=>{onscreen=i.isIntersecting;cancelAnimationFrame(raf);if(onscreen)frame(0)});io.observe(cv);
 cv.onpointermove=e=>{if(paused)return;tx=e.offsetX/cv.clientWidth*2-1;ty=e.offsetY/cv.clientHeight*2-1};
 cv.onpointerleave=()=>tx=ty=0;size();
 return ()=>{onscreen=false;rz.disconnect();io.disconnect();cancelAnimationFrame(raf)}
}
