import {
  SIMOLAT_SQUAD,
  SQUAD_BENCHMARKS,
  doesPlayerMeetBenchmark,
  getSquadPosGroup,
  yieldToMain,
  showClubToast,
  fallbackCopyToClipboard,
  type SquadBenchmarkKey,
  type SquadPlayer
} from './shared';
import * as mediaHandlers from './media';
import * as modalHandlers from './modals';

const PDF_URL = '/js/portal-pdf.min.js';
const EFFECTS_URL = '/js/portal-effects.min.js';

const moduleCache = new Map<string, Promise<any>>();
function loadModule(url: string): Promise<any> {
  let p = moduleCache.get(url);
  if (!p) {
    p = import(/* @vite-ignore */ url);
    moduleCache.set(url, p);
  }
  return p;
}

function registerLazyProxies(url: string, names: string[]): void {
  const w = window as unknown as Record<string, unknown>;
  names.forEach((fnName) => {
    const existing = w[fnName] as (((...args: any[]) => unknown) & { __isInlineStub?: boolean }) | undefined;
    if (typeof existing === 'function' && !existing.__isInlineStub) return;
    w[fnName] = (...args: any[]) => {
      const first = args[0];
      if (first && typeof first.preventDefault === 'function' && first.type === 'submit') {
        first.preventDefault();
      }
      return loadModule(url).then((mod) => {
        const fn = mod[fnName] || (window as unknown as Record<string, any>)[fnName];
        if (typeof fn === 'function') return fn(...args);
        return undefined;
      });
    };
  });
}

registerLazyProxies(PDF_URL, [
  'exportSquadRosterPDF',
  'downloadRegularRegPDF',
  'downloadMatchdayProgramPDF'
]);

registerLazyProxies(EFFECTS_URL, [
  'playAcousticSound',
  'triggerConfetti',
  'initAcademyInlineMap',
  'openFullscreenOfficeMap',
  'initContactVoiceInput'
]);

/* ============================================================================
   NAVIGATION, MOBILE MENU & SCROLL TO TOP
   ============================================================================ */
export function toggleMobileMenu(): void {
  const m = document.getElementById('mobileMenuDrawer');
  const btn = document.getElementById('threeLineNavBtn');
  if (!m) return;
  const isOpen = m.classList.toggle('open');
  m.setAttribute('aria-hidden', isOpen ? 'false' : 'true');
  if (btn) {
    btn.classList.toggle('open', isOpen);
    btn.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
  }
  document.body.style.overflow = isOpen && window.innerWidth <= 860 ? 'hidden' : '';
}

export function closeMobileMenu(): void {
  const m = document.getElementById('mobileMenuDrawer');
  const btn = document.getElementById('threeLineNavBtn');
  if (m) {
    m.classList.remove('open');
    m.setAttribute('aria-hidden', 'true');
  }
  if (btn) {
    btn.classList.remove('open');
    btn.setAttribute('aria-expanded', 'false');
  }
  document.body.style.overflow = '';
}

function syncNavActiveByHref(href: string): void {
  if (!href) return;
  document.querySelectorAll('.nav-links .nav-btn, #mobileMenuDrawer .mobile-nav-list a').forEach((a) => {
    a.classList.toggle('active', a.getAttribute('href') === href);
  });
}

export function setActiveDropdownLink(el: HTMLElement | null): void {
  if (!el) return;
  const href = el.getAttribute('href');
  if (href) syncNavActiveByHref(href);
  else {
    document.querySelectorAll('#mobileMenuDrawer .mobile-nav-list a').forEach((a) => a.classList.remove('active'));
    el.classList.add('active');
  }
}

export function navigateTo(id: string): void {
  closeMobileMenu();
  syncNavActiveByHref('#' + id);
  const el = document.getElementById(id);
  if (el) el.scrollIntoView({ behavior: 'smooth' });
}

export function setActiveNav(el: HTMLElement | null): void {
  if (!el) return;
  const href = el.getAttribute('href');
  if (href) syncNavActiveByHref(href);
  else {
    document.querySelectorAll('.nav-links .nav-btn').forEach((b) => b.classList.remove('active'));
    el.classList.add('active');
  }
}

function initNavigationAndScroll(): void {
  document.addEventListener('click', (e) => {
    const m = document.getElementById('mobileMenuDrawer');
    const btn = document.getElementById('threeLineNavBtn');
    const target = e.target as Node | null;
    if (m && m.classList.contains('open') && target && !m.contains(target) && (!btn || !btn.contains(target))) {
      closeMobileMenu();
    }
  });

  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    closeMobileMenu();
    const w = window as unknown as Record<string, any>;
    const modalPairs: Array<[string, string]> = [
      ['ticketModal', 'closeTicketModal'],
      ['photoLightboxModal', 'closePhotoLightbox'],
      ['tryoutRegistrationModal', 'closeTryoutModal'],
      ['regularRegistrationModal', 'closeRegularRegModal'],
      ['liabilityWaiverModal', 'closeWaiverModal'],
      ['safeguardingPolicyModal', 'closeSafeguardingModal'],
      ['squadDirectoryModal', 'closeSquadDirectoryModal'],
      ['staffCameraModal', 'closeStaffCameraModal'],
      ['jerseySizeGuideModal', 'closeSizeGuideModal'],
      ['orderStatusModal', 'closeOrderStatusModal']
    ];
    modalPairs.forEach(([id, fn]) => {
      const el = document.getElementById(id);
      if (el && el.classList.contains('open') && typeof w[fn] === 'function') w[fn]();
    });
    const cartEl = document.getElementById('cartDrawer');
    if (cartEl && cartEl.classList.contains('open') && typeof w.toggleCartDrawer === 'function') {
      w.toggleCartDrawer();
    }
  });

  const scrollBtn = document.getElementById('scrollToTopBtn');
  if (scrollBtn) {
    let ticking = false;
    const updateScrollBtn = () => {
      ticking = false;
      const scrollY = window.scrollY || document.documentElement.scrollTop || 0;
      scrollBtn.classList.toggle('visible', scrollY > 500);
    };
    window.addEventListener('scroll', () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(updateScrollBtn);
      }
    }, { passive: true });
    updateScrollBtn();
    scrollBtn.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }
}

/* ============================================================================
   LSDFL TABLE, DIRECTORY & VIEW SHARING CONTROLLER
   ============================================================================ */
interface LsdflClub {
  pos: number;
  abbr: string;
  colors: string;
  name: string;
  ground: string;
  lga: string;
  p: number;
  w: number;
  d: number;
  l: number;
  gf: number;
  ga: number;
  gd: number;
  pts: number;
  zone: string;
  badge: string;
  form: string[];
}

const LSDFL_CLUBS: LsdflClub[] = [
  { pos: 1, abbr: 'SF', colors: '#064e3b,#065f46', name: 'Simolat Football Academy', ground: 'St. Simolat Arena, Ikoyi', lga: 'Eti-Osa', p: 9, w: 6, d: 3, l: 0, gf: 12, ga: 4, gd: 8, pts: 21, zone: 'super4', badge: '★ LEADER · SUPER 4', form: ['W', 'W', 'D', 'W', 'D'] },
  { pos: 2, abbr: 'TA', colors: '#065f46,#047857', name: 'Toto Atlanta FA', ground: 'Agege Township Stadium', lga: 'Agege', p: 9, w: 5, d: 1, l: 3, gf: 11, ga: 7, gd: 4, pts: 16, zone: 'super4', badge: '🏆 SUPER 4', form: ['W', 'L', 'W', 'W', 'D'] },
  { pos: 3, abbr: 'SL', colors: '#1e3a8a,#1e40af', name: 'Starlight FA', ground: 'Legacy Pitch, Surulere', lga: 'Surulere', p: 9, w: 4, d: 4, l: 1, gf: 11, ga: 8, gd: 3, pts: 16, zone: 'contender', badge: '🔵 CONTENDER', form: ['D', 'W', 'D', 'W', 'D'] },
  { pos: 4, abbr: 'CE', colors: '#1e40af,#0369a1', name: 'Cityfut Escola', ground: 'Campos Mini Stadium', lga: 'Lagos Island', p: 9, w: 4, d: 2, l: 3, gf: 11, ga: 9, gd: 2, pts: 14, zone: 'contender', badge: '🔵 CONTENDER', form: ['W', 'L', 'W', 'D', 'W'] },
  { pos: 5, abbr: 'DZ', colors: '#5b21b6,#6d28d9', name: 'Dazzle FA', ground: 'Chevron Sports Complex, Lekki', lga: 'Eti-Osa', p: 9, w: 3, d: 4, l: 2, gf: 9, ga: 9, gd: 0, pts: 13, zone: 'mid', badge: 'SAFE', form: ['D', 'D', 'W', 'L', 'W'] },
  { pos: 6, abbr: 'RF', colors: '#134e4a,#115e59', name: 'Reality FA', ground: 'Teslim Balogun Training Pitch', lga: 'Surulere', p: 9, w: 3, d: 2, l: 4, gf: 13, ga: 13, gd: 0, pts: 11, zone: 'mid', badge: 'MID-TABLE', form: ['L', 'W', 'D', 'W', 'L'] },
  { pos: 7, abbr: 'AF', colors: '#78350f,#92400e', name: 'African Future Star', ground: 'Ikorodu Township Pitch', lga: 'Ikorodu', p: 9, w: 3, d: 2, l: 4, gf: 10, ga: 11, gd: -1, pts: 11, zone: 'mid', badge: 'MID-TABLE', form: ['W', 'D', 'L', 'L', 'W'] },
  { pos: 8, abbr: 'PS', colors: '#1e293b,#334155', name: 'Promic Star FC', ground: 'FESTAC 23 Road Pitch', lga: 'Amuwo-Odofin', p: 9, w: 1, d: 5, l: 3, gf: 7, ga: 10, gd: -3, pts: 8, zone: 'mid', badge: 'MID-TABLE', form: ['D', 'L', 'D', 'D', 'W'] },
  { pos: 9, abbr: 'BS', colors: '#7f1d1d,#991b1b', name: 'BFA Bright Star FA', ground: 'Abesan Mini Stadium, Ipaja', lga: 'Alimosho', p: 9, w: 2, d: 1, l: 6, gf: 8, ga: 14, gd: -6, pts: 7, zone: 'rel', badge: '⚠️ REL', form: ['L', 'L', 'W', 'L', 'L'] },
  { pos: 10, abbr: 'UY', colors: '#7f1d1d,#991b1b', name: 'Usefulyouth SA', ground: 'Abalti Barracks Pitch, Ojuelegba', lga: 'Surulere', p: 9, w: 2, d: 0, l: 7, gf: 6, ga: 13, gd: -7, pts: 6, zone: 'rel', badge: '⚠️ REL', form: ['L', 'W', 'L', 'L', 'L'] }
];

