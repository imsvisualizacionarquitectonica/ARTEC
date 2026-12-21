/* Vallines · experiencias gráficas basadas en recursos locales */
(() => {
'use strict';
const q=(s,r=document)=>r.querySelector(s), qa=(s,r=document)=>Array.from(r.querySelectorAll(s));
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
const section=q('#experiencia'); if(!section)return;
const hero=q('.hero'), heroImg=q('.hero-img');
let scrolling=false;
function onScroll(){
  if(scrolling)return;scrolling=true;requestAnimationFrame(()=>{
    scrolling=false;if(heroImg&&hero&&!reduce.matches){let y=hero.getBoundingClientRect();heroImg.classList.add('vx-parallax');heroImg.style.setProperty('--vx-shift',Math.max(0,Math.min(50,-y.top*.10))+'px');}
    let steps=qa('.vx-steps article'), center=innerHeight*.63;
    let active=steps.reduce((a,b)=>Math.abs(a.getBoundingClientRect().top+a.offsetHeight*.35-center)<Math.abs(b.getBoundingClientRect().top+b.offsetHeight*.35-center)?a:b);
    if(active&&!active.classList.contains('vx-current')){steps.forEach(s=>s.classList.toggle('vx-current',s===active));const img=q('.vx-story-picture img');img.src=active.dataset.image;img.alt=active.dataset.caption;img.classList.toggle('vx-plan',active.dataset.image.includes('comparativa'));q('.vx-story-picture figcaption').textContent=active.dataset.caption;}
  });
}
addEventListener('scroll',onScroll,{passive:true});addEventListener('resize',onScroll);onScroll();
const kinetic=q('.vx-kinetic');if(kinetic&&!reduce.matches&&'IntersectionObserver'in window){const title=kinetic.textContent;kinetic.setAttribute('aria-label',title);kinetic.replaceChildren(...title.split(' ').map((word,i)=>{const s=document.createElement('span');s.textContent=word+(i<title.split(' ').length-1?' ':'');s.style.setProperty('--i',i);s.setAttribute('aria-hidden','true');return s;}));kinetic.classList.add('vx-wait');const observer=new IntersectionObserver(es=>{if(es.some(e=>e.isIntersecting)){kinetic.classList.remove('vx-wait');observer.disconnect();}},{threshold:.2});observer.observe(kinetic);}
const accordion=qa('.vx-acc');accordion.forEach(b=>b.addEventListener('click',()=>accordion.forEach(x=>{x.classList.toggle('active',x===b);x.setAttribute('aria-expanded',String(x===b));})));
const carousel=q('.vx-carousel'), cards=qa('.vx-card'), count=q('.vx-count');let current=0,start=null,dragged=false;
function showCard(index){current=(index+cards.length)%cards.length;cards.forEach((card,i)=>{let diff=(i-current+cards.length)%cards.length;if(diff>cards.length/2)diff-=cards.length;const dist=Math.abs(diff);card.style.setProperty('--offset',diff);card.style.setProperty('--dist',dist);card.style.setProperty('--z',cards.length-dist);card.style.setProperty('--alpha',dist>2?0:1-dist*.17);card.style.pointerEvents=dist>2?'none':'auto';card.tabIndex=dist>2?-1:0;card.setAttribute('aria-current',String(!dist));});count.textContent=(current+1)+' / '+cards.length;}
cards.forEach((c,i)=>c.addEventListener('click',e=>{if(dragged){e.preventDefault();return;}showCard(i);}));
q('[data-vx-prev]').addEventListener('click',()=>showCard(current-1));q('[data-vx-next]').addEventListener('click',()=>showCard(current+1));
carousel.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();showCard(current+(e.key==='ArrowLeft'?-1:1));}});
const stage=q('.vx-carousel-stage');stage.addEventListener('pointerdown',e=>{start=e.clientX;dragged=false;});stage.addEventListener('pointerup',e=>{if(start!==null&&Math.abs(e.clientX-start)>35){dragged=true;showCard(current+(e.clientX<start?1:-1));setTimeout(()=>dragged=false,250);}start=null;});stage.addEventListener('pointercancel',()=>start=null);showCard(0);
function imageReady(img){return img.complete&&img.naturalWidth?Promise.resolve():new Promise((resolve,reject)=>{img.addEventListener('load',resolve,{once:true});img.addEventListener('error',reject,{once:true});});}
function onceVisible(el,fn){if(!('IntersectionObserver'in window)){fn();return;}const io=new IntersectionObserver(entries=>{if(entries.some(e=>e.isIntersecting)){io.disconnect();fn();}},{rootMargin:'100px'});io.observe(el);}
function raster(box,contain){const canvas=q('canvas',box),img=q('img',box),ctx=canvas.getContext('2d',{alpha:false}),source=document.createElement('canvas'),sctx=source.getContext('2d',{willReadFrequently:true});if(!ctx||!sctx)return null;
  const w=Math.min(800,Math.max(360,Math.round(box.clientWidth))),h=Math.round(w*.75);canvas.width=source.width=w;canvas.height=source.height=h;const ratio=contain?Math.min(w/img.naturalWidth,h/img.naturalHeight):Math.max(w/img.naturalWidth,h/img.naturalHeight),iw=img.naturalWidth*ratio,ih=img.naturalHeight*ratio;sctx.fillStyle='#fff';sctx.fillRect(0,0,w,h);sctx.drawImage(img,(w-iw)/2,(h-ih)/2,iw,ih);ctx.drawImage(source,0,0);box.classList.add('vx-ready');return {canvas,source,ctx,sctx,w,h};
}
function coord(e,box,w,h){const r=box.getBoundingClientRect();return [(e.clientX-r.left)*w/r.width,(e.clientY-r.top)*h/r.height];}
const pbox=q('.vx-particles');
onceVisible(pbox,async()=>{try{await imageReady(q('img',pbox));if(reduce.matches){q('[data-vx-particles]').disabled=true;return;}const r=raster(pbox,true);if(!r)return;const {ctx,sctx,w,h}=r,px=sctx.getImageData(0,0,w,h).data,pts=[];const step=w>600?4:3;
for(let y=0;y<h;y+=step)for(let x=0;x<w;x+=step){const j=(y*w+x)*4;const light=(px[j]+px[j+1]+px[j+2])/3;if(light<235)pts.push({x,y,a:x,b:y,color:'rgb('+px[j]+','+px[j+1]+','+px[j+2]+')'});}
let mx=-1000,my=-1000,raf=0,frames=0;
function draw(){raf=0;ctx.fillStyle='#fff';ctx.fillRect(0,0,w,h);let moving=false;for(const p of pts){let dx=p.x-mx,dy=p.y-my,d=Math.hypot(dx,dy),force=d<65?(65-d)*.75:0,tx=p.x+(d?dx/d*force:0),ty=p.y+(d?dy/d*force:0);p.a+=(tx-p.a)*.17;p.b+=(ty-p.b)*.17;if(Math.abs(tx-p.a)+Math.abs(ty-p.b)>.4)moving=true;ctx.fillStyle=p.color;ctx.fillRect(p.a,p.b,step*.82,step*.82);}if(moving&&frames++<130)raf=requestAnimationFrame(draw);}
function wake(){frames=0;if(!raf)raf=requestAnimationFrame(draw);}
function move(e){[mx,my]=coord(e,pbox,w,h);wake();}pbox.addEventListener('pointermove',move,{passive:true});pbox.addEventListener('pointerdown',move);pbox.addEventListener('pointerleave',()=>{mx=my=-1000;wake();});pbox.addEventListener('pointerup',()=>{mx=my=-1000;wake();});pbox.addEventListener('pointercancel',()=>{mx=my=-1000;wake();});
q('[data-vx-particles]').addEventListener('click',()=>{mx=my=-1000;pts.forEach(p=>{p.a=p.x+(Math.random()-.5)*w*.45;p.b=p.y+(Math.random()-.5)*h*.45;});wake();});draw();
}catch(err){pbox.classList.remove('vx-ready');}});
const wbox=q('.vx-water');
onceVisible(wbox,async()=>{try{await imageReady(q('img',wbox));if(reduce.matches){q('[data-vx-water]').disabled=true;return;}const r=raster(wbox,false);if(!r)return;const {source,ctx,w,h}=r;let waves=[],raf=0,last=0;
function ripple(x,y){waves.push({x,y,t:performance.now()});waves=waves.slice(-4);if(!raf)raf=requestAnimationFrame(draw);}
function draw(t){raf=0;waves=waves.filter(p=>t-p.t<1350);ctx.drawImage(source,0,0);if(!waves.length)return;for(let y=0;y<h;y+=5){for(let x=0;x<w;x+=8){let sx=0,sy=0;for(const p of waves){let dx=x-p.x,dy=y-p.y,d=Math.hypot(dx,dy),age=t-p.t,radius=age*.20,delta=d-radius,amp=Math.sin(delta*.13)*Math.exp(-delta*delta/1800)*(1-age/1350)*6;if(d>0){sx+=dx/d*amp;sy+=dy/d*amp;}}if(Math.abs(sx)+Math.abs(sy)>.3){const bw=Math.min(8,w-x),bh=Math.min(5,h-y);ctx.drawImage(source,Math.max(0,Math.min(w-bw,x+sx)),Math.max(0,Math.min(h-bh,y+sy)),bw,bh,x,y,bw,bh);}}}raf=requestAnimationFrame(draw);}
function move(e){const t=performance.now();if(t-last<180)return;last=t;ripple(...coord(e,wbox,w,h));}wbox.addEventListener('pointermove',move,{passive:true});wbox.addEventListener('pointerdown',e=>ripple(...coord(e,wbox,w,h)));q('[data-vx-water]').addEventListener('click',()=>ripple(w*.5,h*.55));
}catch(err){wbox.classList.remove('vx-ready');}});
/* Real 3D exploded view: original GLTF layers, restored before any standard viewer action. */
const marco=q('#visor3d'), panel=q('#m3d-panel'), slider=q('#vx-explode'), value=q('#vx-explode-val'), startBtn=q('#vx-explode-start'), visitBtns=qa('[data-vx-visit]'), walkBtn=q('#vx-walk-start'), dpad=q('.vx-dpad');let api=null, layers=[], visited=new Set(), locked=false;
const categories={
'A-ROOF-OTLN':4,'A-CLNG':3.3,'S-COLS':2.3,'S-BEAM':2.7,'A-WALL':1.7,'A-GLAZ-CURT':1.7,'A-GLAZ':1.7,'A-DOOR-FRAM':1.7,'A-DOOR':1.7,'A-VENT-PVC':1.1,'A-VENT-PVC-CWMG':1.1,'P-PIPE':1.1,'P-SANR-FIXT':.9,'M-EQPM':.9,'Q-SPCQ':.9,'Q-CASE':.9,'I-FURN':.9,'A-FLOR':0,'A-FLOR-INT':0,'A-FLOR-EXT':0,'A-GENM':0,'G-IMPT':0};
function setExplosion(n){if(!api)return;for(const l of layers){l.node.position.copy(l.base);if(n){const p=l.world.clone();p.y+=l.level*n/100;l.node.position.copy(l.node.parent.worldToLocal(p));}}api.modelo.updateMatrixWorld(true);api.pedir();slider.value=n;value.textContent=n+'%';startBtn.textContent=n?'Recomponer modelo':'Mostrar despiece';}
function resetExplosion(){if(+slider.value)setExplosion(0);}
function activateExplosion(n){if(!api)return;if(n>0&&+value.textContent.replace('%','')===0){locked=true;window.VallinesTools?.stopModes();window.VallinesTools?.stopTour();marco.querySelector('[data-vista="sureste"]')?.click();locked=false;api.modelo.updateMatrixWorld(true);layers.forEach(l=>{l.world=l.node.getWorldPosition(new api.V3());});}setExplosion(n);}
function focusViewer(){q('#visor3d-lienzo').scrollIntoView({block:'center',behavior:reduce.matches?'auto':'smooth'});}
function updateVisits(){q('.vx-progress progress').value=visited.size;q('#vx-visit-count').textContent=visited.size===6?'Recorrido completo · 6 de 6':visited.size+' de 6 zonas';visitBtns.forEach(b=>b.setAttribute('aria-pressed',String(visited.has(b.dataset.vxVisit))));}
function setup(){api=window.__visor3d;if(!api)return;api.modelo.updateMatrixWorld(true);api.modelo.traverse(node=>{if(Object.hasOwn(categories,node.name)&&node.parent){let ancestor=node.parent,skip=false;while(ancestor&&ancestor!==api.modelo){if(Object.hasOwn(categories,ancestor.name)){skip=true;break;}ancestor=ancestor.parent;}if(!skip)layers.push({node,base:node.position.clone(),world:node.getWorldPosition(new api.V3()),level:categories[node.name]});}});
if(layers.some(l=>l.level>0)){slider.disabled=startBtn.disabled=false;}else{startBtn.textContent='Despiece no disponible';}
slider.addEventListener('input',()=>activateExplosion(+slider.value));startBtn.addEventListener('click',()=>{activateExplosion(+slider.value?0:70);if(+slider.value)focusViewer();});
document.addEventListener('click',e=>{if(!locked&&e.target.closest('#visor3d [data-vista],#visor3d [data-punto],#visor3d [data-recorrido],#m3d-panel [data-tool],#m3d-go,#m3d-room-map'))resetExplosion();},true);
q('#m3d-corte').addEventListener('input',resetExplosion,true);q('#m3d-room').addEventListener('change',resetExplosion,true);
visitBtns.forEach(b=>{b.disabled=false;b.addEventListener('click',()=>{resetExplosion();marco.querySelector('[data-punto="'+b.dataset.vxVisit+'"]')?.click();visited.add(b.dataset.vxVisit);updateVisits();focusViewer();});});q('[data-vx-reset]').addEventListener('click',()=>{visited.clear();updateVisits();});updateVisits();
const originalWalk=q('[data-tool="walk"]'),canvas=api.renderer.domElement;walkBtn.disabled=false;
const dpadBtns=qa('[data-vx-dir]',dpad);q('#visor3d-lienzo').append(dpad);
function syncWalk(){const active=originalWalk.getAttribute('aria-pressed')==='true';walkBtn.setAttribute('aria-pressed',String(active));walkBtn.textContent=active?'Salir del recorrido libre':'Recorrido libre';dpad.hidden=!active;dpadBtns.forEach(b=>b.disabled=!active);}
walkBtn.addEventListener('click',()=>{resetExplosion();originalWalk.click();syncWalk();if(window.VallinesTools?.isWalk())focusViewer();});new MutationObserver(syncWalk).observe(originalWalk,{attributes:true,attributeFilter:['aria-pressed']});syncWalk();
function key(k,type){document.dispatchEvent(new KeyboardEvent(type,{key:k,bubbles:true,cancelable:true}));}
dpadBtns.forEach(b=>{const k=b.dataset.vxDir;let held=false;function stop(){if(held){held=false;key(k,'keyup');}}b.addEventListener('pointerdown',e=>{e.preventDefault();canvas.focus();held=true;b.setPointerCapture?.(e.pointerId);key(k,'keydown');});b.addEventListener('pointerup',stop);b.addEventListener('pointercancel',stop);b.addEventListener('lostpointercapture',stop);b.addEventListener('keydown',e=>{if(e.key===' '||e.key==='Enter'){e.preventDefault();canvas.focus();key(k,'keydown');setTimeout(()=>key(k,'keyup'),180);}});addEventListener('blur',stop);});
}
if(marco.dataset.estado==='listo')setup();else{const obs=new MutationObserver(()=>{if(marco.dataset.estado==='listo'){obs.disconnect();queueMicrotask(setup);}});obs.observe(marco,{attributes:true,attributeFilter:['data-estado']});}
})();