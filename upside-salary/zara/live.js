/* Zara's window on the world. One pencil drawing, brought to life: she breathes, blinks and works, and the light
   follows the real sun over Irvine. art/<pose>-mask.webp says which pixels are her (green) and which are glass (red). */
window.ZaraLive = (() => {
const LAT = 33.68, LON = -117.83, rad = Math.PI / 180;
// Height of the sun over Irvine, in degrees. Good to about half a degree.
const sun = (d = new Date()) => { const n = d / 864e5 + 2440587.5 - 2451545, L = 280.46 + .9856474 * n, g = (357.528 + .9856003 * n) * rad, l = (L + 1.915 * Math.sin(g) + .02 * Math.sin(2 * g)) * rad, e = 23.439 * rad, ra = Math.atan2(Math.cos(e) * Math.sin(l), Math.cos(l)), dec = Math.asin(Math.sin(e) * Math.sin(l)), gmst = (18.697374558 + 24.06570982441908 * n) * 15, H = (gmst + LON) * rad - ra; return Math.asin(Math.sin(LAT * rad) * Math.sin(dec) + Math.cos(LAT * rad) * Math.cos(dec) * Math.cos(H)) / rad; };
const sm = (a, b, x) => { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
// Where things are in each drawing, in its own 600 by 450 pixels: eyes, neck, the hand that moves, the mug.
const POSE = {
  think: { e: [275, 131, 324, 122], n: [300, 215], h: [200, 398, 1], m: [470, 366] }, text: { e: [271, 132, 318, 127], n: [298, 215], h: [305, 318, 2], m: [474, 364] },
  email: { e: [267, 137, 311, 135], n: [290, 215], h: [268, 402, 3], m: [106, 374] }, research: { e: [257, 137, 306, 130], n: [285, 215], h: [0, 0, 0], m: [502, 356] },
  hobby: { e: [212, 123, 262, 115], n: [240, 200], h: [548, 262, 4], m: [408, 360] }, off: { e: [-99, -99, -99, -99], n: [300, 900], h: [0, 0, 0], m: [-99, -99] } };
const VS = 'attribute vec2 a;varying vec2 v;void main(){v=vec2(a.x,1.-a.y);gl_Position=vec4(a*2.-1.,0.,1.);}';
// Her empty desk when she's off: same office as the films, drawn in the same hand.
const OFF = 'https://wuizvwjkxszawqvutceu.supabase.co/storage/v1/object/public/kit/art-off-dc913253.webp';
const FS = `precision highp float;varying vec2 v;uniform sampler2D A,M;uniform float t,D,W,off,bl;uniform vec4 e;uniform vec2 n,mg;uniform vec3 h;
float H(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float N(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(H(i),H(i+vec2(1,0)),f.x),mix(H(i+vec2(0,1)),H(i+vec2(1,1)),f.x),f.y);}
vec2 lid(vec2 p,vec2 c){vec2 d=p-c;float R=11.,w=1.-smoothstep(12.,20.,abs(d.x)),y=abs(d.y)/R;if(y<1.&&w>0.)d.y=sign(d.y)*R*pow(y,1.-.74*bl*w);return c+d;}
void main(){vec2 p=v*vec2(600.,450.);float f=floor(t*6.);
 vec2 boil=(vec2(N(p*.045+f*7.3),N(p*.045+31.+f*5.1))-.5)*.9;                      // the line shimmers like drawn animation
 float up=1.-smoothstep(n.y-30.,n.y+215.,p.y),hd=1.-smoothstep(n.y-45.,n.y+25.,p.y);
 float br=sin(t*1.35),a=(.013*sin(t*.47)+.007*sin(t*1.13+1.))*hd;vec2 q=p;
 vec2 r=q-n;q=n+vec2(r.x*cos(a)-r.y*sin(a),r.x*sin(a)+r.y*cos(a));
 q.y+=br*1.7*up;q.x-=(q.x-n.x)*br*.0035*(1.-hd)*up;
 q=lid(lid(q,e.xy),e.zw);
 float k=exp(-dot(p-h.xy,p-h.xy)/(h.z>3.5?900.:1500.)),go=smoothstep(.35,.6,N(vec2(t*.45,3.)));
 if(h.z>3.5)q.y+=k*3.5*max(0.,sin(t*7.))*step(.72,N(vec2(floor(t*.6),9.)));
 else if(h.z>2.5)q.y+=k*go*(sin(t*17.+p.x*.35)*1.5);
 else if(h.z>1.5)q+=k*go*vec2(sin(t*11.),cos(t*13.))*vec2(.5,1.1);
 else if(h.z>.5)q+=k*go*vec2(sin(t*8.)*2.2,sin(t*5.3)*1.1);
 vec2 s=1./vec2(600.,450.);
 float win=texture2D(M,p*s).r,me=texture2D(M,q*s).g;if(off>.5)me=0.;
 vec2 bp=p+boil*.6+win*vec2(sin(t*.8+p.y*.05)*1.1,0.)*(1.-off);
 float g=dot(texture2D(A,(off>.5?p+boil*.5:h.z>3.5?mix(bp,q,k):bp)*s).rgb,vec3(.333)),c=dot(texture2D(A,(q+boil*.7)*s).rgb,vec3(.333));
 win*=1.-me;float L=mix(g,c,me);
 vec3 col=vec3(L);
 if(off>.5){float mo=1.-smoothstep(27.,32.,length(p-vec2(417.,83.)));L=mix(L,dot(texture2D(A,(p-vec2(72.,0.))*s).rgb,vec3(.333)),mo*D*win);float room=pow(L,mix(1.,.62,D));vec3 rc=vec3(room)*mix(vec3(.33,.37,.55)+(1.-v.y)*.05,vec3(1.),D);
  float tw=step(.62,L)*step(250.,p.x+0.)*step(130.,p.y);float lit=L*(1.-tw*.35*step(.55,N(vec2(floor(p.x/9.)+floor(p.y/9.)*7.,floor(t*.35)))));
  vec3 nite=vec3(lit)*vec3(.62,.74,1.1)+vec3(.0,.01,.05)+step(.55,L)*step(135.,p.y)*L*vec3(.42,.20,-.45),dayc=vec3(.74,.88,1.)*(.84+.22*L);
  dayc=mix(dayc,mix(vec3(.98,.66,.52),vec3(1.,.84,.58),v.y*1.9)*(.80+.25*L),W);col=mix(rc,mix(nite,dayc,D),win);col*=mix(vec3(1.),vec3(1.04,.95,.86),W*(1.-win)*.8);
 }else{
  vec3 sky=mix(vec3(.90,.955,1.),mix(vec3(.99,.70,.58),vec3(1.,.87,.70),v.y*2.),W);
  vec3 dayw=L*sky,nite=vec3(.075,.105,.21)*(.55+.75*L);
  float st=step(.9965,H(floor(p/2.2)))*step(p.y,170.)*(.55+.45*sin(t*2.+H(floor(p/2.2)+3.)*50.));nite+=st*vec3(.8,.85,1.)*step(.8,L)*(1.-D);
  float md=length(p-vec2(495.,62.));if(h.z<3.5)nite+=(1.-D)*(1.-smoothstep(13.,15.,md))*vec3(.85,.87,.92)+(1.-D)*exp(-md*.045)*vec3(.10,.12,.18);
  vec2 ld=(p-vec2(330.,300.))/vec2(330.,290.);float lamp=exp(-dot(ld,ld)*1.05);
  vec3 dayr=L*mix(vec3(1.),vec3(1.045,.965,.875),W),nr=L*(vec3(.24,.25,.36)+lamp*vec3(.74,.62,.44));
  col=mix(mix(nr,dayr,D),mix(nite,dayw,D),win);
 }
 vec2 sp=p-mg;float sy=-sp.y;if(sy>0.&&sy<85.){float x=sp.x+sin(sy*.07-t*1.1)*7.*sy/60.+(N(vec2(sy*.05-t*.7,2.))-.5)*16.*sy/70.;
  float sa=exp(-x*x/(18.+sy*1.6))*smoothstep(0.,14.,sy)*(1.-smoothstep(35.,85.,sy))*(.35+.65*N(vec2(x*.12,sy*.06-t*.9)));col=mix(col,mix(vec3(.93,.88,.80),vec3(.60),D),sa*.55*(1.-me));}
 gl_FragColor=vec4(col+(H(p+f)-.5)*.018,1.);}`;
const drawn = function (box, base = '') {
  const still = matchMedia('(prefers-reduced-motion:reduce)').matches, cv = document.createElement('canvas'); cv.width = 840; cv.height = 630; cv.setAttribute('role', 'img');
  const gl = cv.getContext('webgl', { alpha: false, antialias: false }); let pose = '', ok = !!gl, tex = {}, U = {}, blinkAt = 2, blinkN = 1, t0 = performance.now(), last = 0, at = null;
  const day = () => { const e = sun(at || new Date()); return { e, D: sm(-10, -2, e), W: sm(-10, -2, e) * (1 - sm(4, 13, e)) }; };
  if (ok) {
    const sh = (k, src) => { const s = gl.createShader(k); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) { console.warn(gl.getShaderInfoLog(s)); ok = false; } return s; };
    const P = gl.createProgram(); gl.attachShader(P, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(P, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(P); ok = ok && gl.getProgramParameter(P, gl.LINK_STATUS);
    if (ok) { gl.useProgram(P); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.bindAttribLocation(P, 0, 'a'); gl.vertexAttribPointer(gl.getAttribLocation(P, 'a'), 2, gl.FLOAT, false, 0, 0); for (const u of ['A', 'M', 't', 'D', 'W', 'off', 'bl', 'e', 'n', 'mg', 'h']) U[u] = gl.getUniformLocation(P, u); gl.uniform1i(U.A, 0); gl.uniform1i(U.M, 1); }
  }
  const img = new Image; img.alt = ''; box.prepend(ok ? cv : img);
  const load = src => new Promise((y, n) => { const i = new Image; i.crossOrigin = 'anonymous'; i.onload = () => y(i); i.onerror = n; i.src = src; });
  const up = (i, unit) => { const x = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, x); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, i); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v); return x; };
  function frame(now, force) {
    if (!force) requestAnimationFrame(frame); if (!ok || !tex[pose] || (!force && (document.hidden || now - last < (still ? 6e4 : 32)))) return; last = now;
    const t = still ? 1 : (now - t0) / 1000, o = POSE[pose], l = day(); let b = (t - blinkAt) / .2; if (b > blinkN) { blinkAt = t + 2.2 + Math.random() * 3.6; blinkN = Math.random() < .2 ? 2 : 1; b = 0; }
    gl.viewport(0, 0, cv.width, cv.height); gl.uniform1f(U.t, t % 3600); gl.uniform1f(U.D, pose === 'off' ? 1 : l.D); gl.uniform1f(U.W, l.W); gl.uniform1f(U.off, pose === 'off' ? 1 : 0); gl.uniform1f(U.bl, still || b < 0 ? 0 : Math.sin(Math.PI * (b % 1))); gl.uniform4fv(U.e, o.e); gl.uniform2fv(U.n, o.n); gl.uniform2fv(U.mg, o.m); gl.uniform3fv(U.h, o.h);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tex[pose][0]); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, tex[pose][1]); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }
  requestAnimationFrame(frame);
  return { sun, day, hands: () => pose === 'text' ? 'phone' : 'type', at: d => { at = d; }, draw: t => frame(t, true), pose(k, say) {
    cv.setAttribute('aria-label', 'Drawing of Zara. ' + say); if (k === pose) return; const was = pose;
    if (!ok) { pose = k; img.src = k === 'off' ? OFF : `${base}art/${k}.webp`; img.style.filter = day().D < .5 && k !== 'off' ? 'brightness(.55) sepia(.2)' : ''; return; }
    (tex[k] ? Promise.resolve() : Promise.all([load(k === 'off' ? OFF : `${base}art/${k}.webp`), load(`${base}art/${k}-mask.webp`)]).then(([a, m]) => { tex[k] = [up(a, 0), up(m, 1)]; })).then(() => { if (!was) { pose = k; cv.classList.add('on'); return; } cv.classList.remove('on'); setTimeout(() => { pose = k; cv.classList.add('on'); }, 380); }).catch(() => {});
    if (was) pose = was; } };
};
/* Filmed version. Every film is 1 unbroken take that starts and ends in the same desk pose, so they flow into each other.
   Films always play to the end: she finishes what she's doing, then picks up the phone or her notes. No cuts, no still drawings.
   After dark the night films play. Around sunset the day films dim. No film, or it can't play? The drawing above. */
