export interface SquadPlayer {
  firstName: string;
  lastName: string;
  number: string;
  position: string;
  age: number;
  preferredFoot: string;
  nationality: string;
  photoUrl: string;
  appearances: number;
  goals: number;
  assists: number;
  cleanSheets?: number;
  rating: number;
  stats: { pace: number; dribbling: number; shooting: number };
}

export type SquadBenchmarkKey = 'ALL' | 'GOALS_10' | 'ASSISTS_5' | 'GA_15' | 'PACE_90' | 'CLEAN_SHEETS_5';

export interface SquadBenchmarkDef {
  key: SquadBenchmarkKey;
  label: string;
  shortLabel: string;
  check: (p: SquadPlayer) => boolean;
}

export const SQUAD_BENCHMARKS: SquadBenchmarkDef[] = [
  { key: 'ALL', label: 'All Players', shortLabel: 'All', check: () => true },
  { key: 'GOALS_10', label: '10+ Goals', shortLabel: '10+ Goals', check: (p) => p.goals >= 10 },
  { key: 'ASSISTS_5', label: '5+ Assists', shortLabel: '5+ Assists', check: (p) => p.assists >= 5 },
  { key: 'GA_15', label: '15+ G+A', shortLabel: '15+ G+A', check: (p) => p.goals + p.assists >= 15 },
  { key: 'PACE_90', label: '90+ Pace', shortLabel: '90+ Pace', check: (p) => p.stats.pace >= 90 },
  { key: 'CLEAN_SHEETS_5', label: '5+ Clean Sheets', shortLabel: '5+ CS', check: (p) => (p.cleanSheets || 0) >= 5 }
];

export function doesPlayerMeetBenchmark(p: SquadPlayer, key: SquadBenchmarkKey): boolean {
  const def = SQUAD_BENCHMARKS.find((b) => b.key === key);
  return def ? def.check(p) : true;
}

export interface CartStoreItem {
  name: string;
  details: string;
  price: string;
}

