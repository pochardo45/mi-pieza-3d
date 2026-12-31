/* V20 source assets + stable direct physically-based rendering. Gameplay remains separate. */
(()=>{'use strict';
const T=THREE,M=window.PIEZA16_ASSETS||{},quality=[
 {name:'Adaptativo',key:'adaptativo',dpr:.8,shadow:1024,interval:5,rain:5000,grass:0.42},
 {name:'Ultra',key:'ultra',dpr:1.25,shadow:3072,interval:2,rain:12000,grass:1},
 {name:'Alto',key:'alta',dpr:1,shadow:2048,interval:3,rain:8000,grass:.75},
 {name:'Medio',key:'media',dpr:.8,shadow:1024,interval:5,rain:4000,grass:.45},
 {name:'Bajo',key:'baja',dpr:.60,shadow:512,interval:10,rain:1800,grass:.22}
],report=window.realismoV20={installed:{},sources:{},errors:[],fps:0,drawCalls:0,triangles:0,mode:'Adaptativo',ready:false,hdr:false,batch:0};
window.realismoV17=report;
let selected=0,frame=0,lastMenuDraw=-10000,last=performance.now(),average=24,adaptAt=0,ratio=.8,optics=true,backup=false,treeMesh=null,cache=new Map(),swaps=[];
const hidden=new T.MeshBasicMaterial({visible:false}),V=()=>new T.Vector3();
const meter=document.createElement('div');meter.style.cssText='position:fixed;left:12px;bottom:10px;z-index:18;padding:6px 8px;border-radius:6px;color:#e4e9eb;background:#111b;font:11px system-ui;pointer-events:none;white-space:pre-line';document.body.appendChild(meter);
const progress=document.createElement('p');progress.style.cssText='font:13px system-ui;margin:8px 0;color:#fff;min-height:18px';document.getElementById('mJugar')?.before(progress);
function info(){const count=Object.values(report.installed).reduce((a,b)=>a+b,0);meter.textContent='V20 · '+report.mode+' · '+Math.round(report.fps)+' FPS\n'+count+' objetos con malla real · HDRI '+(report.hdr?'sí':'no')+' · '+report.drawCalls+' draws';progress.textContent=report.ready?count+' objetos 3D reales · '+Object.keys(report.installed).length+' tipos · HDRI '+(report.hdr?'instalado':'no disponible'):'Cargando modelos reales… '+count+' instalados';}
function shadowSize(size){if(Je.shadow.mapSize.x!==size){if(Je.shadow.map){Je.shadow.map.dispose();Je.shadow.map=null;}Je.shadow.mapSize.set(size,size);}Je.shadow.bias=-.00024;Je.shadow.normalBias=.017;Je.shadow.needsUpdate=true;a.shadowMap.needsUpdate=true;}
function setQuality(i){selected=i;const p=quality[i];n=p.key;report.mode=p.name;ratio=p.dpr;window.__v20Quality={...p};a.setPixelRatio(Math.min(devicePixelRatio,ratio));a.setSize(innerWidth,innerHeight);a.shadowMap.enabled=i!==4;shadowSize(p.shadow);if(menu)menu.value=p.key;const grass=window.__v15Grass;if(grass?.isInstancedMesh){grass.userData.originalCount??=grass.count;grass.count=Math.floor(grass.userData.originalCount*p.grass);grass.castShadow=false;}if(treeMesh)treeMesh.castShadow=i<4;info();}
const menu=document.getElementById('mCalidad');if(menu){menu.replaceChildren();for(const p of quality){const opt=document.createElement('option');opt.value=p.key;opt.textContent=p.name;menu.appendChild(opt);}menu.onchange=()=>setQuality(Math.max(0,quality.findIndex(p=>p.key===menu.value)));}
window.__v20SetQuality=key=>{const idx=quality.findIndex(p=>p.key===key);if(idx>=0)setQuality(idx);};
window.__v20Resize=()=>{a.setPixelRatio(Math.min(devicePixelRatio,ratio));a.setSize(innerWidth,innerHeight);};
function render(){const now=performance.now();if(document.body.classList.contains("menu")&&!report.ready&&frame>0&&now-lastMenuDraw<1500)return;lastMenuDraw=now;const dt=now-last;last=now;if(dt>0&&dt<3000)average+=(Math.min(dt,250)-average)*.12;const p=quality[selected];if(selected===0&&now-adaptAt>2500){adaptAt=now;let target=ratio;if(average>48)target=Math.max(.5,ratio-.1);else if(average>30)target=Math.max(.55,ratio-.05);else if(average<18)target=Math.min(.95,ratio+.05);if(Math.abs(target-ratio)>.02){ratio=target;window.__v20Resize();}if(average>55&&ratio<=.55)a.shadowMap.enabled=false;else if(average<28&&ratio>.6)a.shadowMap.enabled=true;}
 a.setRenderTarget(null);a.toneMapping=T.ACESFilmicToneMapping;a.outputEncoding=T.sRGBEncoding;a.physicallyCorrectLights=true;a.shadowMap.autoUpdate=false;a.shadowMap.needsUpdate=(++frame%p.interval===0)||a.shadowMap.needsUpdate;
 a.info.reset();a.render(t,o);if(frame%20===1){report.fps=1000/average;report.drawCalls=a.info.render.calls;report.triangles=a.info.render.triangles;info();}
}
window.__v16Render=render;window.__v20Render=render;
a.info.autoReset=false;setQuality(0);
addEventListener('keydown',e=>{if(e.repeat)return;if(e.key==='F7'){setQuality((selected+1)%quality.length);e.preventDefault();}else if(e.key==='F9'){optics=!optics;document.getElementById('vignette').style.opacity=optics?'.35':'0';e.preventDefault();}else if(e.key==='F10'){backup=!backup;setQuality(backup?4:0);e.preventDefault();}});
async function load(key){
 if(cache.has(key))return cache.get(key);
 const promise=new Promise((res,rej)=>{const url=M.models?.[key];if(!url)return rej(Error('no instalado'));new T.GLTFLoader().load(url,g=>{
  let count=0,textured=0;g.scene.traverse(m=>{if(!m.isMesh)return;count++;m.raycast=()=>{};m.userData.botella=true;m.castShadow=m.receiveShadow=true;
  for(const q of Array.isArray(m.material)?m.material:[m.material]){if(q.map)textured++;if(q.isMeshPhysicalMaterial&&q.transmission>0)q.transmission=0; // no extra transmission render target on low-end GPUs
  for(const tx of [q.map,q.normalMap,q.roughnessMap,q.metalnessMap,q.aoMap])if(tx){tx.anisotropy=Math.min(8,a.capabilities.getMaxAnisotropy());tx.needsUpdate=true;}
  if(q.aoMap&&!m.geometry.attributes.uv2&&m.geometry.attributes.uv)m.geometry.setAttribute('uv2',m.geometry.attributes.uv.clone());
  }});if(!count||!textured)return rej(Error('GLB sin malla texturizada'));report.sources[key]=M.sources?.['models/'+key]||key;res(g.scene);
 },undefined,rej);});cache.set(key,promise);return promise;
}
window.__v18LoadModel=load;
function meshesIn(parent){const arr=[];parent.traverse(m=>{if(m.isMesh)arr.push(m);});return arr;}
function boxLocal(parent,meshes){parent.updateWorldMatrix(true,true);const inv=parent.matrixWorld.clone().invert(),box=new T.Box3();for(const m of meshes){if(!m?.isMesh||!m.geometry)continue;m.geometry.computeBoundingBox();box.union(m.geometry.boundingBox.clone().applyMatrix4(inv.clone().multiply(m.matrixWorld)));}return box;}
function fit(src,parent,meshList,key,opts={}){
 const original=meshList.filter(m=>m?.isMesh&&m.geometry);if(!original.length&&!opts.box)throw Error('sin original');
 const target=opts.box||boxLocal(parent,original);if(target.isEmpty())throw Error('original vacío');
 const dims=target.getSize(V()),center=target.getCenter(V()),asset=src.clone(true),holder=new T.Group();holder.userData.botella=true;holder.name='GLB real · '+key;
 if(key==='pillow'&&asset.children.length>1){const child=asset.children[opts.variant%asset.children.length||0];for(const m of [...asset.children])if(m!==child)asset.remove(m);}
 holder.add(asset);asset.rotation.set(opts.rx||0,opts.rot||0,opts.rz||0);asset.updateMatrixWorld(true);const source=new T.Box3().setFromObject(asset),sz=source.getSize(V()),ctr=source.getCenter(V());
 if(![...dims.toArray(),...sz.toArray()].every(x=>Number.isFinite(x)&&x>0.0001))throw Error('volumen inválido');
 const scale=opts.exact?V().set(dims.x/sz.x,dims.y/sz.y,dims.z/sz.z):V().setScalar(Math.min(dims.x/sz.x,dims.y/sz.y,dims.z/sz.z));
 asset.position.sub(ctr);holder.scale.copy(scale);holder.position.copy(center);holder.position.y=target.min.y+sz.y*scale.y/2;
 parent.add(holder);holder.traverse(m=>{if(m.isMesh){m.raycast=()=>{};m.userData.botella=true;}});
 // The original mesh remains at the original transform and is still used for the interaction raycast and collision cache.
 const hiddenList=opts.hideAll?meshesIn(parent).filter(m=>!holder.getObjectById(m.id)):original;
 for(const m of hiddenList){if(m.material===hidden)continue;swaps.push({m,material:m.material,cast:m.castShadow});m.material=hidden;m.castShadow=false;}
 report.installed[key]=(report.installed[key]||0)+1;info();return holder;
}
window.__v18FitModel=fit;
function place(src,key,xyz,dims,rot=0){const min=new T.Vector3(xyz[0]-dims[0]/2,xyz[1],xyz[2]-dims[2]/2),max=min.clone().add(new T.Vector3(...dims));return fit(src,t,[],key,{box:new T.Box3(min,max),rot});}
function installTrees(src){
 const box=new T.Box3().setFromObject(src),sz=box.getSize(V()),ct=box.getCenter(V()),rows=window.__v15Trees||[];src.updateMatrixWorld(true);
 const scale=3.65/sz.y;const meshList=meshesIn(src),dummy=new T.Object3D(),root=new T.Group();root.userData.botella=true;root.name='Árboles escaneados instanciados';
 for(const mesh of meshList){const im=new T.InstancedMesh(mesh.geometry,mesh.material,rows.length);im.castShadow=true;im.receiveShadow=true;im.raycast=()=>{};im.userData.botella=true;im.frustumCulled=false;for(let j=0;j<rows.length;j++){const q=rows[j],angle=j*2.39996;dummy.position.set(q.x,0,q.z);dummy.rotation.set(0,angle,0);dummy.scale.setScalar(scale*(.9+.12*(j%3)));dummy.updateMatrix();const offset=new T.Matrix4().makeTranslation(-ct.x,-box.min.y,-ct.z);im.setMatrixAt(j,dummy.matrix.clone().multiply(offset).multiply(mesh.matrixWorld));}root.add(im);treeMesh=im;}
 t.add(root);for(const row of rows)row.group.visible=false;report.installed.tree=rows.length;
}
async function install(){
 // Capture the original collision/raycast set before swapping visual meshes.
 try{to();va(999,999);}catch(e){report.errors.push('Colisiones: '+e.message);}
 const targets=[];
 for(const f of Fa){const key=/^Silla alta$/.test(f.nombre)?'stool':/^Silla$/.test(f.nombre)?'chair':/^Almohad/.test(f.nombre)?'pillow':/^Caja(?: chica)?$/.test(f.nombre)?'box':f.nombre==='Maceta'?'plant':null;if(!key)continue;targets.push({key,group:f.g,meshes:f.meshes,opts:{hideAll:true,variant:targets.length,rot:key==='chair'?Math.PI/2:0,rx:0}});}
 for(const row of window.__v16Furniture||[])targets.push({key:row.key,group:row.group,meshes:meshesIn(row.group),opts:{rot:row.rot||0,hideAll:true}});
 for(const row of window.__v18StreetLamps||[])targets.push({key:row.key,group:row.group,meshes:row.meshes,opts:{}});
 for(const row of window.__v20Targets||[]){if(!row.meshes.length)continue;const group=row.meshes[0].parent;targets.push({...row,group,opts:{...row.opts}});}
 // Prefer the real desk-lamp visual holder when the original imported holder is present.
 const lamp=x.filter(m=>m.userData?.nombre==='Lámpara de escritorio'&&m.isMesh);
 if(lamp.length){const groups=new Map();for(const m of lamp){const group=m.parent;if(!groups.has(group))groups.set(group,[]);groups.get(group).push(m);}const best=[...groups].sort((a,b)=>b[1].length-a[1].length)[0];if(best?.[1].length>=2)targets.push({key:'lamp',group:best[0],meshes:best[1],opts:{rot:0}});}
 for(const key of [...new Set(targets.map(q=>q.key))]){
   try{const src=await load(key);
    for(const row of targets.filter(q=>q.key===key))try{
       const opts=row.opts||{};if(key==='books'){const b=boxLocal(row.group,row.meshes),c=b.getCenter(V());opts.box=new T.Box3(new T.Vector3(c.x-.105,b.min.y,c.z-.14),new T.Vector3(c.x+.105,b.min.y+.22,c.z+.14));opts.rot=Math.PI/2;}
       if(key==='bed'){const b=boxLocal(row.group,row.meshes),c=b.getCenter(V());opts.box=new T.Box3(new T.Vector3(c.x-1,b.min.y,c.z-.8),new T.Vector3(c.x+1,b.min.y+.60,c.z+.8));opts.rot=Math.PI/2;opts.exact=true;}
       fit(src,row.group,row.meshes,key,opts);
    }catch(e){report.errors.push(key+': '+e.message);}
   }catch(e){report.errors.push(key+': '+e.message);}
   await new Promise(r=>setTimeout(r,0));
 }
 try{installTrees(await load('tree'));}catch(e){report.errors.push('tree: '+e.message);}
 // Non-interactive small décor: placed on original surfaces, never injected into the collision/raycast arrays.
 for(const [key,p,d,rot] of [['clock',[-4.99,1.53,2.5],[.06,.35,.35],Math.PI/2],['pot',[2.19,1.9,4.05],[.19,.20,.19],0],['bottle',[3.84,.91,7.65],[.12,.26,.12],0],['toolbox',[4.98,0,1.1],[.38,.22,.21],Math.PI/2]]){
  try{place(await load(key),key,p,d,rot);}catch(e){report.errors.push(key+': '+e.message);}
 }
 report.ready=true;window.__v17AssetsReady=true;info();console.info('[V20] real models',JSON.stringify(report.installed),JSON.stringify(report.errors));
}
function environment(){if(!M.environment||!T.RGBELoader)return;new T.RGBELoader().setDataType(T.HalfFloatType).load(M.environment,tex=>{
 try{const gen=new T.PMREMGenerator(a);gen.compileEquirectangularShader();tex.mapping=T.EquirectangularReflectionMapping;const env=gen.fromEquirectangular(tex);t.environment=env.texture;window.__v20Env=env;tex.dispose();gen.dispose();report.hdr=true;info();}catch(e){report.errors.push('HDRI: '+e.message);}
 },undefined,e=>report.errors.push('HDRI: '+e.message));}
 // Wait for previous material/baked-model layers to settle; then install genuine assets on the original proxies.
 setTimeout(()=>{environment();const began=performance.now();const check=setInterval(()=>{if(window.__v17PBRReady&&window.__v18SurfacesReady||performance.now()-began>12000){clearInterval(check);install().catch(e=>{report.errors.push(e.message);window.__v17AssetsReady=true;});}},250);},3800);
 const wait=setInterval(()=>{if(window.__v17AssetsReady&&window.__v17PBRReady&&window.__v18SurfacesReady){const protectedMeshes=new Set(x);for(const mesh of t.children){if(mesh.isMesh&&!mesh.isInstancedMesh&&!mesh.isSkinnedMesh&&mesh.visible&&mesh.material?.visible!==false&&!Array.isArray(mesh.material)&&!mesh.material.transparent&&!mesh.geometry?.attributes?.color&&mesh.geometry?.attributes?.position?.count<2800&&!mesh.children.length&&!protectedMeshes.has(mesh)&&!mesh.userData.botella&&!mesh.userData.fn&&!mesh.userData.rotulo)mesh.userData.v17Static=true;}window.__v17BatchReady=true;clearInterval(wait);}},500);
 // Keep ACES, exposure and original weather/light switches; only adjust IBL strength with the environment.
 const envMaterials=new Map();let lastScan=0,lastEnv=0,blend=1;
 H.push(()=>{const now=performance.now();if(now>lastScan){lastScan=now+10000;t.traverse(m=>{if(!m.isMesh)return;for(const q of [].concat(m.material||[]))if(q?.isMeshStandardMaterial&&!envMaterials.has(q))envMaterials.set(q,q.envMapIntensity);});}if(now<lastEnv)return;lastEnv=now+250;blend+=(([1,.72,.6,.8,.2][Rn]||1)-blend)*.16;for(const [q,b] of envMaterials)q.envMapIntensity=b*blend;});
 // Prevent late legacy visual setup from replacing the stable render route.
 setTimeout(()=>{tn=render;setQuality(selected);r=.69;a.toneMappingExposure=r;const slider=document.querySelector('#brillo input');if(slider)slider.value=r;},3800);
 window.__v20Inspect=()=>({position:[na,ra],camera:o.position.toArray(),paused:He,keys:{...ca},modelStats:report,colliders:ba?.length,menu:document.body.classList.contains('menu')});
})();
