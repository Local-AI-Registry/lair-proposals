/* Zara's office, drawn in pencil and alive. The same room as the film on lumiscognition.com/agents: big windows, city, lamp, laptop, palm.
   art/room-day.webp is the room. room-mask: red = window glass, green = buildings, blue = what sways (keys, palm).
   The sun, the clock and the city lights are real for Irvine. All spots below are in the drawing's own 1800 by 1356 pixels. */
window.ZaraRoom = (() => {
const rad = Math.PI / 180, sm = (a, b, x) => { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
const sun = (d = new Date()) => { const n = d / 864e5 - 10957.5, L = 280.46 + .9856474 * n, g = (357.528 + .9856003 * n) * rad, l = (L + 1.915 * Math.sin(g) + .02 * Math.sin(2 * g)) * rad, e = 23.439 * rad, ra = Math.atan2(Math.cos(e) * Math.sin(l), Math.cos(l)), dc = Math.asin(Math.sin(e) * Math.sin(l)), H = ((18.697374558 + 24.06570982441908 * n) * 15 - 117.83) * rad - ra, p = 33.68 * rad; return Math.asin(Math.sin(p) * Math.sin(dc) + Math.cos(p) * Math.cos(dc) * Math.cos(H)) / rad; };
const VS = 'attribute vec2 a;varying vec2 v;void main(){v=vec2(a.x,1.-a.y);gl_Position=vec4(a*2.-1.,0.,1.);}';
const FS = `precision highp float;varying vec2 v;uniform sampler2D A,M,P,R;uniform float t,D,bl,out1;
float H(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float N(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(H(i),H(i+vec2(1,0)),f.x),mix(H(i+vec2(0,1)),H(i+vec2(1,1)),f.x),f.y);}
const vec2 S=vec2(1800.,1356.);
float hatch(vec2 p){vec2 d=vec2(p.x*.80+p.y*.60,-p.x*.60+p.y*.80);return .62*N(vec2(d.x*.045,d.y*.42))+.38*N(vec2(d.x*.11,d.y*.80)+9.);}
float puff(vec2 p){return .55*N(p)+.28*N(p*2.1+7.)+.17*N(p*4.3+3.);}
float gull(vec2 p,float s,float ph){p/=s;float w=.55+.45*sin(t*7.+ph),x=abs(p.x);if(x>1.)return 0.;float y=-p.y-(x*(1.-x)*2.2*w-.2*x);return smoothstep(.11,.03,abs(y))*(1.-smoothstep(.85,1.,x));}
vec2 lid(vec2 p,vec2 c){vec2 d=p-c;float K=11.,w=1.-smoothstep(12.,20.,abs(d.x)),y=abs(d.y)/K;if(y<1.&&w>0.)d.y=sign(d.y)*K*pow(y,1.-.74*bl*w);return c+d;}
void main(){vec2 p=v*S;float f=floor(t*6.),NT=1.-D;
 vec2 boil=(vec2(N(p*.02+f*7.3),N(p*.02+31.+f*5.1))-.5)*1.5;                 // the lines shimmer like a drawn film
 // keys swing on the rail, palm leaves move in the air
 vec2 q=p;
 if(p.x>285.&&p.x<430.&&p.y>434.&&p.y<505.){float id=floor((p.x-290.5)/27.);q.x-=(p.y-438.)*.11*sin(t*1.7+id*1.9)*(.3+.7*N(vec2(t*.25,id*3.)));}
 if(p.x>1596.&&p.y>360.&&p.y<840.){float k=smoothstep(840.,420.,p.y)*smoothstep(1630.,1690.,p.x+(p.y-360.)*.02);q.x+=k*(5.*sin(t*.7+p.y*.008)+2.*sin(t*1.9+p.x*.03));q.y+=k*2.*sin(t*.9+p.x*.02);}
 vec4 m=texture2D(M,v);float glass=m.r,room=texture2D(A,(q+boil)/S).r,h=hatch(p+f*3.);
 // her portrait, moving in its frame. Now and then she walks out of it
 float u=(p.x-1376.)/212.,vv=(p.y-272.)/228.,in1=step(0.,u)*step(u,1.)*step(0.,vv)*step(vv,1.);
 if(in1>.5){vec2 z=vec2(166.+u*258.,34.+vv*277.),n=vec2(300.,215.);float up=1.-smoothstep(190.,420.,z.y),a=(.03*sin(t*.47)+.014*sin(t*1.13+1.))*(1.-smoothstep(170.,250.,z.y));
  vec2 c=z;c.x+=out1*290.;vec2 k=c-n;c=n+vec2(k.x*cos(a)-k.y*sin(a),k.x*sin(a)+k.y*cos(a));c.y-=up*1.6*sin(t*1.35);c.y+=out1*4.*abs(sin(t*6.));c=lid(lid(c,vec2(275.,131.)),vec2(324.,122.));
  float me=(c.x>0.&&c.x<600.)?texture2D(R,c/vec2(600.,450.)).g:0.,her=texture2D(P,c/vec2(600.,450.)).r;
  float ed=min(min(u,1.-u),min(vv,1.-vv));room=mix(.96-.09*hatch(z*1.4),her,me)*mix(.84,1.,smoothstep(0.,.05,ed));}
 // the laptop: she types, line by line
 vec2 L=(p-vec2(763.,671.))/vec2(124.,77.);float scr=step(0.,L.x)*step(L.x,1.)*step(0.,L.y)*step(L.y,1.);
 if(scr>.5){float T=t*.55,rows=8.,sc=max(0.,floor(T)-6.),y=L.y*rows-.35,r=floor(y),id=r+sc,fy=fract(y),x0=.09+.07*floor(H(vec2(id,2.))*3.),x1=x0+.25+.45*H(vec2(id,5.)),x=L.x;
  float done=id<floor(T)?1.:id<floor(T)+1.?step(x,mix(x0,x1,fract(T))):0.,gap=step(.16,fract(x*(5.+3.*H(vec2(id,8.)))+H(vec2(id,1.))));
  float ln=step(0.,r)*step(r,6.)*step(.34,fy)*step(fy,.68)*step(x0,x)*step(x,x1)*gap*done;room=mix(mix(.97,.35,ln),mix(.10,.92,ln),NT);}
 // outside: pencil clouds, birds, and the city at night
 float g=texture2D(A,(p+boil*.6)/S).r;
 float bld=m.g,sky=glass*(1.-smoothstep(430.,640.,p.y))*(1.-smoothstep(.05,.5,bld));
 vec2 cp=vec2(p.x*.0062-t*.011,p.y*.0125);float c1=puff(cp),c2=puff(cp+vec2(.05,-.09)),cl=smoothstep(.53,.70,c1)*smoothstep(500.,360.,p.y),sh=clamp((c2-c1)*3.2+.30,0.,1.)*cl;
 float sk=1.-sh*.62*(.25+1.1*h);g=min(g,mix(1.,sk,sky));
 float gu=0.;for(int i=0;i<4;i++){float fi=float(i),r=t*(.015+.004*fi)+fi*.31,x=mix(480.,1330.,fract(r));vec2 c=vec2(x,205.+fi*52.-34.*sin(r*9.+fi)+6.*sin(t*.9+fi));gu=max(gu,gull(p-c,14.-2.*fi,fi*2.1));}g=mix(g,.24,gu*.85*glass*D);
 float no=.055+.15*h*smoothstep(700.,130.,p.y)+.10*(1.-g)*h;no=mix(no,.03+.055*h+.05*step(g,.72),smoothstep(.2,.7,bld));
 vec2 w=vec2(p.x/8.,p.y/12.5),wi=floor(w),wf=fract(w);float on=step(.70,H(wi+3.))*step(.42,H(floor(wi/vec2(4.,3.))+11.));on*=step(.06,fract(H(wi)*7.+t*.004));
 float bx=step(.22,wf.x)*step(wf.x,.74)*step(.18,wf.y)*step(wf.y,.76);no=mix(no,.62+.38*H(wi+f*.01),on*bx*smoothstep(.45,.8,bld));
 vec2 mp=vec2(655.,232.);float md=length(p-mp),mo=1.-smoothstep(31.,34.,md);no+=.20*exp(-md*.014)*(1.-bld);no=mix(no,.90-.16*N((p-mp)*.10+3.)-.06*h,mo*(1.-bld));
 no+=step(.9965,H(floor(p/5.)))*(.35+.35*sin(t*1.3+p.x))*smoothstep(520.,180.,p.y)*(1.-mo)*(1.-bld);
 g=mix(g,no,NT);
 // the room at night: dark pencil strokes, 1 lamp on
 vec2 o1=vec2(947.,648.),ax=normalize(vec2(-.42,1.)),dl=p-o1;float al=dot(dl,ax),ac=abs(dot(dl,vec2(ax.y,-ax.x))),wd=17.+al*.62,cone=step(0.,al)*(1.-smoothstep(wd*.78,wd,ac))*step(p.y,790.)*(1.-.35*smoothstep(0.,130.,al));
 vec2 pd=(p-vec2(893.,764.))/vec2(330.,34.);float pool=exp(-dot(pd,pd)*1.25),am=exp(-dot((p-vec2(900.,790.))/vec2(640.,430.),(p-vec2(900.,790.))/vec2(640.,430.))),top=smoothstep(738.,748.,p.y)*(1.-smoothstep(778.,792.,p.y));
 vec2 fd=(p-vec2(850.,1130.))/vec2(560.,150.);float lit=.13+.17*am+.60*pool*top+.10*exp(-dot(fd,fd));
 float rn=pow(room,1.35)*(lit+.20*h*(.5+am))+.05*h;if(in1>.5)rn=room*(.42+.12*h);if(scr>.5)rn=room;
 float o=mix(mix(room,rn,NT),g,glass);
 float solid=smoothstep(.30,.55,texture2D(A,p/S).r);o=mix(o,max(o,.42+.40*h),cone*(.62-.40*scr)*NT*max(solid,1.-glass)*step(748.,p.y+100.));
 o=mix(o,1.,(1.-smoothstep(11.,17.,length((p-o1)*vec2(.72,1.25))))*NT);
 // sun moves across the floor
 float fl=smoothstep(930.,970.,p.y)*(1.-smoothstep(1100.,1290.,p.y))*smoothstep(540.,680.,p.x)*(1.-smoothstep(1080.,1240.,p.x));o=min(1.,o+fl*.08*D*(.5+.5*sin(t*.3))*o);
 // steam from the mug
 vec2 s=p-vec2(683.,709.);float sy=-s.y;if(sy>0.&&sy<170.){float x=s.x+sin(sy*.035-t*1.1)*12.*sy/110.+(N(vec2(sy*.025-t*.7,2.))-.5)*32.*sy/130.;float a=exp(-x*x/(50.+sy*3.4))*smoothstep(0.,24.,sy)*(1.-smoothstep(60.,170.,sy))*(.3+.7*N(vec2(x*.05,sy*.03-t*.9)));o=mix(o,mix(.62,.80,D),a*mix(.5,.34,D));}
 float ed=min(min(p.x,S.x-p.x),min(p.y,S.y-p.y));o=mix(1.,o,smoothstep(0.,60.,ed+34.*N(p*.012))*NT+D);
 gl_FragColor=vec4(vec3(o+(H(p+f)-.5)*.022),1.);}`;
let box = null, cv = null, gl = null, U = {}, ok = false, ready = false, t0 = 0, last = 0, raf = 0, blinkAt = 3, outAt = 14, still = false, at = null;
const base = new URL('art/', document.currentScript?.src || location.href).href;
const load = n => new Promise((y, x) => { const i = new Image; i.onload = () => y(i); i.onerror = x; i.src = base + n + '.webp'; });
function build() {
  still = matchMedia('(prefers-reduced-motion:reduce)').matches; box = document.createElement('div'); box.className = 'live'; cv = document.createElement('canvas'); cv.width = 1200; cv.height = 904; cv.setAttribute('aria-hidden', 'true');
  const im = new Image; im.src = base + 'room-day.webp'; im.alt = ''; im.width = 1440; im.height = 1085; box.append(im, cv);
  gl = cv.getContext('webgl', { alpha: false, antialias: false }); if (!gl) return;
  const sh = (k, s) => { const o = gl.createShader(k); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) console.warn(gl.getShaderInfoLog(o)); return o; }, P = gl.createProgram();
  gl.attachShader(P, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(P, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(P); if (!gl.getProgramParameter(P, gl.LINK_STATUS)) return; ok = true; gl.useProgram(P);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW); const a = gl.getAttribLocation(P, 'a'); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
  for (const u of ['t', 'D', 'bl', 'out1']) U[u] = gl.getUniformLocation(P, u);
  cv.addEventListener('webglcontextlost', () => { ok = false; cv.classList.remove('on'); });
  Promise.all(['room-day', 'room-mask', 'think', 'think-mask'].map(load)).then(l => { l.forEach((i, k) => { gl.activeTexture(gl.TEXTURE0 + k); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, i); for (const [q, w] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, q, w); gl.uniform1i(gl.getUniformLocation(P, 'AMPR'[k]), k); }); ready = true; t0 = performance.now(); go(); }).catch(() => {});
}
function paint(t) {
  const e = sun(at || new Date()); let b = (t - blinkAt) / .2; if (b > 1) { blinkAt = t + 2.2 + Math.random() * 3.6; b = 0; }
  const o = t - outAt; let x = 0; if (o > 0) { x = o < 1.8 ? sm(0, 1.8, o) : o < 6 ? 1 : 1 - sm(6, 7.8, o); if (o > 7.8) outAt = t + 22 + Math.random() * 20; }
  gl.viewport(0, 0, cv.width, cv.height); gl.uniform1f(U.t, t % 3600); gl.uniform1f(U.D, sm(-9, 0, e)); gl.uniform1f(U.bl, still || b < 0 ? 0 : Math.sin(Math.PI * b)); gl.uniform1f(U.out1, still ? 0 : x); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); cv.classList.add('on');
}
function loop(now) { raf = 0; if (!box.isConnected || !ok) return; raf = requestAnimationFrame(loop); if (document.hidden || now - last < (still ? 6e4 : 32)) return; last = now; paint(still ? 4 : (now - t0) / 1000); }
const go = () => { if (ready && ok && !raf && box.isConnected) { last = -1e6; raf = requestAnimationFrame(loop); } };
// The clock on the wall shows Irvine time. It's drawn straight on.
function hands(s) {
  const P = s.querySelectorAll('.hands path'), set = () => { const n = new Date((at || new Date()).toLocaleString('en-US', { timeZone: 'America/Los_Angeles' })), S = n.getSeconds(), m = n.getMinutes() + S / 60, a = [(n.getHours() % 12 + m / 60) / 12, m / 60, S / 60]; [.5, .8, .86].forEach((L, i) => { const r = a[i] * 2 * Math.PI, x = Math.sin(r), y = Math.cos(r), X = 78 * x, Y = -78 * y; P[i].setAttribute('d', `M${(169 - X * .16).toFixed(1)} ${(411 - Y * .16).toFixed(1)}L${(169 + X * L).toFixed(1)} ${(411 + Y * L).toFixed(1)}`); }); s.classList.toggle('nite', sun(at || new Date()) < -5); };
  set(); if (still) return; const k = setInterval(() => s.isConnected ? set() : clearInterval(k), 1000);
}
// One canvas for the whole visit. The page redraws often; the scene just moves into its new spot.
return { mount(el) { const s = el.querySelector('.scene'); if (!s) return; if (!box) build(); s.prepend(box); hands(s); if (still) s.querySelector('svg').pauseAnimations?.(); go(); }, test(d, t) { at = d; if (ready) paint(t); return ready; } };
})();