export const SIMOLAT_SQUAD: SquadPlayer[] = [
  { firstName: "Tunde", lastName: "Ogunleye", number: "09", position: "Center Forward (ST)", age: 19, preferredFoot: "Right", nationality: "Nigeria", photoUrl: "/players/striker.webp", appearances: 21, goals: 16, assists: 5, rating: 8.9, stats: { pace: 92, dribbling: 88, shooting: 94 } },
  { firstName: "Ibrahim", lastName: "Diallo", number: "10", position: "Attacking Midfielder (CAM)", age: 18, preferredFoot: "Left", nationality: "Senegal", photoUrl: "/players/midfielder.webp", appearances: 20, goals: 8, assists: 12, rating: 8.8, stats: { pace: 87, dribbling: 95, shooting: 86 } },
  { firstName: "Chinedu", lastName: "Okafor", number: "11", position: "Left Winger (LW)", age: 19, preferredFoot: "Right", nationality: "Nigeria", photoUrl: "/players/winger.webp", appearances: 21, goals: 11, assists: 7, rating: 8.6, stats: { pace: 96, dribbling: 91, shooting: 84 } },
  { firstName: "Koffi", lastName: "Mensah", number: "04", position: "Center Back (CB)", age: 20, preferredFoot: "Right", nationality: "Ghana", photoUrl: "/players/defender.webp", appearances: 20, goals: 3, assists: 2, rating: 8.4, stats: { pace: 81, dribbling: 74, shooting: 70 } },
  { firstName: "Sadiq", lastName: "Bello", number: "01", position: "Goalkeeper (GK)", age: 20, preferredFoot: "Right", nationality: "Nigeria", photoUrl: "/players/goalkeeper.webp", appearances: 20, goals: 0, assists: 1, cleanSheets: 11, rating: 8.5, stats: { pace: 76, dribbling: 68, shooting: 72 } },
  { firstName: "Adebayo", lastName: "Balogun", number: "07", position: "Right Winger (RW)", age: 18, preferredFoot: "Left", nationality: "Nigeria", photoUrl: "/players/winger.webp", appearances: 19, goals: 10, assists: 8, rating: 8.7, stats: { pace: 94, dribbling: 92, shooting: 85 } },
  { firstName: "Moussa", lastName: "Konaté", number: "08", position: "Central Midfielder (CM)", age: 19, preferredFoot: "Right", nationality: "Ivory Coast", photoUrl: "/players/midfielder.webp", appearances: 20, goals: 4, assists: 9, rating: 8.3, stats: { pace: 85, dribbling: 89, shooting: 83 } },
  { firstName: "Yusuf", lastName: "Danladi", number: "05", position: "Center Back (CB)", age: 21, preferredFoot: "Left", nationality: "Nigeria", photoUrl: "/players/defender.webp", appearances: 19, goals: 2, assists: 1, rating: 8.2, stats: { pace: 83, dribbling: 76, shooting: 69 } },
  { firstName: "Kévin", lastName: "Traoré", number: "06", position: "Defensive Midfielder (CDM)", age: 19, preferredFoot: "Right", nationality: "Mali", photoUrl: "/players/midfielder.webp", appearances: 20, goals: 2, assists: 4, rating: 8.1, stats: { pace: 82, dribbling: 84, shooting: 78 } },
  { firstName: "Samuel", lastName: "Adekunle", number: "19", position: "Second Striker (SS)", age: 17, preferredFoot: "Right", nationality: "Nigeria", photoUrl: "/players/striker.webp", appearances: 18, goals: 12, assists: 4, rating: 8.5, stats: { pace: 91, dribbling: 90, shooting: 89 } },
  { firstName: "Emeka", lastName: "Nwosu", number: "02", position: "Right Back (RB)", age: 19, preferredFoot: "Right", nationality: "Nigeria", photoUrl: "/players/defender.webp", appearances: 20, goals: 1, assists: 6, rating: 8.1, stats: { pace: 89, dribbling: 82, shooting: 74 } },
  { firstName: "Babatunde", lastName: "Lawal", number: "03", position: "Left Back (LB)", age: 18, preferredFoot: "Left", nationality: "Nigeria", photoUrl: "/players/defender.webp", appearances: 19, goals: 2, assists: 5, rating: 8.0, stats: { pace: 90, dribbling: 84, shooting: 73 } },
  { firstName: "Seydou", lastName: "Camara", number: "12", position: "Goalkeeper (GK)", age: 18, preferredFoot: "Right", nationality: "Guinea", photoUrl: "/players/goalkeeper.webp", appearances: 8, goals: 0, assists: 0, cleanSheets: 5, rating: 7.8, stats: { pace: 74, dribbling: 65, shooting: 68 } },
  { firstName: "Taiwo", lastName: "Ajayi", number: "13", position: "Left Back (LB)", age: 19, preferredFoot: "Left", nationality: "Nigeria", photoUrl: "/players/defender.webp", appearances: 14, goals: 1, assists: 3, rating: 7.7, stats: { pace: 88, dribbling: 81, shooting: 71 } },
  { firstName: "Abdoulaye", lastName: "Touré", number: "14", position: "Central Midfielder (CM)", age: 20, preferredFoot: "Right", nationality: "Ivory Coast", photoUrl: "/players/midfielder.webp", appearances: 18, goals: 3, assists: 5, rating: 7.9, stats: { pace: 84, dribbling: 88, shooting: 82 } },
  { firstName: "Chukwudi", lastName: "Eze", number: "15", position: "Center Back (CB)", age: 19, preferredFoot: "Right", nationality: "Nigeria", photoUrl: "/players/defender.webp", appearances: 13, goals: 1, assists: 1, rating: 7.6, stats: { pace: 80, dribbling: 73, shooting: 67 } },
  { firstName: "Oluwaseun", lastName: "Martins", number: "16", position: "Defensive Midfielder (CDM)", age: 18, preferredFoot: "Right", nationality: "Nigeria", photoUrl: "/players/midfielder.webp", appearances: 16, goals: 2, assists: 3, rating: 7.8, stats: { pace: 83, dribbling: 85, shooting: 79 } },
  { firstName: "Ismaël", lastName: "Ouattara", number: "17", position: "Right Winger (RW)", age: 18, preferredFoot: "Left", nationality: "Burkina Faso", photoUrl: "/players/winger.webp", appearances: 19, goals: 7, assists: 6, rating: 8.2, stats: { pace: 95, dribbling: 89, shooting: 82 } },
  { firstName: "Victor", lastName: "Akpoborie", number: "18", position: "Center Forward (ST)", age: 20, preferredFoot: "Right", nationality: "Nigeria", photoUrl: "/players/striker.webp", appearances: 17, goals: 11, assists: 3, rating: 8.4, stats: { pace: 89, dribbling: 85, shooting: 92 } },
  { firstName: "Femi", lastName: "Adesanya", number: "20", position: "Attacking Midfielder (CAM)", age: 17, preferredFoot: "Left", nationality: "Nigeria", photoUrl: "/players/midfielder.webp", appearances: 18, goals: 5, assists: 8, rating: 8.3, stats: { pace: 86, dribbling: 93, shooting: 84 } },
  { firstName: "Emmanuel", lastName: "Boateng", number: "21", position: "Right Back (RB)", age: 20, preferredFoot: "Right", nationality: "Ghana", photoUrl: "/players/defender.webp", appearances: 12, goals: 0, assists: 3, rating: 7.6, stats: { pace: 87, dribbling: 80, shooting: 72 } },
  { firstName: "Kehinde", lastName: "Bakare", number: "22", position: "Left Winger (LW)", age: 18, preferredFoot: "Right", nationality: "Nigeria", photoUrl: "/players/winger.webp", appearances: 17, goals: 6, assists: 5, rating: 8.0, stats: { pace: 93, dribbling: 90, shooting: 83 } },
  { firstName: "Damilola", lastName: "Salami", number: "23", position: "Goalkeeper (GK)", age: 19, preferredFoot: "Left", nationality: "Nigeria", photoUrl: "/players/goalkeeper.webp", appearances: 4, goals: 0, assists: 0, cleanSheets: 2, rating: 7.6, stats: { pace: 75, dribbling: 67, shooting: 70 } }
];

