// Rendimiento: solo se calculan las luces más cercanas (siempre la misma cantidad, así no se traba al cambiar)
(()=>{const MAX=8,ls=[],v=new THREE.Vector3();
t.traverse(l=>{if(l.isPointLight&&!l.castShadow&&l.visible)ls.push(l)});
const elegir=()=>{ls.map(l=>{l.getWorldPosition(v);return[l,v.distanceTo(o.position)-(l.distance||6)*.5+(l.intensity>0?0:100)]}).sort((a,b)=>a[1]-b[1]).forEach(([l],i)=>l.visible=i<MAX)};
elegir();setInterval(elegir,250);window.lucesInfo=()=>[ls.length,ls.filter(l=>l.visible).length];})();
