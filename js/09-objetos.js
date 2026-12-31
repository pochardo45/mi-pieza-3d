(()=>{const bin='assets/models/objetos/objetos.glb';
cargarGLB(bin,g=>{const A=[],T={value:0},K=n=>{const m=g.scene.getObjectByName('m_'+n).clone(true);m.position.set(0,0,0);m.traverse(e=>{if(e.isMesh)e.castShadow=e.receiveShadow=true});return m};
const pon=(n,p,ry=0,padre=t)=>{const m=K(n);m.position.set(...p);m.rotation.y=ry;padre.add(m);return m};
const oculta=e=>{if(!e||!e.isMesh)return;e.material=e.material.clone();e.material.visible=false;e.castShadow=false};
const de=n=>x.filter(e=>e.userData.nombre&&e.userData.nombre.startsWith(n));
const zona=(a,b,gl)=>{const v=new THREE.Vector3(),l=[];t.updateMatrixWorld(true);t.traverse(e=>{if(e.isMesh&&!x.includes(e)){e.getWorldPosition(v);if(!gl)$.worldToLocal(v);if(v.x>a[0]&&v.x<b[0]&&v.y>a[1]&&v.y<b[1]&&v.z>a[2]&&v.z<b[2])l.push(e)}});l.forEach(oculta)};
zona([.68,.02,-1.9],[1.68,.9,.32]);pon('cama',[1.17,0,-.78],0,$);
zona([-1.45,.58,-1.68],[-.99,1.05,-1.4]);const pc=pon('pc',[-1.22,.815,-1.55],0,$);A.push(()=>pc.traverse(e=>{if(e.name.startsWith('aspa'))e.rotation.z+=.25}));
zona([-1.33,.7,1.4],[-.95,.86,1.72]);de('Zapatillas').forEach(oculta);pon('zapatillas',[-1.14,.71,1.56],Math.PI,$);
pon('libros',[-.75,1,1.56],.2,$);
const par=pon('parlante',[-1.42,.77,-.95],0,$);A.push(s=>par.traverse(e=>{if(e.name.startsWith('cono'))e.scale.setScalar(1+.05*Math.max(0,Math.sin(s*12)))}));
const viejas=de('Lámpara de escritorio');viejas.forEach(e=>{oculta(e);x.splice(x.indexOf(e),1)});t.traverse(l=>{if(l.isPointLight&&l.color.getHex()===16763008){l.intensity=0}});
const lam=pon('lampara',[-1.3,.77,.4],0,$),luzL=new THREE.PointLight(16763008,1.2,3.2,2),partes=[];luzL.position.set(.13,.2,0);lam.add(luzL);lam.traverse(e=>{if(e.isMesh){e.material=e.material.clone();partes.push(e)}});let lon=true;B(partes,'Lámpara de escritorio',()=>{lon=!lon;luzL.intensity=lon?1.2:0;partes.forEach(e=>e.material.emissiveIntensity=lon?2:0)});
const sm=de('Silla gamer');if(sm[0]){const G=sm[0].parent,h=e=>(e.geometry.parameters||{}).height||0,alto=sm.reduce((a,b)=>h(b)>h(a)?b:a),atras=alto.position.z>0;G.traverse(oculta);pon('silla',[0,0,0],atras?Math.PI:0,G)}
const tm=de('Timbre');tm.forEach(oculta);zona([.83,1.04,-3.82],[.97,1.27,-3.76],1);const tb=pon('timbre',[.9,1.17,-3.8]);let din=-9;tm.forEach(e=>{const f=e.userData.fn;e.userData.fn=()=>{din=T.value;f()}});
A.push(s=>{const d=s-din;tb.traverse(e=>{if(e.name.startsWith('boton'))e.position.z=d<.25?-.011:-.018;if(e.name.startsWith('aro'))e.scale.setScalar(d<1.2?1+.25*Math.abs(Math.sin(d*14)):1)})});
const fs=[[2.3,2.5,-3.3],[4.3,2.5,-3.3],[5.3,2.37,.6]].map(p=>pon('farol',p));let on=false;de('Llaves de luz del garage').forEach(e=>{const f=e.userData.fn;e.userData.fn=()=>{on=!on;f()}});
fs.forEach(f=>f.traverse(e=>{if(e.name.startsWith('vidrio'))e.traverse(m=>{if(m.isMesh){m.material=m.material.clone();f.userData.v=m.material}})}));
A.push(s=>fs.forEach((f,i)=>{if(f.userData.v)f.userData.v.emissiveIntensity=on?1.8+.25*Math.sin(s*9+i*2)*Math.sin(s*23):.1}));
let piv;t.traverse(e=>{if(e.isGroup&&Math.abs(e.position.y-1.22)<.001&&Math.abs(e.position.z-.97)<.001)piv=e});
if(piv){piv.children.slice().forEach(oculta);pon('palanca',[0,0,0],0,piv)}
A.push(s=>Fa.concat(Wt).forEach(k=>{if(!k||!/Llave/.test(k.nombre||''))return;if(!k.modelo){let col;k.g.traverse(e=>{if(e.isMesh){if(e.material.visible&&!col)col=e.material.color;oculta(e)}});k.modelo=pon('llave',[0,0,0],0,k.g);k.modelo.traverse(e=>{if(e.isMesh&&col){e.material=e.material.clone();e.material.color.copy(col);e.material.emissive.copy(col);e.material.emissiveIntensity=.25}})}const mano=Wt.includes(k);k.modelo.position.y=mano?0:.025+.012*Math.sin(s*3);k.modelo.rotation.y=mano?0:s*1.2}));
const viento=m=>{m.side=THREE.DoubleSide;m.onBeforeCompile=sh=>{sh.uniforms.uT=T;sh.vertexShader='uniform float uT;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvec4 wp=modelMatrix*vec4(position,1.);float f=clamp(position.y/.075,0.,1.);float r=.6+.4*sin(uT*.7+wp.x);transformed.x+=r*f*.022*sin(uT*2.4+wp.x*7.+wp.z*5.);transformed.z+=r*f*.016*sin(uT*1.9+wp.z*8.+wp.y*4.);')};return m};
let hm;K('hoja').traverse(e=>{if(e.isMesh)hm=e});const mh=viento(hm.material.clone());
(window.plantas||[]).forEach(p=>p.forEach(e=>{if(e.geometry&&e.geometry.type==='SphereGeometry'){const a=e.geometry.parameters.radius/.022;e.geometry=hm.geometry;e.material=mh;e.scale.setScalar(a*(.8+Math.random()*.5));e.rotation.set(Math.random()-.5,Math.random()*6.3,Math.random()-.5)}}));
const agua=e=>{if(!e||e.userData.ola)return;const p=e.geometry&&e.geometry.parameters;if(!p||!p.height)return;e.userData.ola=1;const H=p.height,m=e.material.clone();e.geometry=new THREE.CylinderGeometry(p.radiusTop,p.radiusBottom,H,24,4);m.onBeforeCompile=sh=>{sh.uniforms.uT=T;sh.vertexShader='uniform float uT;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nif(position.y>'+(H/2-.001).toFixed(4)+')transformed.y+=.008*sin(uT*5.+position.x*90.)+.005*sin(uT*7.+position.z*120.);')};m.customProgramCacheKey=()=>'agua'+H;e.material=m};
let n=0;const paso=()=>{T.value=performance.now()/1000;if(n++%60===0)Qt.concat(Wt).forEach(w=>w&&agua(w.agua));A.forEach(f=>f(T.value));requestAnimationFrame(paso)};paso()})})();