// What she's doing picks the film. With nothing on, she goes around IDLE like anyone at a desk. "" is the stretch by day and the yawn at night, so it stays rare.
const FILM = { text: 'text', email: 'write', research: 'browse', hobby: 'browse', crm: 'browse', read: 'read', think: 'read', team: 'write', file: 'write', learn: 'read', idea: 'coffee', call: 'call', meet: 'meet', listen: 'listen' }, IDLE = ['read', 'browse', 'coffee', 'write'], RARE = 15e4;
// Calls and meetings last. While she's still on one, this part of the film goes around, so she never hangs up and picks up again.
const HOLD = { 'day-call': [4.5, 11.8], 'night-call': [5, 11.2], 'day-meet': [3.2, 11.8], 'night-meet': [5, 12], 'day-listen': [3, 9.5], 'night-listen': [3, 10.5] };
// What her hands are doing, second by second, in each film. Her little screen follows this, so the 2 always match.
const HANDS = { day: [[2.6, 'type'], [11.3, 'away'], [99, 'type']], 'day-text': [[4, 'type'], [10.2, 'phone'], [99, 'type']], 'day-read': [[3, 'type'], [11.2, 'read'], [99, 'type']],
  night: [[2.8, 'type'], [11.8, 'away'], [99, 'type']], 'night-text': [[3.8, 'type'], [11, 'phone'], [99, 'type']], 'night-read': [[3.6, 'type'], [12, 'read'], [99, 'type']],
  'day-call': [[2, 'type'], [13.3, 'phone'], [99, 'type']], 'night-call': [[2.4, 'type'], [12.6, 'phone'], [99, 'type']], 'day-meet': [[1.6, 'type'], [12.6, 'read'], [99, 'type']], 'night-meet': [[1.6, 'type'], [12.6, 'read'], [99, 'type']],
  'day-listen': [[1.6, 'type'], [12.6, 'read'], [99, 'type']], 'night-listen': [[1.6, 'type'], [12.6, 'read'], [99, 'type']], 'day-coffee': [[2, 'type'], [12.8, 'read'], [99, 'type']], 'night-coffee': [[2, 'type'], [13, 'read'], [99, 'type']],
  'day-browse': [[7, 'type'], [11.6, 'read'], [99, 'type']], 'night-browse': [[7.5, 'type'], [11.8, 'read'], [99, 'type']], 'day-write': [[3.8, 'type'], [6.7, 'away'], [99, 'type']], 'night-write': [[3.8, 'type'], [6.8, 'away'], [99, 'type']] };
