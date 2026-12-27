/* Layla: 1 skeleton, 1 set of clothes, moved by inverse kinematics so her hands really reach things. */
const LAYLA_COL={jacket:'#363639',shirt:'#fbfaf8',pants:'#242426',shoes:'#38383b',skin:'#f3f1ee'};
async function loadLayla(){
 const meta=LAYLA_BODY.meta,bin=Uint8Array.from(atob(LAYLA_BODY.bin),c=>c.charCodeAt(0)).buffer;
 const tex=await new THREE.TextureLoader().loadAsync('art/face.webp');tex.colorSpace=THREE.SRGBColorSpace;tex.anisotropy=8;
 const bones=meta.names.map((n,i)=>{const b=new THREE.Bone();b.name=n;const p=meta.pos[i],q=meta.par[i]<0?[0,0,0]:meta.pos[meta.par[i]];b.position.set(p[0]-q[0],p[1]-q[1],p[2]-q[2]);return b});
 meta.par.forEach((p,i)=>{if(p>=0)bones[p].add(bones[i])});
 const root=new THREE.Group();root.add(bones[0]);root.updateMatrixWorld(true);const sk=new THREE.Skeleton(bones),B={};bones.forEach(b=>B[b.name]=b);
 for(const q of meta.parts){const g=new THREE.BufferGeometry(),v=new Uint16Array(bin,q.v[0],q.v[1]),f=new Float32Array(v.length);for(let i=0;i<v.length;i+=3){f[i]=v[i]/20000-1;f[i+1]=v[i+1]/20000-.2;f[i+2]=v[i+2]/20000-1}
  g.setAttribute('position',new THREE.BufferAttribute(f,3));g.setIndex(new THREE.BufferAttribute(new Uint16Array(bin,q.t[0],q.t[1]),1));g.setAttribute('skinIndex',new THREE.BufferAttribute(new Uint8Array(bin,q.i[0],q.i[1]),4));g.setAttribute('skinWeight',new THREE.BufferAttribute(new Uint8Array(bin,q.w[0],q.w[1]),4,true));
  if(q.u)g.setAttribute('uv',new THREE.BufferAttribute(new Uint16Array(bin,q.u[0],q.u[1]),2,true));if(q.u2){g.setAttribute('ub',new THREE.BufferAttribute(new Uint16Array(bin,q.u2[0],q.u2[1]),2,true));g.setAttribute('kk',new THREE.BufferAttribute(new Uint16Array(bin,q.k[0],q.k[1]),2,true))}g.computeVertexNormals();
  let m;if(q.n==='head'){m=new THREE.MeshBasicMaterial({map:tex});m.userData.always=1;m.userData.head=1}else m=PENCIL.mat(LAYLA_COL[q.n]||'#ffffff',{always:1,own:1,gentle:q.n==='skin',soft:q.n==='skin'});
  const s=new THREE.SkinnedMesh(g,m);s.frustumCulled=false;s.castShadow=true;s.receiveShadow=q.n!=='head';s.bind(sk,new THREE.Matrix4());root.add(s)}
 return{root,B,meta};
}
