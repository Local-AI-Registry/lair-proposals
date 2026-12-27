/* Layla. Model and recorded movement: Microsoft Rocketbox (MIT License, Copyright (c) 2020 Microsoft). */
async function loadLayla(){
 const m=HER.meta,bin=Uint8Array.from(atob(HER.bin),c=>c.charCodeAt(0)).buffer,o=m.o,V3=THREE.Vector3,Q=THREE.Quaternion;
 const pic=async(u,f)=>{const t=await new THREE.TextureLoader().loadAsync(u);t.colorSpace=THREE.NoColorSpace;t.anisotropy=8;return t};const[map,al]=await Promise.all([pic('art/her.webp'),pic('art/herA.webp')]);
 const bones=m.bones.map((n,i)=>{const b=new THREE.Bone();b.name=n;b.position.set(...m.off[i]);b.quaternion.set(...m.rq[i]);return b});
 const root=new THREE.Group();m.par.forEach((p,i)=>(p<0?root:bones[p]).add(bones[i]));root.updateMatrixWorld(true);const sk=new THREE.Skeleton(bones),B={};bones.forEach(b=>B[b.name.replace('Bip01 ','').replace(/ /g,'')]=b);
 /* a small, calm smile */ for(const[n,x,y,z]of[['LMouthCorner',.0035,.0060,-.002],['RMouthCorner',-.0035,.0060,-.002],['LCheek',.001,.004,.001],['RCheek',-.001,.004,.001]]){const b=B[n];if(b)b.position.add(new V3(x,y,z).applyQuaternion(b.parent.getWorldQuaternion(new Q()).invert()))}
 B.head=B.Head;B.neck=B.Neck;B.shL=B.LUpperArm;B.shR=B.RUpperArm;const RW=bones.map(b=>b.getWorldQuaternion(new Q())),RP=bones.map(b=>b.getWorldPosition(new V3()));
 const n=m.nv,at=(k,T,s,norm)=>new THREE.BufferAttribute(new T(bin,o[k][0],o[k][1]),s,norm),pv=new Uint16Array(bin,o[0][0],o[0][1]),pf=new Float32Array(pv.length);for(let i=0;i<pv.length;i++)pf[i]=pv[i]/20000-1;
 const base=new THREE.BufferGeometry();base.setAttribute('position',new THREE.BufferAttribute(pf,3));base.setAttribute('normal',at(1,Int16Array,3,true));base.setAttribute('uv',at(2,Uint16Array,2,true));base.setAttribute('skinIndex',at(3,Uint8Array,4));base.setAttribute('skinWeight',at(4,Uint8Array,4,true));
 const ix=new Uint16Array(bin,o[5][0],o[5][1]);
 m.groups.forEach((g,k)=>{const G=base.clone();G.setIndex(new THREE.BufferAttribute(ix.slice(g[1],g[1]+g[2]),1));const mt=PENCIL.mat('#ffffff',{always:1,own:1,side:k===2?THREE.DoubleSide:THREE.FrontSide});mt.map=map;mt.userData.her=k+1;if(k===2){mt.userData.al=al}
  const s=new THREE.SkinnedMesh(G,mt);s.frustumCulled=false;s.castShadow=k<2;s.receiveShadow=true;s.bind(sk,new THREE.Matrix4());root.add(s)});
 const D=new Int16Array(bin,o[6][0],o[6][1]),nb=bones.length,qa=new Q(),qb=new Q();
 /* a recorded clip at any moment: returns joint turns and where the hips are */
 const at2=(c,f,loop)=>{const C=m.clips[c],L=C.n;f=loop?((f%(L-1))+(L-1))%(L-1):Math.max(0,Math.min(L-1.001,f));const i=Math.floor(f),k=f-i,q=[];for(let b=0;b<nb;b++){const x=(C.o+i)*nb*4+b*4,y=x+nb*4;qa.set(D[x]/32767,D[x+1]/32767,D[x+2]/32767,D[x+3]/32767);qb.set(D[y]/32767,D[y+1]/32767,D[y+2]/32767,D[y+3]/32767);q.push(qa.clone().slerp(qb,k).normalize())}const a=C.p[i],b=C.p[i+1];return{q,p:new V3(a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k,a[2]+(b[2]-a[2])*k)}};
 const blend=(A,Z,k)=>k<=0?A:k>=1?Z:{q:A.q.map((q,i)=>q.clone().slerp(Z.q[i],k)),p:A.p.clone().lerp(Z.p,k)};
 const put=P=>{bones.forEach((b,i)=>b.quaternion.copy(P.q[i]));bones[0].position.copy(P.p)};
 return{root,B,RW,RP,ix:n=>m.bones.indexOf('Bip01 '+n),meta:m,clip:at2,blend,put,bones}}
