/* Scroll-driven, reversible architectural sequence. No continuous render loop. */
(()=>{'use strict';
const section=document.getElementById('introduccion-3d');if(!section)return;
const sticky=section.querySelector('.s3d-sticky'),stage=section.querySelector('.s3d-stage'),status=section.querySelector('.s3d-status'),caption=section.querySelector('.s3d-caption'),progress=section.querySelector('progress'),layers=section.querySelector('.s3d-layer-label');
const reduced=matchMedia('(prefers-reduced-motion: reduce)'),mobile=document.body.classList.contains('vm-home'),weak=(navigator.deviceMemory&&navigator.deviceMemory<=2)||navigator.connection?.saveData,low=mobile||matchMedia('(pointer:coarse)').matches||(navigator.hardwareConcurrency&&navigator.hardwareConcurrency<5);
const phases=[{at:0,title:'Presentación',text:'Una vivienda que se abre al jardín.'},{at:.12,title:'Volumen',text:'Recorre la arquitectura desde el exterior.'},{at:.34,title:'Despiece',text:'Cubierta, estructura superior y planta baja.'},{at:.56,title:'Interior',text:'Descubre la distribución desde una sección superior.'},{at:.77,title:'Recomposición',text:'El volumen recupera su forma original.'}];
let engine=null,loading=false,failed=false,visible=false,near=false,raf=0,releaseTimer=0,stageIndex=-1,epoch=0;
function fallback(message){
 failed=true;epoch++;clearTimeout(releaseTimer);if(raf)cancelAnimationFrame(raf);raf=0;engine?.dispose();engine=null;section.classList.remove('s3d-pending','s3d-live');section.classList.add('s3d-static');status.textContent=message||'Vista del modelo arquitectónico';caption.querySelector('strong').textContent='Maqueta arquitectónica';caption.querySelector('span').textContent='Consulta el visor 3D para explorar la vivienda.';layers.hidden=true;
}
if(reduced.matches||weak||!window.WebGL2RenderingContext||!window.VallinesIntroEngine){fallback(reduced.matches?'Movimiento reducido · vista estática':'Vista estática del modelo');return}
function p(){const r=section.getBoundingClientRect(),top=parseFloat(getComputedStyle(sticky).top)||0;return Math.max(0,Math.min(1,(top-r.top)/Math.max(1,r.height-sticky.offsetHeight)))}
function request(){if(raf||!visible||!engine||document.hidden||failed)return;raf=requestAnimationFrame(()=>{raf=0;if(!visible||!engine||document.hidden||failed)return;const value=p();try{engine.draw(value)}catch(e){fallback('Vista estática · 3D no disponible');console.warn('Vallines intro',e);return}progress.value=value;let i=0;while(i<phases.length-1&&value>=phases[i+1].at)i++;if(i!==stageIndex){stageIndex=i;caption.querySelector('strong').textContent=phases[i].title;caption.querySelector('span').textContent=phases[i].text;section.dataset.phase=String(i)}layers.hidden=value<.36||value>.53;})}
async function load(){
 if(engine||loading||failed||!near)return;loading=true;const id=++epoch;
 try{const instance=await window.VallinesIntroEngine.create({source:section.dataset.modeloJs,container:stage,low,onContextLost:()=>fallback('Vista estática · 3D no disponible')});
  if(id!==epoch||failed||!near){instance.dispose();return}engine=instance;section.classList.remove('s3d-pending');section.classList.add('s3d-live');status.textContent='';request();
 }catch(e){if(id===epoch){console.warn('Vallines intro',e);fallback('Vista estática · 3D no disponible')}}
 finally{loading=false;if(near&&!engine&&!failed)load()}
}
function release(){epoch++;engine?.dispose();engine=null;section.classList.remove('s3d-live');section.classList.add('s3d-pending');status.textContent='Preparando el modelo 3D…';stageIndex=-1;if(raf)cancelAnimationFrame(raf);raf=0}
const io=new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;request()},{threshold:0});io.observe(sticky);
const warm=new IntersectionObserver(entries=>{near=entries[0].isIntersecting;clearTimeout(releaseTimer);if(near)load();else releaseTimer=setTimeout(()=>{if(!near&&!failed)release()},2500)},{rootMargin:'700px 0px'});warm.observe(section);
addEventListener('scroll',request,{passive:true});addEventListener('resize',request,{passive:true});
new ResizeObserver(request).observe(stage);document.addEventListener('visibilitychange',request);
reduced.addEventListener?.('change',e=>{if(e.matches)fallback('Movimiento reducido · vista estática')});
addEventListener('pagehide',()=>{clearTimeout(releaseTimer);engine?.dispose();engine=null;epoch++});addEventListener('pageshow',e=>{if(e.persisted&&!failed){section.classList.remove('s3d-live');section.classList.add('s3d-pending');load();request()}});
})();