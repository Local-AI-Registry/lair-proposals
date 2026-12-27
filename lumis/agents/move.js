/* How she moves. Every pose is a function of scroll, so the story plays the same forward and back. */
const MOVE=(()=>{
 const V3=THREE.Vector3,Q=THREE.Quaternion,M=THREE.Matrix4;const v=(x,y,z)=>new V3(x,y,z);
 const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),ss=(t,a,b)=>{const x=cl((t-a)/(b-a));return x*x*x*(x*(6*x-15)+10)};
 const basis=(d,h)=>{const y=d.clone().normalize(),z=h.clone().addScaledVector(y,-h.dot(y)).normalize(),x=new V3().crossVectors(y,z);return new Q().setFromRotationMatrix(new M().makeBasis(x,y,z))};
 class Rig{
  constructor(L){this.B=L.B;this.root=L.root;this.bind={};const p={};for(const n in this.B){this.root.updateMatrixWorld(true);p[n]=this.B[n].getWorldPosition(new V3())}this.p=p;
   for(const s of'LR'){this.bind['a'+s]=[p['el'+s].clone().sub(p['sh'+s]),p['wr'+s].clone().sub(p['el'+s])];this.bind['l'+s]=[p['kn'+s].clone().sub(p['hi'+s]),p['an'+s].clone().sub(p['kn'+s])]}}
  world(b,q){const pq=b.parent.getWorldQuaternion(new Q());b.quaternion.copy(pq.invert().multiply(q));b.updateMatrixWorld(true)}
  two(a,b,bind,tgt,hint,ref){const A=this.B[a],Bn=this.B[b],o=A.getWorldPosition(new V3()),l1=bind[0].length(),l2=bind[1].length(),d=tgt.clone().sub(o);let D=cl(d.length(),Math.abs(l1-l2)+.02,l1+l2-.0015);d.normalize();
   const h=hint.clone().addScaledVector(d,-hint.dot(d)).normalize(),c=(l1*l1+D*D-l2*l2)/(2*l1*D),s=Math.sqrt(Math.max(0,1-c*c)),k=o.clone().addScaledVector(d,l1*c).addScaledVector(h,l1*s),e=o.clone().addScaledVector(d,D);
   const d1=k.clone().sub(o),d2=e.clone().sub(k);
   this.world(A,basis(d1,h).multiply(basis(bind[0],ref).invert()));this.world(Bn,basis(d2,h).multiply(basis(bind[1],ref).invert()));return e}
  arm(s,tgt,hint){return this.two('sh'+s,'el'+s,this.bind['a'+s],tgt,hint,v(0,0,-1))}
  leg(s,tgt,hint){return this.two('hi'+s,'kn'+s,this.bind['l'+s],tgt,hint,v(0,0,1))}
  /* fingers point along f, palm faces n */
  hand(s,f,n){const b0=basis(v(0,-1,0),v(s==='L'?-1:1,0,0));this.world(this.B['wr'+s],basis(f,n).multiply(b0.invert()))}
  curl(s,a){this.B['fi'+s].rotation.set(0,0,s==='L'?-a:a)}
  foot(s,h,pitch){this.world(this.B['an'+s],new Q().setFromEuler(new THREE.Euler(pitch,h,0,'YXZ')))}
 }
 /* a path with rounded corners */
 const path=pts=>{const c=new THREE.CatmullRomCurve3(pts.map(p=>v(p[0],0,p[1])),false,'centripetal');c.arcLengthDivisions=200;const len=c.getLength();return{len,at:d=>c.getPointAt(cl(d/len)),dir:d=>{const t=c.getTangentAt(cl(d/len));return Math.atan2(t.x,t.z)}}};
 return{v,cl,ss,Rig,path,basis,V3,Q}
})();
