/* Zara's office, drawn in pencil and alive. art/office.webp is the room, art/view.webp is the coast outside.
   office-mask: red = window glass, green = the sailboat, blue = the keys. view-mask: red = sea, green = palms, blue = sky.
   The sun, the clock and the moonlight are real for Irvine. All spots below are in the drawing's own 1800 by 1356 pixels. */
window.ZaraRoom = (() => {
const rad = Math.PI / 180, sm = (a, b, x) => { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
const sun = (d = new Date()) => { const n = d / 864e5 - 10957.5, L = 280.46 + .9856474 * n, g = (357.528 + .9856003 * n) * rad, l = (L + 1.915 * Math.sin(g) + .02 * Math.sin(2 * g)) * rad, e = 23.439 * rad, ra = Math.atan2(Math.cos(e) * Math.sin(l), Math.cos(l)), dc = Math.asin(Math.sin(e) * Math.sin(l)), H = ((18.697374558 + 24.06570982441908 * n) * 15 - 117.83) * rad - ra, p = 33.68 * rad; return Math.asin(Math.sin(p) * Math.sin(dc) + Math.cos(p) * Math.cos(dc) * Math.cos(H)) / rad; };
const VS = 'attribute vec2 a;varying vec2 v;void main(){v=vec2(a.x,1.-a.y);gl_Position=vec4(a*2.-1.,0.,1.);}';
const FS = `precision highp float;varying vec2 v;uniform sampler2D A,M,V,Q,P,R;uniform float t,D,bl,out1;
float H(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float N(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(H(i),H(i+vec2(1,0)),f.x),mix(H(i+vec2(0,1)),H(i+vec2(1,1)),f.x),f.y);}
const vec2 S=vec2(1800.,1356.),VW=vec2(1800.,1200.);
float see(vec2 q){q/=VW;q.y=abs(q.y);return texture2D(V,q).r;}
float drift(vec2 q,vec2 f,float T){float a=fract(t/T),b=fract(t/T+.5);return mix(see(q-f*(a-.5)),see(q-f*(b-.5)),abs(a*2.-1.));}
float gull(vec2 p,float s,float ph){p/=s;float w=.55+.45*sin(t*7.+ph),x=abs(p.x);if(x>1.)return 0.;float y=-p.y-(x*(1.-x)*2.2*w-.2*x);return smoothstep(.11,.03,abs(y))*(1.-smoothstep(.85,1.,x));}
vec2 lid(vec2 p,vec2 c){vec2 d=p-c;float K=11.,w=1.-smoothstep(12.,20.,abs(d.x)),y=abs(d.y)/K;if(y<1.&&w>0.)d.y=sign(d.y)*K*pow(y,1.-.74*bl*w);return c+d;}
void main(){vec2 p=v*S;float f=floor(t*6.);
 vec2 boil=(vec2(N(p*.02+f*7.3),N(p*.02+31.+f*5.1))-.5)*1.7;                 // the lines shimmer like a drawn film
 vec4 m=texture2D(M,v);float glass=m.r;
 // the keys sway on their hooks
 vec2 q=p;float ky=texture2D(M,v).b,id=floor((p.x-74.)/34.);if(p.x>60.&&p.x<255.&&p.y>440.&&p.y<580.)q.x-=ky*(p.y-452.)*.075*sin(t*1.7+id*1.9)*(.35+.65*N(vec2(t*.25,id*3.)));
 float room=texture2D(A,(q+boil)/S).r;
 // her portrait, moving in its frame. Now and then she walks out of it
 float u=(p.x-1571.)/131.5,top=199.-53.*u,bot=361.-25.*u,vv=(p.y-top)/(bot-top);float in1=step(0.,u)*step(u,1.)*step(0.,vv)*step(vv,1.);
 if(in1>.5){vec2 z=vec2(188.+u*216.,28.+vv*298.),n=vec2(300.,215.);float up=1.-smoothstep(190.,420.,z.y),a=(.03*sin(t*.47)+.014*sin(t*1.13+1.))*(1.-smoothstep(170.,250.,z.y));
  vec2 c=z;c.x+=out1*260.;vec2 k=c-n;c=n+vec2(k.x*cos(a)-k.y*sin(a),k.x*sin(a)+k.y*cos(a));c.y-=up*1.6*sin(t*1.35);c.y+=out1*4.*abs(sin(t*6.));c=lid(lid(c,vec2(275.,131.)),vec2(324.,122.));
  float me=(c.x>0.&&c.x<600.)?texture2D(R,c/vec2(600.,450.)).g:0.,her=texture2D(P,c/vec2(600.,450.)).r;
  float bg=.93-.10*N(vec2(z.x*.02+z.y*.05,z.y*.012))-.05*step(.5,fract((z.x+z.y)*.09))*N(z*.03);float ed=min(min(u,1.-u),min(vv,1.-vv));room=mix(bg,her,me)*mix(.8,1.,smoothstep(0.,.06,ed));}
 // the view, 1 step back from the glass
 vec2 w=(p-vec2(517.,504.))/.55+vec2(30.,590.);w.x+=9.*sin(t*.11);vec2 wb=w+boil*.8;vec3 k=texture2D(Q,w/VW*vec2(1.,1.)).rgb;if(w.y<0.)k=vec3(0.,0.,1.);
 wb.x+=k.g*(sin(t*1.1+w.x*.02)*2.6+sin(t*2.3+w.x*.05)*1.1)*smoothstep(1190.,930.,w.y+(w.y<620.?480.:0.));
 float still_=see(wb),deep=clamp((w.y-596.)/500.,0.,1.);
 float sea=drift(wb+vec2(sin(w.y*.09-t*1.5)*(1.+3.*deep),0.),vec2(-16.,10.)*(.25+deep),7.),sky=drift(wb,vec2(46.,0.),46.);
 float g=mix(mix(still_,sky,k.b),sea,k.r);
 float glint=k.r*smoothstep(.80,.93,N(vec2(w.x*.05+t*.5,w.y*.35-t*.7)))*(.35+.65*N(vec2(t*1.3,w.x*.01)));g=mix(g,1.,glint*.5*D);
 float glow=0.;
 // night: moon, stars, a light in the cottage, moonlight on the water
 vec2 mp=vec2(905.,395.);float md=length(p-mp),moon=1.-smoothstep(27.,30.,md);moon*=.86+.14*N((p-mp)*.09+3.);
 float hi=pow(clamp(g,0.,1.),1.7),ng=.07+.36*hi+.16*exp(-md*.011)*(1.-k.r*.4);
 float cell=H(floor(w/7.)),st=step(.985,cell)*step(w.y,445.)*smoothstep(.62,.80,1.-abs(g-.86)*3.)*(1.-smoothstep(.6,2.2,length(mod(w,7.)-3.5)))*(.45+.55*sin(t*(1.+cell*2.)+cell*90.));ng+=st*.8*step(48.,md);
 float path=exp(-pow((p.x-905.)/(26.+deep*120.),2.))*k.r;ng+=path*(.12+.75*smoothstep(.45,.85,N(vec2(w.x*.045,w.y*.22-t*.8))))*.62;
 vec2 hs=w-vec2(97.,615.);ng+=.75*(1.-smoothstep(4.,16.,length(hs*vec2(.45,1.))))*(.9+.1*sin(t*3.));
 ng=mix(ng,.97,moon);
 g=mix(ng,g,D);
 // the boat goes out and comes back
 float T=t/95.,tr=abs(fract(T)*2.-1.),dir=fract(T)<.5?1.:-1.;tr=tr*tr*(3.-2.*tr);vec2 bp=vec2(mix(860.,1245.,tr),586.+sin(t*1.2)*1.6);vec2 b=(p-bp);float ba=.05*sin(t*.9);b=vec2(b.x*cos(ba)-b.y*sin(ba),b.x*sin(ba)+b.y*cos(ba));
 vec2 bs=vec2(1172.+b.x*dir,583.+b.y+0.);if(abs(b.x)<30.&&b.y>-46.&&b.y<24.){float bm=texture2D(M,bs/S).g,bc=texture2D(A,bs/S).r;g=mix(g,mix(bc*.62,bc,D),bm);}
 // gulls
 float gu=0.;for(int i=0;i<3;i++){float fi=float(i),r=t*(.017+.004*fi)+fi*.37,x=mix(480.,1330.,fract(r));vec2 c=vec2(x,372.+fi*46.-28.*sin(r*9.+fi)+6.*sin(t*.9+fi));gu=max(gu,gull(p-c,13.-2.*fi,fi*2.1));}g=mix(g,mix(.55,.22,D),gu*.85);
 // the lamp comes on after dark and lights the room
 vec2 ld=(p-vec2(790.,860.))/vec2(560.,330.);float lamp=exp(-dot(ld,ld)*1.1),sha=1.-smoothstep(0.,1.,length((p-vec2(785.,742.))/vec2(75.,17.)));
 float rn=room*(.74+.26*lamp)+sha*.35*(1.-D);room=mix(min(rn,1.),room,D);
 // sun moves across the floor
 float fl=smoothstep(1140.,1180.,p.y)*(1.-smoothstep(1190.,1310.,p.y))*smoothstep(560.,700.,p.x)*(1.-smoothstep(1090.,1240.,p.x));room+=fl*.10*D*(.5+.5*sin(t*.3))*room;
 float o=mix(room,g,glass);
 // steam from the mug
 vec2 s=p-vec2(1068.,815.);float sy=-s.y;if(sy>0.&&sy<190.){float x=s.x+sin(sy*.035-t*1.1)*13.*sy/110.+(N(vec2(sy*.025-t*.7,2.))-.5)*36.*sy/130.;float a=exp(-x*x/(60.+sy*4.))*smoothstep(0.,26.,sy)*(1.-smoothstep(70.,190.,sy))*(.3+.7*N(vec2(x*.05,sy*.03-t*.9)));o=mix(o,mix(.9,1.,D),a*.62);}
 float ed=min(min(p.x,S.x-p.x),min(p.y,S.y-p.y));o=mix(1.,o,smoothstep(0.,70.,ed+30.*N(p*.012))*(1.-D)+D);
 gl_FragColor=vec4(vec3(o+(H(p+f)-.5)*.022),1.);}`;
let box = null, cv = null, gl = null, U = {}, ok = false, ready = false, t0 = 0, last = 0, raf = 0, blinkAt = 3, outAt = 14, still = false, at = null;
const base = new URL('art/', document.currentScript?.src || location.href).href;
const load = n => new Promise((y, x) => { const i = new Image; i.onload = () => y(i); i.onerror = x; i.src = base + n + '.webp'; });
function build() {
  still = matchMedia('(prefers-reduced-motion:reduce)').matches; box = document.createElement('div'); box.className = 'live'; cv = document.createElement('canvas'); cv.width = 1200; cv.height = 904; cv.setAttribute('aria-hidden', 'true');
  const im = new Image; im.src = base + 'office.webp'; im.alt = ''; im.width = 1440; im.height = 1085; box.append(im, cv);
  gl = cv.getContext('webgl', { alpha: false, antialias: false }); if (!gl) return;
  const sh = (k, s) => { const o = gl.createShader(k); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) console.warn(gl.getShaderInfoLog(o)); return o; }, P = gl.createProgram();
  gl.attachShader(P, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(P, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(P); if (!gl.getProgramParameter(P, gl.LINK_STATUS)) return; ok = true; gl.useProgram(P);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW); const a = gl.getAttribLocation(P, 'a'); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
  for (const u of ['t', 'D', 'bl', 'out1']) U[u] = gl.getUniformLocation(P, u);
  cv.addEventListener('webglcontextlost', () => { ok = false; cv.classList.remove('on'); });
  Promise.all(['office', 'office-mask', 'view', 'view-mask', 'think', 'think-mask'].map(load)).then(l => { l.forEach((i, k) => { gl.activeTexture(gl.TEXTURE0 + k); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, i); for (const [q, w] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, q, w); gl.uniform1i(gl.getUniformLocation(P, 'AMVQPR'[k]), k); }); ready = true; t0 = performance.now(); go(); }).catch(() => {});
}
function paint(t) {
  const e = sun(at || new Date()); let b = (t - blinkAt) / .2; if (b > 1) { blinkAt = t + 2.2 + Math.random() * 3.6; b = 0; }
  const o = t - outAt; let x = 0; if (o > 0) { x = o < 1.8 ? sm(0, 1.8, o) : o < 6 ? 1 : 1 - sm(6, 7.8, o); if (o > 7.8) outAt = t + 22 + Math.random() * 20; }
  gl.viewport(0, 0, cv.width, cv.height); gl.uniform1f(U.t, t % 3600); gl.uniform1f(U.D, sm(-9, 0, e)); gl.uniform1f(U.bl, still || b < 0 ? 0 : Math.sin(Math.PI * b)); gl.uniform1f(U.out1, still ? 0 : x); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); cv.classList.add('on');
}
function loop(now) { raf = 0; if (!box.isConnected || !ok) return; raf = requestAnimationFrame(loop); if (document.hidden || now - last < (still ? 6e4 : 32)) return; last = now; paint(still ? 4 : (now - t0) / 1000); }
const go = () => { if (ready && ok && !raf && box.isConnected) { last = -1e6; raf = requestAnimationFrame(loop); } };
// The clock on the wall shows Irvine time. Its face is drawn at an angle, so the hands are too.
function hands(s) {
  const P = s.querySelectorAll('.hands path'), set = () => { const n = new Date((at || new Date()).toLocaleString('en-US', { timeZone: 'America/Los_Angeles' })), S = n.getSeconds(), m = n.getMinutes() + S / 60, a = [(n.getHours() % 12 + m / 60) / 12, m / 60, S / 60]; [.5, .8, .86].forEach((L, i) => { const r = a[i] * 2 * Math.PI, x = Math.sin(r), y = Math.cos(r), X = 47 * x, Y = 9 * x - 68 * y; P[i].setAttribute('d', `M${(178 - X * .14).toFixed(1)} ${(245 - Y * .14).toFixed(1)}L${(178 + X * L).toFixed(1)} ${(245 + Y * L).toFixed(1)}`); }); s.classList.toggle('nite', sun(at || new Date()) < -5); };
  set(); if (still) return; const k = setInterval(() => s.isConnected ? set() : clearInterval(k), 1000);
}
// One canvas for the whole visit. The page redraws often; the scene just moves into its new spot.
return { mount(el) { const s = el.querySelector('.scene'); if (!s) return; if (!box) build(); s.prepend(box); hands(s); if (still) s.querySelector('svg').pauseAnimations?.(); go(); }, test(d, t) { at = d; if (ready) paint(t); return ready; } };
})();