const winAny = window as unknown as {
  currentLsdflTab: string;
  lsdflState: { zone: string; query: string; sortBy: string; sortDir: string };
  _lsdflShareTimer?: number;
  translateLsdflString?: (s: string) => string;
};
winAny.currentLsdflTab = 'table';
winAny.lsdflState = { zone: 'all', query: '', sortBy: 'pos', sortDir: 'asc' };

const LSDFL_SEARCH_ALLOWED_CHAR_RE = /^[a-zA-Z0-9\s.\-,]$/;
const LSDFL_SEARCH_INVALID_CHARS_RE = /[^a-zA-Z0-9\s.\-,]/g;
const LSDFL_SEARCH_MAX_LEN = 60;
let lsdflValidationTimer: number | null = null;

function escapeLsdflHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function showLsdflSearchValidation(message: string | null): void {
  const msgEl = document.getElementById('lsdflSearchValidationMsg');
  const inp = document.getElementById('lsdflClubSearchInput') as HTMLInputElement | null;
  if (lsdflValidationTimer !== null) {
    window.clearTimeout(lsdflValidationTimer);
    lsdflValidationTimer = null;
  }
  if (message) {
    if (msgEl) {
      msgEl.textContent = message;
      msgEl.style.display = 'block';
    }
    if (inp) {
      inp.setAttribute('aria-invalid', 'true');
      inp.style.borderColor = '#dc2626';
      inp.style.boxShadow = '0 0 0 3px rgba(220, 38, 38, 0.14)';
    }
    lsdflValidationTimer = window.setTimeout(() => {
      showLsdflSearchValidation(null);
    }, 3500);
  } else {
    if (msgEl) {
      msgEl.textContent = '';
      msgEl.style.display = 'none';
    }
    if (inp) {
      inp.setAttribute('aria-invalid', 'false');
      inp.style.borderColor = '#475569';
      inp.style.boxShadow = 'none';
    }
  }
}

function buildLsdflNoResultsRow(colspan: number, query: string, zone: string): string {
  const safeQuery = escapeLsdflHtml(query);
  const zoneLabels: Record<string, string> = {
    super4: 'Super 4 (1–2)',
    contender: 'Contenders (3–4)',
    mid: 'Mid-Table (5–8)',
    rel: 'Relegation (9–10)'
  };
  const zoneNote = zone !== 'all' && zoneLabels[zone] ? ` in <strong>${zoneLabels[zone]}</strong>` : '';
  const detailText = safeQuery
    ? `${lsdflT('No clubs, home grounds, or LGAs match')} "<strong>${safeQuery}</strong>"${zoneNote}.`
    : `${lsdflT('No clubs match the selected league filter')}${zoneNote}.`;
  return `<tr class="lsdfl-no-results-row" role="status" aria-live="polite">
    <td colspan="${colspan}" style="padding: 32px 18px; text-align: center; background: #f8fafc; border-top: 1px solid #e2e8f0; border-bottom: 1px solid #e2e8f0;">
      <div style="display: inline-flex; flex-direction: column; align-items: center; gap: 8px; max-width: 460px;">
        <div style="font-size: 1.35rem; line-height: 1;" aria-hidden="true">🔍</div>
        <div style="font-size: 0.95rem; font-weight: 900; color: #0f172a;">${lsdflT('No Matching Clubs Found')}</div>
        <div style="font-size: 0.82rem; font-weight: 600; color: #475569; line-height: 1.5;">${detailText}</div>
        <button type="button" onclick="resetLsdflControls()" style="margin-top: 4px; padding: 7px 14px; border-radius: 8px; background: #065f46; color: #ffffff; border: 1.5px solid #022c22; font-size: 0.75rem; font-weight: 900; cursor: pointer;">
          ${lsdflT('Reset Search & View All 10 Clubs')}
        </button>
      </div>
    </td>
  </tr>`;
}

function initLsdflSearchValidation(): void {
  const inp = document.getElementById('lsdflClubSearchInput') as HTMLInputElement | null;
  if (!inp || inp.dataset.validationInit === '1') return;
  inp.dataset.validationInit = '1';

  inp.addEventListener('beforeinput', (e: InputEvent) => {
    const data = e.data;
    if (!data) return;
    if (LSDFL_SEARCH_INVALID_CHARS_RE.test(data)) {
      LSDFL_SEARCH_INVALID_CHARS_RE.lastIndex = 0;
      if (data.length === 1) {
        e.preventDefault();
      }
      showLsdflSearchValidation('Invalid character blocked — use letters, numbers, spaces, hyphens (-), periods (.), or commas (,) only.');
    }
  });

  inp.addEventListener('keydown', (e: KeyboardEvent) => {
    if (e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey && !LSDFL_SEARCH_ALLOWED_CHAR_RE.test(e.key)) {
      e.preventDefault();
      showLsdflSearchValidation('Invalid character blocked — use letters, numbers, spaces, hyphens (-), periods (.), or commas (,) only.');
    }
  });
}

function lsdflT(str: string): string {
  return typeof winAny.translateLsdflString === 'function' ? winAny.translateLsdflString(str) : str;
}