export function getSquadPosGroup(p: SquadPlayer | null | undefined): 'GK' | 'DEF' | 'MID' | 'FWD' {
  const pos = String((p && p.position) || '');
  if (/\(GK\)/i.test(pos)) return 'GK';
  if (/\((CB|RB|LB|WB|RWB|LWB)\)/i.test(pos)) return 'DEF';
  if (/\((CDM|CM|CAM|LM|RM)\)/i.test(pos)) return 'MID';
  return 'FWD';
}

export const cartItemsStore: CartStoreItem[] = [
  { name: 'Official 2026/27 Home Kit', details: 'Custom: MARTINGS #14 (Size L)', price: '€85.00' }
];

let _cartCount = 1;
export function getCartCount(): number {
  return _cartCount;
}
export async function parseJsonResponse<T = any>(response: Response): Promise<T> {
  const contentType = (response.headers.get('content-type') || '').toLowerCase();
  const isJson = contentType.includes('application/json');

  if (!response.ok || !isJson) {
    const rawText = await response.text();
    const looksLikeHtml = /^\s*<!doctype|^\s*<html/i.test(rawText) || contentType.includes('text/html');
    const preview = rawText.trim().slice(0, 600);

    if (!isJson) {
      throw new Error(
        `Expected JSON response from ${response.url || 'server'} (HTTP ${response.status}), but received ${
          looksLikeHtml ? 'HTML' : contentType || 'non-JSON content'
        }. Raw response: ${preview || '(empty response body)'}`
      );
    }

    let structuredError = '';
    try {
      const parsed = JSON.parse(rawText);
      if (parsed && typeof parsed.error === 'string' && parsed.error.trim()) {
        structuredError = parsed.error.trim();
      } else if (parsed && typeof parsed.message === 'string' && parsed.message.trim()) {
        structuredError = parsed.message.trim();
      }
    } catch {
      /* ignore parse failure on error payload */
    }

    throw new Error(
      structuredError ||
        `Request to ${response.url || 'server'} failed with HTTP ${response.status} ${response.statusText}. Raw response: ${
          preview || '(empty response body)'
        }`
    );
  }

  return (await response.json()) as T;
}

