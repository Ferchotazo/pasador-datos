importScripts('motor.js');
chrome.runtime.onInstalled.addListener(async () => {
  const { recetas } = await chrome.storage.local.get('recetas');
  if (!recetas) chrome.storage.local.set({ recetas: DE_FABRICA });
});

// Cuando se abre una pestaña de destino que hay que completar, esperamos que cargue y la llenamos
const pendientes = {};
chrome.runtime.onMessage.addListener((m, _s, r) => {
  if (m.tipo === 'abrirYCompletar') {
    chrome.tabs.create({ url: m.url }).then(t => { pendientes[t.id] = m.pares; r(true); });
    return true;
  }
});
chrome.tabs.onUpdated.addListener(async (id, info) => {
  if (info.status !== 'complete' || !pendientes[id]) return;
  const pares = pendientes[id]; delete pendientes[id];
  for (let i = 0; i < 6; i++) { // algunos sitios tardan en mostrar el formulario
    const [r] = await chrome.scripting.executeScript({ target: { tabId: id }, func: completar, args: [pares] }).catch(() => [{}]);
    if (r?.result) return;
    await new Promise(x => setTimeout(x, 1000));
  }
});
