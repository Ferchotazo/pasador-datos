// Recetas que vienen de fábrica
const DE_FABRICA = [
  { id: 'x', nombre: 'Compartir en X (Twitter)', icono: '𝕏', sitio: '', campos: [{ nombre: 'titulo', selector: '@titulo' }, { nombre: 'url', selector: '@url' }, { nombre: 'seleccion', selector: '@seleccion' }], plantilla: '{seleccion}\n\n{titulo} {url}', destino: 'https://x.com/intent/post?text={texto}' },
  { id: 'wa', nombre: 'Mandar por WhatsApp', icono: '💬', sitio: '', campos: [{ nombre: 'titulo', selector: '@titulo' }, { nombre: 'url', selector: '@url' }, { nombre: 'seleccion', selector: '@seleccion' }], plantilla: '{titulo}\n{seleccion}\n{url}', destino: 'https://wa.me/?text={texto}' },
  { id: 'links', nombre: 'Copiar todos los links', icono: '🔗', sitio: '', campos: [{ nombre: 'links', selector: 'a[href]', tipo: 'links' }], plantilla: '{links}', destino: '' },
  { id: 'tabla', nombre: 'Copiar la tabla para Excel', icono: '📊', sitio: '', campos: [{ nombre: 'tabla', selector: '@tabla' }], plantilla: '{tabla}', destino: '' },
  { id: 'ml', nombre: 'Producto de MercadoLibre → WhatsApp', icono: '🛒', sitio: 'mercadolibre', campos: [{ nombre: 'producto', selector: 'h1' }, { nombre: 'precio', selector: '.ui-pdp-price__second-line .andes-money-amount__fraction' }, { nombre: 'url', selector: '@url' }], plantilla: 'Mirá esto: {producto} a ${precio}\n{url}', destino: 'https://wa.me/?text={texto}' }
];

// Corre adentro de la página: saca los datos según los campos
function extraer(campos) {
  const out = {};
  for (const c of campos) {
    const s = c.selector.trim();
    if (s === '@titulo') out[c.nombre] = document.title;
    else if (s === '@url') out[c.nombre] = location.href;
    else if (s === '@seleccion') out[c.nombre] = String(getSelection()).trim();
    else if (s.startsWith('@meta:')) out[c.nombre] = document.querySelector(`meta[name="${s.slice(6)}"], meta[property="${s.slice(6)}"]`)?.content || '';
    else if (s === '@tabla') {
      const t = document.querySelector('table');
      out[c.nombre] = t ? [...t.rows].map(r => [...r.cells].map(x => x.innerText.replace(/\s+/g, ' ').trim()).join('\t')).join('\n') : '';
    } else {
      let els = []; try { els = [...document.querySelectorAll(s)]; } catch {}
      const tipo = c.tipo || 'texto';
      const val = (e) => tipo === 'link' || tipo === 'links' ? e.href : tipo === 'imagen' ? (e.currentSrc || e.src) : (e.value ?? e.innerText ?? '').trim();
      if (tipo === 'lista' || tipo === 'links') out[c.nombre] = [...new Set(els.map(val).filter(Boolean))].join('\n');
      else out[c.nombre] = els[0] ? val(els[0]) : '';
    }
  }
  return out;
}

// Corre adentro de la página: completa campos (inputs, textareas o editores)
function completar(pares) {
  let n = 0;
  for (const { selector, valor } of pares) {
    let el; try { el = document.querySelector(selector); } catch {}
    if (!el) continue;
    el.focus();
    if (el.isContentEditable) { document.execCommand('selectAll'); document.execCommand('insertText', false, valor); }
    else {
      const proto = el instanceof HTMLTextAreaElement ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
      Object.getOwnPropertyDescriptor(proto, 'value').set.call(el, valor);
      el.dispatchEvent(new Event('input', { bubbles: true })); el.dispatchEvent(new Event('change', { bubbles: true }));
    }
    n++;
  }
  return n;
}

function armar(plantilla, datos) {
  return (plantilla || Object.keys(datos).map(k => `{${k}}`).join('\n'))
    .replace(/\{(\w+)\}/g, (_, k) => datos[k] ?? '')
    .replace(/\n{3,}/g, '\n\n').trim();
}
