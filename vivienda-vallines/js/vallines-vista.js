/* Vallines: one public entry point, device-appropriate presentation.
   No browser sniffing alone; explicit preference always overrides automatic choice. */
(() => {
'use strict';
const script=document.currentScript;
const mode=script?.dataset.layout==='movil'?'movil':'ordenador';
const current=new URL(location.href), prefKey='vallines-vista-v1';
const desktop=new URL('/ARTEC/vivienda-vallines/',current.origin);
const mobile=new URL('/ARTEC/vallines-movil/',current.origin);
const valid=x=>x==='movil'||x==='ordenador';
const mm=q=>typeof matchMedia==='function'&&matchMedia(q).matches;
const ua=navigator.userAgent||'',touch=(navigator.maxTouchPoints||0)>0;
const ipad=/iPad/i.test(ua)||((navigator.platform||'')==='MacIntel'&&navigator.maxTouchPoints>1);
const handheld=/Android|iPhone|iPod|Tablet|Mobile/i.test(ua);
const shortSide=Math.min(screen.width||innerWidth,screen.height||innerHeight);
const touchTablet=touch&&(mm('(pointer: coarse)')||mm('(hover: none)'))&&shortSide<=1200;
const automatic=ipad||handheld||navigator.userAgentData?.mobile||touchTablet?'movil':'ordenador';
let stored=null,storageOK=false;
try{stored=localStorage.getItem(prefKey);storageOK=true;}catch{}
const requested=current.searchParams.get('vista');
const temporary=current.searchParams.get('temporal')==='1';
let chosen=valid(requested)?requested:valid(stored)?stored:automatic;
if(requested==='auto')chosen=automatic;
if(!temporary&&requested==='auto'){try{localStorage.removeItem(prefKey)}catch{}}
else if(!temporary&&valid(requested)){try{localStorage.setItem(prefKey,requested)}catch{storageOK=false;}}
const mobileHashes={'#introduccion-3d':'#introduccion-3d','#vm-portada':'#vm-portada','#inicio':'#inicio','#indice':'#inicio','#vistazo':'#proyecto','#comparativa':'#comparar','#proyecto':'#proyecto','#estado-actual':'#proyecto','#propuesta':'#proyecto','#variante-porche':'#imagenes','#imagenes':'#imagenes','#planos':'#planos','#documentacion':'#documentacion','#superficies':'#espacios','#experiencia':'#experiencia','#explorar':'#explorar','#ficha':'#proyecto'};
const desktopHashes={'#introduccion-3d':'#introduccion-3d','#vm-portada':'#inicio','#experiencia':'#experiencia','#explorar':'#explorar','#inicio':'#inicio','#imagenes':'#imagenes','#comparar':'#comparativa','#espacios':'#superficies','#proyecto':'#proyecto','#planos':'#planos','#documentacion':'#documentacion','#modelo-3d':'#modelo-3d'};
function target(to,source=current){
  const u=new URL(to==='movil'?mobile:desktop);
  u.search=source.search;
  if(to==='movil'&&source.hash==='#modelo-3d'){u.pathname+='visor-3d.html';u.hash='';}
  else {u.hash=source.hash?(to==='movil'?mobileHashes[source.hash]||'#inicio':desktopHashes[source.hash]||'#inicio'):'';}
  return u;
}
if(chosen!==mode){
  const dest=target(chosen);
  if(storageOK&&!temporary){dest.searchParams.delete('vista');dest.searchParams.delete('temporal');}
  else if(valid(requested)){dest.searchParams.set('vista',requested);}
  location.replace(dest.href);
  return;
}
if(requested&&!temporary&&storageOK){current.searchParams.delete('vista');current.searchParams.delete('temporal');history.replaceState(null,'',current.href);}
function bind(){
  const controls=[...document.querySelectorAll('[data-vallines-vista]')];
  let preference=null;try{preference=localStorage.getItem(prefKey)}catch{}
  const effective=temporary&&valid(requested)?requested:valid(preference)?preference:'auto';
  controls.forEach(a=>{
    const pick=a.dataset.vallinesVista;
    if(pick===effective)a.setAttribute('aria-current','true');else a.removeAttribute('aria-current');
    a.addEventListener('click',e=>{
      if(e.button!==0||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
      e.preventDefault();
      const to=pick==='auto'?automatic:pick;
      let u=to===mode?new URL(location.href):target(to,new URL(location.href));
      u.searchParams.delete('temporal');u.searchParams.set('vista',pick);
      location.assign(u.href);
    });
  });
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',bind,{once:true});else bind();
})();