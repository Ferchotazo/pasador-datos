(() => {
  if (window.__pasadorElegir) return; window.__pasadorElegir = true;
  const campos = [];
  const host = document.createElement('div');
  host.style.cssText = 'all:initial;position:fixed;z-index:2147483647;right:16px;bottom:16px;';
  const sh = host.attachShadow({ mode: 'open' });
  sh.innerHTML = `<style>
    .p { width: 300px; background:#17181f; color:#e9e9f0; font:13px system-ui; border-radius:12px; padding:12px; box-shadow:0 8px 30px rgba(0,0,0,.4); }
    b { display:block; margin-bottom:6px; } .m { color:#9799a8; font-size:12px; }
    .c { display:flex; gap:6px; margin:6px 0; align-items:center; }
    input { background:#11121a; color:#fff; border:1px solid #2f3240; border-radius:6px; padding:5px; font:inherit; width:100%; box-sizing:border-box; }
    .v { color:#9799a8; font-size:11px; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; max-width:110px; }
    button { background:#2c2f3a; color:#fff; border:none; border-radius:7px; padding:6px 10px; cursor:pointer; font:inherit; }
    .g { background:#7a5af0; } .row { display:flex; gap:6px; justify-content:flex-end; margin-top:8px; }
  </style><div class="p"><b>🎯 Nueva receta</b><div class="m">Hacé clic en las partes de la página que querés copiar (un título, un precio, etc.).</div>
  <div id="lista"></div><input id="nombre" placeholder="Nombre de la receta" style="margin-top:8px">
  <div class="row"><button id="cancelar">Cancelar</button><button id="guardar" class="g">Guardar</button></div></div>`;
  document.documentElement.appendChild(host);
  const $ = (s) => sh.querySelector(s);

  function selector(el) {
    if (el.id && document.querySelectorAll('#' + CSS.escape(el.id)).length === 1) return '#' + CSS.escape(el.id);
    const partes = [];
    while (el && el !== document.body && el.nodeType === 1) {
      let p = el.tagName.toLowerCase();
      const cls = [...el.classList].filter(c => !/^(is-|has-|active|hover|focus)/.test(c) && !/\d{3,}/.test(c)).slice(0, 2);
      if (cls.length) p += '.' + cls.map(c => CSS.escape(c)).join('.');
      const hermanos = el.parentElement ? [...el.parentElement.children].filter(x => x.matches(p)) : [];
      if (hermanos.length > 1) p += `:nth-of-type(${[...el.parentElement.children].filter(x => x.tagName === el.tagName).indexOf(el) + 1})`;
      partes.unshift(p);
      const s = partes.join(' > ');
      if (document.querySelectorAll(s).length === 1) return s;
      el = el.parentElement;
    }
    return partes.join(' > ');
  }

  let marcado = null;
  const marcar = (el) => { if (marcado) marcado.style.outline = marcado.__o || ''; marcado = el; if (el) { el.__o = el.style.outline; el.style.outline = '2px solid #7a5af0'; } };
  const mover = (e) => { if (!e.composedPath().includes(host)) marcar(e.target); };
  const clic = (e) => {
    if (e.composedPath().includes(host)) return;
    e.preventDefault(); e.stopPropagation();
    const el = e.target, tipo = el.closest('a') ? 'texto' : el.tagName === 'IMG' ? 'imagen' : 'texto';
    campos.push({ nombre: 'campo' + (campos.length + 1), selector: selector(el), tipo, ejemplo: el.tagName === 'IMG' ? el.src : (el.innerText || '').trim().slice(0, 60) });
    pintar();
  };
  function pintar() {
    $('#lista').innerHTML = campos.map((c, i) => `<div class="c"><input data-i="${i}" value="${c.nombre}"><span class="v" title=""></span><button data-x="${i}">✕</button></div>`).join('');
    $('#lista').querySelectorAll('.v').forEach((v, i) => v.textContent = campos[i].ejemplo);
    $('#lista').querySelectorAll('[data-i]').forEach(inp => inp.oninput = () => campos[inp.dataset.i].nombre = inp.value.replace(/\W/g, '') || 'campo');
    $('#lista').querySelectorAll('[data-x]').forEach(b => b.onclick = () => { campos.splice(b.dataset.x, 1); pintar(); });
  }
  const fin = () => { marcar(null); host.remove(); document.removeEventListener('mouseover', mover, true); document.removeEventListener('click', clic, true); delete window.__pasadorElegir; };
  document.addEventListener('mouseover', mover, true);
  document.addEventListener('click', clic, true);
  $('#cancelar').onclick = fin;
  $('#guardar').onclick = async () => {
    if (!campos.length) return;
    const { recetas = [] } = await chrome.storage.local.get('recetas');
    const campos2 = [...campos.map(({ ejemplo, ...c }) => c), { nombre: 'url', selector: '@url' }];
    recetas.push({ id: 'r' + Date.now(), nombre: $('#nombre').value.trim() || 'Receta de ' + location.hostname, icono: '⭐', sitio: location.hostname, campos: campos2, plantilla: campos2.map(c => `{${c.nombre}}`).join('\n'), destino: '' });
    await chrome.storage.local.set({ recetas });
    $('.p').innerHTML = '<b>✓ Receta guardada</b><div class="m">Ya la tenés en el botón de la extensión. Si querés mandarla a otro sitio, editala desde ⚙.</div>';
    setTimeout(fin, 2500);
  };
})();
