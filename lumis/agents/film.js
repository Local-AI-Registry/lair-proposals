/* The film: 1 pencil drawing with real depth, 1 camera, 1 take. Scroll is the clock.
   Each point of the drawing sits at its true distance, so the camera can move through it.
   The world is drawn outward from her portrait, and closes back to it at the end. */
(async()=>{
const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),ss=(x,a,b)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)},mix=(a,b,k)=>a+(b-a)*k;
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches,stage=$('#stage'),story=$('#story'),END=32.8,TOT=END,IW=3072,IH=2048;
const cv=$('#film'),gl=cv.getContext('webgl2',{antialias:false,alpha:false,powerPreference:'high-performance'});
if(!gl){$('#load').textContent='This browser can’t show the story. The candidates are below.';$('#book').classList.add('in');return}
const small=Math.min(innerWidth,innerHeight)<760&&innerWidth<1000;
const pic=u=>new Promise((r,x)=>{const i=new Image();i.onload=()=>r(i);i.onerror=()=>x(new Error(u));i.src=u});
const [iD,iN,iO]=await Promise.all([pic(small?'art/daym.webp':'art/day.webp'),pic(small?'art/nightm.webp':'art/night.webp'),pic('art/order.webp'),...['500 40px Geist','400 40px Garamond','700 40px Garamond','40px Pinyon','700 40px Fraktur'].map(f=>document.fonts.load(f))]);
const sh=(t,c)=>{const s=gl.createShader(t);gl.shaderSource(s,c);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(s));return s};
const pg=gl.createProgram();
gl.attachShader(pg,sh(gl.VERTEX_SHADER,`#version 300 es
precision highp float;layout(location=0)in vec3 a;uniform vec3 C;uniform vec4 F;uniform vec3 V;uniform vec2 L;out vec2 uv;
void main(){uv=a.xy;float z=a.z;
 /* she breathes */ float b=smoothstep(.62,.30,abs(a.x-.478)*2.6+abs(a.y-.56)*.8);vec2 q=vec2((a.x-.5)*1.5,.5-a.y)*z;q.y+=b*L.x*z;
 vec2 p=(q-C.xy)/(z-C.z);vec2 s=F.xy+vec2(p.x,-p.y)*F.z;
 gl_Position=vec4(s.x/V.x*2.-1.,1.-s.y/V.y*2.,z*.3,1.);}`));
gl.attachShader(pg,sh(gl.FRAGMENT_SHADER,`#version 300 es
precision highp float;in vec2 uv;uniform sampler2D D,N,O;uniform vec3 paper;uniform vec4 K;uniform vec2 L;out vec4 o;
void main(){vec2 u=uv;
 /* her hand writes */ float h=smoothstep(.075,.0,length((uv-vec2(.352,.700))*vec2(1.,.80)));u-=h*vec2(L.y,-L.y*.55+sin(L.y*900.)*.0004);
 float d=min(1.,texture(D,u,-.6).r*1.004),n=texture(N,u,-.6).r;
 float r=texture(O,vec2(uv.x,uv.y*.5)).r*3400.-1000.,s=texture(O,vec2(uv.x,.5+uv.y*.5)).r;
 float g=r+(s-.5)*190.+d*24.,m=smoothstep(0.,60.,K.x-g);
 /* first pass of the opening: light strokes, then dark */ m*=smoothstep(0.,.22,K.y*1.25-(s*.55+d*.45));
 float day=1.-(1.-d)*m;
 /* night: the lamp side goes last, and the paper edge always matches the page */ vec2 e=smoothstep(vec2(0.),vec2(.10,.12),min(uv,1.-uv));float in1=e.x*e.y;
 float k=mix(K.w,smoothstep(0.,.55,K.z*1.55-(1.-smoothstep(.05,.62,distance(uv,vec2(.16,.52))))*.45-s*.10),in1);
 vec3 c=mix(vec3(.965,.961,.953)*day,vec3(n),k);
 vec2 f=smoothstep(vec2(0.),vec2(.012,.018),min(uv,1.-uv));c=mix(paper,c,f.x*f.y);
 o=vec4(c,1.);}`));
