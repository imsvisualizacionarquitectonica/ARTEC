/* Vallines: lightweight, accessible project exploration. All assets are local. */
(()=>{'use strict';
const zone=document.getElementById('va-tools');if(!zone)return;
const base='/ARTEC/vivienda-vallines/', mobile='/ARTEC/vallines-movil/';
const data=window.CONTENIDO;
const el=(tag,cls,txt)=>{const a=document.createElement(tag);if(cls)a.className=cls;if(txt!=null)a.textContent=txt;return a};
const append=(parent,...nodes)=>{parent.append(...nodes);return parent};
const btn=(text,fn)=>{const b=el('button','va-button',text);b.type='button';b.addEventListener('click',fn);return b};
const link=(text,url)=>{const a=el('a','va-button',text);a.href=url;return a};
const image=(src,alt,cl='')=>{const i=el('img',cl);i.src=base+src;i.alt=alt;i.loading='lazy';i.decoding='async';return i};
const note=t=>el('p','va-note',t);
const row=()=>el('div','va-controls');
const options=(items,fn)=>{const r=row(),bs=[];items.forEach((v,i)=>{const b=btn(v,()=>{bs.forEach((a,j)=>a.setAttribute('aria-pressed',String(i===j)));fn(i)});b.setAttribute('aria-pressed',String(i===0));bs.push(b);r.append(b)});return r};
const pics=(data?.modelo||[]).flatMap(x=>x.imagenes);const titles=['Jardín','Fachada lateral','Entrada','Porche','Estar ambientado','Estar sin decorar'];
const fig=(src,t,cls='')=>append(el('figure','va-figure '+cls),image(src,t),el('figcaption','',t));
const pairs=[['cmp-exist.png','cmp-prop.png','Planta baja'],['cmp-sur-e.png','cmp-sur-p.png','Alzado sur'],['cmp-este-e.png','cmp-este-p.png','Alzado este']];
const stages=[['Jardín','La ampliación conserva la escala doméstica.','img/reforma/exterior-general.webp'],['Porche','28,66 m² de exterior cubierto conectan el salón y el jardín.','img/reforma/porche.webp'],['Estar','37,92 m² útiles en el salón comedor ampliado.','img/reforma/estar-ambientado.webp'],['Distribución','Cinco dormitorios y cuatro baños en la propuesta.','img/comparativa/cmp-prop.png']];
function stage(c){
 const f=fig(stages[0][2],stages[0][0]), desc=note(stages[0][1]), count=el('output','va-count'), controls=row();let i=0;
 const choose=n=>{i=(n+stages.length)%stages.length;const [t,p,s]=stages[i];f.querySelector('img').src=base+s;f.querySelector('img').alt=t;f.querySelector('img').classList.toggle('va-plan',i===3);f.querySelector('figcaption').textContent=t;desc.textContent=p;count.textContent=(i+1)+' / '+stages.length;};
 controls.append(btn('← Anterior',()=>choose(i-1)),count,btn('Siguiente →',()=>choose(i+1)));
 append(c,f,desc,controls);choose(0);
}
function mosaic(c){
 const grid=el('div','va-mosaic');let active=0;const items=pics.map((p,i)=>{const b=btn(titles[i],()=>select(i));b.replaceChildren(image(p.src,p.titulo),el('span','',titles[i]));grid.append(b);return b});
 function select(i){active=i;items.forEach((b,j)=>{b.classList.toggle('va-active',i===j);b.setAttribute('aria-pressed',String(i===j))})}select(active);
 append(c,note('Toca una imagen para destacarla y volver a encuadrar la galería.'),grid);
}
function parallel(c){
 const box=el('div','va-pair');const f1=fig('img/comparativa/'+pairs[0][0],'Estado actual','va-planfig'),f2=fig('img/comparativa/'+pairs[0][1],'Propuesta','va-planfig');
 box.append(f1,f2);const choose=i=>{f1.querySelector('img').src=base+'img/comparativa/'+pairs[i][0];f2.querySelector('img').src=base+'img/comparativa/'+pairs[i][1];};
 append(c,options(pairs.map(x=>x[2]),choose),box,note('Mismos ejes y escala documental. Abre el visor técnico para ampliar.'),link('Abrir documentación',mobile+'planos.html?paquete=B&n=1'));
}
function phases(c){
 const vals=[['Estado actual','92,07 m² útiles · 3 dormitorios · 2 baños','img/comparativa/cmp-exist.png'],['Fase 1','+12,92 m² útiles de zona de día. Nuevo porche sur de 28,66 m².','img/reforma/porche.webp'],['Fase 2','+30,14 m² útiles de zona de noche. Dos dormitorios y dos baños nuevos.','img/comparativa/cmp-prop.png']];
 const f=fig(vals[0][2],vals[0][0]),p=note(vals[0][1]);const draw=i=>{const [t,s,src]=vals[i];f.querySelector('img').src=base+src;f.querySelector('img').classList.toggle('va-plan',i!==1);f.querySelector('img').alt=t;f.querySelector('figcaption').textContent=t;p.textContent=s};
 append(c,options(vals.map(x=>x[0]),draw),f,p,note('La fase 2 muestra la planta completa de la propuesta, no una planta intermedia.'));draw(0);
}
function rooms(c){
 const entries=[['Salón–comedor','37,92','27,60',0,'img/reforma/estar-ambientado.webp'],['Cocina','10,79','7,81',1,'img/modelo-2026-12-16/cocina.webp'],['Porche sur','28,66','17,09',2,'img/reforma/porche.webp'],['Dormitorio 5','9,05','Nuevo',5],['Dormitorio 4','10,60','Nuevo',6],['Baño noroeste','5,50','Nuevo',7],['Baño suroeste','4,64','Nuevo',8],['Dormitorio I','9,55','13,11',9],['Dormitorio II','11,16','10,33',10],['Dormitorio III','14,36','14,97',11],['Baño I','4,18','4,18',12],['Baño II','5,04','5,05',13],['Distribuidor','11,28','7,58',14],['Hall','1,06','1,44',15]];
 const select=el('select','va-input');select.setAttribute('aria-label','Estancia');entries.forEach((x,i)=>{const o=el('option','',x[0]);o.value=i;select.append(o)});
 const f=fig(entries[0][4],entries[0][0]), stat=el('strong','va-stat'),desc=note(''),go=link('Abrir estancia en 3D',mobile+'visor-3d.html?estancia=0');
 const draw=()=>{const [name,area,before,i,src]=entries[+select.value];f.querySelector('img').src=base+(src||'img/comparativa/cmp-prop.png');f.querySelector('img').alt=src?name:'Planta general de la propuesta';f.querySelector('img').classList.toggle('va-plan',!src);f.querySelector('figcaption').textContent=src?(i===1?'Vista del modelo · Cocina':name):'Planta general de la propuesta';stat.textContent=area+' m²';desc.textContent=before==='Nuevo'?'Estancia nueva':'Estado actual: '+before+' m²';go.href=mobile+'visor-3d.html?estancia='+i};
 select.addEventListener('change',draw);append(c,select,stat,desc,f,go);draw();
}
function areas(c){
 const vals=[['Zona de día',36.85,49.77],['Zona de noche',55.22,85.36],['Útil interior',92.07,135.13],['Porche exterior',17.09,28.66]];const box=el('div','va-bars'), fmt=n=>n.toLocaleString('es-ES',{minimumFractionDigits:2,maximumFractionDigits:2});
 const draw=mode=>{box.replaceChildren();vals.forEach(([n,a,b])=>{const r=el('div','va-bar-row');r.append(el('strong','',n));(mode===0?[[a,'Actual'],[b,'Propuesta']]:[[b-a,'Incremento']]).forEach(([v,l])=>{const label=el('div','va-bar-label',l+' · '+fmt(v)+' m²');const track=el('div','va-track'),bar=el('div','va-fill '+(l==='Actual'?'va-before':''));bar.style.width=(v/135.13*100)+'%';track.append(bar);r.append(label,track)});box.append(r)})};
 append(c,options(['Actual / propuesta','Incremento'],draw),box,note('El porche es superficie exterior y no se suma a la superficie útil interior.'));draw(0);
}
function search(c){
 const list=el('div','va-results'),input=el('input','va-input');input.type='search';input.placeholder='Ej. cubierta, cotas, electricidad';input.setAttribute('aria-label','Buscar plano');const count=el('output','va-note');
 const all=[...(data?.paqueteA||[]).flatMap(g=>g.planos.map(x=>({code:x[0],name:x[1],group:g.grupo,pack:'A'}))).map((x,i)=>({...x,i})),...(data?.paqueteB?.laminas||[]).map((x,i)=>({code:x[0],name:x[1],group:'Propuesta',pack:'B',i}))];
 let filter=0;const norm=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
 const draw=()=>{const term=norm(input.value.trim());const filtered=all.filter(x=>(!filter||x.pack===(filter===1?'B':'A'))&&norm(x.code+' '+x.name+' '+x.group).includes(term));count.textContent=filtered.length+' planos';list.replaceChildren(...filtered.map(x=>{const a=el('a','va-result');a.href=mobile+'planos.html?paquete='+x.pack+'&n='+x.i;a.append(el('strong','',x.name),el('small','',x.code+' · '+(x.pack==='A'?'Actual':'Propuesta')));return a}));if(!filtered.length)list.append(note('No se han encontrado planos.'))};
 input.addEventListener('input',draw);append(c,input,options(['Todos','Propuesta','Actual'],i=>{filter=i;draw()}),count,list);draw();
}
function detail(c){
 const select=el('select','va-input');select.setAttribute('aria-label','Imagen');pics.forEach((p,i)=>{const o=el('option','',p.titulo);o.value=i;select.append(o)});
 const img=image(pics[0].src,pics[0].titulo),viewport=append(el('div','va-zoom'),img);viewport.tabIndex=0;viewport.setAttribute('aria-label','Imagen ampliable, desplázala para ver detalles');
 let z=1;const output=el('output','va-count','100%'),controls=row();
 const zoom=n=>{z=Math.max(1,Math.min(3,n));img.style.width=z*100+'%';output.textContent=Math.round(z*100)+'%';if(z===1){viewport.scrollLeft=0;viewport.scrollTop=0}};
 select.addEventListener('change',()=>{const p=pics[+select.value];img.src=base+p.src;img.alt=p.titulo;zoom(1)});
 append(controls,btn('−',()=>zoom(z-.5)),output,btn('+',()=>zoom(z+.5)),btn('Ajustar',()=>zoom(1)));
 append(c,select,viewport,controls,note('Amplía y desplaza la imagen para inspeccionar texturas y detalles; no es una muestra real de materiales.'));
}
function furnishing(c){
 const f=fig('img/reforma/estar-ambientado.webp','Estar ambientado');const optionsData=[['Ambientado','img/reforma/estar-ambientado.webp'],['Sin decorar','img/reforma/estar.webp']];
 append(c,options(optionsData.map(x=>x[0]),i=>{const [name,src]=optionsData[i];f.querySelector('img').src=base+src;f.querySelector('img').alt=name;f.querySelector('figcaption').textContent=name}),f,note('Dos imágenes de la propuesta. La ambientación es ilustrativa, no una comparativa del estado actual.'));
}
function favorites(c){
 const chosen=new Set();try{JSON.parse(localStorage.getItem('vallines-seleccion')||'[]').filter(i=>Number.isInteger(i)&&pics[i]).forEach(i=>chosen.add(i))}catch{}
 const grid=el('div','va-fav-grid'),output=el('output','va-count'),selected=el('div','va-selected');
 const render=()=>{grid.replaceChildren();pics.forEach((p,i)=>{const b=btn('',()=>{chosen.has(i)?chosen.delete(i):chosen.add(i);save();render()});b.setAttribute('aria-pressed',String(chosen.has(i)));b.replaceChildren(image(p.src,p.titulo),el('span','',(chosen.has(i)?'✓ ':'+ ')+titles[i]));grid.append(b)});selected.replaceChildren(...[...chosen].map(i=>link(titles[i],base+pics[i].src)));output.textContent=chosen.size+' imágenes seleccionadas'};
 const save=()=>{try{localStorage.setItem('vallines-seleccion',JSON.stringify([...chosen]))}catch{}};
 append(c,note('Marca las imágenes que quieras volver a consultar. Tu selección se guarda en este navegador.'),grid,output,selected,btn('Limpiar selección',()=>{chosen.clear();save();render()}));render();
}
const funcs=[stage,mosaic,parallel,phases,rooms,areas,search,detail,furnishing,favorites];
zone.querySelectorAll('details[data-va]').forEach(d=>{const build=()=>{if(!d.open||d.dataset.ready)return;d.dataset.ready='1';try{funcs[+d.dataset.va](d.querySelector('.va-content'))}catch(e){d.querySelector('.va-content').replaceChildren(note('No se ha podido cargar esta herramienta.')) ;console.error(e)}};d.addEventListener('toggle',build);build()});
})();