export function renderLsdflTable(animateRows = false): void {
  const tbody = document.getElementById('lsdflTableBody');
  if (!tbody) return;
  const panel = document.getElementById('lsdflPanelTable');
  const st = winAny.lsdflState;

  const rows = LSDFL_CLUBS.filter((c) => {
    if (st.zone !== 'all' && c.zone !== st.zone) return false;
    if (st.query) {
      const q = st.query.toLowerCase();
      if (!c.name.toLowerCase().includes(q) && !c.lga.toLowerCase().includes(q) && !c.ground.toLowerCase().includes(q)) return false;
    }
    return true;
  });

  rows.sort((a, b) => {
    const key = st.sortBy as keyof LsdflClub;
    const dir = st.sortDir === 'asc' ? 1 : -1;
    if (key === 'name') return a.name.localeCompare(b.name) * dir;
    return (((a[key] as number) - (b[key] as number)) * dir) || (a.pos - b.pos);
  });

  if (animateRows && panel) panel.classList.add('lsdfl-panel-entering');

  if (!rows.length) {
    tbody.innerHTML = buildLsdflNoResultsRow(11, st.query, st.zone);
  } else {
    tbody.innerHTML = rows.map((c) => {
      const rowCls = c.zone === 'super4' ? 'lsdfl-row-super4' : c.zone === 'contender' ? 'lsdfl-row-contender' : c.zone === 'rel' ? 'lsdfl-row-rel' : 'lsdfl-row-mid';
      const posStyle = c.zone === 'super4' ? 'background:#065f46;color:#ffffff;' : c.zone === 'contender' ? 'background:#1e40af;color:#ffffff;' : c.zone === 'rel' ? 'background:#991b1b;color:#ffffff;' : 'background:#e2e8f0;color:#0f172a;border:1px solid #64748b;';
      const badgeStyle = c.zone === 'super4' ? 'background:#065f46;color:#ffffff;' : c.zone === 'contender' ? 'background:#1e40af;color:#ffffff;' : c.zone === 'rel' ? 'background:#991b1b;color:#ffffff;' : 'background:#334155;color:#ffffff;';
      const gdSign = c.gd > 0 ? `+${c.gd}` : `${c.gd}`;
      const gdColor = c.gd > 0 ? 'background:#ecfdf5;color:#064e3b;border:1px solid #047857;' : c.gd < 0 ? 'background:#fef2f2;color:#991b1b;border:1px solid #b91c1c;' : 'background:#f1f5f9;color:#0f172a;border:1px solid #64748b;';
      const ptsColor = c.zone === 'super4' ? 'background:#065f46;color:#ffffff;' : c.zone === 'contender' ? 'background:#1e40af;color:#ffffff;' : c.zone === 'rel' ? 'background:#991b1b;color:#ffffff;' : 'background:#0f172a;color:#fef08a;';
      const pct = Math.max(8, Math.round((c.pts / 27) * 100));
      const barColor = c.zone === 'super4' ? '#065f46' : c.zone === 'contender' ? '#1e40af' : c.zone === 'rel' ? '#991b1b' : '#334155';
      const [c1, c2] = c.colors.split(',');
      const formHtml = c.form.map((f) => {
        const bg = f === 'W' ? '#065f46' : f === 'D' ? '#92400e' : '#991b1b';
        return `<span class="lsdfl-form-pip" style="background:${bg};color:#ffffff;" title="${f === 'W' ? lsdflT('Win') : f === 'D' ? lsdflT('Draw') : lsdflT('Loss')}">${f}</span>`;
      }).join('');
      const translatedBadge = lsdflT(c.badge);
      return `<tr class="${rowCls}">
        <td style="padding:10px 12px;"><span class="lsdfl-pos-badge" style="${posStyle}">${c.pos}</span></td>
        <td style="padding:10px 12px;">
          <div class="lsdfl-club-cell">
            <span class="lsdfl-club-crest" style="background:linear-gradient(135deg,${c1},${c2});color:#ffffff;" aria-hidden="true">${c.abbr}</span>
            <div>
              <div style="display:flex;align-items:center;flex-wrap:wrap;gap:6px;font-weight:${c.pos <= 2 ? '900' : '800'};color:#0f172a;">
                <span>${c.name}</span>
                <span class="lsdfl-zone-badge" style="${badgeStyle}">${translatedBadge}</span>
              </div>
              <div style="font-size:0.7rem;color:#1e293b;font-weight:600;">${c.lga} LGA • ${c.ground}</div>
            </div>
          </div>
        </td>
        <td style="text-align:center;font-weight:700;color:#0f172a;">${c.p}</td>
        <td style="text-align:center;"><span class="lsdfl-stat-chip" style="background:#ecfdf5;color:#064e3b;border:1px solid #047857;">${c.w}</span></td>
        <td style="text-align:center;"><span class="lsdfl-stat-chip" style="background:#fef3c7;color:#78350f;border:1px solid #b45309;">${c.d}</span></td>
        <td style="text-align:center;"><span class="lsdfl-stat-chip" style="background:#fee2e2;color:#991b1b;border:1px solid #b91c1c;">${c.l}</span></td>
        <td style="text-align:center;font-weight:700;color:#0f172a;">${c.gf}</td>
        <td style="text-align:center;font-weight:700;color:#1e293b;">${c.ga}</td>
        <td style="text-align:center;"><span class="lsdfl-stat-chip" style="${gdColor}">${gdSign}</span></td>
        <td style="text-align:center;"><div class="lsdfl-form-strip" aria-label="Last 5 form">${formHtml}</div></td>
        <td style="padding:10px 12px;text-align:center;">
          <div class="lsdfl-pts-cell">
            <span class="lsdfl-pts-pill" style="${ptsColor}">${c.pts}</span>
            <div class="lsdfl-pts-bar-track" title="${c.pts}/27 pts (${pct}%)"><div class="lsdfl-pts-bar-fill" style="width:${pct}%;background:${barColor};"></div></div>
          </div>
        </td>
      </tr>`;
    }).join('');
  }

  document.querySelectorAll('#lsdflPanelTable .lsdfl-th-btn').forEach((btn) => {
    btn.classList.toggle('sorted', btn.getAttribute('data-sort') === st.sortBy);
  });

  if (animateRows && panel) {
    requestAnimationFrame(() => requestAnimationFrame(() => panel.classList.remove('lsdfl-panel-entering')));
  }
}

export function renderLsdflDirectory(): void {
  const tbody = document.getElementById('lsdflDirectoryBody');
  if (!tbody) return;
  const st = winAny.lsdflState;
  const q = (st.query || '').toLowerCase();
  const rows = LSDFL_CLUBS.filter((c) => {
    if (st.zone !== 'all' && c.zone !== st.zone) return false;
    if (q && !c.name.toLowerCase().includes(q) && !c.lga.toLowerCase().includes(q) && !c.ground.toLowerCase().includes(q)) return false;
    return true;
  });
  if (!rows.length) {
    tbody.innerHTML = buildLsdflNoResultsRow(4, st.query, st.zone);
    return;
  }
  tbody.innerHTML = rows.map((c, idx) => {
    const [c1, c2] = c.colors.split(',');
    const rowCls = c.zone === 'super4' ? 'lsdfl-row-super4' : c.zone === 'contender' ? 'lsdfl-row-contender' : c.zone === 'rel' ? 'lsdfl-row-rel' : 'lsdfl-row-mid';
    return `<tr class="${rowCls}">
      <td style="padding:9px 12px;font-weight:900;color:#0f172a;">${idx + 1}</td>
      <td style="padding:9px 12px;"><div class="lsdfl-club-cell"><span class="lsdfl-club-crest" style="background:linear-gradient(135deg,${c1},${c2});color:#ffffff;width:28px;height:28px;font-size:.66rem;" aria-hidden="true">${c.abbr}</span><span style="font-weight:800;color:#0f172a;">${c.name}</span></div></td>
      <td style="padding:9px 12px;color:#1e293b;font-weight:600;">${c.ground}</td>
      <td style="padding:9px 12px;"><span class="lsdfl-zone-badge" style="background:#e2e8f0;color:#0f172a;border:1px solid #64748b;">${c.lga}</span></td>
    </tr>`;
  }).join('');
}

export function setLsdflZoneFilter(zone: string, btnEl?: HTMLElement | null): void {
  winAny.lsdflState.zone = zone || 'all';
  document.querySelectorAll('#lsdflControlsBar .lsdfl-zone-filters .lsdfl-filter-pill').forEach((b) => {
    b.classList.toggle('active', b === btnEl || b.getAttribute('data-zone') === winAny.lsdflState.zone);
  });
  renderLsdflTable(true);
  renderLsdflDirectory();
}

export function filterLsdflSearch(val: string): void {
  const inp = document.getElementById('lsdflClubSearchInput') as HTMLInputElement | null;
  const raw = String(val || '');
  let clean = raw.replace(LSDFL_SEARCH_INVALID_CHARS_RE, '');
  const hadInvalidChars = clean !== raw;
  const exceededLength = clean.length > LSDFL_SEARCH_MAX_LEN;
  if (exceededLength) clean = clean.slice(0, LSDFL_SEARCH_MAX_LEN);

  if ((hadInvalidChars || exceededLength) && inp && inp.value !== clean) {
    inp.value = clean;
  }

  if (hadInvalidChars) {
    showLsdflSearchValidation('Invalid characters removed — use letters, numbers, spaces, hyphens (-), periods (.), or commas (,) only.');
  } else if (exceededLength) {
    showLsdflSearchValidation(`Search query capped at ${LSDFL_SEARCH_MAX_LEN} characters.`);
  } else {
    showLsdflSearchValidation(null);
  }

  winAny.lsdflState.query = clean.trim();
  renderLsdflTable(false);
  renderLsdflDirectory();
}

export function sortLsdflBy(col: string): void {
  const st = winAny.lsdflState;
  if (st.sortBy === col) st.sortDir = st.sortDir === 'asc' ? 'desc' : 'asc';
  else {
    st.sortBy = col;
    st.sortDir = col === 'pos' || col === 'name' || col === 'l' || col === 'ga' ? 'asc' : 'desc';
  }
  renderLsdflTable(true);
}

export function resetLsdflControls(): void {
  winAny.lsdflState = { zone: 'all', query: '', sortBy: 'pos', sortDir: 'asc' };
  const inp = document.getElementById('lsdflClubSearchInput') as HTMLInputElement | null;
  if (inp) inp.value = '';
  showLsdflSearchValidation(null);
  document.querySelectorAll('#lsdflControlsBar .lsdfl-zone-filters .lsdfl-filter-pill').forEach((b) => {
    b.classList.toggle('active', b.getAttribute('data-zone') === 'all');
  });
  renderLsdflTable(true);
  renderLsdflDirectory();
}

