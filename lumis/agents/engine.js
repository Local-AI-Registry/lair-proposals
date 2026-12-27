/* The pencil. Same hand as the Lumis campus, tuned for close work: colour and light go to one buffer, shape goes to another, then a second pass draws it on paper. */
const PENCIL=(()=>{
 const V2=THREE.Vector2,V3=THREE.Vector3;
 const U={uPx:{value:300},uRef:{value:5},uInk:{value:Array.from({length:6},()=>new THREE.Vector4(0,0,0,0))},uCol:{value:Array.from({length:6},()=>new THREE.Vector4(0,0,0,0))},uNight:{value:0},uLamp:{value:new V3(3,1.2,-2)},uT:{value:0},uBody:{value:-9}};
 const NOISE=`float hh(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
 float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hh(i),hh(i+vec2(1,0)),f.x),mix(hh(i+vec2(0,1)),hh(i+vec2(1,1)),f.x),f.y);}`;
 const HEAD=`layout(location=1) out highp vec4 gData;varying vec3 vWP;uniform float uPx,uRef,uNight,uT,uBody;uniform vec4 uInk[6],uCol[6];uniform vec3 uLamp;${NOISE}
 float stroke(vec2 p,float f){float l=p.y*f+vn(vec2(p.x*f*.045,p.y*f*.09))*1.7+vn(p*f*.30)*.22;float k=floor(l),r=hh(vec2(k,k*.37+3.));float x=p.x*f*(.055+.05*r)+r*17.;float s=fract(x),id=floor(x);float tip=1.-smoothstep(0.,.10,s)*(1.-smoothstep(.82,1.,s));float press=hh(vec2(k*1.7,id*2.3));float bow=(s-.5)*(s-.5)*.5;return clamp(abs(fract(l+bow)-.5)*1.45+tip*.55+press*.42-.12,0.,1.);}
 float hatch(vec2 p){float o=log2(uPx/3.0),b=floor(o);return mix(stroke(p,exp2(b)),stroke(p,exp2(b+1.)),smoothstep(.35,.65,o-b));}
 float reach(vec4 s,float n){return s.w<=0.?0.:smoothstep(0.,1.,(s.w-distance(vWP,s.xyz))/(.12+s.w*.16)+n);}`;
 const hook=function(sh){
  if(!sh.fragmentShader.includes('#include <opaque_fragment>'))return;
  Object.assign(sh.uniforms,U);const std=sh.fragmentShader.includes('#define STANDARD'),flat=!!this.userData.flat,always=!!this.userData.always,glow=this.userData.glow||0,soft=this.userData.soft||0,own=!!this.userData.own,gentle=!!this.userData.gentle,tone=!!this.userData.tone,hd=!!this.userData.head;
  sh.vertexShader=(hd?'attribute vec2 ub;attribute vec2 kk;varying vec2 vUb;varying vec2 vKk;varying vec3 vLn;varying vec3 vLo;\n':'')+'varying vec3 vWP;\n'+(std?'':'varying vec3 vViewPosition;\n')+sh.vertexShader.replace('#include <project_vertex>',`#include <project_vertex>
 ${hd?'vUb=ub;vKk=kk;vLo=position;vLn=transpose(mat3(viewMatrix))*normalize(normalMatrix*objectNormal);':''}
 #ifdef USE_INSTANCING
 vWP=(modelMatrix*instanceMatrix*vec4(transformed,1.)).xyz;
 #else
 vWP=(modelMatrix*vec4(transformed,1.)).xyz;
 #endif
 ${std?'':'vViewPosition=-mvPosition.xyz;'}`);
  sh.fragmentShader=(hd?'varying vec2 vUb;varying vec2 vKk;varying vec3 vLn;varying vec3 vLo;\n':'')+(std?'':'varying vec3 vViewPosition;\n')+HEAD+'\n'+sh.fragmentShader.replace('#include <opaque_fragment>',`
 float sa=vWP.x*.62+vWP.y*.78+vWP.z*.55,sb=vWP.y*.62-vWP.x*.78+vWP.z*.40;float nz=(vn(vec2(sa*26.,sb*1.6))-.5)*.9+(vn(vec2(sa*110.,sb*5.+7.))-.5)*.7;
 float ink=0.,pc=0.;for(int i=0;i<6;i++){ink=max(ink,reach(uInk[i],nz*.8));pc=max(pc,reach(uCol[i],nz*1.1));}
 ${own||this.userData.back?'if('+(own?'':'vWP.z<-.035&&')+'vWP.y<uBody'+''+'+(vn(vec2((vWP.x*.75+vWP.y)*150.,3.))-.5)*.07+(vn(vec2((vWP.x*.75+vWP.y)*520.,9.))-.5)*.04)discard;':''}
 ${always?'':'if(ink<.45)discard;'}
 ${hd?`{float hn=(vn(vUb*vec2(260.,190.))-.5)*.5;vec3 hr=texture2D(map,vUb).rgb;vec3 sk=vec3(.88-.13*smoothstep(.45,.75,vn(vec2((vLo.z*.9+vLo.y)*430.,(vLo.y*.9-vLo.z)*42.)))-.07*smoothstep(.4,.7,vn(vec2((vLo.z+vLo.y*.6)*900.,(vLo.y-vLo.z*.6)*70.+9.))));vec3 bk=mix(hr,sk,smoothstep(.35,.65,vKk.y+hn*.5));{vec2 ee=(vLo.zy-vec2(-.006,1.411))/vec2(.0150,.0270);float r=length(ee+vec2(-.10*ee.y,0.)),on=step(.070,abs(vLo.x))*step(r,1.12);bk=mix(bk,vec3(.72),on*.35);bk*=1.-on*(.55*smoothstep(.13,.02,abs(r-.98))+.42*smoothstep(.12,.02,abs(length(ee-vec2(.06,.12))-.62))*smoothstep(-.5,.2,ee.y-ee.x*.6)+.42*smoothstep(.42,.10,length((ee-vec2(.22,-.10))*vec2(1.3,.8))));bk*=1.-.9*step(.072,abs(vLo.x))*smoothstep(.0052,.0040,length(vLo.zy-vec2(-.003,1.3835)));}
 bk*=mix(.80,1.,smoothstep(-.2,.7,normalize(vLn).z));diffuseColor.rgb=mix(bk,diffuseColor.rgb,smoothstep(.3,.7,vKk.x+hn*.6));vec3 ln=normalize(vLn);diffuseColor.rgb*=mix(.60,1.,smoothstep(-.75,.05,ln.y))*mix(.86,1.,smoothstep(-.9,.2,dot(ln,normalize(vec3(-.4,.6,.6)))));}`:''}
 vec3 alb=pow(clamp(diffuseColor.rgb,0.,1.),vec3(1./2.2));float lit=1.;vec3 wn=vec3(0.);float hs=.5,h2=.5;vec2 en=vec2(5.);
 ${std?`wn=normalize(inverseTransformDirection(normal,viewMatrix));lit=dot(outgoingLight,vec3(.3,.6,.1))/max(.02,dot(diffuseColor.rgb,vec3(.3,.6,.1)));
 vec3 an=abs(wn);vec2 q=an.y>an.x&&an.y>an.z?mat2(.82,.57,-.57,.82)*vWP.xz:an.x>an.z?mat2(.5,.87,-.87,.5)*vWP.zy:mat2(.5,-.87,.87,.5)*vWP.xy;${own?'q=mat2(.62,.78,-.78,.62)*(viewMatrix*vec4(vWP,1.)).xy;':''}hs=hatch(q);h2=hatch(mat2(.36,.93,-.93,.36)*q+5.3);${gentle?'hs*=.8;lit=mix(lit,1.06,.2);':''}
 ${flat?'':'en=normalize((viewMatrix*vec4(wn,0.)).xyz).xy;'}`:''}
 ${soft?'lit=mix(lit,1.05,.45);':''}float lm=dot(alb,vec3(.3,.59,.11));
 float lmA=dot(alb,vec3(.3,.59,.11));float glow=${glow.toFixed(2)};
 /* night falls: blue on everything, warm where the lamp reaches */
 float lp=exp(-dot(vWP-uLamp,vWP-uLamp)*.38);
 vec3 nightc=mix(mix(vec3(lmA),alb,.72)*vec3(.44,.50,.70)+vec3(.03,.04,.08),alb*vec3(1.05,.95,.80)+vec3(.05,.03,0.),clamp(lp*1.5,0.,1.));
 alb=mix(alb,nightc,uNight*(1.-glow));lit=mix(lit,mix(lit*.62,lit*.9+.12,clamp(lp*1.3,0.,1.)),uNight*(1.-glow));
 alb=mix(vec3(mix(${std?'.90':'lm'},${tone?'mix(lm,1.02,smoothstep(.5,.66,lm))':'lm'},${std?(tone?'.88':'.22'):'1.'})),alb,pc);
 gl_FragColor=vec4(alb,clamp(lit*.88,0.,1.));
 gData=vec4(en,(vViewPosition.z-uRef)*clamp(uPx/55.,.02,14.),floor(clamp(h2,0.,1.)*15.)+clamp(hs,0.,1.25)*.72);`).replace('#include <tonemapping_fragment>','').replace('#include <colorspace_fragment>','');
 };
 THREE.Material.prototype.onBeforeCompile=hook;
 THREE.Material.prototype.customProgramCacheKey=function(){const u=this.userData;return 'p'+(u.flat?1:0)+(u.always?1:0)+(u.glow||0)+(u.soft?'s':'')+(u.own?'o':'')+(u.back?'b':'')+(u.head?'h':'')+(u.gentle?'g':'')+(u.tone?'t':'')};
 const POST=`varying vec2 v;uniform sampler2D a,b;uniform vec2 px,off;uniform float k,zoom,boil,draw,pf;uniform sampler2D port;uniform vec4 pm;uniform vec3 paperC;${NOISE}
 float edge(vec2 u,float r){vec2 d=px*r;vec4 n0=texture2D(b,u),A=texture2D(b,u+vec2(d.x,0.)),B=texture2D(b,u-vec2(d.x,0.)),C=texture2D(b,u+vec2(0.,d.y)),D=texture2D(b,u-vec2(0.,d.y));
  float n=length(A.xy-B.xy)+length(C.xy-D.xy);float z=abs(A.z+B.z-2.*n0.z)+abs(C.z+D.z-2.*n0.z);z=max(0.,z-.13);
  vec4 c0=texture2D(a,u);vec3 c=abs(texture2D(a,u+vec2(d.x,0.)).rgb-texture2D(a,u-vec2(d.x,0.)).rgb)+abs(texture2D(a,u+vec2(0.,d.y)).rgb-texture2D(a,u-vec2(0.,d.y)).rgb);
  float ff=(A.x>3.&&B.x>3.&&C.x>3.&&D.x>3.)?0.:1.;
  return clamp(max(smoothstep(.42,1.2,n)*ff,max(smoothstep(.12,.6,z)*mix(.5,1.,ff),smoothstep(.20,.60,c.r+c.g+c.b)*.75*ff)),0.,1.);}
 void main(){
 vec2 P=(v/px)/k+off;float B0=boil*7.31;
 vec2 w1=(vec2(vn(P*.045),vn(P*.045+31.))-.5)*1.7,w2=(vec2(vn(P*.03+77.),vn(P*.03+113.))-.5)*4.2,w3=(vec2(vn(P*.022+201.+B0*.02),vn(P*.022+57.-B0*.02))-.5)*8.;
  w1+=(vec2(vn(P*.05+B0),vn(P*.05+40.-B0))-.5)*.5;
  vec4 c=texture2D(a,v+w1*.35*px*k),n=texture2D(b,v+w1*.35*px*k);
  float tooth=vn(P*1.55)*.55+vn(P*2.9+9.)*.45,fib=vn(P*vec2(.30,2.4)+50.);
  vec3 paper=paperC-(tooth-.5)*.030-(fib-.5)*.012;
  bool fl=n.x>3.;float hA=fract(n.w)/.72,hB=floor(n.w)/15.;float grain=(tooth-.5)*.55;vec3 col;
  if(c.a<.004&&n.x>8.){col=paper;}
  else{
  float dark=clamp(1.-c.a*1.02,0.,1.);vec3 pig=c.rgb;float white=smoothstep(.86,.97,min(pig.r,min(pig.g,pig.b)));
  float rim=fl?0.:edge(v+w1*px*k,k*2.4)*.20;
  if(fl)col=mix(pig,paper,.03+.10*smoothstep(.5,.8,tooth));
  else{float sat=1.-white,d2=clamp(dark+rim,0.,1.);
   float a1=smoothstep(hA-.16,hA+.16,.46+d2*.52+grain),a2=smoothstep(hB-.15,hB+.15,d2*1.05-.04+grain*.8);
   vec3 rich=mix(pig*pig*(3.-2.*pig),pig,.6),deep=rich*mix(vec3(.62,.66,.80),vec3(.70),.4);
   col=mix(paper,mix(pig,paper,.40),sat*.46*(.45+.55*tooth));
   col=mix(col,rich,a1*sat*(.72+.2*d2));
   col=mix(col,mix(vec3(.56,.60,.70),deep,sat*.92),a2*.66*smoothstep(.10,.34,d2));
   float a3=smoothstep(hA-.14,hA+.14,d2*1.30-.66+grain);col=mix(col,vec3(.20,.23,.32),a3*.48);
   col=mix(col,paper,smoothstep(.72,.94,tooth)*.22*(1.-d2));}}
  float press=.5+.8*vn(P*.055+5.);float e1=edge(v+w1*px*k,k*(.26+.28*press))*press;float e2=edge(v+w2*px*k,k*.26)*.5*smoothstep(.30,.62,vn(P*.045+200.));float e3=edge(v+w3*px*k,k*.24)*.42*smoothstep(.48,.75,vn(P*.03+90.));
  float ink=clamp(max(e1,e2)+e3*.7,0.,1.);ink*=smoothstep(.12,.70,tooth*.95+ink*.34);
  if(!(fl&&n.x<8.))col=mix(col,vec3(.10),clamp(ink*.95,0.,.93));
  /* graphite only: colour belongs to the real world */
  float g=dot(col,vec3(.30,.59,.11));col=vec3(g)*mix(vec3(1.),paperC/dot(paperC,vec3(.30,.59,.11)),.8);
  /* the opening: her real headshot, laid on the same paper, drawn dark lines first */
  if(pf>0.){vec2 u=(v-pm.xy)/pm.zw;float pt=(u.x<0.||u.y<0.||u.x>1.||u.y>1.)?1.:texture2D(port,u).r;float sm2=vn(vec2((P.x*.62+P.y*.78)*.10,(P.y*.62-P.x*.78)*.008))*.45+vn(P*.006)*.25+(1.-u.y)*.30;float ap=smoothstep(0.,.22,draw*1.75-sm2-.42*smoothstep(.12,.85,pt));vec3 pc=paper*mix(1.,pt,ap);
   float f=smoothstep(0.,.25,pf*1.25-vn(vec2((P.x*.62+P.y*.78)*.12,(P.y*.62-P.x*.78)*.01))*.25);col=mix(col,pc,f);}
  gl_FragColor=vec4(col,1.);}`;
 class View{
  constructor(canvas,paper='#f6f5f3'){
   const gl=this.gl=new THREE.WebGLRenderer({canvas,antialias:false,powerPreference:'high-performance'});gl.outputColorSpace=THREE.LinearSRGBColorSpace;gl.shadowMap.enabled=true;gl.shadowMap.type=THREE.PCFSoftShadowMap;gl.autoClear=true;
   gl.extensions.has('EXT_color_buffer_float');gl.extensions.has('EXT_color_buffer_half_float');
   this.S=new THREE.Scene();this.cam=new THREE.PerspectiveCamera(26,1,.05,120);
   this.quad=new THREE.Mesh(new THREE.PlaneGeometry(2,2),new THREE.ShaderMaterial({depthTest:false,depthWrite:false,uniforms:{a:{value:null},b:{value:null},px:{value:new V2()},k:{value:2},zoom:U.uPx,boil:{value:0},draw:{value:1},pf:{value:0},port:{value:null},pm:{value:new THREE.Vector4(0,0,1,1)},off:{value:new V2()},paperC:{value:new THREE.Vector3(...[1,3,5].map(i=>parseInt(paper.slice(i,i+2),16)/255))}},vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:POST}));
   this.quad.frustumCulled=false;this.Q=new THREE.Scene();this.Q.add(this.quad);this.flat=new THREE.OrthographicCamera(-1,1,1,-1,0,1);
   /* bare paper is marked with x = 9 */
   const bg=this.bg=new THREE.Mesh(new THREE.PlaneGeometry(2,2),new THREE.ShaderMaterial({glslVersion:THREE.GLSL3,depthWrite:false,depthTest:false,vertexShader:'void main(){gl_Position=vec4(position.xy,.9999,1.);}',fragmentShader:'layout(location=0) out vec4 o;layout(location=1) out highp vec4 g;void main(){o=vec4(1.,1.,1.,0.);g=vec4(9.,9.,40.,0.);}'}));bg.frustumCulled=false;bg.renderOrder=-99;this.S.add(bg);
  }
  size(w,h,pr){this.w=w;this.h=h;this.pr=pr;this.gl.setPixelRatio(pr);this.gl.setSize(w,h,false);const W=Math.round(w*pr),H=Math.round(h*pr);this.rt?.dispose();const rt=this.rt=new THREE.WebGLMultipleRenderTargets(W,H,2);rt.texture[0].type=THREE.HalfFloatType;rt.texture[1].type=THREE.HalfFloatType;
   rt.texture.forEach(t=>{t.minFilter=t.magFilter=THREE.NearestFilter;t.generateMipmaps=false;t.colorSpace=THREE.NoColorSpace});rt.texture[0].minFilter=rt.texture[0].magFilter=THREE.LinearFilter;rt.samples=0;
   this.quad.material.uniforms.px.value.set(1/W,1/H);this.quad.material.uniforms.k.value=pr*1.25}
  draw(dist,boil=0){const q=this.quad.material.uniforms;U.uPx.value=this.h/(2*Math.tan(this.cam.fov*Math.PI/360)*dist);U.uRef.value=dist;q.boil.value=boil;const gl=this.gl;gl.setRenderTarget(this.rt);gl.clear();gl.render(this.S,this.cam);gl.setRenderTarget(null);q.a.value=this.rt.texture[0];q.b.value=this.rt.texture[1];const sm=gl.shadowMap.autoUpdate;gl.shadowMap.autoUpdate=false;gl.render(this.Q,this.flat);gl.shadowMap.autoUpdate=sm}
 }
 const mat=(c,o={})=>{const m=new THREE.MeshStandardMaterial({color:new THREE.Color(c),roughness:.85,metalness:0,side:o.side||THREE.FrontSide});if(o.flat)m.userData.flat=1;if(o.always)m.userData.always=1;if(o.soft)m.userData.soft=1;if(o.glow)m.userData.glow=o.glow;if(o.own)m.userData.own=1;if(o.back)m.userData.back=1;if(o.gentle)m.userData.gentle=1;if(o.tone)m.userData.tone=1;return m};
 return{U,View,mat};
})();