// Each film comes back a little lighter or darker. This makes them all match, so she never flickers between 2.
const LIGHT = { 'night-read': .68, 'night-call': .64, 'night-meet': .62, 'night-listen': .65, 'night-coffee': .64, 'night-browse': .79, 'night-write': .65 };
// The night phone film starts too bright for a moment, so it begins once the lamp has settled.
const FROM = { 'night-text': 1.6, 'night-browse': 2.5 };
const player = function (box, base = '', clips = {}) {
  if (!clips.day || !clips.night || matchMedia('(prefers-reduced-motion:reduce)').matches) return drawn(box, base);
  let L = null, last = ['think', '', ''], V = [], on = null, now = '', dead = false, big = Date.now(); const FADE = .6, tint = document.createElement('i'); tint.className = 'sun'; box.classList.add('film'); box.prepend(tint);
  const quit = () => { if (dead) return; dead = true; V.forEach(v => v.remove()); tint.remove(); box.classList.remove('film'); L ||= drawn(box, base); L.pose(...last); };
  const tod = () => sun(new Date()) < -5 ? 'night' : 'day';
  // The next film. On a task, that film. At her desk: reading and typing, now and then the stretch or yawn. Her phone comes out only when she texts.
  const has = k => clips[`${tod()}-${k}`], job = () => { const w = FILM[last[2]]; return w ? `${tod()}-${has(w) ? w : 'read'}` : ''; };
  let deck = []; const next = () => { const d = tod(), j = job(); if (!has('read')) return d; if (j) return j; if (Date.now() - big > RARE) { big = Date.now(); return d; }
    if (!deck.length) { deck = IDLE.filter(has).sort(() => Math.random() - .5); if (deck.length > 1 && `${d}-${deck[0]}` === now) deck.push(deck.shift()); } return `${d}-${deck.shift()}`; };
  const facing = k => /-(meet|listen)$/.test(k);
  const make = k => { const v = document.createElement('video'); Object.assign(v, { muted: true, playsInline: true, preload: 'auto', src: clips[k] }); v.k = k; v.setAttribute('muted', ''); v.setAttribute('aria-hidden', 'true'); v.classList.toggle('n', k.startsWith('night')); const lt = LIGHT[k] || (/^day-(call|meet|listen|coffee|browse|write)$/.test(k) ? 1.16 : 0); if (lt) v.style.filter = `grayscale(1) brightness(${lt})${lt > 1 ? ' contrast(1.1)' : ''}`; v.onerror = () => { if (V.length < 2 || v === on) quit(); else { v.remove(); V = V.filter(x => x !== v); delete clips[k]; } }; tint.before(v); V.push(v); return v; };
  let busy = false; const roll = v => { busy = true; v.currentTime = v.from || FROM[v.k] || 0; v.play().then(() => { const old = on; on = v; now = v.k; tint.before(v); v.classList.add('on'); setTimeout(() => { if (old) { old.remove(); V = V.filter(x => x !== old); } busy = false; }, FADE * 1000 + 150); }).catch(e => { busy = false; if (e.name !== 'AbortError') quit(); }); };
  // The next film loads while this one plays. It fades in on top, so she never dips to white.
  const step = () => { if (dead || document.hidden) return; const h = sun(new Date()); tint.style.opacity = h > -5 ? sm(-9, 0, h) * (1 - sm(4, 13, h)) * .75 : 0; if (busy) return;
    if (!on) return roll(V[0] || make(next())); const j = job(), H = HOLD[on.k], stay = !!H && j === on.k, T = on.currentTime, end = stay ? H[1] : on.duration || 99, left = end - T; let n = V.find(v => v !== on);
    // Something new came up. If her hands are on the keys she turns to it now. From listening to talking, she just starts talking.
    const turn = j && j !== on.k && facing(j) && facing(on.k), cut = j && j !== on.k && (turn || (HANDS[on.k]?.find(x => T < x[0])?.[1] === 'type'));
    if (n && (cut ? n.k !== j : stay ? n.k !== on.k || !n.from : n.from)) { n.remove(); V = V.filter(x => x !== n); n = null; }
    if ((left < 6 || cut) && !n) { n = make(cut ? j : stay ? on.k : next()); if (stay && !cut || turn) n.from = HOLD[n.k]?.[0] || 0; }
    if ((left < FADE + .05 || on.ended || cut) && n && n.readyState > 2) roll(n); };
  step(); setInterval(step, 100); document.addEventListener('visibilitychange', () => { if (!document.hidden && !dead && on?.paused && !on.ended) on.play().catch(() => {}); });
  return { seg: () => now, hands: () => dead ? (last[0] === 'text' ? 'phone' : 'type') : on ? HANDS[now]?.find(x => on.currentTime < x[0])?.[1] || 'type' : 'away', pose: (k, say, job) => { last = [k, say, job]; if (dead) L.pose(k, say); else box.setAttribute('aria-label', 'Moving drawing of Zara. ' + say); } };
};
player.night = () => sun(new Date()) < -5;
return player;
})();