export function switchLsdflTab(tab: string, btnEl?: HTMLElement | null, skipUrlSync = false): void {
  const validTabs = ['table', 'fixtures', 'directory'];
  const targetTab = validTabs.includes(tab) ? tab : 'table';
  winAny.currentLsdflTab = targetTab;

  const panels: Record<string, HTMLElement | null> = {
    table: document.getElementById('lsdflPanelTable'),
    fixtures: document.getElementById('lsdflPanelFixtures'),
    directory: document.getElementById('lsdflPanelDirectory')
  };
  const controlsBar = document.getElementById('lsdflControlsBar');
  if (controlsBar) controlsBar.style.display = targetTab === 'fixtures' ? 'none' : 'flex';
  const activePanel = panels[targetTab];
  if (activePanel) activePanel.classList.add('lsdfl-panel-entering');
  if (panels.table) panels.table.style.display = targetTab === 'table' ? 'block' : 'none';
  if (panels.fixtures) panels.fixtures.style.display = targetTab === 'fixtures' ? 'grid' : 'none';
  if (panels.directory) panels.directory.style.display = targetTab === 'directory' ? 'block' : 'none';
  if (activePanel) {
    requestAnimationFrame(() => requestAnimationFrame(() => activePanel.classList.remove('lsdfl-panel-entering')));
  }
  const wrap = document.getElementById('lsdflTabButtons');
  if (wrap) {
    const activeBtn = btnEl || wrap.querySelector(`button[data-lsdfl-tab="${targetTab}"]`);
    wrap.querySelectorAll<HTMLElement>('button').forEach((b) => {
      const isTarget = b === activeBtn;
      b.style.background = isTarget ? '#065f46' : '#ffffff';
      b.style.color = isTarget ? '#ffffff' : '#0f172a';
      b.style.border = isTarget ? '1.5px solid #022c22' : '1.5px solid #64748b';
      b.style.fontWeight = isTarget ? '900' : '800';
    });
  }
  if (!skipUrlSync && window.history && typeof window.history.replaceState === 'function') {
    try {
      const nextUrl = new URL(window.location.href);
      nextUrl.searchParams.set('lsdflView', targetTab);
      window.history.replaceState(null, '', nextUrl.toString());
    } catch { /* ignore */ }
  }
}

export function shareLsdflView(): void {
  const activeTab = winAny.currentLsdflTab || 'table';
  const st = winAny.lsdflState || { zone: 'all', sortBy: 'pos', sortDir: 'asc', query: '' };
  const tabLabels: Record<string, string> = {
    table: 'Mid-Season Table (MD 9)',
    fixtures: 'Matchdays 1–3',
    directory: '10-Team Directory'
  };
  const shareUrlObj = new URL(window.location.href);
  shareUrlObj.searchParams.set('lsdflView', activeTab);
  if (activeTab !== 'fixtures' && st.zone && st.zone !== 'all') shareUrlObj.searchParams.set('lsdflZone', st.zone);
  else shareUrlObj.searchParams.delete('lsdflZone');
  if (activeTab === 'table' && st.sortBy && st.sortBy !== 'pos') {
    shareUrlObj.searchParams.set('lsdflSort', st.sortBy);
    shareUrlObj.searchParams.set('lsdflDir', st.sortDir || 'desc');
  } else {
    shareUrlObj.searchParams.delete('lsdflSort');
    shareUrlObj.searchParams.delete('lsdflDir');
  }
  shareUrlObj.hash = 'lsdflManagementHub';
  const shareUrl = shareUrlObj.toString();

  const markCopied = () => {
    const btn = document.getElementById('lsdflShareBtn');
    const labelEl = document.getElementById('lsdflShareBtnLabel');
    if (btn && labelEl) {
      labelEl.textContent = 'Copied!';
      btn.classList.add('is-copied');
      clearTimeout(winAny._lsdflShareTimer);
      winAny._lsdflShareTimer = window.setTimeout(() => {
        labelEl.textContent = 'Share';
        btn.classList.remove('is-copied');
      }, 2200);
    }
    showClubToast(`🔗 Direct link copied for LSDFL ${tabLabels[activeTab] || 'Table View'}!`);
  };

  if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
    navigator.clipboard.writeText(shareUrl).then(markCopied).catch(() => {
      if (fallbackCopyToClipboard(shareUrl)) markCopied();
      else showClubToast(`🔗 Share link: ${shareUrl}`);
    });
  } else if (fallbackCopyToClipboard(shareUrl)) {
    markCopied();
  } else {
    showClubToast(`🔗 Share link: ${shareUrl}`);
  }
}

function initLsdflViewFromUrl(): void {
  try {
    const params = new URLSearchParams(window.location.search);
    const requestedView = params.get('lsdflView');
    const requestedZone = params.get('lsdflZone');
    const requestedSort = params.get('lsdflSort');
    const requestedDir = params.get('lsdflDir');
    if (requestedZone && ['all', 'super4', 'contender', 'mid', 'rel'].includes(requestedZone)) {
      winAny.lsdflState.zone = requestedZone;
      document.querySelectorAll('#lsdflControlsBar .lsdfl-zone-filters .lsdfl-filter-pill').forEach((b) => {
        b.classList.toggle('active', b.getAttribute('data-zone') === requestedZone);
      });
    }
    if (requestedSort && ['pos', 'name', 'p', 'w', 'd', 'l', 'gf', 'ga', 'gd', 'pts'].includes(requestedSort)) {
      winAny.lsdflState.sortBy = requestedSort;
      winAny.lsdflState.sortDir = requestedDir === 'asc' || requestedDir === 'desc' ? requestedDir : 'desc';
    }
    if (requestedZone || requestedSort) {
      renderLsdflTable(false);
      renderLsdflDirectory();
    }
    if (requestedView && ['table', 'fixtures', 'directory'].includes(requestedView)) {
      switchLsdflTab(requestedView, null, true);
      if (window.location.hash === '#lsdflManagementHub') {
        const hub = document.getElementById('lsdflManagementHub');
        if (hub) setTimeout(() => hub.scrollIntoView({ behavior: 'smooth', block: 'start' }), 150);
      }
    }
  } catch { /* ignore */ }
}

/* ============================================================================
   23-PLAYER SQUAD HERO SLIDER (CHUNKED / NON-BLOCKING STARTUP)
   ============================================================================ */
