const $ = (id) => document.getElementById(id);
let tab;

async function usar(r) {
  let datos;
  try {
    const [res] = await chrome.scripting.executeScript({ target: { tabId: tab.id }, func: extraer, args: [r.campos] });
    datos = res.result;
  } catch { return mostrar(r, 'No puedo leer esta página (las internas de Chrome están bloqueadas).', false); }
  const texto = armar(r.plantilla, datos);
  const vacios = r.campos.filter(c => !datos[c.nombre] && c.selector !== '@seleccion').map(c => c.nombre);
  if (r.destino) {
    const url = r.destino.replace(/\{(\w+)\}/g, (_, k) => encodeURIComponent(k === 'texto' ? texto : datos[k] ?? ''));
    const pares = (r.completar || []).map(p => ({ selector: p.selector, valor: armar(p.valor, { ...datos, texto }) }));
    await chrome.runtime.sendMessage({ tipo: 'abrirYCompletar', url, pares });
  }
  await navigator.clipboard.writeText(texto).catch(() => {});
  mostrar(r, texto || '(no encontré nada)', !!texto, vacios);
}

function mostrar(r, texto, ok, vacios = []) {
  $('resultado').hidden = false; $('resTit').textContent = r.nombre;
  $('resOk').textContent = ok ? '✓ copiado' : ''; $('resTxt').textContent = texto + (vacios.length ? `\n\n⚠ No encontré: ${vacios.join(', ')}` : '');
}

$('nueva').onclick = async () => { await chrome.scripting.executeScript({ target: { tabId: tab.id }, files: ['elegir.js'] }).catch(() => {}); window.close(); };
$('admin').onclick = () => chrome.runtime.openOptionsPage();

(async () => {
  [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  const { recetas = DE_FABRICA } = await chrome.storage.local.get('recetas');
  const aca = recetas.filter(r => !r.sitio || (tab.url || '').includes(r.sitio));
  $('lista').innerHTML = '';
  for (const r of aca) {
    const b = document.createElement('button'); b.className = 'receta';
    b.innerHTML = `<span class="ic"></span><span><span class="n"></span><small></small></span>`;
    b.querySelector('.ic').textContent = r.icono || '📋'; b.querySelector('.n').textContent = r.nombre;
    b.querySelector('small').textContent = r.destino ? 'Copia y abre ' + new URL(r.destino.replace(/\{\w+\}/g, '')).hostname : 'Copia al portapapeles';
    b.onclick = () => usar(r);
    $('lista').appendChild(b);
  }
})();