export function incrementCartUI(itemObj: CartStoreItem, priceWhite = true): void {
  cartItemsStore.push(itemObj);
  const cartList = document.getElementById('cartItemsList');
  if (cartList) {
    const itemEl = document.createElement('div');
    itemEl.className = 'cart-item-enter';
    itemEl.style.cssText = 'background:#000;border:1px solid #222;border-radius:8px;padding:12px;display:flex;justify-content:space-between;align-items:center;';
    itemEl.innerHTML = `<div><strong style="color:#fff;font-size:.85rem;display:block;">${itemObj.name}</strong><span style="font-size:.72rem;color:var(--color-green);">${itemObj.details}</span></div><span style="font-family:var(--font-heading);font-size:1.2rem;color:${priceWhite ? '#fff' : '#facc15'};">${itemObj.price}</span>`;
    cartList.appendChild(itemEl);
  }
  _cartCount++;
  const badge = document.getElementById('cartCountBadge');
  const header = document.getElementById('cartCountHeader');
  const sub = document.getElementById('cartSubtotal');
  const headerCartBtn = document.getElementById('headerCartBtn');
  if (badge) badge.textContent = String(_cartCount);
  if (header) header.textContent = String(_cartCount);
  if (sub) sub.textContent = '€' + (_cartCount * 85) + '.00';
  if (headerCartBtn) headerCartBtn.setAttribute('aria-label', `Shopping Cart, ${_cartCount} ${_cartCount === 1 ? 'item' : 'items'}`);
}

const loadedAssets = new Map<string, Promise<void>>();

export function loadScriptOnce(src: string): Promise<void> {
  if (loadedAssets.has(src)) return loadedAssets.get(src)!;
  const p = new Promise<void>((resolve, reject) => {
    const s = document.createElement('script');
    s.src = src;
    s.async = true;
    s.onload = () => resolve();
    s.onerror = () => {
      loadedAssets.delete(src);
      s.remove();
      reject(new Error('Failed to load ' + src));
    };
    document.head.appendChild(s);
  });
  loadedAssets.set(src, p);
  return p;
}

export function loadStyleOnce(href: string): Promise<void> {
  if (loadedAssets.has(href)) return loadedAssets.get(href)!;
  const p = new Promise<void>((resolve, reject) => {
    const l = document.createElement('link');
    l.rel = 'stylesheet';
    l.href = href;
    l.onload = () => resolve();
    l.onerror = () => reject(new Error('Failed to load ' + href));
    document.head.appendChild(l);
  });
  loadedAssets.set(href, p);
  return p;
}

export function yieldToMain(): Promise<void> {
  const sched = (window as unknown as { scheduler?: { yield?: () => Promise<void> } }).scheduler;
  if (sched && typeof sched.yield === 'function') {
    return sched.yield();
  }
  return new Promise((resolve) => setTimeout(resolve, 0));
}

export function showClubToast(message: string): void {
  let container = document.getElementById('clubToastContainer');
  if (!container) {
    container = document.createElement('div');
    container.id = 'clubToastContainer';
    container.className = 'club-toast-container';
    document.body.appendChild(container);
  }
  const toast = document.createElement('div');
  toast.className = 'club-toast';
  toast.innerHTML = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--color-green)" stroke-width="2.5"><polyline points="20 6 9 17 4 12"></polyline></svg><span>${message}</span>`;
  container.appendChild(toast);
  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transform = 'translateY(10px)';
    toast.style.transition = 'opacity 0.3s ease, transform 0.3s ease';
    setTimeout(() => toast.remove(), 350);
  }, 4000);
}

export function fallbackCopyToClipboard(text: string): boolean {
  const ta = document.createElement('textarea');
  ta.value = text;
  ta.setAttribute('readonly', '');
  ta.style.cssText = 'position:fixed;left:-9999px;top:0;';
  document.body.appendChild(ta);
  ta.select();
  let copied = false;
  try {
    copied = document.execCommand('copy');
  } catch {
    copied = false;
  }
  document.body.removeChild(ta);
  return copied;
}

export function copyTextWithFallback(text: string, successMsg: string): void {
  const done = () => showClubToast(successMsg);
  if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
    navigator.clipboard.writeText(text).then(done).catch(() => {
      fallbackCopyToClipboard(text);
      done();
    });
  } else {
    fallbackCopyToClipboard(text);
    done();
  }
}

export function saveRecentUserOrder(orderNum: string): void {
  if (!orderNum) return;
  try {
    const raw = localStorage.getItem('simolatRecentOrders');
    const parsed = raw ? JSON.parse(raw) : [];
    const list = (Array.isArray(parsed) ? parsed : []).filter((x) => x !== orderNum);
    list.unshift(orderNum);
    localStorage.setItem('simolatRecentOrders', JSON.stringify(list.slice(0, 4)));
  } catch {
    /* ignore */
  }
}
