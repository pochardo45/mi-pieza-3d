// Cajones con objetos, linterna que queda prendida, vecino distinto y auto mejorado
(()=>{
// 1) lo que está dentro de un cajón se mueve con él
const cajones=[...new Set(x.filter(o=>/^Caj[oó]n( |$)/.test(o.userData.nombre||'')&&!/agarrar/.test(o.userData.nombre)).map(o=>o.parent))].map(g=>({g,ant:g.position.clone()})),caja=new THREE.Box3(),d=new THREE.Vector3();
H.push(()=>{const mano=Oa();cajones.forEach(c=>{d.subVectors(c.g.position,c.ant);if(d.lengthSq()<1e-8)return;c.ant.copy(c.g.position);
c.g.updateMatrixWorld(true);caja.setFromObject(c.g);caja.translate(d.clone().negate());caja.max.y+=.3;caja.min.y-=.02;
Fa.forEach(i=>{if(i!==mano&&i.quieta&&i.g.visible&&caja.containsPoint(i.p))i.p.add(d)})})});
// 2) la linterna queda prendida donde la dejes
const ls=Fa.filter(f=>f.nombre==='Linterna').map(i=>{i.lente=i.lente||i.meshes[2];const l=new THREE.SpotLight(16773840,0,9,.5,.6,1.4);l.position.set(.15,0,0);l.target.position.set(3,-.15,0);i.g.add(l,l.target);return{i,l,on:false}});let antes=null;
H.push(()=>{const mano=Oa();ls.forEach(k=>{if(k.i===mano){k.on=k.i.lente.material.emissive.getHex()===16773040}const suelta=k.on&&k.i!==mano&&k.i.g.visible;k.l.intensity=suelta?22:0;if(suelta)k.i.lente.material.emissive.setHex(16773040)});antes=mano});
// 3) vecino con capa violeta, y que nunca vuelva el muñeco viejo
setInterval(()=>{const v=window.vecinoG;if(!v)return;let nuevo=false;v.traverse(o=>{if(o.isSkinnedMesh)nuevo=true});if(!nuevo)return;
v.traverse(o=>{if(!o.isMesh)return;if(!o.isSkinnedMesh){let p=o,esModelo=false;while(p&&p!==v){if(p.userData.modelo)esModelo=true;p=p.parent}if(!esModelo&&!o.parent.isBone)o.visible=false}else if(!o.userData.tinte){o.material=o.material.clone();o.userData.tinte=true}})},1000);
// 4) taxi nuevo (modelado en Blender)
const VE=t.children.find(g=>g.isGroup&&g.children.filter(c=>c.isGroup&&Math.abs(Math.abs(c.position.x)-1.1)<.01&&Math.abs(c.position.y-.3)<.01).length===4);
const bin='assets/models/vehiculos/auto.glb';
if(VE)cargarGLB(bin,g=>{const m=g.scene,ruedas=VE.children.filter(c=>c.isGroup&&Math.abs(Math.abs(c.position.x)-1.1)<.01),puerta=VE.children.find(c=>c.isGroup&&Math.abs(c.position.z-.75)<.01);
VE.traverse(o=>{if(o.isMesh)o.visible=false});
m.traverse(o=>{o.userData.botella=true;if(o.isMesh){o.raycast=()=>{};o.castShadow=!o.material.transparent;if(o.material.transparent)o.material.depthWrite=false}});
[0,1,2,3].forEach(k=>{const r=m.getObjectByName('Rueda'+k),destino=ruedas.find(c=>c.position.x*r.position.x>0&&c.position.z*r.position.z>0);r.position.set(0,0,0);destino.add(r)});
const p=m.getObjectByName('Puerta');p.position.set(0,0,-.03);puerta.add(p);const cab=m.getObjectByName('Cabeza'),man=m.getObjectByName('p_manija'),mx0=man?man.position.z:0;let abierta=false,ant=performance.now(),v=0;
window.taxiAnim=(je,y)=>{const ahora=performance.now(),dt=Math.min(.033,(ahora-ant)/1000);ant=ahora;const quiere=je>9.2&&je<11.6;
if(quiere!==abierta){abierta=quiere;Jo(.05,2600,.5);if(quiere)Jo(.35,500,.25)}
const meta=quiere&&je>9.45?-1.2:0,antes=y.rotation.y;v+=((meta-y.rotation.y)*60-v*11)*dt;y.rotation.y+=v*dt;
if(y.rotation.y>0){y.rotation.y=0;if(antes<-.02){Jo(.14,140,.9);v=0}}
if(man)man.position.z=mx0+(je>9.2&&je<9.55?.025:0);
if(cab){const g=je>6.6&&je<8.1?-1.1:je>8.9&&je<11.4?-.9:0;cab.rotation.y+=(g-cab.rotation.y)*.06;cab.rotation.z=je>6.8&&je<8?Math.sin(je*9)*.025:0}};
VE.add(m);},e=>console.error(e));
})();
