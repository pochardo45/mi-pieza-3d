{const barra=document.getElementById("energia"),rojo=document.getElementById("oido"),txt=document.getElementById("oidoTxt");
let energia=1,agotado=false,corre=!!ca.shift,antes=performance.now(),jugo=false,reloj;
/* Energía: correr gasta, descansar recupera. */
Object.defineProperty(ca,"shift",{enumerable:true,get:()=>corre&&!agotado,set:v=>{corre=v}});
/* Aviso cuando el vecino oye un ruido. */
function engancharOido(){const v=window.vecino;if(!v||!v.oir||v.conAviso)return;v.conAviso=true;const oir=v.oir;
v.oir=function(...a){rojo.style.opacity=.55;txt.style.opacity=1;clearTimeout(reloj);reloj=setTimeout(()=>{rojo.style.opacity=0;txt.style.opacity=0},1600);return oir.apply(this,a)}}
(function paso(){const ahora=performance.now(),dt=Math.min(.05,(ahora-antes)/1000);antes=ahora;
const menu=document.body.classList.contains("menu");if(!menu)jugo=true;window.enPausa=menu&&jugo;
if(!window.enPausa){const mueve=ca.w||ca.a||ca.s||ca.d;
if(corre&&!agotado&&mueve)energia=Math.max(0,energia-dt/7);else energia=Math.min(1,energia+dt/5);
if(energia===0)agotado=true;else if(energia>.35)agotado=false;}
barra.firstChild.style.width=energia*100+"%";barra.style.opacity=energia<.999?1:0;barra.classList.toggle("baja",agotado);
engancharOido();requestAnimationFrame(paso)})();
/* Al cambiar de pestaña se pausa solo. */
document.addEventListener("visibilitychange",()=>{const b=document.getElementById("btnMenu");if(document.hidden&&b&&!document.body.classList.contains("menu"))b.click()});}
