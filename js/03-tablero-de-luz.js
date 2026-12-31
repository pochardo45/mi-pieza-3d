{const M=(c,r=.6)=>new THREE.MeshStandardMaterial({color:c,roughness:r});
const caja=(w,h,d,x_,y,z_,c)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),M(c));m.position.set(x_,y,z_);m.castShadow=m.receiveShadow=true;t.add(m);return m};
/* Placard: cajones, divisiones, ropa colgada y cajas */
for(const cx of[-4.57,-2.13])for(const y of[.06,.45,.84]){const f=caja(.76,.34,.03,cx,y+.17,1.67,9067571),b_=caja(.72,.26,.29,cx,y+.15,1.83,12097660),m=caja(.2,.025,.03,cx,y+.24,1.64,13619151);
let ab=false;H.push(()=>{const d=ab?-.27:0;f.position.z+=(1.67+d-f.position.z)*.18;b_.position.z=f.position.z+.16;m.position.z=f.position.z-.03});B([f,m],"Cajón del placard",()=>{ab=!ab;Jo(.25,700,.35)})}
for(const cx of[-4.16,-2.54])caja(.025,2.52,.34,cx,1.28,1.82,9067571);
caja(3.2,.02,.02,-3.35,2.38,1.82,12171709);
[3096424,9379106,2965087,14606046,3355443,8022607,4090464,11895420].forEach((c,i_)=>{const cx=-4.0+i_*.19;caja(.09,.72-(i_%3)*.08,.28,cx,1.98+(i_%3)*.04,1.82,c)});
[[-4.6,9136190],[-4.55,6053240],[-2.1,10255442]].forEach(([cx,c],i_)=>caja(.5,.24,.3,cx,1.44+(i_==1?.25:0),1.82,c));
/* Muebles de cocina: veta de madera */
const c=document.createElement("canvas");c.width=c.height=256;const d=c.getContext("2d");d.fillStyle="#b98a5c";d.fillRect(0,0,256,256);
for(let k=0;k<150;k++){const px=Math.random()*256;d.strokeStyle=`rgba(${Math.random()<.5?"70,40,18":"235,200,150"},${.08+Math.random()*.22})`;d.lineWidth=.6+Math.random()*2.5;d.beginPath();d.moveTo(px,0);d.bezierCurveTo(px+8*Math.random(),80,px-8*Math.random(),170,px,256);d.stroke()}
d.strokeStyle="rgba(50,28,12,.55)";d.lineWidth=7;d.strokeRect(14,14,228,228);const veta=new THREE.CanvasTexture(c);veta.encoding=THREE.sRGBEncoding;veta.anisotropy=8;
const madera=new THREE.MeshStandardMaterial({map:veta,roughness:.42,metalness:.05});
x.filter(e=>/Alacena|Bajo mesada|Cajón de la cocina/.test(e.userData.nombre||"")).forEach(e=>{const p=e.geometry&&e.geometry.parameters;if(e.isMesh&&p&&e.material.metalness<.4&&!e.material.transparent&&Math.max(p.width||0,p.depth||0)>.2&&(p.height||0)>.1)e.material=madera});
/* La silla suelta vuelve a la cocina, a la cabecera de la isla */
const silla=Fa.find(e=>e.nombre==="Silla"&&Math.abs(e.p.x-1.62)<.1&&Math.abs(e.p.z-4.45)<.1);
if(silla){silla.p.set(1.27,silla.p.y,8.55);silla.g.rotation.y=Math.PI/2;silla.casa.copy(silla.p)}
/* Optimización: piezas diminutas no proyectan sombra */
t.traverse(e=>{if(e.isMesh&&e.castShadow){e.geometry.boundingSphere||e.geometry.computeBoundingSphere();if(e.geometry.boundingSphere.radius*Math.max(e.scale.x,e.scale.y,e.scale.z)<.035)e.castShadow=false}});
/* Nubes */
const n=document.createElement("canvas");n.width=1024;n.height=512;const q=n.getContext("2d");q.fillStyle="rgba(125,132,142,.8)";q.fillRect(0,0,1024,512);
for(let k=0;k<520;k++){const px=Math.random()*1024,py=Math.random()*400,r=18+Math.random()*75,v=80+Math.random()*130|0;for(const ox of[-1024,0,1024]){const g=q.createRadialGradient(px+ox,py,0,px+ox,py,r);g.addColorStop(0,`rgba(${v},${v+4},${v+12},.55)`);g.addColorStop(1,`rgba(${v},${v},${v},0)`);q.fillStyle=g;q.fillRect(px+ox-r,py-r,r*2,r*2)}}
const tn_=new THREE.CanvasTexture(n);tn_.encoding=THREE.sRGBEncoding;
const nubes=new THREE.Mesh(new THREE.SphereGeometry(37,40,20,0,Math.PI*2,0,Math.PI*.54),new THREE.MeshBasicMaterial({map:tn_,side:THREE.BackSide,transparent:true,opacity:0,depthWrite:false,fog:false}));nubes.position.copy(z.domo.position);nubes.renderOrder=-1;t.add(nubes);
const rayo=document.getElementById("rayo");let viento=0,trueno=performance.now()+9000,niebla=t.fog.density;
H.push(()=>{const obj=[0,.97,1,.25,.3][Rn],ahora=performance.now();nubes.material.opacity+=(obj-nubes.material.opacity)*.03;nubes.visible=nubes.material.opacity>.01;nubes.rotation.y+=.00025;
t.fog.density+=((Rn===1||Rn===2?.032:niebla)-t.fog.density)*.02;
if((Rn===1||Rn===2||Rn===4)&&ahora>viento){viento=ahora+6000+Math.random()*5000;Qo(4.5,260,520,.07,.8)}
if(Rn===2&&ahora>trueno){trueno=ahora+12000+Math.random()*14000;rayo.style.opacity=.3;setTimeout(()=>rayo.style.opacity=0,110);Qo(3.2,170,45,.55,.6,.8)}});
/* Lo que llevás en la mano se dibuja delante y no se mete en las paredes */
let antes=new Set();const delante=r=>r.getContext().depthRange(0,.02),normal=r=>r.getContext().depthRange(0,1),nada=()=>{};
(function manos(){const ahora=new Set(),sumar=g=>g&&g.traverse(m=>{if(m.isMesh&&!m.material.transparent)ahora.add(m)});sumar(o);Dt&&sumar(Dt.g);const co=Oa();co&&sumar(co.g);
antes.forEach(m=>{if(!ahora.has(m)){m.onBeforeRender=nada;m.onAfterRender=nada}});ahora.forEach(m=>{m.onBeforeRender=delante;m.onAfterRender=normal;m.frustumCulled=false});antes=ahora;requestAnimationFrame(manos)})();}
