/* Interactive tools for the existing Vallines viewer; no third-party dependencies. */
(() => {
'use strict';
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const marco=$('#visor3d'), panel=$('#m3d-panel'), status=$('#m3d-status'), lienzo=$('#visor3d-lienzo');
const room=$('#m3d-room'), info=$('#m3d-room-info'), go=$('#m3d-go');
const compare={planta:['cmp-exist.png','cmp-prop.png'],sur:['cmp-sur-e.png','cmp-sur-p.png'],este:['cmp-este-e.png','cmp-este-p.png']};
function compareView(){let [a,b]=compare[$('#m3d-cmp-view').value];$('#m3d-before').src='img/comparativa/'+a;$('#m3d-after').src='img/comparativa/'+b;}
$('#m3d-cmp-view').addEventListener('change',compareView);
$('#m3d-cmp').addEventListener('input',e=>$('#m3d-after').style.clipPath='inset(0 '+(100-e.target.value)+'% 0 0)');
compareView();
const spaces=[
['Salón y comedor','27,60','37,92','salon','El estar se extiende hacia el este y conecta con el jardín y el porche. Incluye los 10,68 m² de ampliación.'],
['Cocina','7,81','10,79','cocina','Ampliación hacia el este de 1,98 m², además de la cocina de 8,81 m². Cubierta por definir.'],
['Porche exterior','17,09','28,66','porche','Nuevo porche al sur, de obra y con cubierta de teja. Superficie exterior.'],
['Zona de noche','55,22','85,36','oeste','Ala oeste con dos dormitorios y dos baños nuevos.'],
['Zona de día','36,85','49,77','comedor','Salón, cocina y hall; usa el acceso al estar para explorar el conjunto.'],
...window.CONTENIDO.programa.noche.map(([n,p,a])=>[n,a,p,'corte','Selecciona la estancia para verla en axonometría, sección o desde su interior.']),
['Hall','1,44','1,06','corte','Acceso desde el sur, integrado en la zona de día.']
];
spaces.forEach((s,i)=>{const o=document.createElement('option');o.value=i;o.textContent=s[0];room.append(o)});
function showRoom(){let [name,a,p,cam,desc]=spaces[+room.value];info.replaceChildren();let v=document.createElement('p');v.textContent=(a==='Nuevo'?'Nueva estancia':a+' m² →')+' '+p+' m²';v.style.fontWeight='600';info.append(v);let t=document.createElement('p');t.textContent=desc;info.append(t);go.textContent='Ver estancia en 3D';}
room.addEventListener('change',showRoom);showRoom();
let api=null, measure=false, walk=false, orbit=false, clay=false, points=[], dots=[], keys=new Set(), cache=new Map(), firstPointer=null, initialColors=new Map();
const btn=k=>panel.querySelector('[data-tool="'+k+'"]');
const pressed=(k,v)=>btn(k).setAttribute('aria-pressed',String(v));
const say=t=>status.textContent=t;
function clear(){points=[];dots.forEach(d=>d.remove());dots=[];say(measure?'Selecciona dos puntos visibles del modelo.':'Medida eliminada.');}
function stopModes(){if(orbit){api.ctrl.autoRotate=false;orbit=false;pressed('orbit',false)}if(walk){walk=false;keys.clear();pressed('walk',false)}if(measure){measure=false;pressed('measure',false);api.renderer.domElement.classList.remove('medir')}}
function stopTour(){if(api.tour.nombre)api.recorrido(api.tour.nombre);}
function view(k){stopModes();const b=marco.querySelector('[data-vista="'+k+'"]')||marco.querySelector('[data-punto="'+k+'"]');b?.click();say('Vista: '+(b?.textContent||k));}
go.addEventListener('click',()=>{if(api){if(!window.VallinesRooms?.focusIndex(+room.value))view(spaces[+room.value][3]);lienzo.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'center'});}});
function setClay(v){clay=v;pressed('clay',v);api.modelo.traverse(m=>{if(!m.isMesh)return;for(const mat of Array.isArray(m.material)?m.material:[m.material]){if(!mat?.color||mat.transparent||!mat.isMeshStandardMaterial)continue;if(!cache.has(mat))cache.set(mat,{color:mat.color.clone(),map:mat.map});let saved=cache.get(mat);if(v){mat.color.setHex(0xece9e3);mat.map=null;}else{mat.color.copy(saved.color);mat.map=saved.map;}mat.needsUpdate=true;}});api.pedir();}
function addPoint(p){points.push(p);let d=document.createElement('span');d.className='m3d-dot';lienzo.append(d);dots.push(d);if(points.length===2){say('Distancia 3D aproximada: '+points[0].distanceTo(points[1]).toLocaleString('es-ES',{maximumFractionDigits:2,minimumFractionDigits:2})+' m. No sustituye una cota del plano.');}else say('Selecciona el segundo punto.');}
function tick(){if(!api)return;const c=api.camara;for(let i=0;i<points.length;i++){let p=points[i].clone().project(c);dots[i].hidden=p.z>1||p.z< -1;dots[i].style.left=(p.x+1)*50+'%';dots[i].style.top=(1-p.y)*50+'%';}
if(walk&&keys.size){let dir=new api.V3();c.getWorldDirection(dir);dir.y=0;dir.normalize();let right=new api.V3().crossVectors(dir,new api.V3(0,1,0)).normalize(), move=new api.V3();if(keys.has('w')||keys.has('arrowup'))move.add(dir);if(keys.has('s')||keys.has('arrowdown'))move.sub(dir);if(keys.has('d')||keys.has('arrowright'))move.add(right);if(keys.has('a')||keys.has('arrowleft'))move.sub(right);if(move.lengthSq()){move.normalize().multiplyScalar(.045);c.position.add(move);api.ctrl.target.add(move);api.ctrl.update();api.pedir();}}
requestAnimationFrame(tick);}
let nightState=null;
function lighting(k){
 if(nightState){nightState.lights.forEach(([l,i])=>l.intensity=i);api.escena.background.copy(nightState.bg);api.escena.environmentIntensity=nightState.env;nightState=null;}
 if(k==='noche'){
  api.ponerSol('tarde');let lights=api.escena.children.filter(l=>l.isLight);
  nightState={lights:lights.map(l=>[l,l.intensity]),bg:api.escena.background.clone(),env:api.escena.environmentIntensity};
  lights.forEach(l=>l.intensity*=.15);api.escena.background.setHex(0x263244);api.escena.environmentIntensity=.12;api.pedir();
 }else api.ponerSol(k);
}
function setup(){api=window.__visor3d;if(!api)return;
$$('#m3d-panel button[data-tool],#m3d-panel select,#m3d-corte,#m3d-fov').forEach(e=>e.disabled=false);go.disabled=false;
const canvas=api.renderer.domElement; canvas.tabIndex=0; window.VallinesTools={stopModes,stopTour,say,isMeasure:()=>measure,isWalk:()=>walk};
canvas.addEventListener('pointerdown',e=>{firstPointer=[e.clientX,e.clientY];if(walk)canvas.focus();});
canvas.addEventListener('pointerup',e=>{if(!measure||!firstPointer||Math.hypot(e.clientX-firstPointer[0],e.clientY-firstPointer[1])>5)return;let r=canvas.getBoundingClientRect();const ray=new api.RC();ray.setFromCamera({x:(e.clientX-r.left)/r.width*2-1,y:1-(e.clientY-r.top)/r.height*2},api.camara);let hit=ray.intersectObject(api.modelo,true).find(h=>h.object.isMesh&&h.object.visible&&h.point.y<=api.plano.constant+.001);if(!hit){say('No se ha seleccionado una superficie visible.');return;}if(points.length===2)clear();addPoint(hit.point.clone());});
marco.querySelectorAll('[data-vista],[data-punto],[data-recorrido]').forEach(b=>b.addEventListener('click',()=>stopModes()));
panel.addEventListener('click',e=>{let k=e.target.closest('[data-tool]')?.dataset.tool;if(!k)return;
if(k==='reset'){stopModes();stopTour();clear();setClay(false);$('#m3d-sol').value='manana';lighting('manana');$('#m3d-corte').value=1.5;$('#m3d-corte-val').textContent='1,5 m';$('#m3d-fov').value=32;view('sureste');return;}
if(k==='orbit'){let v=!orbit;stopModes();stopTour();orbit=v;api.ctrl.autoRotate=v;pressed(k,v);api.pedir();say(v?'Giro automático activo.':'Giro automático detenido.');}
if(k==='clay'){setClay(!clay);say(clay?'Maqueta blanca.':'Colores del modelo.');}
if(k==='walk'){let v=!walk;stopModes();stopTour();if(v){marco.querySelector('[data-punto="salon"]').click();walk=true;pressed(k,true);canvas.focus();say('WASD o flechas para desplazarte, arrastra para orientar la vista. Sin detección de colisiones; Esc para salir.');}else say('Recorrido libre desactivado.');}
if(k==='measure'){let v=!measure;stopModes();stopTour();measure=v;pressed(k,v);canvas.classList.toggle('medir',v);if(v)clear();else say('Medición desactivada.');}
if(k==='clear')clear();
if(k==='capture'){api.pedir();requestAnimationFrame(()=>{try{let link=document.createElement('a');link.download='Vallines-vista-3D.png';link.href=api.capturar?api.capturar():canvas.toDataURL('image/png');link.click();say('Vista exportada como PNG.');}catch{say('No se pudo capturar esta vista.');}});}
});
$('#m3d-sol').addEventListener('change',e=>{lighting(e.target.value);say('Iluminación orientativa: '+e.target.selectedOptions[0].textContent+'.');});
$('#m3d-corte').addEventListener('input',e=>{let n=+e.target.value;stopModes();stopTour();api.corte.destino=n+api.modelo.position.y+.012*api.modelo.scale.y;$('#m3d-corte-val').textContent=n.toLocaleString('es-ES',{minimumFractionDigits:1})+' m';api.pedir();say('Corte horizontal a '+n.toLocaleString('es-ES')+' m.');});
$('#m3d-fov').addEventListener('input',e=>{api.camara.fov=+e.target.value;api.camara.updateProjectionMatrix();api.pedir();});
document.addEventListener('keydown',e=>{if(e.key==='Escape'){stopModes();say('Control manual.');return;}let k=e.key.toLowerCase();if(walk&&document.activeElement===canvas&&['w','a','s','d','arrowup','arrowdown','arrowleft','arrowright'].includes(k)){keys.add(k);e.preventDefault();}});
document.addEventListener('keyup',e=>keys.delete(e.key.toLowerCase()));canvas.addEventListener('blur',()=>keys.clear());window.addEventListener('blur',()=>keys.clear());say('Modelo de la propuesta listo.');tick();}
function fallback(){
 if(api||marco.dataset.estado!=='pendiente'||lienzo.classList.contains('m3d-fallback'))return;
 const msg=lienzo.querySelector('.m3d-vacio .c');
 if(!msg||!msg.textContent.includes('No se ha podido'))return;
 lienzo.classList.add('m3d-fallback');
 say('El 3D no está disponible en este dispositivo. Puedes consultar los planos, los renders y la comparativa antes/después.');
 msg.textContent='El modelo 3D no está disponible en este navegador.';
}
const observer=new MutationObserver(()=>{if(marco.dataset.estado==='listo'){observer.disconnect();queueMicrotask(setup);}else fallback();});
observer.observe(marco,{attributes:true,attributeFilter:['data-estado'],childList:true,subtree:true});if(marco.dataset.estado==='listo'){observer.disconnect();setup();}else fallback();
// Open compact sections when reached by a direct link.
function openHash(){const id=location.hash.slice(1);if(id==='proyecto'||id==='estado-actual')document.getElementById(id)?.querySelector('details').setAttribute('open','');}
addEventListener('hashchange',openHash);openHash();
})();