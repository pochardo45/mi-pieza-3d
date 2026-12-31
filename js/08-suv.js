// SUV compacta gris oscuro (modelada en Blender)
(()=>{const C=t.children.find(g=>g.isGroup&&Math.abs(g.position.x-3.55)<.01&&Math.abs(g.position.z+.9)<.01);if(!C)return;
cargarGLB('assets/models/vehiculos/suv.glb',g=>{const m=g.scene,hijos=C.children.filter(c=>c.isGroup);
C.traverse(o=>{if(o.isMesh)o.visible=false});
m.traverse(o=>{o.userData.botella=true;if(o.isMesh){o.raycast=()=>{};o.castShadow=!o.material.transparent;o.receiveShadow=true;if(o.material.transparent)o.material.depthWrite=false}});
[['PuertaD',c=>c.position.x>.5&&Math.abs(c.position.z+.58)<.01],['PuertaI',c=>c.position.x<-.5&&Math.abs(c.position.z+.58)<.01],['Baul',c=>Math.abs(c.position.z-1.24)<.01]].forEach(([n,f])=>{const nodo=m.getObjectByName(n),d=hijos.find(f);if(d){nodo.position.set(0,0,0);d.add(nodo)}});
C.add(m);},e=>console.error(e));})();