function initSquadHeroSlider(): void {
  const sliderElRaw = document.getElementById('squad-hero-slider');
  const pagElRaw = document.getElementById('squadPaginationContainer');
  const counterEl = document.getElementById('squadSlideCounter');
  const btnPrev = document.getElementById('squadBtnPrev');
  const btnNext = document.getElementById('squadBtnNext');
  const btnAuto = document.getElementById('squadAutoplayBtn');
  const btnFullscreen = document.getElementById('squadFullscreenBtn');
  const btnExportPdf = document.getElementById('squadExportPdfBtn');
  const textCol = document.getElementById('squadTextCol');
  const photoWrap = document.getElementById('squadPhotoWrap');
  const photoImgRaw = document.getElementById('squadHeroPhotoImg') as HTMLImageElement | null;
  if (!sliderElRaw || !pagElRaw || !photoImgRaw) return;
  const sliderEl: HTMLElement = sliderElRaw;
  const pagEl: HTMLElement = pagElRaw;
  const photoImg: HTMLImageElement = photoImgRaw;

  const filterGroup = document.getElementById('squadPositionFilterGroup');
  const modalPosFilterGroup = document.getElementById('squadModalPosFilterGroup');
  const benchmarkGroup = document.getElementById('squadBenchmarkFilterGroup');
  const modalBenchmarkGroup = document.getElementById('squadModalBenchmarkGroup');
  const benchmarkSummaryPill = document.getElementById('squadBenchmarkSummaryPill');
  const dirHighlightStatus = document.getElementById('squadDirHighlightStatus');
  const dirGrid = document.getElementById('squadDirectoryGrid');
  const statsBoxEl = document.getElementById('squadStatsBox');
  const benchmarkBadgeEl = document.getElementById('squadBenchmarkBadge');
  const compareSelectA = document.getElementById('squadCompareSelectA') as HTMLSelectElement | null;
  const compareSelectB = document.getElementById('squadCompareSelectB') as HTMLSelectElement | null;
  const compareSwapBtn = document.getElementById('squadCompareSwapBtn');
  const compareSummaryEl = document.getElementById('squadCompareAdvantageSummary');
  const compareTableWrap = document.getElementById('squadCompareTableWrap');
  const sortSelect = document.getElementById('squadSortSelect') as HTMLSelectElement | null;
  const countBadgeEl = document.getElementById('squadCountBadge');

  let idx = 0, autoplayOn = true, hovered = false, timer: number | null = null, touchX = 0, touchY = 0;
  let lastDir: 'next' | 'prev' = 'next', renderStartedAt = 0;
  let activePosFilter = 'ALL', activeSort = 'default';
  let activeBenchmark: SquadBenchmarkKey = 'ALL';
  let compareNumbers: [string, string] = ['09', '10'];
  let visibleSquad = SIMOLAT_SQUAD.slice();
  const watermarkEl = document.getElementById('squadWatermarkNum');
  const preloadedPhotos = new Set<string>();
  const idle = (window as unknown as { requestIdleCallback?: (cb: () => void) => number }).requestIdleCallback || ((fn: () => void) => window.setTimeout(fn, 1));

  [filterGroup, modalPosFilterGroup].forEach((grp) => {
    if (!grp) return;
    const counts: Record<string, number> = { ALL: SIMOLAT_SQUAD.length, GK: 0, DEF: 0, MID: 0, FWD: 0 };
    SIMOLAT_SQUAD.forEach((p) => { counts[getSquadPosGroup(p)] += 1; });
    Object.keys(counts).forEach((k) => {
      const cEl = grp.querySelector(`[data-count-for="${k}"]`);
      if (cEl) cEl.textContent = String(counts[k]);
    });
  });

  function getActiveBenchmarkLabel(): string {
    return SQUAD_BENCHMARKS.find((b) => b.key === activeBenchmark)?.label || 'All Players';
  }

  function updateBenchmarkCounts(): void {
    [benchmarkGroup, modalBenchmarkGroup].forEach((grp) => {
      if (!grp) return;
      SQUAD_BENCHMARKS.forEach((b) => {
        const cEl = grp.querySelector(`[data-benchmark-count="${b.key}"]`);
        if (cEl) {
          cEl.textContent = String(visibleSquad.filter((p) => b.check(p)).length);
        }
      });
    });
    const matchingCount = activeBenchmark === 'ALL'
      ? visibleSquad.length
      : visibleSquad.filter((p) => doesPlayerMeetBenchmark(p, activeBenchmark)).length;

    if (benchmarkSummaryPill) {
      benchmarkSummaryPill.classList.toggle('is-filtering', activeBenchmark !== 'ALL');
      benchmarkSummaryPill.textContent = activeBenchmark === 'ALL'
        ? `Showing all ${visibleSquad.length} squad profiles`
        : `${matchingCount} of ${visibleSquad.length} qualify for ${getActiveBenchmarkLabel()}`;
    }
    if (dirHighlightStatus) {
      dirHighlightStatus.classList.toggle('is-filtering', activeBenchmark !== 'ALL');
      dirHighlightStatus.textContent = activeBenchmark === 'ALL'
        ? `All ${visibleSquad.length} Players Active`
        : `${matchingCount} Highlighted · ${getActiveBenchmarkLabel()}`;
    }
  }

  function preloadPhoto(url: string): void {
    if (!url || preloadedPhotos.has(url)) return;
    preloadedPhotos.add(url);
    idle(() => {
      const im = new Image();
      im.src = url;
    });
  }

  function updatePaginationBenchmarkClasses(): void {
    const pagBtns = pagEl.querySelectorAll<HTMLElement>('.squad-pag-btn');
    pagBtns.forEach((btn, bi) => {
      const p = visibleSquad[bi];
      const matches = Boolean(p && activeBenchmark !== 'ALL' && doesPlayerMeetBenchmark(p, activeBenchmark));
      btn.classList.toggle('is-benchmark-match', matches);
      btn.classList.toggle('is-benchmark-dimmed', Boolean(activeBenchmark !== 'ALL' && !matches));
    });
  }

  function rebuildPagination(): void {
    const frag = document.createDocumentFragment();
    visibleSquad.forEach((p, i) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'squad-pag-btn';
      const matches = activeBenchmark !== 'ALL' && doesPlayerMeetBenchmark(p, activeBenchmark);
      if (matches) b.classList.add('is-benchmark-match');
      else if (activeBenchmark !== 'ALL') b.classList.add('is-benchmark-dimmed');

      if (i === idx) {
        b.classList.add('active');
        b.setAttribute('aria-current', 'true');
      } else {
        b.setAttribute('aria-current', 'false');
      }
      b.setAttribute('aria-label', `Show #${p.number} ${p.firstName} ${p.lastName} (${p.position})`);
      b.title = `#${p.number} ${p.firstName} ${p.lastName} · ${p.position}`;
      b.innerHTML = `<span class="squad-pag-num">${String(i + 1).padStart(2, '0')}</span><span class="squad-pag-bar"></span>`;
      b.addEventListener('click', () => { goTo(i, i < idx ? 'prev' : 'next'); restartTimer(); });
      frag.appendChild(b);
    });
    pagEl.replaceChildren(frag);
  }

  function findPlayerByNumber(num: string): SquadPlayer {
    return SIMOLAT_SQUAD.find((p) => p.number === num) || SIMOLAT_SQUAD[0];
  }

  function populateCompareSelects(): void {
    const populateSelect = (sel: HTMLSelectElement | null, selectedVal: string) => {
      if (!sel) return;
      const frag = document.createDocumentFragment();
      SIMOLAT_SQUAD.forEach((p) => {
        const opt = document.createElement('option');
        opt.value = p.number;
        opt.textContent = `#${p.number} ${p.firstName} ${p.lastName} (${p.position})`;
        if (p.number === selectedVal) opt.selected = true;
        frag.appendChild(opt);
      });
      sel.replaceChildren(frag);
      sel.value = selectedVal;
    };
    populateSelect(compareSelectA, compareNumbers[0]);
    populateSelect(compareSelectB, compareNumbers[1]);
  }

  function assignCompareSlot(playerNumber: string): void {
    if (compareNumbers[0] === playerNumber) {
      compareNumbers = [compareNumbers[1], playerNumber];
    } else if (compareNumbers[1] !== playerNumber) {
      compareNumbers = [compareNumbers[1], playerNumber];
    }
    if (compareSelectA) compareSelectA.value = compareNumbers[0];
    if (compareSelectB) compareSelectB.value = compareNumbers[1];
    renderSquadDirectory();
    renderComparisonTable();
  }

  function renderComparisonTable(): void {
    if (!compareTableWrap) return;
    const pA = findPlayerByNumber(compareNumbers[0]);
    const pB = findPlayerByNumber(compareNumbers[1]);
    if (!pA || !pB) return;

    const gaA = pA.goals + pA.assists;
    const gaB = pB.goals + pB.assists;
    const csA = pA.cleanSheets || 0;
    const csB = pB.cleanSheets || 0;

    interface StatRowDef {
      label: string;
      valA: string;
      valB: string;
      numA?: number;
      numB?: number;
      higherIsBetter?: boolean;
    }

    const rows: StatRowDef[] = [
      { label: 'Position', valA: pA.position, valB: pB.position },
      { label: 'Preferred Foot', valA: pA.preferredFoot, valB: pB.preferredFoot },
      { label: 'Age', valA: `${pA.age} yrs`, valB: `${pB.age} yrs` },
      { label: 'Appearances', valA: String(pA.appearances), valB: String(pB.appearances), numA: pA.appearances, numB: pB.appearances, higherIsBetter: true },
      { label: 'Goals Scored', valA: String(pA.goals), valB: String(pB.goals), numA: pA.goals, numB: pB.goals, higherIsBetter: true },
      { label: 'Assists', valA: String(pA.assists), valB: String(pB.assists), numA: pA.assists, numB: pB.assists, higherIsBetter: true },
      { label: 'Goal Contributions (G+A)', valA: String(gaA), valB: String(gaB), numA: gaA, numB: gaB, higherIsBetter: true },
      { label: 'Match Rating', valA: pA.rating.toFixed(1), valB: pB.rating.toFixed(1), numA: pA.rating, numB: pB.rating, higherIsBetter: true },
      { label: 'Pace', valA: String(pA.stats.pace), valB: String(pB.stats.pace), numA: pA.stats.pace, numB: pB.stats.pace, higherIsBetter: true },
      { label: 'Dribbling', valA: String(pA.stats.dribbling), valB: String(pB.stats.dribbling), numA: pA.stats.dribbling, numB: pB.stats.dribbling, higherIsBetter: true },
      { label: 'Shooting', valA: String(pA.stats.shooting), valB: String(pB.stats.shooting), numA: pA.stats.shooting, numB: pB.stats.shooting, higherIsBetter: true },
      { label: 'Clean Sheets', valA: String(csA), valB: String(csB), numA: csA, numB: csB, higherIsBetter: true }
    ];

    let winsA = 0;
    let winsB = 0;

    const table = document.createElement('table');
    table.className = 'squad-compare-table';

    const thead = document.createElement('thead');
    const headTr = document.createElement('tr');
    const thA = document.createElement('th');
    thA.style.textAlign = 'left';
    thA.textContent = `#${pA.number} ${pA.firstName} ${pA.lastName}`;
    const thMetric = document.createElement('th');
    thMetric.style.textAlign = 'center';
    thMetric.textContent = 'Statistic';
    const thB = document.createElement('th');
    thB.style.textAlign = 'right';
    thB.textContent = `#${pB.number} ${pB.firstName} ${pB.lastName}`;
    headTr.append(thA, thMetric, thB);
    thead.appendChild(headTr);

    const tbody = document.createElement('tbody');
    rows.forEach((row) => {
      const tr = document.createElement('tr');
      let leadA = false;
      let leadB = false;
      if (typeof row.numA === 'number' && typeof row.numB === 'number' && row.numA !== row.numB) {
        leadA = row.higherIsBetter !== false ? row.numA > row.numB : row.numA < row.numB;
        leadB = !leadA;
        if (leadA) winsA += 1;
        else winsB += 1;
      }

      const tdA = document.createElement('td');
      tdA.className = 'squad-compare-val-cell is-left';
      if (leadA) {
        const span = document.createElement('span');
        span.className = 'squad-compare-win';
        span.textContent = `${row.valA} · Lead`;
        tdA.appendChild(span);
      } else {
        tdA.textContent = row.valA;
      }

      const tdMetric = document.createElement('td');
      tdMetric.className = 'squad-compare-metric-cell';
      tdMetric.textContent = row.label;

      const tdB = document.createElement('td');
      tdB.className = 'squad-compare-val-cell is-right';
      if (leadB) {
        const span = document.createElement('span');
        span.className = 'squad-compare-win';
        span.textContent = `Lead · ${row.valB}`;
        tdB.appendChild(span);
      } else {
        tdB.textContent = row.valB;
      }

      tr.append(tdA, tdMetric, tdB);
      tbody.appendChild(tr);
    });

    table.append(thead, tbody);
    compareTableWrap.replaceChildren(table);

    if (compareSummaryEl) {
      const leftSpan = document.createElement('span');
      leftSpan.textContent = `Category Advantage: #${pA.number} ${pA.lastName} (${winsA}) vs #${pB.number} ${pB.lastName} (${winsB})`;
      const rightSpan = document.createElement('span');
      rightSpan.style.color = '#047857';
      if (pA.number === pB.number) {
        rightSpan.textContent = 'Select two different players for contrast';
      } else if (winsA === winsB) {
        rightSpan.textContent = 'Evenly Matched Across Telemetry';
      } else {
        const leader = winsA > winsB ? pA : pB;
        rightSpan.textContent = `Leader: ${leader.firstName} ${leader.lastName} (+${Math.abs(winsA - winsB)} categories)`;
      }
      compareSummaryEl.replaceChildren(leftSpan, rightSpan);
    }
  }

  function renderSquadDirectory(): void {
    if (!dirGrid) return;
    const frag = document.createDocumentFragment();
    const activeSlidePlayer = visibleSquad[idx];

    visibleSquad.forEach((p, slideIdx) => {
      const card = document.createElement('div');
      card.className = 'squad-dir-card';
      card.setAttribute('role', 'listitem');
      card.tabIndex = 0;

      const isActiveSlide = Boolean(activeSlidePlayer && activeSlidePlayer.number === p.number);
      const isMatch = activeBenchmark !== 'ALL' && doesPlayerMeetBenchmark(p, activeBenchmark);
      const isDimmed = activeBenchmark !== 'ALL' && !isMatch;
      const isSlotA = compareNumbers[0] === p.number;
      const isSlotB = compareNumbers[1] === p.number;

      if (isActiveSlide) card.classList.add('is-active-slide');
      if (isMatch) card.classList.add('is-benchmark-match');
      if (isDimmed) card.classList.add('is-benchmark-dimmed');

      const topRow = document.createElement('div');
      topRow.className = 'squad-dir-top';

      const infoWrap = document.createElement('div');
      const nameEl = document.createElement('div');
      nameEl.className = 'squad-dir-name';
      nameEl.textContent = `${p.firstName} ${p.lastName}`;
      const posEl = document.createElement('div');
      posEl.className = 'squad-dir-pos';
      posEl.textContent = p.position;
      infoWrap.append(nameEl, posEl);

      const numBadge = document.createElement('span');
      numBadge.className = 'squad-dir-num';
      numBadge.textContent = `#${p.number}`;

      topRow.append(infoWrap, numBadge);

      const metricsRow = document.createElement('div');
      metricsRow.className = 'squad-dir-metrics';
      const isGK = getSquadPosGroup(p) === 'GK';
      const metricDefs = isGK
        ? [
            { val: String(p.cleanSheets || 0), lbl: 'Clean Sht' },
            { val: String(p.appearances), lbl: 'Apps' },
            { val: p.rating.toFixed(1), lbl: 'Rating' }
          ]
        : [
            { val: String(p.goals), lbl: 'Goals' },
            { val: String(p.assists), lbl: 'Assists' },
            { val: p.rating.toFixed(1), lbl: 'Rating' }
          ];
      metricDefs.forEach((m) => {
        const box = document.createElement('div');
        box.className = 'squad-dir-metric';
        const st = document.createElement('strong');
        st.textContent = m.val;
        const sp = document.createElement('span');
        sp.textContent = m.lbl;
        box.append(st, sp);
        metricsRow.appendChild(box);
      });

      const actionsRow = document.createElement('div');
      actionsRow.className = 'squad-dir-actions';

      const cmpBtn = document.createElement('button');
      cmpBtn.type = 'button';
      cmpBtn.className = 'squad-dir-compare-btn';
      if (isSlotA) {
        cmpBtn.classList.add('is-slot-a');
        cmpBtn.textContent = 'Player A ✓';
      } else if (isSlotB) {
        cmpBtn.classList.add('is-slot-b');
        cmpBtn.textContent = 'Player B ✓';
      } else {
        cmpBtn.textContent = '+ Compare';
      }
      cmpBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        assignCompareSlot(p.number);
      });
      actionsRow.appendChild(cmpBtn);

      card.append(topRow);
      if (isMatch) {
        const matchTag = document.createElement('span');
        matchTag.className = 'squad-dir-match-tag';
        matchTag.textContent = `★ ${getActiveBenchmarkLabel()}`;
        card.appendChild(matchTag);
      }
      card.append(metricsRow, actionsRow);

      const inspectPlayer = () => {
        goTo(slideIdx, slideIdx < idx ? 'prev' : 'next');
        restartTimer();
        modalHandlers.closeSquadDirectoryModal();
        sliderEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
      };
      card.addEventListener('click', inspectPlayer);
      card.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          inspectPlayer();
        }
      });

      frag.appendChild(card);
    });

    dirGrid.replaceChildren(frag);
  }

  function triggerPortraitFlyIn(dir: 'next' | 'prev'): void {
    const flyCls = dir === 'prev' ? 'squad-fly-prev' : 'squad-fly-next';
    if (photoWrap) {
      photoWrap.classList.remove('squad-fly-next', 'squad-fly-prev');
      void photoWrap.offsetWidth;
      photoWrap.classList.add(flyCls);
    }
    if (watermarkEl) {
      watermarkEl.classList.remove('squad-fly-next', 'squad-fly-prev');
      void watermarkEl.offsetWidth;
      watermarkEl.classList.add(flyCls);
    }
  }

  function finishSquadLoadingState(): void {
    const wasPhotoLoading = Boolean(photoWrap && photoWrap.classList.contains('img-loading'));
    if (photoWrap) photoWrap.classList.remove('img-loading');
    sliderEl.classList.remove('squad-is-loading');
    if (wasPhotoLoading && Date.now() - renderStartedAt > 80) {
      triggerPortraitFlyIn(lastDir);
    }
  }

  function renderPlayer(i: number, dir: 'next' | 'prev' = 'next'): void {
    const p = visibleSquad[i];
    if (!p) return;
    lastDir = dir === 'prev' ? 'prev' : 'next';
    renderStartedAt = Date.now();
    const flyCls = lastDir === 'prev' ? 'squad-fly-prev' : 'squad-fly-next';

    const setTxt = (id: string, v: string) => { const el = document.getElementById(id); if (el) el.textContent = v; };
    setTxt('squadPlayerPosition', p.position);
    setTxt('squadPlayerShirtTag', `Jersey #${p.number}`);
    setTxt('squadPlayerFirstName', p.firstName);
    setTxt('squadPlayerLastName', p.lastName);
    setTxt('squadPlayerAge', `${p.age} yrs`);
    setTxt('squadPlayerFoot', p.preferredFoot);
    setTxt('squadPlayerNationality', p.nationality);
    setTxt('squadWatermarkNum', p.number);
    setTxt('squadSpeedVal', String(p.stats.pace));
    setTxt('squadDribbleVal', String(p.stats.dribbling));
    setTxt('squadShotVal', String(p.stats.shooting));

    const isGK = getSquadPosGroup(p) === 'GK';
    setTxt('squadAppsVal', String(p.appearances));
    setTxt('squadGoalsLabel', isGK ? 'Clean Sheets' : 'Goals');
    setTxt('squadGoalsVal', String(isGK ? (p.cleanSheets || 0) : p.goals));
    setTxt('squadAssistsVal', String(p.assists));
    setTxt('squadRatingVal', p.rating.toFixed(1));

    const meetsBenchmark = activeBenchmark !== 'ALL' && doesPlayerMeetBenchmark(p, activeBenchmark);
    if (statsBoxEl) statsBoxEl.classList.toggle('is-benchmark-highlighted', meetsBenchmark);
    if (benchmarkBadgeEl) {
      benchmarkBadgeEl.classList.toggle('visible', meetsBenchmark);
      if (meetsBenchmark) benchmarkBadgeEl.textContent = `★ Meets ${getActiveBenchmarkLabel()}`;
    }

    if (photoWrap) photoWrap.classList.add('img-loading');
    photoImg.alt = `Official portrait of ${p.firstName} ${p.lastName}, #${p.number} ${p.position}, Simolat Football Academy`;
    photoImg.src = p.photoUrl;
    if (photoImg.complete && photoImg.naturalWidth > 0) {
      requestAnimationFrame(finishSquadLoadingState);
    }

    const nextPlayer = visibleSquad[(i + 1) % visibleSquad.length];
    if (nextPlayer) preloadPhoto(nextPlayer.photoUrl);

    const sBar = document.getElementById('squadSpeedBar') as HTMLElement | null;
    const dBar = document.getElementById('squadDribbleBar') as HTMLElement | null;
    const shBar = document.getElementById('squadShotBar') as HTMLElement | null;
    if (sBar && dBar && shBar) {
      sBar.style.transform = 'scaleX(0)';
      dBar.style.transform = 'scaleX(0)';
      shBar.style.transform = 'scaleX(0)';
      requestAnimationFrame(() => requestAnimationFrame(() => {
        sBar.style.transform = `scaleX(${Math.max(0, Math.min(100, p.stats.pace)) / 100})`;
        dBar.style.transform = `scaleX(${Math.max(0, Math.min(100, p.stats.dribbling)) / 100})`;
        shBar.style.transform = `scaleX(${Math.max(0, Math.min(100, p.stats.shooting)) / 100})`;
      }));
    }

    if (textCol) {
      textCol.classList.remove('squad-fly-next', 'squad-fly-prev');
      void textCol.offsetWidth;
      textCol.classList.add(flyCls);
    }
    triggerPortraitFlyIn(lastDir);

    const pagBtns = pagEl.querySelectorAll<HTMLElement>('.squad-pag-btn');
    pagBtns.forEach((btn, bi) => {
      btn.classList.toggle('active', bi === i);
      btn.setAttribute('aria-current', bi === i ? 'true' : 'false');
    });
    const activeBtn = pagBtns[i];
    if (activeBtn && pagEl.scrollWidth > pagEl.clientWidth) {
      const targetLeft = activeBtn.offsetLeft - (pagEl.clientWidth / 2) + (activeBtn.clientWidth / 2);
      pagEl.scrollTo({ left: Math.max(0, targetLeft), behavior: 'smooth' });
    }
    if (counterEl) counterEl.textContent = `${String(i + 1).padStart(2, '0')} / ${String(visibleSquad.length).padStart(2, '0')}`;

    if (dirGrid) {
      const cards = dirGrid.querySelectorAll<HTMLElement>('.squad-dir-card');
      cards.forEach((c, ci) => c.classList.toggle('is-active-slide', ci === i));
    }
  }

  function goTo(nextIdx: number, forcedDir?: 'next' | 'prev'): void {
    const len = visibleSquad.length;
    if (!len) return;
    const resolvedDir = forcedDir || (nextIdx < idx ? 'prev' : 'next');
    idx = ((nextIdx % len) + len) % len;
    renderPlayer(idx, resolvedDir);
  }

  function stopTimer(): void { if (timer !== null) { clearInterval(timer); timer = null; } }
  function startTimer(): void {
    stopTimer();
    if (!autoplayOn || hovered) return;
    timer = window.setInterval(() => goTo(idx + 1), 5500);
  }
  function restartTimer(): void { stopTimer(); startTimer(); }

  function applySquadFilterAndSort(): void {
    const list = activePosFilter === 'ALL'
      ? SIMOLAT_SQUAD.slice()
      : SIMOLAT_SQUAD.filter((p) => getSquadPosGroup(p) === activePosFilter);

    if (activeSort === 'number') list.sort((a, b) => Number(a.number) - Number(b.number));
    else if (activeSort === 'name') list.sort((a, b) => `${a.firstName} ${a.lastName}`.localeCompare(`${b.firstName} ${b.lastName}`));
    else if (activeSort === 'pace') list.sort((a, b) => b.stats.pace - a.stats.pace || Number(a.number) - Number(b.number));
    else if (activeSort === 'dribbling') list.sort((a, b) => b.stats.dribbling - a.stats.dribbling || Number(a.number) - Number(b.number));
    else if (activeSort === 'shooting') list.sort((a, b) => b.stats.shooting - a.stats.shooting || Number(a.number) - Number(b.number));
    else if (activeSort === 'age') list.sort((a, b) => Number(a.age) - Number(b.age) || Number(a.number) - Number(b.number));

    visibleSquad = list.length ? list : SIMOLAT_SQUAD.slice();
    idx = 0;

    if (activeBenchmark !== 'ALL') {
      const firstMatchIdx = visibleSquad.findIndex((p) => doesPlayerMeetBenchmark(p, activeBenchmark));
      if (firstMatchIdx >= 0) idx = firstMatchIdx;
    }

    if (countBadgeEl) {
      countBadgeEl.textContent = activePosFilter === 'ALL'
        ? `· First Team · ${visibleSquad.length} Players`
        : `· ${activePosFilter} Filter · ${visibleSquad.length} of ${SIMOLAT_SQUAD.length} Players`;
    }
    updateBenchmarkCounts();
    rebuildPagination();
    renderSquadDirectory();
    renderPlayer(idx, 'next');
    restartTimer();
  }

  function isSliderFullscreen(): boolean {
    const docAny = document as unknown as { fullscreenElement?: Element; webkitFullscreenElement?: Element; msFullscreenElement?: Element };
    const nativeFsEl = docAny.fullscreenElement || docAny.webkitFullscreenElement || docAny.msFullscreenElement;
    return nativeFsEl === sliderEl || sliderEl.classList.contains('squad-theater-fullscreen');
  }

  function updateFullscreenBtnUI(): void {
    if (!btnFullscreen) return;
    const active = isSliderFullscreen();
    btnFullscreen.setAttribute('aria-pressed', active ? 'true' : 'false');
    btnFullscreen.setAttribute('aria-label', active ? 'Exit full screen mode' : 'Toggle full screen mode');
    btnFullscreen.innerHTML = active
      ? '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="4 14 10 14 10 20"></polyline><polyline points="20 10 14 10 14 4"></polyline><line x1="14" y1="10" x2="21" y2="3"></line><line x1="3" y1="21" x2="10" y2="14"></line></svg><span>Exit full screen</span>'
      : '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="15 3 21 3 21 9"></polyline><polyline points="9 21 3 21 3 15"></polyline><line x1="21" y1="3" x2="14" y2="10"></line><line x1="3" y1="21" x2="10" y2="14"></line></svg><span>Full screen</span>';
  }

  async function toggleSliderFullscreen(): Promise<void> {
    const docAny = document as unknown as {
      fullscreenElement?: Element; webkitFullscreenElement?: Element; msFullscreenElement?: Element;
      exitFullscreen?: () => Promise<void>; webkitExitFullscreen?: () => void; msExitFullscreen?: () => void;
    };
    const nativeFsEl = docAny.fullscreenElement || docAny.webkitFullscreenElement || docAny.msFullscreenElement;
    if (nativeFsEl === sliderEl) {
      try {
        if (docAny.exitFullscreen) await docAny.exitFullscreen();
        else if (docAny.webkitExitFullscreen) docAny.webkitExitFullscreen();
        else if (docAny.msExitFullscreen) docAny.msExitFullscreen();
      } catch { /* ignore */ }
      sliderEl.classList.remove('squad-theater-fullscreen');
      document.body.style.overflow = '';
      updateFullscreenBtnUI();
      return;
    }
    if (sliderEl.classList.contains('squad-theater-fullscreen')) {
      sliderEl.classList.remove('squad-theater-fullscreen');
      document.body.style.overflow = '';
      updateFullscreenBtnUI();
      return;
    }
    const elAny = sliderEl as unknown as { requestFullscreen?: () => Promise<void>; webkitRequestFullscreen?: () => Promise<void>; msRequestFullscreen?: () => Promise<void> };
    const reqFs = elAny.requestFullscreen || elAny.webkitRequestFullscreen || elAny.msRequestFullscreen;
    if (typeof reqFs === 'function') {
      try {
        const res = reqFs.call(sliderEl);
        if (res && typeof (res as Promise<void>).then === 'function') await res;
        updateFullscreenBtnUI();
        return;
      } catch { /* fallback */ }
    }
    sliderEl.classList.add('squad-theater-fullscreen');
    document.body.style.overflow = 'hidden';
    updateFullscreenBtnUI();
  }

  const setPosFilter = (nextPos: string) => {
    activePosFilter = nextPos || 'ALL';
    [filterGroup, modalPosFilterGroup].forEach((grp) => {
      if (!grp) return;
      grp.querySelectorAll('.squad-filter-btn').forEach((b) => {
        const isAct = (b.getAttribute('data-pos') || 'ALL') === activePosFilter;
        b.classList.toggle('active', isAct);
        b.setAttribute('aria-pressed', isAct ? 'true' : 'false');
      });
    });
    applySquadFilterAndSort();
  };

  [filterGroup, modalPosFilterGroup].forEach((grp) => {
    if (!grp) return;
    grp.querySelectorAll('.squad-filter-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        setPosFilter(btn.getAttribute('data-pos') || 'ALL');
      });
    });
  });

  const setBenchmarkFilter = (nextKey: SquadBenchmarkKey) => {
    activeBenchmark = nextKey;
    [benchmarkGroup, modalBenchmarkGroup].forEach((grp) => {
      if (!grp) return;
      grp.querySelectorAll('.squad-benchmark-btn').forEach((b) => {
        const isAct = (b.getAttribute('data-benchmark') || 'ALL') === activeBenchmark;
        b.classList.toggle('active', isAct);
        b.setAttribute('aria-pressed', isAct ? 'true' : 'false');
      });
    });
    updateBenchmarkCounts();
    updatePaginationBenchmarkClasses();
    renderSquadDirectory();

    const currentPlayer = visibleSquad[idx];
    if (activeBenchmark !== 'ALL' && currentPlayer && !doesPlayerMeetBenchmark(currentPlayer, activeBenchmark)) {
      const firstMatch = visibleSquad.findIndex((p) => doesPlayerMeetBenchmark(p, activeBenchmark));
      if (firstMatch >= 0) {
        goTo(firstMatch, firstMatch < idx ? 'prev' : 'next');
        restartTimer();
        return;
      }
    }
    renderPlayer(idx, lastDir);
  };

  [benchmarkGroup, modalBenchmarkGroup].forEach((grp) => {
    if (!grp) return;
    grp.querySelectorAll('.squad-benchmark-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        setBenchmarkFilter((btn.getAttribute('data-benchmark') || 'ALL') as SquadBenchmarkKey);
      });
    });
  });
  if (sortSelect) {
    sortSelect.addEventListener('change', () => {
      activeSort = sortSelect.value || 'default';
      applySquadFilterAndSort();
    });
  }
  if (compareSelectA) {
    compareSelectA.addEventListener('change', () => {
      compareNumbers = [compareSelectA.value, compareNumbers[1]];
      renderSquadDirectory();
      renderComparisonTable();
    });
  }
  if (compareSelectB) {
    compareSelectB.addEventListener('change', () => {
      compareNumbers = [compareNumbers[0], compareSelectB.value];
      renderSquadDirectory();
      renderComparisonTable();
    });
  }
  if (compareSwapBtn) {
    compareSwapBtn.addEventListener('click', () => {
      compareNumbers = [compareNumbers[1], compareNumbers[0]];
      if (compareSelectA) compareSelectA.value = compareNumbers[0];
      if (compareSelectB) compareSelectB.value = compareNumbers[1];
      renderSquadDirectory();
      renderComparisonTable();
    });
  }

  if (btnPrev) btnPrev.addEventListener('click', () => { goTo(idx - 1); restartTimer(); });
  if (btnNext) btnNext.addEventListener('click', () => { goTo(idx + 1); restartTimer(); });
  if (btnAuto) btnAuto.addEventListener('click', () => {
    autoplayOn = !autoplayOn;
    btnAuto.textContent = autoplayOn ? '⏸ Pause Auto' : '▶ Auto Play';
    if (autoplayOn) startTimer(); else stopTimer();
  });
  if (btnFullscreen) btnFullscreen.addEventListener('click', toggleSliderFullscreen);
  if (btnExportPdf) btnExportPdf.addEventListener('click', () => {
    loadModule(PDF_URL).then((m) => m.exportSquadRosterPDF?.()).catch(() => {});
  });

  document.addEventListener('fullscreenchange', updateFullscreenBtnUI);
  document.addEventListener('webkitfullscreenchange', updateFullscreenBtnUI);
  document.addEventListener('keydown', (e) => {
    if (!isSliderFullscreen()) return;
    if (e.key === 'Escape' && sliderEl.classList.contains('squad-theater-fullscreen')) {
      sliderEl.classList.remove('squad-theater-fullscreen');
      document.body.style.overflow = '';
      updateFullscreenBtnUI();
    } else if (e.key === 'ArrowRight') {
      goTo(idx + 1); restartTimer();
    } else if (e.key === 'ArrowLeft') {
      goTo(idx - 1); restartTimer();
    }
  });

  sliderEl.addEventListener('mouseenter', () => { hovered = true; stopTimer(); });
  sliderEl.addEventListener('mouseleave', () => { hovered = false; startTimer(); });
  sliderEl.addEventListener('touchstart', (e) => {
    if (!e.touches || !e.touches[0]) return;
    touchX = e.touches[0].clientX; touchY = e.touches[0].clientY; stopTimer();
  }, { passive: true });
  sliderEl.addEventListener('touchend', (e) => {
    if (!e.changedTouches || !e.changedTouches[0]) return;
    const dx = e.changedTouches[0].clientX - touchX, dy = e.changedTouches[0].clientY - touchY;
    if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy)) goTo(dx < 0 ? idx + 1 : idx - 1);
    startTimer();
  }, { passive: true });
  photoImg.addEventListener('load', () => {
    if (typeof photoImg.decode === 'function') {
      photoImg.decode().catch(() => undefined).finally(finishSquadLoadingState);
    } else {
      finishSquadLoadingState();
    }
  });
  photoImg.addEventListener('error', () => {
    photoImg.src = 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="600" height="800" viewBox="0 0 600 800"><rect width="600" height="800" fill="#F1F5F9"/><circle cx="300" cy="260" r="95" fill="#CBD5E1"/><path d="M130 720 C130 500 470 500 470 720 Z" fill="#CBD5E1"/><text x="300" y="765" text-anchor="middle" fill="#065F46" font-family="sans-serif" font-size="22" font-weight="bold">SIMOLAT ACADEMY</text></svg>');
    finishSquadLoadingState();
  });

  window.setTimeout(finishSquadLoadingState, 1200);
  populateCompareSelects();
  updateBenchmarkCounts();
  renderComparisonTable();
  renderPlayer(0);
  idle(() => {
    rebuildPagination();
    renderSquadDirectory();
  });
  startTimer();
}

