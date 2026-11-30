const $ = (id) => document.getElementById(id);
let recetas = [];
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const TIPOS = [['texto', 'Texto'], ['link', 'Link'], ['imagen', 'Imagen'], ['lista', 'Todos (texto)'], ['links', 'Todos (links)']];

function tarjeta(r, i) {
  const d = document.createElement('div'); d.className = 'card receta';
  d.innerHTML = `
    <div class="grid"><input data-k="icono" value="${esc(r.icono || '📋')}"><input data-k="nombre" value="${esc(r.nombre)}" placeholder="Nombre"><input data-k="sitio" value="${esc(r.sitio)}" placeholder="Solo en sitios que contengan… (vacío = todos)"></div>
    <label>Campos (qué sacar de la página)</label>
    <div class="campos">${r.campos.map((c, j) => `<div class="campo"><input data-c="${j}" data-f="nombre" value="${esc(c.nombre)}" placeholder="nombre"><input data-c="${j}" data-f="selector" value="${esc(c.selector)}" placeholder="dónde (selector o @atajo)"><select data-c="${j}" data-f="tipo">${TIPOS.map(([v, n]) => `<option value="${v}" ${(c.tipo || 'texto') === v ? 'selected' : ''}>${n}</option>`).join('')}</select><button data-xc="${j}">✕</button></div>`).join('')}</div>
    <button data-add="c">+ campo</button>
    <label>Texto final</label><textarea data-k="plantilla">${esc(r.plantilla)}</textarea>
    <label>Mandar a (opcional)</label><input data-k="destino" value="${esc(r.destino)}" placeholder="https://…{texto}">
    <label>Completar en el destino (opcional)</label>
    <div class="comps">${(r.completar || []).map((p, j) => `<div class="comp"><input data-p="${j}" data-f="selector" value="${esc(p.selector)}" placeholder="selector del casillero"><input data-p="${j}" data-f="valor" value="${esc(p.valor)}" placeholder="qué escribir, ej: {texto}"><button data-xp="${j}">✕</button></div>`).join('')}</div>
    <button data-add="p">+ casillero</button>
    <div class="acc"><button data-del style="color:var(--bad)">Borrar receta</button></div>`;
  d.oninput = d.onchange = (e) => {
    const t = e.target;
    if (t.dataset.k) r[t.dataset.k] = t.value;
    if (t.dataset.c) r.campos[t.dataset.c][t.dataset.f] = t.value;
    if (t.dataset.p) r.completar[t.dataset.p][t.dataset.f] = t.value;
    guardar(false);
  };
  d.onclick = (e) => {
    const t = e.target;
    if (t.dataset.add === 'c') r.campos.push({ nombre: 'campo' + (r.campos.length + 1), selector: '', tipo: 'texto' });
    else if (t.dataset.add === 'p') (r.completar = r.completar || []).push({ selector: '', valor: '{texto}' });
    else if (t.dataset.xc) r.campos.splice(+t.dataset.xc, 1);
    else if (t.dataset.xp) r.completar.splice(+t.dataset.xp, 1);
    else if ('del' in t.dataset) { if (!confirm(`¿Borrar "${r.nombre}"?`)) return; recetas.splice(i, 1); }
    else return;
    guardar(true);
  };
  return d;
}

function pintar() { $('recetas').innerHTML = ''; recetas.forEach((r, i) => $('recetas').appendChild(tarjeta(r, i))); }
async function guardar(repintar) { await chrome.storage.local.set({ recetas }); if (repintar) pintar(); }

$('nueva').onclick = () => { recetas.unshift({ id: 'r' + Date.now(), nombre: 'Nueva receta', icono: '⭐', sitio: '', campos: [{ nombre: 'titulo', selector: '@titulo' }, { nombre: 'url', selector: '@url' }], plantilla: '{titulo}\n{url}', destino: '' }); guardar(true); };
$('restaurar').onclick = () => { if (confirm('Esto vuelve a agregar las recetas de fábrica (las tuyas no se borran).')) { const ids = recetas.map(r => r.id); recetas.push(...DE_FABRICA.filter(r => !ids.includes(r.id))); guardar(true); } };
$('exportar').onclick = () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(recetas, null, 2)], { type: 'application/json' })); a.download = 'mis-recetas.json'; a.click(); };
$('importar').onclick = () => $('file').click();
$('file').onchange = async (e) => { try { const r = JSON.parse(await e.target.files[0].text()); if (!Array.isArray(r)) throw 0; recetas.push(...r.map(x => ({ ...x, id: 'r' + Math.random().toString(36).slice(2) }))); guardar(true); } catch { alert('Ese archivo no tiene recetas válidas.'); } };

chrome.storage.local.get({ recetas: DE_FABRICA }).then(s => { recetas = s.recetas; pintar(); });