gl.linkProgram(pg);if(!gl.getProgramParameter(pg,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(pg));gl.useProgram(pg);
const un=n=>gl.getUniformLocation(pg,n),uC=un('C'),uF=un('F'),uV=un('V'),uL=un('L'),uK=un('K'),uP=un('paper');
const an=gl.getExtension('EXT_texture_filter_anisotropic');
[iD,iN,iO].forEach((im,i)=>{gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL,gl.NONE);gl.pixelStorei(gl.UNPACK_ALIGNMENT,1);gl.texImage2D(gl.TEXTURE_2D,0,gl.R8,gl.RED,gl.UNSIGNED_BYTE,im);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);if(i<2){gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);if(an)gl.texParameterf(gl.TEXTURE_2D,an.TEXTURE_MAX_ANISOTROPY_EXT,4)}else gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR)});
gl.uniform1i(un('D'),0);gl.uniform1i(un('N'),1);gl.uniform1i(un('O'),2);
/* the drawing as a sheet of points, each at its own distance */
const far=d=>1/(.66+.46*d),GW=SCENE.gw,GH=SCENE.gh,DB=Uint8Array.from(atob(SCENE.d),c=>c.charCodeAt(0)),VX=new Float32Array(GW*GH*3),IX=new Uint16Array((GW-1)*(GH-1)*6);
for(let j=0,q=0;j<GH;j++)for(let i=0;i<GW;i++){VX[q++]=i/(GW-1);VX[q++]=j/(GH-1);VX[q++]=far(DB[j*GW+i]/255)}
for(let j=0,q=0;j<GH-1;j++)for(let i=0;i<GW-1;i++){const a=j*GW+i;IX[q++]=a;IX[q++]=a+GW;IX[q++]=a+1;IX[q++]=a+1;IX[q++]=a+GW;IX[q++]=a+GW+1}
gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,VX,gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,3,gl.FLOAT,false,0,0);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,IX,gl.STATIC_DRAW);gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);
const V={size:(w,h,p)=>{cv.width=Math.round(w*p);cv.height=Math.round(h*p);cv.style.width=w+'px';cv.style.height=h+'px'}};
const depthAt=(x,y)=>far(DB[Math.round(cl(y/IH)*(GH-1))*GW+Math.round(cl(x/IW)*(GW-1))]/255);

/* ---------- camera: [time, x, y, width, height on the drawing, slide x, slide y, push in, phone framing] ---------- */
const FACE=[958,142,1008];
const KEY=[
 [0,'port'],[.25,'port'],
 [1.5,1536,900,2500,1700,-.010,.004,-.03,[1530,900,1330,1700]],
 [2.35,1700,1050,2350,1600,.018,.006,.02,[1750,1080,1250,1350]],
 [3.35,2062,1546,1050,760,.034,.010,.10,[2062,1546,560,760]],[5.1,2062,1546,1000,720,.040,.010,.11,[2062,1546,530,730]],
 [6.2,2150,1300,1900,1350,.012,.012,.05,[2060,1260,1250,1300]],
 [7.4,2600,1380,1150,820,-.026,.010,.09,[2600,1380,900,900]],[9.45,2600,1380,1080,780,-.032,.010,.10,[2600,1380,860,860]],
 [10.15,2062,1546,1000,720,.030,.010,.10,[2062,1546,530,730]],[11.1,2062,1546,960,700,.036,.010,.11,[2062,1546,510,710]],
 [11.8,1300,900,2050,1450,.0,.012,.02,[1300,900,1250,1350]],
 [12.45,527,470,760,780,-.026,-.006,.08,[527,455,560,740]],[13.0,527,470,730,750,-.020,-.006,.09,[527,455,540,720]],
 [13.45,965,330,760,620,.0,-.006,.07,[965,330,520,560]],[13.95,965,330,740,600,.006,-.006,.08,[965,330,500,540]],
 [14.85,1130,1480,1350,900,-.030,.012,.09,[1060,1560,750,420]],[16.3,1180,1470,1250,840,.030,.012,.12,[1075,1555,715,400]],
 [17.25,1536,930,2350,1640,.010,.004,.0,[1530,930,1330,1700]],
 [18.1,1950,1080,2050,1420,.020,.006,.05,[1890,975,1440,1540]],[19.7,2080,1120,1850,1300,-.020,.006,.08,[1935,985,1380,1480]],
 [20.9,1536,900,2400,1650,-.008,.004,.0,[1530,900,1330,1700]],
 [22.1,'port'],[40,'port']];
