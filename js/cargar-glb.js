// Carga un modelo .glb desde un archivo
window.cargarGLB=(ruta,listo,error=console.error)=>new THREE.GLTFLoader().load(ruta,listo,undefined,error);
