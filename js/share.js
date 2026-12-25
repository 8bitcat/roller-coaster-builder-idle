// Delning: inbjudan med kompiskoden i texten och appens RIKTIGA App Store-länk (flerspel8.dela, aldrig en egen webbsida).
import { T } from './sprak.js';
import { APP_STORE_ID } from './config.js';

// Bilden ur fotoläget. Delningsrutan får bilden som fil; kan webbvyn inte dela filer visas den i stället, så att man
// kan hålla fingret på den och spara. Svarar 'delad', 'avbruten' eller 'visad'.
export async function delaBild(duk) {
  const url = duk.toDataURL('image/png'), bin = atob(url.split(',')[1]), b = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) b[i] = bin.charCodeAt(i);
  const text = `${T(['My park in Roller Coaster Builder', 'Min park i Roller Coaster Builder'])} https://apps.apple.com/app/id${APP_STORE_ID}`;
  try {
    const fil = new File([b], 'park.png', { type: 'image/png' });
    if (navigator.canShare && navigator.canShare({ files: [fil] })) { await navigator.share({ files: [fil], text }); return 'delad'; }
  } catch (e) { if (/abort|cancel/i.test(String(e && (e.name || e.message)))) return 'avbruten'; }
  const d = document.createElement('div');
  d.id = 'foto';
  d.style.cssText = 'position:fixed;inset:0;z-index:50;background:#2a1c1ef2;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;padding:max(16px,env(safe-area-inset-top)) 16px max(16px,env(safe-area-inset-bottom));font:600 16px system-ui;color:#fff8ec;text-align:center';
  const i = new Image(); i.src = url; i.style.cssText = 'max-width:100%;max-height:72%;image-rendering:pixelated;border:4px solid #fff8ec;-webkit-touch-callout:default;-webkit-user-select:auto;user-select:auto;pointer-events:auto';
  const p = document.createElement('div'); p.textContent = T(['Press and hold the picture to save or share it.', 'Håll fingret på bilden för att spara eller dela den.']);
  const k = document.createElement('button'); k.textContent = T(['Close', 'Stäng']); k.style.cssText = 'min-height:48px;min-width:140px;border:2px solid #2a1c1e;border-radius:8px;background:#86c04a;color:#2a1c1e;font:700 17px system-ui';
  k.onclick = () => d.remove();
  for (const h of ['pointerdown', 'pointerup', 'pointermove', 'touchstart', 'touchmove', 'touchend', 'mousedown', 'mouseup']) d.addEventListener(h, (e) => e.stopPropagation());
  d.append(i, p, k); document.body.append(d);
  return 'visad';
}

export async function shareInvite(code) {
  const msg = T(['Build a theme park with me in Roller Coaster Builder! Add my friend code {0} and let\'s see whose park gives the most rides this week.', 'Bygg en nöjespark med mig i Roller Coaster Builder! Lägg till min kompiskod {0}, så ser vi vems park ger flest turer den här veckan.'], code);
  try { const r = await window.flerspel8.dela({ id: APP_STORE_ID, text: msg, titel: 'Roller Coaster Builder' }); return r !== 'avbruten'; } catch { return false; }
}