let TB=0,vw=0,vh=0,mob=0,unit=0,cur=0,PR=1;
const boxOf=k=>{const t=k[0];if(!mob)return[vw*.665,vh*.52,vw*.62,vh*.90];
 const top=192,bot=TB+(t>3&&t<5.4?138:t>9.6&&t<11.3?96:10);
 if(t>14.6&&t<16.5)return[vw/2,vh*.735,vw,vh*.46];if(t>18&&t<20)return[vw/2,(404+vh-TB)/2,vw,vh-TB-404];return[vw/2,(top+vh-bot)/2,vw,vh-top-bot]};
const aim=k=>{const b=k[1]==='port'?PB():null;if(b)return{x:FACE[0]+FACE[2]/2,y:FACE[1]+FACE[2]/2,s:b.w/FACE[2],bx:b.x,by:b.y,o:[0,0,0]};const m=mob?k[8]:k.slice(1,5),q=boxOf(k);return{x:m[0],y:m[1],s:Math.min(q[2]/m[2],q[3]/m[3]),bx:q[0],by:q[1],o:[k[5],k[6],k[7]]}};
let S={};
function shoot(t){
 let i=0;while(i<KEY.length-2&&KEY[i+1][0]<=t)i++;const A=KEY[i],Z=KEY[i+1],x=cl((t-A[0])/(Z[0]-A[0])),a=aim(A),z=aim(Z),p=aim(KEY[Math.max(0,i-1)]),n=aim(KEY[Math.min(KEY.length-1,i+2)]),dt=Z[0]-A[0],d0=i?A[0]-KEY[i-1][0]:1,d1=KEY[Math.min(KEY.length-1,i+2)][0]-Z[0]||1;
 /* 1 smooth line through every mark: no stops, no jumps, no overshoot */
 const tan=(u,v,w,h1,h2)=>{const l=(v-u)/h1,r=(w-v)/h2;return l*r<=0?0:3*(h1+h2)/((2*h2+h1)/l+(h2+2*h1)/r)},x2=x*x,x3=x2*x;
 const H=f=>{const u=f(p),v=f(a),w=f(z),y=f(n),m0=i?tan(u,v,w,d0,dt):0,m1=tan(v,w,y,dt,d1);return(2*x3-3*x2+1)*v+(x3-2*x2+x)*dt*m0+(3*x2-2*x3)*w+(x3-x2)*dt*m1};
 const s=Math.exp(H(q=>Math.log(q.s))),fx=H(q=>q.x),fy=H(q=>q.y),bx=H(q=>q.bx),by=H(q=>q.by),ox=H(q=>q.o[0]),oy=H(q=>q.o[1]),oz=H(q=>q.o[2]);
 const fd=1.12,R=s*IH*(fd-oz)/fd,q=[(fx/IW-.5)*1.5*fd,(.5-fy/IH)*fd];
 S={R,C:[ox,oy,oz],X:bx-(q[0]-ox)/(fd-oz)*R,Y:by+(q[1]-oy)/(fd-oz)*R,s}}