/* ============================================================================
   VIEWPORT-DRIVEN LAZY HYDRATION (REDUCES UNUSED JS & LONG TASKS)
   ============================================================================ */
function setupLazySectionLoaders(): void {
  const observeOnce = (targets: string[], rootMargin: string, onVisible: () => void) => {
    const els = targets.map((id) => document.getElementById(id)).filter((el): el is HTMLElement => Boolean(el));
    if (!els.length) return;
    if (!('IntersectionObserver' in window)) {
      onVisible();
      return;
    }
    const io = new IntersectionObserver((entries, obs) => {
      if (entries.some((en) => en.isIntersecting)) {
        obs.disconnect();
        onVisible();
      }
    }, { rootMargin });
    els.forEach((el) => io.observe(el));
  };

  mediaHandlers.initMediaSection();

  observeOnce(['contact', 'academyInlineMap'], '400px', () => {
    loadModule(EFFECTS_URL).then((m) => {
      m.initContactVoiceInput?.();
      m.initAcademyInlineMap?.();
    }).catch(() => {});
  });

  const micBtn = document.getElementById('contactMicBtn');
  if (micBtn) {
    micBtn.addEventListener('pointerdown', () => {
      loadModule(EFFECTS_URL).then((m) => m.initContactVoiceInput?.()).catch(() => {});
    }, { once: true, passive: true });
  }
}

async function bootstrapPortal(): Promise<void> {
  initNavigationAndScroll();
  mediaHandlers.initAutomatedBlurUpImages();
  initSquadHeroSlider();
  await yieldToMain();
  initLsdflSearchValidation();
  renderLsdflTable(false);
  renderLsdflDirectory();
  initLsdflViewFromUrl();
  await yieldToMain();
  setupLazySectionLoaders();
}

Object.assign(window, {
  ...mediaHandlers,
  ...modalHandlers,
  showClubToast,
  toggleMobileMenu,
  closeMobileMenu,
  setActiveDropdownLink,
  navigateTo,
  setActiveNav,
  renderLsdflTable,
  renderLsdflDirectory,
  setLsdflZoneFilter,
  filterLsdflSearch,
  sortLsdflBy,
  resetLsdflControls,
  switchLsdflTab,
  shareLsdflView
});

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => { bootstrapPortal(); }, { once: true });
} else {
  bootstrapPortal();
}
