/* Vivienda Vallines · comportamiento de la web (fase 2) */
{
const C = window.CONTENIDO;
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

/* ---------- menú ---------- */
const btnMenu = $('.menu-btn'), menu = $('#menu');
btnMenu.addEventListener('click', () => {
  const abierto = menu.classList.toggle('abierto');
  btnMenu.setAttribute('aria-expanded', abierto);
});
$$('#menu a').forEach(a => a.addEventListener('click', () => { menu.classList.remove('abierto'); btnMenu.setAttribute('aria-expanded', false); }));
const reducido = matchMedia('(prefers-reduced-motion: reduce)').matches;
const top = $('#top');
let ultimoY = 0;
const alScroll = () => {
  const y = scrollY, h = document.documentElement.scrollHeight - innerHeight;
  top.classList.toggle('solida', y > innerHeight * 0.6);
  top.classList.toggle('oculta', y > innerHeight && y > ultimoY + 4 && !menu.classList.contains('abierto'));
  if (y < ultimoY - 4) top.classList.remove('oculta');
  ultimoY = y;
  top.style.setProperty('--p', h > 0 ? (y / h).toFixed(4) : 0);
  if (!reducido) $$('[data-parallax]').forEach(img => {
    const r = img.parentElement.getBoundingClientRect();
    if (r.bottom < 0 || r.top > innerHeight) return;
    const k = (r.top + r.height / 2 - innerHeight / 2) / innerHeight;
    img.style.transform = `translateY(${(k * -5).toFixed(2)}%)`;
  });
};
addEventListener('scroll', () => requestAnimationFrame(alScroll), { passive: true });
alScroll();

/* aparición al entrar en pantalla + contadores */
const contar = el => {
  const de = Number(el.dataset.de), a = Number(el.dataset.a), t0 = performance.now(), dur = 1400;
  const paso = t => { const k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 3);
    el.textContent = Math.round(de + (a - de) * e); if (k < 1) requestAnimationFrame(paso); };
  requestAnimationFrame(paso);
};
const verObs = new IntersectionObserver(ents => ents.forEach(e => {
  if (!e.isIntersecting) return;
  e.target.classList.add('visible'); verObs.unobserve(e.target);
  if (!reducido) $$('[data-de]', e.target).forEach(contar);
}), { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
const observarRv = () => $$('.rv:not(.visible)').forEach(el => verObs.observe(el));

const secciones = $$('main > section[id]');
const marcar = new IntersectionObserver(ents => {
  ents.forEach(e => {
    if (!e.isIntersecting) return;
    $$('#menu a').forEach(a => a.classList.toggle('activo', a.getAttribute('href') === '#' + e.target.id));
  });
}, { rootMargin: '-45% 0px -50% 0px' });
secciones.forEach(s => marcar.observe(s));

/* ---------- tablas ---------- */
$('#tabla-actual').innerHTML = C.estancias_actual.map(([n, m]) => `<tr><td>${esc(n)}</td><td class="r">${esc(m)}</td></tr>`).join('');
const filaProg = ([n, m, a]) => `<tr><td>${esc(n)}</td><td class="r">${esc(m)}</td><td class="r${a === 'Nuevo' ? ' nuevo' : ''}">${esc(a)}</td></tr>`;
$('#tabla-noche').innerHTML = C.programa.noche.map(filaProg).join('');
$('#tabla-dia').innerHTML = C.programa.dia.map(filaProg).join('');

/* ---------- galerías + lightbox ---------- */
const listas = {};
const item = (lista, i, cls = '') => {
  const it = listas[lista][i];
  return `<button class="g-item ${cls}" data-lista="${lista}" data-i="${i}" aria-label="Ampliar: ${esc(it.titulo)}">
    <span class="g-img"><img src="${esc(it.src)}"${it.mini ? ` srcset="${esc(it.mini)} 640w, ${esc(it.src)} 1200w" sizes="(max-width: 760px) 100vw, 45vw"` : ''} alt="${esc(it.titulo)}" loading="lazy"></span>
    <span class="c">${esc(it.titulo)}</span></button>`;
};
const FLECHA = d => `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.4" aria-hidden="true"><path d="${d < 0 ? 'M15 5l-7 7 7 7' : 'M9 5l7 7-7 7'}"/></svg>`;
const carrusel = (k, id) => {
  const L = listas[k];
  return `<div class="carrusel" id="${id}" role="region" aria-roledescription="carrusel" aria-label="Fotografías" tabindex="0">
    <div class="car-pista">${L.map((it, i) => `<div class="car-slide" role="group" aria-roledescription="diapositiva" aria-label="${i + 1} de ${L.length}">${item(k, i)}</div>`).join('')}</div>
    <button class="car-btn car-prev" aria-label="Anterior">${FLECHA(-1)}</button>
    <button class="car-btn car-next" aria-label="Siguiente">${FLECHA(1)}</button>
    <div class="car-puntos">${L.map((it, i) => `<button aria-label="Ir a la imagen ${i + 1}" data-i="${i}"></button>`).join('')}</div>
  </div>`;
};
const iniciarCarruseles = () => $$('.carrusel').forEach(c => {
  const pista = $('.car-pista', c), pts = $$('.car-puntos button', c), n = pts.length;
  const ir = i => pista.scrollTo({ left: Math.max(0, Math.min(n - 1, i)) * pista.clientWidth, behavior: reducido ? 'auto' : 'smooth' });
  const idx = () => Math.round(pista.scrollLeft / pista.clientWidth);
  const marcarPt = () => { const i = idx(); pts.forEach((p, j) => p.setAttribute('aria-current', j === i)); $('.car-prev', c).disabled = i <= 0; $('.car-next', c).disabled = i >= n - 1; };
  pista.addEventListener('scroll', () => requestAnimationFrame(marcarPt), { passive: true });
  $('.car-prev', c).addEventListener('click', () => ir(idx() - 1));
  $('.car-next', c).addEventListener('click', () => ir(idx() + 1));
  pts.forEach(p => p.addEventListener('click', () => ir(Number(p.dataset.i))));
  c.addEventListener('keydown', e => { if (e.key === 'ArrowLeft') { ir(idx() - 1); e.preventDefault(); } if (e.key === 'ArrowRight') { ir(idx() + 1); e.preventDefault(); } });
  marcarPt();
});
const foto = (k, i, cls) => {
  const it = listas[k][i];
  return `<figure class="foto ${cls}"><button class="g-item" data-lista="${k}" data-i="${i}" aria-label="Ampliar: ${esc(it.titulo)}"><img src="${esc(it.src)}" alt="${esc(it.titulo)}" loading="lazy"></button><figcaption><span>${String(i + 1).padStart(2, '0')} —</span>${esc(it.titulo)}</figcaption></figure>`;
};
const serie = k => {   // primera imagen a sangre, después filas de dos; si sobra una, también a sangre
  const n = listas[k].length; let h = foto(k, 0, 's-completa'), i = 1;
  for (; i + 1 < n; i += 2) h += `<div class="s-fila">${foto(k, i, '')}${foto(k, i + 1, '')}</div>`;
  if (i < n) h += foto(k, i, 's-completa');
  return h;
};
listas.actual = C.galeria_actual;
$('#galeria-actual').outerHTML = `<div class="s-tres rv" id="galeria-actual">${C.galeria_actual.map((_, i) => foto('actual', i, '')).join('')}</div>`;
listas.variante = C.variante;
$('#modelo').innerHTML = C.modelo.map(g => {
  listas[g.id] = g.imagenes;
  return `<div class="serie" id="serie-${g.id}"><div class="serie-cab rv"><h4>${esc(g.titulo)}</h4><p class="c">${esc(g.nota)}</p></div>${serie(g.id)}</div>`;
}).join('');

const lb = $('#lightbox'); let lbLista = null, lbI = 0, lbVolver = null;
const lbMostrar = () => {
  const it = listas[lbLista][lbI];
  $('img', lb).src = it.src; $('img', lb).alt = it.titulo; $('figcaption', lb).textContent = it.titulo;
};
document.addEventListener('click', e => {
  const b = e.target.closest('.g-item'); if (!b) return;
  lbLista = b.dataset.lista; lbI = Number(b.dataset.i); lbVolver = b;
  lbMostrar(); lb.hidden = false; requestAnimationFrame(() => lb.classList.add('abierto')); $('.lb-cerrar', lb).focus();
});
const lbPaso = d => { const n = listas[lbLista].length; lbI = (lbI + d + n) % n; lbMostrar(); };
const lbCerrar = () => { lb.classList.remove('abierto'); setTimeout(() => { lb.hidden = true; }, 300); lbVolver && lbVolver.focus(); };
$('.lb-prev', lb).addEventListener('click', () => lbPaso(-1));
$('.lb-next', lb).addEventListener('click', () => lbPaso(1));
$('.lb-cerrar', lb).addEventListener('click', lbCerrar);
lb.addEventListener('click', e => { if (e.target === lb) lbCerrar(); });

/* ---------- comparador ---------- */
const VISTAS = {
  planta: ['img/comparativa/cmp-exist.png', 'img/comparativa/cmp-prop.png', 'Planta baja'],
  sur: ['img/comparativa/cmp-sur-e.png', 'img/comparativa/cmp-sur-p.png', 'Alzado sur'],
  este: ['img/comparativa/cmp-este-e.png', 'img/comparativa/cmp-este-p.png', 'Alzado este']
};
const sl = $('.slider'), chk = $('#resaltar');
const ponerVista = v => {
  const [a, p, t] = VISTAS[v];
  $('.s-base', sl).src = a; $('.s-base', sl).alt = t + ' · estado actual';
  $('.s-top img', sl).src = p; $('.s-top img', sl).alt = t + ' · propuesta';
  sl.classList.toggle('resaltar', v === 'planta' && chk.checked);
  chk.disabled = v !== 'planta';
  $$('.comp-tabs button').forEach(b => b.setAttribute('aria-selected', b.dataset.vista === v));
  ponerPos(50);
};
const ponerPos = pct => {
  pct = Math.max(0, Math.min(100, pct));
  $('.s-top', sl).style.clipPath = `inset(0 ${100 - pct}% 0 0)`;
  $('.s-handle', sl).style.left = pct + '%';
  sl.setAttribute('aria-valuenow', Math.round(pct)); posActual = pct;
};
let posActual = 50;
sl.addEventListener('keydown', e => {
  if (e.key === 'ArrowLeft') { ponerPos(posActual - 3); e.preventDefault(); }
  if (e.key === 'ArrowRight') { ponerPos(posActual + 3); e.preventDefault(); }
});
$$('.comp-tabs button').forEach(b => b.addEventListener('click', () => ponerVista(b.dataset.vista)));
chk.addEventListener('change', () => sl.classList.toggle('resaltar', chk.checked));
let arrastre = false;
const posDesde = e => { const r = sl.getBoundingClientRect(); ponerPos((e.clientX - r.left) / r.width * 100); };
sl.addEventListener('pointerdown', e => { arrastre = true; sl.setPointerCapture(e.pointerId); posDesde(e); });
sl.addEventListener('pointermove', e => { if (arrastre) posDesde(e); });
sl.addEventListener('pointerup', () => { arrastre = false; });
sl.addEventListener('pointercancel', () => { arrastre = false; });
ponerVista('planta'); ponerPos(50);

/* ---------- listas de planos ---------- */
const tarjeta = (num, tit, mini, datos) => `<div class="pl">
  <button class="pl-img" ${datos} aria-label="Abrir ${esc(num)} ${esc(tit)}"><img src="${esc(mini)}" alt="" loading="lazy"></button>
  <p class="pl-num">${esc(num)}</p><p class="pl-tit">${esc(tit)}</p>
  <div class="pl-acc"><button ${datos}>Ver</button></div></div>`;
$('#lista-A').innerHTML = C.paqueteA.map(g => `<p class="grupo-hd rv">${esc(g.grupo)} <i>${g.planos.length}</i></p><div class="planos">` +
  g.planos.map(([n, t, f]) => tarjeta(n, t, 'img/miniaturas/A_' + f.replace('.pdf', '.jpg'),
    `data-abrir="A" data-archivo="${esc(f)}" data-titulo="${esc(n + ' · ' + t)}"`)).join('') + '</div>').join('');
const B = C.paqueteB;
$('#lista-B').innerHTML = '<div class="planos">' + B.laminas.map(([n, t, p]) => tarjeta(n, t, `${B.miniPrefijo || 'img/miniaturas/B_p'}${p}.jpg`,
  `data-abrir="B" data-archivo="${esc(B.archivo)}" data-pagina="${p}" data-titulo="${esc(n + ' · ' + t)}"`)).join('') +
  B.pendientes.map(t => `<div class="pl pl-pend"><div class="pl-img">Pendiente</div><p class="pl-num">—</p><p class="pl-tit">${esc(t)}</p></div>`).join('') + '</div>';
$$('.tabs button').forEach(b => b.addEventListener('click', () => {
  $$('.tabs button').forEach(x => x.setAttribute('aria-selected', x === b));
  $('#paquete-A').hidden = b.dataset.paquete !== 'A';
  $('#paquete-B').hidden = b.dataset.paquete !== 'B';
}));

/* ---------- planos en SVG (sin datos personales) ---------- */
const V = $('#visor'), lienzo = $('.v-lienzo', V), img = $('.v-svg', V), estado = $('.v-estado', V);
let doc = null, pag = 1, escala = 1, ajustada = true, actual = null, volverA = null, base = null, paginas = null;
const stemDe = a => a.replace(/\.pdf$/, '');
const manifiesto = async () => paginas || (paginas = await (await fetch('planos-svg/paginas.json')).json());
const svgPagina = (paq, archivo, n) => `planos-svg/${paq}_${stemDe(archivo)}.p${n}.svg`;
function ponerTam() {
  if (!base) return;
  if (ajustada) escala = Math.max(0.05, Math.min((lienzo.clientWidth - 32) / base[0], (lienzo.clientHeight - parseFloat(getComputedStyle(lienzo).paddingTop) - 64) / base[1]));
  img.style.width = Math.floor(base[0] * escala) + 'px'; img.style.height = 'auto';
  $('.v-zoom', V).textContent = Math.round(escala * 100) + ' %';
}
async function pintar() {
  if (!doc) return;
  estado.hidden = false; estado.textContent = 'Cargando plano…';
  try {
    const url = svgPagina(actual.paq, actual.archivo, pag);
    await new Promise((ok, ko) => { img.onload = ok; img.onerror = ko; img.src = url; });
    base = [img.naturalWidth || 1000, img.naturalHeight || 700];
    ponerTam(); estado.hidden = true;
  } catch (e) { estado.textContent = 'No se ha podido abrir el plano.'; return; }
  $('.v-pag', V).textContent = `${pag} / ${doc.numPages}`;
  $('[data-acc=prev]', V).disabled = pag <= 1; $('[data-acc=next]', V).disabled = pag >= doc.numPages;
}

async function abrir(b) {
  volverA = b;
  actual = { paq: b.dataset.abrir, archivo: b.dataset.archivo, titulo: b.dataset.titulo };
  $('#visor-titulo').textContent = actual.titulo;
  V.hidden = false; requestAnimationFrame(() => V.classList.add('abierto')); document.body.style.overflow = 'hidden';
  img.removeAttribute('src'); base = null;
  pag = Number(b.dataset.pagina || 1); ajustada = true;
  try {
    const m = await manifiesto();
    doc = { numPages: m[`${actual.paq}/${actual.archivo}`] };
    await pintar();
    lienzo.focus();
  } catch (e) { estado.hidden = false; estado.textContent = 'No se ha podido abrir el plano.'; }
}
function cerrar() { V.classList.remove('abierto'); V.hidden = true; document.body.style.overflow = ''; doc = null; volverA && volverA.focus(); }

document.addEventListener('click', e => {
  const b = e.target.closest('[data-abrir]'); if (!b) return;
  abrir(b);
});
$('.v-ctrl', V).addEventListener('click', e => {
  const acc = e.target.closest('button')?.dataset.acc; if (!acc) return;
  if (acc === 'cerrar') return cerrar();
  if (acc === 'prev' && pag > 1) { pag--; ajustada = true; }
  if (acc === 'next' && doc && pag < doc.numPages) { pag++; ajustada = true; }
  if (acc === 'mas') { escala = Math.min(escala * 1.4, 8); ajustada = false; return ponerTam(); }
  if (acc === 'menos') { escala = Math.max(escala / 1.4, 0.1); ajustada = false; return ponerTam(); }
  if (acc === 'ajustar') { ajustada = true; return ponerTam(); }
  pintar();
});
/* arrastrar para desplazarse */
let px = null;
lienzo.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse') return; px = [e.clientX, e.clientY, lienzo.scrollLeft, lienzo.scrollTop]; lienzo.classList.add('arrastrando'); });
window.addEventListener('pointermove', e => { if (!px) return; lienzo.scrollLeft = px[2] - (e.clientX - px[0]); lienzo.scrollTop = px[3] - (e.clientY - px[1]); });
window.addEventListener('pointerup', () => { px = null; lienzo.classList.remove('arrastrando'); });
window.addEventListener('resize', () => { if (!V.hidden && ajustada) ponerTam(); });

/* teclado */
document.addEventListener('keydown', e => {
  if (!lb.hidden) {
    if (e.key === 'Escape') lbCerrar();
    if (e.key === 'ArrowLeft') lbPaso(-1);
    if (e.key === 'ArrowRight') lbPaso(1);
  } else if (!V.hidden) {
    if (e.key === 'Escape') cerrar();
    if (e.key === '+' || e.key === '=') { escala = Math.min(escala * 1.4, 8); ajustada = false; ponerTam(); }
    if (e.key === '-') { escala = Math.max(escala / 1.4, 0.1); ajustada = false; ponerTam(); }
    if (e.key === 'PageDown' && doc && pag < doc.numPages) { pag++; ajustada = true; pintar(); }
    if (e.key === 'PageUp' && pag > 1) { pag--; ajustada = true; pintar(); }
  }
});
observarRv();
}


/* ---------- índice: vista previa al explorar ---------- */
(() => {
  const vista = document.querySelector('.ix-vista'); if (!vista) return;
  const img = vista.querySelector('img'); let ultimo = img.getAttribute('src');
  const mostrar = f => {
    const src = f.dataset.img; if (!src || src === ultimo) return; ultimo = src;
    vista.classList.add('cambia');
    setTimeout(() => { img.src = src; vista.classList.toggle('contener', f.dataset.fit === 'contain'); vista.classList.remove('cambia'); }, 180);
  };
  document.querySelectorAll('.ix-fila').forEach(f => { f.addEventListener('mouseenter', () => mostrar(f)); f.addEventListener('focus', () => mostrar(f)); });
})();