const at=(x,y,z)=>[S.X+((x/IW-.5)*1.5*z-S.C[0])/(z-S.C[2])*S.R,S.Y-((.5-y/IH)*z-S.C[1])/(z-S.C[2])*S.R,0];
const spot=k=>{const z=far(SCENE.z[k]);return SCENE.q[k].map(p=>at(p[0],p[1],z))};
/* the biggest upright shape of a given ratio inside a drawn screen */
const inset=(q,r)=>{const l=(a,b,k)=>[mix(a[0],b[0],k),mix(a[1],b[1],k),0],w=Math.hypot(q[1][0]-q[0][0],q[1][1]-q[0][1]),h=Math.hypot(q[3][0]-q[0][0],q[3][1]-q[0][1]),k=Math.min(1,h*r/w),a=(1-k)/2;return[l(q[0],q[1],a),l(q[0],q[1],1-a),l(q[3],q[2],1-a),l(q[3],q[2],a)]};
function paint(p,ink,nt,pc,now){gl.viewport(0,0,cv.width,cv.height);gl.clearColor(...pc,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.uniform3f(uC,...S.C);gl.uniform4f(uF,S.X,S.Y,S.R,0);gl.uniform3f(uV,vw,vh,0);gl.uniform4f(uK,p,ink,nt,ss(nt,.08,.62));gl.uniform3f(uP,...pc);
 const w=calm?0:1;gl.uniform2f(uL,w*Math.sin(now*1.35)*.0011,w*(Math.sin(now*5.1)*.0011+Math.sin(now*8.3+1)*.0007)*ss(Math.sin(now*.7)+.7,0,.5));gl.drawElements(gl.TRIANGLES,IX.length,gl.UNSIGNED_SHORT,0)}

/* ---------- lock real screens onto drawn ones ---------- */
const px=p=>{const q=p.clone().project(cam);return[(q.x+1)/2*vw,(1-q.y)/2*vh,q.z]};
function pin(el,w,h,c,o){const on=o>.01&&c.every(p=>p[2]<1);if(el.on!==on){el.on=on;el.style.visibility=on?'visible':'hidden'}if(!on)return;el.style.opacity=o;
 const[a,b,d,e]=c,X=a[0]-b[0]+d[0]-e[0],Y=a[1]-b[1]+d[1]-e[1],x1=b[0]-d[0],x2=e[0]-d[0],y1=b[1]-d[1],y2=e[1]-d[1],D=x1*y2-x2*y1,g=(X*y2-x2*Y)/D,k=(x1*Y-X*y1)/D;
 const A=b[0]-a[0]+g*b[0],B2=e[0]-a[0]+k*e[0],C=a[0],D2=b[1]-a[1]+g*b[1],E=e[1]-a[1]+k*e[1],F=a[1];el.style.transform=`matrix3d(${A/w},${D2/w},0,${g/w},${B2/h},${E/h},0,${k/h},0,0,1,0,${C},${F},0,1)`}

/* ---------- words ---------- */
const words=$$('.w'),WT=[[1.0,1.9],[5.2,6.6],[11.2,12.1],[14.0,14.8],[16.9,17.8],[21.3,22.0]];
const CAPS=[[0,1.6,''],[1.6,5.2,'Text her. She texts back.'],[5.2,11.3,'Text, email or call. 1 memory.'],[11.3,14,'Only 1 Layla. No copies.'],[14,16.6,'She speaks up before you ask.'],[16.6,20.6,'After 5, she learns and builds.'],[20.6,99,'Meet her at the front desk.']];
let capNow='';const pop=(id,on)=>$(id).classList.toggle('on',!!on),vec=(u,x,y,z,r)=>u.set(x,y,z,r);
let pcol=[.965,.961,.953],ink=1,inkAt=0,ready=0,lastNight=-1;
function size(){const w=innerWidth,h=stage.clientHeight;TB=w<760?parseFloat(getComputedStyle($('#tbp')).height)||0:0;if(w===vw&&Math.abs(h-vh)<120&&vh)return;vw=w;vh=h;mob=vw<760;unit=vh*.66;story.style.height=(TOT*unit+vh)+'px';PR=Math.min(devicePixelRatio||1,mob?3:2);if(vw*vh*PR*PR>6e6)PR=Math.sqrt(6e6/(vw*vh));V.size(vw,vh,PR);}
/* the glass of the iPad in the photo, and what the camera looks at on it */
const DW=1200,DH=764,GLASS=[[464,345],[1334,345],[1355,914],[443,914]];
const HM=(()=>{const[a,b,d,e]=GLASS,X=a[0]-b[0]+d[0]-e[0],Y=a[1]-b[1]+d[1]-e[1],x1=b[0]-d[0],x2=e[0]-d[0],y1=b[1]-d[1],y2=e[1]-d[1],D=x1*y2-x2*y1,g=(X*y2-x2*Y)/D,k=(x1*Y-X*y1)/D;return[(b[0]-a[0]+g*b[0])/DW,(b[1]-a[1]+g*b[1])/DW,g/DW,(e[0]-a[0]+k*e[0])/DH,(e[1]-a[1]+k*e[1])/DH,k/DH,a[0],a[1]]})();
$('#dash').style.transform=`matrix3d(${HM[0]},${HM[1]},0,${HM[2]},${HM[3]},${HM[4]},0,${HM[5]},0,0,1,0,${HM[6]},${HM[7]},0,1)`;
const onGlass=(x,y)=>{const w=HM[2]*x+HM[5]*y+1;return[(HM[0]*x+HM[3]*y+HM[6])/w,(HM[1]*x+HM[4]*y+HM[7])/w]};
const boxIn=s=>{let e=$(s),x=0,y=0;const w=e.offsetWidth,h=e.offsetHeight;while(e&&e.id!=='dash'){x+=e.offsetLeft;y+=e.offsetTop;e=e.offsetParent}return[x,y,w,h]};
const PB=()=>mob?{x:vw/2,y:(232+vh-TB)/2,w:Math.min(vw*1.05,(vh-TB-268)*1.13)}:{x:vw*.70,y:vh*.53,w:Math.min(vh*.95,vw*.62)};
const LOB={c:[896.5,213],w:215};let TIL={c:[0,0],w:100},SPOT={};
function measure(){const t=boxIn('#tile img'),a=onGlass(t[0],t[1]+t[3]/2),b=onGlass(t[0]+t[2],t[1]+t[3]/2);TIL={c:[(a[0]+b[0])/2,(a[1]+b[1])/2],w:b[0]-a[0]};for(const i of[1,2,3])SPOT[i]=boxIn(`[data-p="${i}"]`)}
function glass(t){
 const side=!mob,B=side?[vw*.68,vh*.52,vw*.58,vh*.86]:[vw/2,(190+vh)/2,vw*.92,vh-190-16],spot=i=>{const b=SPOT[i];return{c:onGlass(b[0]+b[2]/2,b[1]+b[3]/2),s:Math.min(B[2]/(b[2]*.745),B[3]/(b[3]*.745)),x:B[0],y:B[1]}},top=i=>{const p=spot(i);if(!side)p.y=Math.min(p.y,212+SPOT[i][3]*.745*p.s/2);return p};
 const pb=PB(),on=q=>({c:q.c,s:pb.w/q.w,x:pb.x,y:pb.y});
 const dsk=side?{c:[896,280],s:Math.max(vh/1200,vw/1800)*1.02,x:vw*.60,y:0}:{c:[1000,280],s:Math.max(vw/700,(vh-212)/1094),x:vw/2,y:0};if(!side)dsk.y=212+(280-105)*dsk.s;if(side){dsk.x=Math.min(896*dsk.s,Math.max(vw-904*dsk.s,dsk.x));dsk.y=Math.min(280*dsk.s,Math.max(vh-920*dsk.s,vh*.34))}
 const all=side?{c:[899,630],s:Math.min(vw*.60/960,vh*.86/620),x:vw*.67,y:vh*.52}:{c:[899,630],s:vw*.98/950,x:vw/2,y:(190+vh)/2};
 const end=side?{c:[899,620],s:Math.max(vh/1200,vw/1800),x:vw/2,y:vh*.42}:{c:[899,630],s:vw*.98/950,x:vw/2,y:vh*.52};
 const lob=on(LOB),K=t<25.3?[[22.3,lob],[23.4,dsk],[24.4,dsk],[25.3,lob],[99,lob]]:[[25.3,on(TIL)],[26.45,all],[26.9,all],...[[27.45,1],[28.2,1],[28.8,2],[29.5,2],[30.05,3],[30.75,3]].map(a=>[a[0],top(a[1])]),[31.85,end],[99,end]];
 let i=0;while(K[i+1][0]<=t)i++;const A=K[i][1],Z=K[i+1][1],e=ss(t,K[i][0],K[i+1][0]),s=A.s*Math.pow(Z.s/A.s,e);
 /* pan in step with zoom, so it feels like 1 push of a hand */
 const u=Math.abs(Z.s/A.s-1)<.02?e:(s-A.s)/(Z.s-A.s),X=mix(A.x-A.c[0]*A.s,Z.x-Z.c[0]*Z.s,u),Y=mix(A.y-A.c[1]*A.s,Z.y-Z.c[1]*Z.s,u);
 const k=side?ss(t,30.75,31.85):0;return{x:mix(X,Math.min(0,Math.max(vw-1800*s,X)),k),y:mix(Y,Math.min(0,Math.max(vh-1200*s,Y)),k),s}}

/* what is on her laptop at night */
{const x=$('#uiCode').getContext('2d');x.fillStyle='#191a1d';x.fillRect(0,0,1024,640);x.fillStyle='#232529';x.fillRect(0,0,190,640);let r=5;const R=()=>(r=r*16807%2147483647)/2147483647;for(let i=0;i<11;i++){x.fillStyle='#5d6068';x.fillRect(28,44+i*34,60+R()*80,9)}let ind=0;for(let i=0;i<19;i++){ind=Math.max(0,Math.min(4,ind+(R()*3|0)-1));x.fillStyle='#4b4e56';x.fillRect(216,42+i*30,18,9);let u=262+ind*34;for(let k=0;k<2+R()*4;k++){const w=30+R()*110;if(u+w>980)break;x.fillStyle=['#f4f4f5','#b9bbc1','#8a8d95','#dfe0e3'][R()*4|0];x.fillRect(u,40+i*30,w,12);u+=w+14}}}
function draw(t,now){
 STORY.t=t;
 /* her world becomes 1 live tile on your dashboard, on a real iPad */
 const ph=$('#photo'),fm=$('#film'),pf=$('#pf'),nc=$('#ncard'),end=t>22.3;fm.style.visibility=end?'hidden':'visible';
 if(end){const c=glass(t),desk=t<25.3,k=desk?ss(t,22.4,23.0)*(1-ss(t,24.7,25.2)):ss(t,25.4,26.0);ph.classList.toggle('lob',desk);ph.style.visibility=k>0?'visible':'hidden';ph.style.opacity=k;ph.style.transform=`translate(${c.x}px,${c.y}px) scale(${c.s})`;
  const q=desk?LOB:TIL,w=q.w*c.s;pf.style.visibility=k<1?'visible':'hidden';pf.style.opacity=1-ss(k,.55,1);pf.style.width=pf.style.height=w+'px';pf.style.transform=`translate(${c.x+q.c[0]*c.s-w/2}px,${c.y+q.c[1]*c.s-w/2}px)`;
  const nk=desk?ss(t,23.15,23.5)*(1-ss(t,24.35,24.6)):0;nc.style.visibility=nk>0?'visible':'hidden';nc.style.opacity=nk;if(nk>0){const h=nc.offsetHeight,W=nc.offsetWidth;nc.style.transform=`translate(${Math.max(12,Math.min(vw-W-12,c.x+896*c.s-W/2))}px,${Math.min(vh-TB-h-18,c.y+456*c.s+(mob?16:22))+(1-nk)*16}px)`}}
 else for(const e of[ph,pf,nc])e.style.visibility='hidden';
 const nt=ss(t,16.4,17.7)*(1-ss(t,19.85,20.9));
 if(nt!==lastNight){lastNight=nt;pcol=[[.965,.961,.953],[.0745,.0745,.0745]].reduce((A,Z)=>A.map((q,i)=>mix(q,Z[i],ss(nt,.08,.62))));const s='rgb('+pcol.map(q=>Math.round(q*255))+')';stage.style.background=s;stage.style.setProperty('--vc',s);document.body.classList.toggle('night',nt>.34)}
 const P=mix(0,2700,Math.pow(t<10?ss(t,.12,2.3):1-ss(t,20.75,22.1),1.25));
 if(!end){shoot(t);paint(P,ink>=1?1.3:ink,nt,pcol,now)}
 /* screens: they sit in the drawing, then lift out into the real world */
 const flat=(r,x0,y0,x1,y1,mx=9)=>{const z=Math.min((x1-x0)/r[0],(y1-y0)/r[1],mx),w=r[0]*z,h=r[1]*z,x=(x0+x1-w)/2,y=(y0+y1-h)/2;return[[x,y],[x+w,y],[x+w,y+h],[x,y+h]]},rise=(q,to,k)=>q.map((c,i)=>[mix(c[0],to[i][0],k),mix(c[1],to[i][1],k),0]);
 const area=b=>mob?[14,200,vw-14,vh-TB-b]:[vw*.40,vh*.07,vw*.94,vh*.95],ph0=t<22?spot('phone'):0;
 if(t<22.2){
 {const k=ss(t,2.75,3.5)*(1-ss(t,5.15,5.7)),e=$('#uiPhone');pin(e,330,710,rise(ph0,flat([350,730],...area(150),mob?.95:1.05),k),ss(t,2.5,2.8)*(1-ss(t,5.5,5.8)));e.classList.toggle('lift',k>.02);e.style.setProperty('--b',k)}
 {const e=$('#uiMail'),mw=mob?390:620,mh=e.offsetHeight||600,k=ss(t,7.05,7.8)*(1-ss(t,9.45,9.95));pin(e,mw,mh,rise(inset(spot('lap'),mw/mh),flat([mw,mh],...area(14),1.12),k),ss(t,6.6,7.0)*(1-ss(t,9.75,10.05)));e.classList.toggle('in',t>7.6&&t<9.6)}
 {const k=ss(t,9.75,10.3)*(1-ss(t,11.15,11.65)),e=$('#uiDock');pin(e,330,710,rise(ph0,flat([350,730],...area(104),mob?.98:1.05),k),ss(t,5.8,6.1)*(1-ss(t,16.4,17)));e.classList.toggle('lift',k>.02);e.style.setProperty('--b',k)}
 const wd=1-ss(nt,.1,.6),wl=a=>ss(P,a+60,a+260)*wd;
 pin($('#uiCert'),500,720,spot('cert'),wl(950));pin($('#uiDip'),340,350,spot('dip'),wl(420));
 {const k=ss(t,13.15,13.6)*(1-ss(t,14.1,14.55)),e=$('#uiDoc');pin(e,420,558,rise(inset(spot('small'),.753),flat([420,558],...area(16),1.32),k),wl(420));e.style.setProperty('--b',k);e.style.zIndex=k>0?13:''}
 pin($('#uiCode'),1024,640,spot('lap'),ss(nt,.3,.8))
 }else for(const e of $$('#stage>.ui')){e.style.visibility='hidden';e.on=false}
 if(t>2.5&&t<6)for(const e of chat.children)e.classList.toggle('on',t>=e.at);chat.style.paddingBottom='8px';
 pop('#textpop',t>3.4&&t<5.1);
 if(t>6.8&&t<11.6){[...$('#trans').children].forEach((e,i)=>e.classList.toggle('on',t>9.95+i*.16))}
 pop('#callpop',t>10.0&&t<11.25);
 NOTES.forEach((n,i)=>nts[i].classList.toggle('on',t>n[0]&&t<n[1]));
 const N=$('#notes');if(mob)N.style.transform=`translate(12px,196px) scale(${(vw-24)/360})`;else N.style.transform=`translate(${clampX(vw*.02)}px,${Math.max(vh*.50,360)}px) scale(${Math.min(1,vw*.30/360)})`;
 /* words */
 words.forEach((w,i)=>w.style.setProperty('--p',ss(t,...WT[i]).toFixed(3)));
 $('#book').style.transform=`scale(${mix(1,mob?.60:.56,ss(t,.75,1.7))})`;$('#book').style.opacity=1-ss(t,24.9,25.15);
 $('#veil').style.opacity=(mob?ss(t,1.2,1.8):ss(t,2.2,2.9))*(1-ss(t,24.95,25.2)*(1-ss(t,25.95,26.3)))*(1-(mob?0:ss(t,30.8,31.4)))*(mob||t>25.6?1:.94);
 const c=(CAPS.find(c=>t>=c[0]&&t<c[1])||[0,0,''])[2];if(c!==capNow){capNow=c;const e=$('#cap');e.style.opacity=0;setTimeout(()=>{e.textContent=capNow;e.style.opacity=1},calm?0:200)}
 const m=$('#meet');m.style.opacity=ready&&ink>.75?1-ss(t,.3,.7):0;
 $('#hint').style.opacity=ready&&ink>.95?1-ss(t,.1,.45):0;
 const st=t<26.15?-1:t<27.1?0:t<28.45?1:t<29.7?2:t<30.9?3:t<31.4?-1:4;document.body.classList.toggle('dash-on',t>25.7&&(mob||t<31.5));document.body.classList.toggle('real',!mob&&(t>31.1||t>25.05&&t<26.0));$$('.tl').forEach((e,i)=>e.classList.toggle('on',i===st));$('#dash').dataset.f=st>0&&st<4?st:'';
 if(t>24){autoJump(t>27.75&&t<31.1);const D=$('#dash').style;D.setProperty('--m',t<29.7||t>31?0:1-ss(t,29.8,30.6));D.setProperty('--g',t<28.3||t>29.7?1:ss(t,28.3,28.8))}
 pop('#cta',t>31.85);
 if(!mob){const p=$('#textpop'),q=$('#callpop');p.style.left=q.style.left='clamp(16px,2vw,28px)';p.style.top=q.style.top=Math.max(vh*.52,380)+'px';p.style.width=q.style.width=Math.min(340,vw*.31)+'px'}
}
const clampX=x=>Math.max(16,Math.min(28,x));
const goal=()=>cl(scrollY/unit,0,TOT);let prev=0,idle=0;
function tick(ms){requestAnimationFrame(tick);if(document.hidden)return;const past=scrollY>TOT*unit+vh;document.body.classList.toggle('past',scrollY>TOT*unit+vh*.6);if(past)return;
 if(inkAt){ink=cl((performance.now()-inkAt)/3200);if(goal()>.12)ink=Math.max(ink,cl(goal()/.6));if(ink>=1)inkAt=0;idle=0}
 const raw=ms-prev;const g=goal(),dt=Math.min(.05,(ms-prev)/1000||.016);const go=Math.abs(g-cur)>.0008;if(!go&&(calm||ms-idle<33))return;prev=idle=ms;
 cur=calm?g:go?cur+(g-cur)*(1-Math.exp(-dt*(Math.abs(g-cur)>3?9:6.5))):g;const t0=performance.now();draw(cur,ms/1000);
 /* if the device struggles, draw smaller, never choppier */
 if(go&&raw>4&&raw<250){tick.s=(tick.s||16)*.93+raw*.07;if(tick.s>28&&PR>1.6){PR=Math.max(1.6,PR*.85);V.size(vw,vh,PR);tick.s=16}}}
window.FILM={g:t=>t,at:(t,now=1)=>{cur=t;draw(t,now)},show:()=>show(1),V,ink:k=>{ink=k;inkAt=0}};
size();measure();document.fonts.ready.then(measure);addEventListener('resize',()=>{size();measure()});cur=goal();
function show(fast){if(ready)return;ready=1;pop('#i1',0);pop('#i2',0);if(fast)$('#intro').style.display='none';if(!fast&&!calm){ink=0;inkAt=performance.now()}$('#film').style.opacity=1;$('#book').classList.add('in')}
$('#load').remove();$('#film').style.opacity=0;draw(cur,0);
if(calm||cur>.1||location.hash)show(1);else{[[250,()=>pop('#i1',1)],[2050,()=>pop('#i1',0)],[2450,()=>pop('#i2',1)],[3950,()=>pop('#i2',0)],[4300,()=>$('#book').classList.add('in')],[6000,()=>show(0)]].forEach(([ms,f])=>setTimeout(()=>ready||f(),ms));addEventListener('scroll',()=>{if(!ready&&scrollY>8){pop('#i1',0);pop('#i2',0);show(0)}},{passive:true})}
if(!window.HOLD)requestAnimationFrame(tick);window.OK=1;
})().catch(e=>{window.ERR=String(e.stack);const l=$('#load');if(l)l.textContent='The story didn’t load. Refresh to try again.';console.error(e)});
