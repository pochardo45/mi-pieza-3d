/* v13: reconstrucción visual sobre los objetos originales; no redefine el mapa. */
(()=>{
'use strict';
const T3=THREE, status={materiales:0,detalles:0,fotos:0,fallos:[],fotosEsperadas:6,estado:'preparando',version:'13'};
window.realismoV13=status;
const boxData=window.__v13Boxes||[], originalTransforms=new Map();
const active=m=>{let p=m;while(p){if(p===t)return true;p=p.parent}return false};
const noHit=m=>{m.raycast=()=>{};m.userData.botella=true;m.userData.detalleV13=true;return m};
const V3=(x=0,y=0,z=0)=>new T3.Vector3(x,y,z);
const rand=(seed)=>()=>{seed=Math.imul(1664525,seed)+1013904223|0;return (seed>>>0)/4294967296};
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
const safe=(name,fn)=>{try{return fn()}catch(e){status.fallos.push(name+': '+e.message);console.warn('[v13]',name,e)}};
const tex=(cv,encoding=T3.LinearEncoding)=>{const q=new T3.CanvasTexture(cv);q.wrapS=q.wrapT=T3.RepeatWrapping;q.encoding=encoding;q.anisotropy=Math.min(8,a.capabilities.getMaxAnisotropy());return q};
const canvas=(n=512)=>{const c=document.createElement('canvas');c.width=c.height=n;return c};
// Deterministic, tileable fallback. Real photo maps replace these asynchronously.
function noiseGrid(n,seed){const R=rand(seed);return Float32Array.from({length:n*n},R)}
function sample(g,n,u,v){let x=u*n,y=v*n,X=Math.floor(x),Y=Math.floor(y),f=x-X,h=y-Y;f=f*f*(3-2*f);h=h*h*(3-2*h);const get=(i,j)=>g[((j%n+n)%n)*n+(i%n+n)%n];return (get(X,Y)*(1-f)+get(X+1,Y)*f)*(1-h)+(get(X,Y+1)*(1-f)+get(X+1,Y+1)*f)*h}
function surface(kind){const n=512,C=canvas(n),N=canvas(n),R=canvas(n),c=C.getContext('2d'),nn=N.getContext('2d'),rr=R.getContext('2d'),d=c.createImageData(n,n),nd=nn.createImageData(n,n),rd=rr.createImageData(n,n),height=new Float32Array(n*n),rng=rand(617+kind.length*37),g=[4,16,64,128].map((v,i)=>noiseGrid(v,123+i*49+kind.length*59));const base={plaster:[221,216,207],wood:[147,104,67],road:[77,77,75],concrete:[159,154,144],grass:[81,104,50],cloth:[199,194,183]}[kind];
for(let y=0;y<n;y++)for(let x=0;x<n;x++){const u=x/n,v=y/n,low=sample(g[0],4,u,v)-.5,med=sample(g[1],16,u,v)-.5,hi=sample(g[2],64,u,v)-.5,fine=rng()-.5;let val=0,h=0,rough=.7;
if(kind==='wood'){const plank=Math.floor(u*6),uu=u*6-plank;const drift=.009*Math.sin(v*6.283+plank*2.7)+.003*Math.sin(v*18.85);const grain=sample(g[3],128,(u+drift)*2,v*.08)-.5;const joint=Math.min(uu,1-uu)<.013;const end=Math.abs(((v+plank*.31)%1)-.5)<.004;val=low*14+grain*32+med*8+fine*4-(joint||end?46:0)+Math.sin(plank*7)*8;h=.55+grain*.12-(joint||end?.25:0);rough=.44+med*.15;}
else if(kind==='road'){val=low*13+med*17+hi*32+fine*36;h=.5+hi*.22+fine*.16;rough=.88+hi*.12;}
else if(kind==='concrete'){val=low*22+med*12+hi*12+fine*12;h=.5+hi*.1+fine*.1;rough=.85+med*.15;}
else if(kind==='grass'){const blade=Math.sin(x*1.23+y*.49+med*9)*Math.sin(y*1.87+hi*8);val=low*28+med*34+hi*20+blade*16+fine*9;h=.5+hi*.2+blade*.13;rough=.94;}
else if(kind==='cloth'){const weave=Math.sin(x*Math.PI/2)*Math.sin(y*Math.PI/2);val=weave*8+fine*4;h=.5+weave*.12+fine*.035;rough=.88+weave*.03;}
else {val=low*7+med*7+hi*5+fine*6;h=.5+hi*.045+fine*.055;rough=.88+med*.06;}
const k=y*n+x,j=k*4;height[k]=h;for(let z=0;z<3;z++)d.data[j+z]=clamp(base[z]+val,0,255);d.data[j+3]=255;rd.data[j]=rd.data[j+1]=rd.data[j+2]=clamp(rough)*255;rd.data[j+3]=255;}
const get=(x,y)=>height[((y+n)%n)*n+((x+n)%n)];for(let y=0;y<n;y++)for(let x=0;x<n;x++){const dx=(get(x+1,y)-get(x-1,y))*.9,dy=(get(x,y+1)-get(x,y-1))*.9,l=Math.hypot(dx,dy,1),j=(y*n+x)*4;nd.data[j]=127.5*(1-dx/l);nd.data[j+1]=127.5*(1+dy/l);nd.data[j+2]=127.5*(1+1/l);nd.data[j+3]=255;}c.putImageData(d,0,0);nn.putImageData(nd,0,0);rr.putImageData(rd,0,0);return {map:tex(C,T3.sRGBEncoding),normalMap:tex(N),roughnessMap:tex(R)};}
const kinds=['plaster','wood','road','concrete','grass','cloth'],library={},bindings={};
for(const k of kinds){library[k]=surface(k);bindings[k]=[]}
const cache=new Map();
function tiling(q,u,v){if(u===1&&v===1)return q;const key=q.uuid+'|'+u+'|'+v;if(cache.has(key))return cache.get(key);const c=q.clone();c.repeat.set(u,v);c.needsUpdate=true;cache.set(key,c);return c}
const quant=v=>Math.max(.25,Math.round(v*4)/4);
function applyMaps(entry,maps){const {material:m,kind,u,v,colorMap,strength}=entry;
if(colorMap&&maps.map)m.map=tiling(maps.map,u,v);else if(kind==='plaster'&&maps.photoTone)m.map=tiling(maps.photoTone,u,v);
if(maps.normalMap){m.normalMap=tiling(maps.normalMap,u,v);m.normalScale.set(strength,strength);m.bumpMap=null;}
if(maps.roughnessMap)m.roughnessMap=tiling(maps.roughnessMap,u,v);if(maps.aoMap){m.aoMap=tiling(maps.aoMap,u,v);m.aoMapIntensity=.65;}m.needsUpdate=true;}
const assigned=new Map();
// Six box faces have independent UV charts. Preserve the original chart direction and label maps.
const metricPeriods={plaster:[1.6,1.6],wood:[1.5,1.5],road:[2,2],concrete:[1.5,1.5],grass:[2,2],cloth:[.24,.24]};
function metricUV(mesh,period){const g=mesh.geometry;if(!g||!g.index||!g.attributes.uv||!Array.isArray(g.groups)||g.groups.length!==6)return false;const q=g.parameters;if(!q||![q.width,q.height,q.depth].every(n=>Number.isFinite(n)&&n>0))return false;const s=mesh.getWorldScale(V3()),w=q.width*Math.abs(s.x),h=q.height*Math.abs(s.y),d=q.depth*Math.abs(s.z),axes=[[d,h],[d,h],[w,d],[w,d],[w,h],[w,h]],c=g.clone(),uv=c.attributes.uv,idx=c.index;for(const gr of c.groups){const face=gr.materialIndex;if(face<0||face>5)continue;const seen=new Set();for(let j=gr.start;j<gr.start+gr.count;j++){const k=idx.getX(j);if(seen.has(k))continue;seen.add(k);uv.setXY(k,uv.getX(k)*axes[face][0]/period[0],uv.getY(k)*axes[face][1]/period[1]);}}uv.needsUpdate=true;mesh.geometry=c;status.uv=(status.uv||0)+1;return true;}
function keepOriginalPattern(mesh,row,kind){const mat=mesh.material;if(!mat.map||mat.map.repeat.x<1&&mat.map.repeat.y<1)return;const s=mesh.getWorldScale(V3()),[w,h,d]=row.dims.map((x,i)=>x*Math.abs(s.getComponent(i)));const period=kind==='floor'?[w,d]:[Math.max(w,d),h];metricUV(mesh,period);}

function assign(mesh,kind,du,dv,opts={}){const original=mesh.material;if(!original||!original.isMeshStandardMaterial||original.transparent||Array.isArray(original))return;
const metric=metricUV(mesh,metricPeriods[kind]);const u=metric?1:quant(du),v=metric?1:quant(dv),key=[original.uuid,kind,u,v,!!opts.colorMap,opts.strength].join('|');let entry=assigned.get(key);
if(!entry){const m=original.clone();m.onBeforeCompile=()=>{};m.customProgramCacheKey=()=>'';if(opts.colorMap){m.color.set(opts.tint??0xffffff);m.roughness=1;}else m.roughness=Math.max(m.roughness,.65);m.envMapIntensity=opts.env??.7;
entry={material:m,kind,u,v,colorMap:!!opts.colorMap,strength:opts.strength??.5};assigned.set(key,entry);bindings[kind].push(entry);applyMaps(entry,library[kind]);}
if(mesh.geometry.attributes.uv&&!mesh.geometry.attributes.uv2){mesh.geometry=mesh.geometry.clone();mesh.geometry.setAttribute('uv2',mesh.geometry.attributes.uv.clone());}mesh.material=entry.material;status.materiales++;
}
const is=(a,b)=>Math.abs(a-b)<.0001;
const originalWood=typeof u!=='undefined'?u:null;
const bedding=new Set([typeof de!=='undefined'?de:null,typeof he!=='undefined'?he:null,typeof pe!=='undefined'?pe:null]);
const bedCloth=[];const keyBases=[];const walls=[];
function captureAndClassify(){t.updateMatrixWorld(true);for(const row of boxData){const m=row.mesh;if(!active(m))continue;
originalTransforms.set(m.uuid,{p:m.position.toArray(),r:m.quaternion.toArray(),s:m.scale.toArray()});
if(!m.isMesh||!m.visible||!m.material||Array.isArray(m.material)||!m.material.isMeshStandardMaterial||m.material.transparent||m.material.userData.vidrio||m.userData.detalleV13)continue;
const [w,h,d]=row.dims,raw=row.color,p=m.getWorldPosition(V3()),mat=m.material;
const horizontal=h<=.15&&w>=.75&&d>=.75&&p.y<.1;
const wall=h>=.85&&Math.min(w,d)<=.19&&Math.max(w,d)>=.48&&mat.metalness<.2;
const isLive=!!m.userData.fn||!!m.userData.rotulo;
if(bedding.has(mat)){bedCloth.push(row);assign(m,'cloth',w/.15,d/.15,{strength:.45});continue;}
if(is(w,.16)&&is(h,.02)&&is(d,.42)){keyBases.push(row);continue;}
if(horizontal&&!isLive){if(mat.map===originalWood){assign(m,'wood',w/1.5,d/1.5,{colorMap:true,strength:.65,env:.8});}
else if(raw===5658458){assign(m,'road',w/2,d/2,{colorMap:true,strength:.8,env:.25});}
else if(raw===6257978&&w>20){assign(m,'grass',w/2,d/2,{colorMap:true,strength:.8,env:.2});}
else if(!mat.map&&(raw===10197394||raw===11048042||raw===9276034)){assign(m,'concrete',w/1.5,d/1.5,{colorMap:true,strength:.6,env:.4});}
else if(mat.map){keepOriginalPattern(m,row,"floor");mat.bumpScale=Math.min(mat.bumpScale||.003,.0035);mat.envMapIntensity=.65;}
continue;}
if(wall&&!isLive&&mat.map){keepOriginalPattern(m,row,"wall");}if(wall&&!isLive&&!mat.map){assign(m,'plaster',Math.max(w,d)/1.6,h/1.6,{strength:.24,env:.4});if(p.y-h/2<.045&&p.y-h/2>-.15&&p.x>-5.25&&p.x<2.6&&p.z>-3.2&&p.z<10.7&&h>=1.2&&h<3.7)walls.push(row);continue;}
if(!mat.map&&!isLive&&mat.roughness>.85&&h>.2&&h<1.1&&w>.25&&d>.24&&p.y>.25&&p.y<1.4){assign(m,'cloth',w/.2,Math.max(h,d)/.2,{strength:.32,env:.35});}
}}
const solid=(hex,rough=.75,metal=0)=>new T3.MeshStandardMaterial({color:new T3.Color(hex).convertSRGBToLinear(),roughness:rough,metalness:metal});
const dark=solid(0x25262a,.78),keymat=solid(0xe6e2da,.74),keyDark=solid(0x303237,.72),trim=solid(0xbdb6a8,.68),edge=solid(0x4a302a,.65);
function add(parent,geo,material,x,y,z,rot){const m=noHit(new T3.Mesh(geo,material));m.position.set(x,y,z);if(rot)m.rotation.set(...rot);m.castShadow=false;m.receiveShadow=true;parent.add(m);status.detalles++;return m}
function rounded(w,h,d,r,segments=4){r=Math.min(r,w*.49,h*.49,d*.49);const g=new T3.BoxGeometry(w,h,d,segments,segments,segments),p=g.attributes.position,n=g.attributes.normal;for(let i=0;i<p.count;i++){const v=V3().fromBufferAttribute(p,i),q=v.clone().clamp(V3(-w/2+r,-h/2+r,-d/2+r),V3(w/2-r,h/2-r,d/2-r)),l=v.sub(q).normalize();n.setXYZ(i,l.x,l.y,l.z);q.addScaledVector(l,r);p.setXYZ(i,q.x,q.y,q.z)}return g;}
function addBaseboards(){for(const row of walls){const [w,h,d]=row.dims,m=row.mesh;if(w>d){for(const side of [-1,1])add(m,new T3.BoxGeometry(w,.065,.012),trim,0,-h/2+.0325,side*(d/2+.005));}else{for(const side of [-1,1])add(m,new T3.BoxGeometry(.012,.065,d),trim,side*(w/2+.005),-h/2+.0325,0);}}}
function makeKeys(){for(const row of keyBases){const m=row.mesh,[w,h,d]=row.dims;const geo=rounded(.020,.006,.021,.0013,2);for(let ix=0;ix<6;ix++)for(let iz=0;iz<17;iz++){if(ix===5&&iz>3&&iz<11)continue;add(m,geo,(ix===0||iz===0||iz>13)?keyDark:keymat,-w/2+.016+ix*.025,h/2+.003,-d/2+.015+iz*.024);}add(m,rounded(.021,.006,.168,.0015,3),keymat,-w/2+.016+5*.025,h/2+.003,-.02);}}
function clothGeometry(row){const m=row.mesh,[w,h,d]=row.dims;if(h<.06||Math.max(w,d)<.30)return;const old=m.geometry;const g=rounded(w,h,d,Math.min(h*.42,w*.15,d*.15),10);const p=g.attributes.position;for(let i=0;i<p.count;i++){let X=p.getX(i),Y=p.getY(i),Z=p.getZ(i);const edgeMask=Math.max(0,1-Math.pow(Math.abs(X)/(w/2),8))*Math.max(0,1-Math.pow(Math.abs(Z)/(d/2),8));if(Y>0){const fold=(Math.sin(Z*18+X*11)*.32+Math.sin(X*32+Z*4)*.25+Math.sin(Z*7-X*6)*.43)*Math.min(.018,h*.11)*edgeMask;Y=clamp(Y+fold,-h/2,h/2);p.setY(i,Y);}}g.computeVertexNormals();g.computeBoundingBox();g.computeBoundingSphere();m.geometry=g;metricUV(m,metricPeriods.cloth);
if(w>.32&&d>.25){const pts=[],rad=Math.min(w,d,h)*.27;for(let corner=0;corner<4;corner++){const cx=(corner===0||corner===3?1:-1)*(w/2-rad),cz=(corner<2?1:-1)*(d/2-rad);for(let k=0;k<=8;k++){const angle=corner*Math.PI/2+k*Math.PI/16;pts.push(V3(cx+rad*Math.cos(angle),0,cz+rad*Math.sin(angle)));}} // use a smooth rounded rectangle instead of visible polygon seams
const path=new T3.CatmullRomCurve3(pts,true,'centripetal');const seam=m.material.clone();seam.color.multiplyScalar(.72);seam.normalMap=null;seam.roughnessMap=null;seam.bumpMap=null;add(m,new T3.TubeGeometry(path,64,.0023,5,true),seam,0,0,0);}
}
function improveLeaves(){const done=new Set();t.traverse(m=>{if(!m.isInstancedMesh||!m.material||m.material.alphaTest<.35||m.count<200)return;const p=m.geometry.parameters;if(!p||!p.width||!p.height||p.width>.5||p.height>.5)return;const old=m.geometry;if(done.has(old))return;const g=new T3.PlaneGeometry(p.width,p.height,4,7),attr=g.attributes.position;for(let i=0;i<attr.count;i++){const x=attr.getX(i),y=attr.getY(i);attr.setZ(i,.018*Math.sin(y/p.height*Math.PI)+.013*Math.pow(x/(p.width/2),2));}g.computeVertexNormals();g.boundingSphere=old.boundingSphere?old.boundingSphere.clone():null;m.geometry=g;});}
function contactShadows(){const cv=canvas(128),ctx=cv.getContext('2d'),gr=ctx.createRadialGradient(64,64,8,64,64,64);gr.addColorStop(0,'rgba(0,0,0,.75)');gr.addColorStop(.6,'rgba(0,0,0,.35)');gr.addColorStop(1,'rgba(0,0,0,0)');ctx.fillStyle=gr;ctx.fillRect(0,0,128,128);const mat=new T3.MeshBasicMaterial({map:tex(cv),transparent:true,opacity:.19,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,toneMapped:false});for(const q of v){if(!Array.isArray(q)||q.length<4)continue;const [x1,x2,z1,z2]=q,w=x2-x1,d=z2-z1,cx=(x1+x2)/2,cz=(z1+z2)/2;if(w<.18||d<.18||w>2.3||d>2.3||cx< -5.2||cx>5.6||cz< -3.4||cz>10.7)continue;const m=add(t,new T3.PlaneGeometry(w*1.18,d*1.18),mat,cx,.004,cz,[-Math.PI/2,0,0]);m.renderOrder=2;}}
function adjustLights(){// Neutral, less saturated, no overlaid Fresnel/blue fog.
a.toneMapping=T3.ACESFilmicToneMapping;a.outputEncoding=T3.sRGBEncoding;a.physicallyCorrectLights=true;a.shadowMap.type=T3.PCFSoftShadowMap;Je.shadow.normalBias=.016;Je.shadow.bias=-.00025;Je.shadow.radius=1.7;
// The existing weather and brightness controls remain in charge.
r=.68;a.toneMappingExposure=r;const br=document.querySelector('#brillo input');if(br)br.value=r;const mb=document.getElementById('mBrillo');if(mb)mb.value=r;
// Preserve lights' switches and intensities. Remove fake street haze and strong film grading.
tn=null;t.fog.density=.013;
const env=t.environment;t.traverse(m=>{if(!m.isMesh)return;for(const q of [].concat(m.material||[])){if(!q||!q.isMeshStandardMaterial)continue;if(q.transparent&&q.userData.vidrio){q.roughness=.055;q.envMapIntensity=.8;q.needsUpdate=true;}else if(!q.map&&q.bumpMap===h){q.bumpScale=Math.min(q.bumpScale,.0014);q.needsUpdate=true;}}});}
function retainNeighborFacing(){let giro=0,last=null,vel=V3();addEventListener('keydown',e=>{if(e.key==='F8'&&!e.repeat){e.preventDefault();giro=giro?0:Math.PI;}});H.push(()=>{const g=window.vecinoG,m=g&&g.children.find(c=>c.userData.modelo);if(!m)return;if(last){const delta=g.position.clone().sub(last);if(delta.length()<.6)vel.lerp(delta,.28);else vel.set(0,0,0);}last=g.position.clone();const target=(Math.hypot(vel.x,vel.z)>.002?Math.atan2(vel.x,vel.z)-g.rotation.y:0)+giro;const delta=Math.atan2(Math.sin(target-m.rotation.y),Math.cos(target-m.rotation.y));m.rotation.y+=delta*.2;});}
// Load photo textures from the public Poly Haven API. Each pack is atomic; fallback remains if offline.
const photoIds={plaster:'beige_wall_002',wood:'wood_floor',road:'asphalt_floor',concrete:'concrete_floor_01',grass:'leafy_grass',cloth:'cotton_jersey'};
const loader=new T3.TextureLoader();loader.setCrossOrigin('anonymous');
function urlFor(data,key){const formats=data&&data[key];if(!formats)return null;for(const res of ['1k','2k']){const options=formats[res];if(!options)continue;for(const f of ['jpg','png'])if(options[f]&&options[f].url)return options[f].url;}return null;}
const texturePromise=(url,encoding)=>new Promise((resolve,reject)=>{if(!url)return reject(Error('sin mapa'));let finished=false;const tm=setTimeout(()=>{finished=true;reject(Error('tiempo de descarga agotado'));},22000);loader.load(url,q=>{if(finished){q.dispose();return;}clearTimeout(tm);q.encoding=encoding;q.wrapS=q.wrapT=T3.RepeatWrapping;q.anisotropy=Math.min(8,a.capabilities.getMaxAnisotropy());resolve(q)},undefined,e=>{if(!finished){clearTimeout(tm);reject(Error('textura no disponible'));}})});
async function loadPhotos(kind,id){try{const d=window.PIEZA16_ASSETS?.textures?.[kind];if(!d)throw Error('material local no instalado');const requests=[['map','diff',T3.sRGBEncoding],['normalMap','nor_gl',T3.LinearEncoding],['roughnessMap','rough',T3.LinearEncoding],...(d.ao?[['aoMap','ao',T3.LinearEncoding]]:[])];const result=await Promise.allSettled(requests.map(async ([prop,key,enc])=>[prop,await texturePromise(d[key],enc)]));const maps={};for(const q of result)if(q.status==='fulfilled')maps[q.value[0]]=q.value[1];if(!maps.map||!maps.normalMap||!maps.roughnessMap)throw Error('mapas incompletos');if(kind==='plaster'){const cv=canvas(512),ctx=cv.getContext('2d');ctx.drawImage(maps.map.image,0,0,512,512);const img=ctx.getImageData(0,0,512,512),a=img.data;let avg=0;for(let i=0;i<a.length;i+=4)avg+=(.2126*a[i]+.7152*a[i+1]+.0722*a[i+2]);avg/=a.length/4;for(let i=0;i<a.length;i+=4){const q=Math.min(255,Math.max(0,245+(.2126*a[i]+.7152*a[i+1]+.0722*a[i+2]-avg)*.7));a[i]=a[i+1]=a[i+2]=q;}ctx.putImageData(img,0,0);maps.photoTone=tex(cv,T3.sRGBEncoding);}library[kind]={...library[kind],...maps};for(const entry of bindings[kind])applyMaps(entry,library[kind]);status.fotos++;status[kind]=Object.keys(maps);}catch(e){status.fallos.push(kind+': '+e.message);}finally{status.estado='materiales '+status.fotos+'/'+status.fotosEsperadas;updateUI();}}
let panel;function updateUI(){if(panel)panel.textContent='V16 · '+status.fotos+'/'+status.fotosEsperadas+' materiales fotográficos · '+status.detalles+' detalles';}
function setupUI(){panel=document.createElement('div');panel.id='v13Realismo';panel.style.cssText='position:fixed;right:12px;bottom:12px;z-index:11;font:11px system-ui;color:#ddd;background:rgba(12,14,17,.72);padding:6px 9px;border-radius:5px;pointer-events:none';document.body.appendChild(panel);updateUI();const credit=document.createElement('a');credit.textContent='Materiales: Poly Haven (CC0)';credit.href='https://polyhaven.com';credit.target='_blank';credit.rel='noopener';credit.style.cssText='position:fixed;right:12px;bottom:36px;z-index:11;font:10px system-ui;color:#ddd;opacity:.65';document.body.appendChild(credit);}
// Run after original imported models and original groups are initialized.
setTimeout(()=>{safe('clasificación',captureAndClassify);safe('zócalos',addBaseboards);safe('teclados',makeKeys);safe('ropa de cama',()=>bedCloth.forEach(clothGeometry));safe('contactos',contactShadows);safe('luz',adjustLights);safe('vecino',retainNeighborFacing);safe('interfaz',setupUI);
let changed=0;for(const row of boxData){const m=row.mesh,b=originalTransforms.get(m.uuid);if(!b)continue;if(JSON.stringify(b.p)!==JSON.stringify(m.position.toArray())||JSON.stringify(b.r)!==JSON.stringify(m.quaternion.toArray())||JSON.stringify(b.s)!==JSON.stringify(m.scale.toArray()))changed++;}status.audit={piezasOriginales:originalTransforms.size,transformacionesCambiadas:changed,interacciones:x.length,colisionadores:v.length};status.estado='cargando texturas';
Promise.allSettled(Object.entries(photoIds).map(([k,id])=>loadPhotos(k,id))).then(()=>{status.estado='listo';updateUI();for(const row of boxData){const m=row.mesh,[w,h,d]=row.dims;if(m.parent===t&&m.visible&&m.material?.visible!==false&&!m.userData.fn&&!m.userData.rotulo&&!m.userData.botella&&!x.includes(m)&&((h>=.8&&Math.min(w,d)<.22&&Math.max(w,d)>.65)||(h<.16&&w>.75&&d>.75&&m.position.y<.1)))m.userData.v17Static=true;}window.__v17PBRReady=true;});console.info('[v13]',status.audit);},2600);
})();
