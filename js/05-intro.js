// Intro limpia: sin controles encima de la escena
setInterval(()=>{const b=[...document.body.children].find(e=>e.tagName==='BUTTON'&&e.textContent==='Saltar intro');
if(!b)return;document.body.classList.toggle('en-intro',b.style.display!=='none');
Object.assign(b.style,{top:'14px',padding:'10px 18px',border:'0',borderRadius:'10px',background:'#f5e9c8',font:'600 14px system-ui'});},200);
