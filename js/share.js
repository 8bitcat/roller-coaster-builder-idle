// Delning: inbjudan med kompiskoden i texten och appens RIKTIGA App Store-länk (flerspel8.dela, aldrig en egen webbsida).
import { T } from './sprak.js';
import { APP_STORE_ID } from './config.js';

export async function shareInvite(code) {
  const msg = T(['Run a car wash with me in Roller Coaster Builder! Add my friend code {0} and let\'s see who washes the most cars this week.', 'Driv en biltvätt med mig i Roller Coaster Builder! Lägg till min kompiskod {0}, så ser vi vem som tvättar flest bilar den här veckan.'], code);
  try { const r = await window.flerspel8.dela({ id: APP_STORE_ID, text: msg, titel: 'Roller Coaster Builder' }); return r !== 'avbruten'; } catch { return false; }
}
