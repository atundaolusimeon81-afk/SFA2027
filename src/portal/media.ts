import { showClubToast, getCartCount, incrementCartUI } from './shared';

const EFFECTS_URL = '/js/portal-effects.min.js';
const MODALS_URL = '/js/portal-modals.min.js';

const loadEffects = (): Promise<any> => import(/* @vite-ignore */ EFFECTS_URL);
const loadModals = (): Promise<any> => import(/* @vite-ignore */ MODALS_URL);

export interface StoredMediaArchiveItem {
  id: number;
  title: string;
  badge: string;
  url: string;
  ibbUrl: string;
  directUrl: string;
  localPath: string;
}

export const USER_STORED_IMAGE_URLS: readonly string[] = [
  'https://ibb.co/qL9Wyj2J',
  'https://ibb.co/bR1x3JxM',
  'https://ibb.co/nNMcGKvZ',
  'https://ibb.co/CKHHXqQW',
  'https://ibb.co/pjgWFnMw',
  'https://ibb.co/2YyWrJ5R',
  'https://ibb.co/KxfsmKWV',
  'https://ibb.co/v6rCdsj4',
  'https://ibb.co/WWDXy5Xd',
  'https://ibb.co/8gngF9Fx',
  'https://ibb.co/C3BdVLLp',
  'https://ibb.co/DP6RDg5Q'
];

export const OFFICIAL_MEDIA_ARCHIVE: StoredMediaArchiveItem[] = [
  {
    id: 1,
    title: 'Full Academy Squad',
    badge: '#1 Squad Portrait',
    url: '/assets/aistudio/gallery-1_f1b456da.webp',
    ibbUrl: 'https://ibb.co/WWDXy5Xd',
    directUrl: '/assets/aistudio/gallery-1_f1b456da.webp',
    localPath: '/assets/aistudio/gallery-1_f1b456da.webp'
  },
  {
    id: 2,
    title: 'Matchday Squad Lineup',
    badge: '#2 Team Lineup',
    url: '/assets/aistudio/gallery-4_1694e042.webp',
    ibbUrl: 'https://ibb.co/8gngF9Fx',
    directUrl: '/assets/aistudio/gallery-4_1694e042.webp',
    localPath: '/assets/aistudio/gallery-4_1694e042.webp'
  },
  {
    id: 3,
    title: 'Pitch Conditioning Drills',
    badge: '#3 Conditioning',
    url: '/assets/aistudio/gallery-2-thumb_2c2b0fe3.webp',
    ibbUrl: 'https://ibb.co/C3BdVLLp',
    directUrl: '/assets/aistudio/gallery-2-thumb_2c2b0fe3.webp',
    localPath: '/assets/aistudio/gallery-2-thumb_2c2b0fe3.webp'
  },
  {
    id: 4,
    title: 'Touring Squad Departure',
    badge: '#4 Squad Departure',
    url: '/assets/aistudio/gallery-5_f7dc049d.webp',
    ibbUrl: 'https://ibb.co/v6rCdsj4',
    directUrl: '/assets/aistudio/gallery-5_f7dc049d.webp',
    localPath: '/assets/aistudio/gallery-5_f7dc049d.webp'
  },
  {
    id: 5,
    title: 'Away Matchday Coach',
    badge: '#5 Matchday Coach',
    url: '/assets/aistudio/gallery-6_22375e1f.webp',
    ibbUrl: 'https://ibb.co/KxfsmKWV',
    directUrl: '/assets/aistudio/gallery-6_22375e1f.webp',
    localPath: '/assets/aistudio/gallery-6_22375e1f.webp'
  },
  {
    id: 6,
    title: 'Wing Attack & Strike',
    badge: '#6 Match Action',
    url: '/assets/aistudio/gallery-3_5689810b.webp',
    ibbUrl: 'https://ibb.co/DP6RDg5Q',
    directUrl: '/assets/aistudio/gallery-3_5689810b.webp',
    localPath: '/assets/aistudio/gallery-3_5689810b.webp'
  },
  {
    id: 7,
    title: 'First Team Pitch Portrait',
    badge: '#7 Pitch Portrait',
    url: '/assets/aistudio/hero-squad-thumb_4f9d69a2.webp',
    ibbUrl: 'https://ibb.co/qL9Wyj2J',
    directUrl: '/assets/aistudio/hero-squad-thumb_4f9d69a2.webp',
    localPath: '/assets/aistudio/hero-squad-thumb_4f9d69a2.webp'
  },
  {
    id: 8,
    title: 'Stadium Training Group',
    badge: '#8 Training Group',
    url: '/assets/aistudio/gallery-ibb-13_3e724959.jpg',
    ibbUrl: 'https://ibb.co/zWvPM1qt',
    directUrl: '/assets/aistudio/gallery-ibb-13_3e724959.jpg',
    localPath: '/assets/aistudio/gallery-ibb-13_3e724959.jpg'
  },
  {
    id: 9,
    title: 'Pre-Kickoff Team Huddle',
    badge: '#9 Team Huddle',
    url: '/assets/aistudio/gallery-ibb-14_6d9e4776.jpg',
    ibbUrl: 'https://ibb.co/fdrT7R8r',
    directUrl: '/assets/aistudio/gallery-ibb-14_6d9e4776.jpg',
    localPath: '/assets/aistudio/gallery-ibb-14_6d9e4776.jpg'
  },
  {
    id: 10,
    title: 'Training Session Duo',
    badge: '#10 Youth Duo',
    url: '/assets/aistudio/gallery-ibb-15_f8f5e0d7.jpg',
    ibbUrl: 'https://ibb.co/NgRwxJ0Q',
    directUrl: '/assets/aistudio/gallery-ibb-15_f8f5e0d7.jpg',
    localPath: '/assets/aistudio/gallery-ibb-15_f8f5e0d7.jpg'
  }
];

const IMAGE_FALLBACKS: Array<{ directUrl: string; localPath: string; ibbUrl?: string }> = [
  ...OFFICIAL_MEDIA_ARCHIVE.map(({ directUrl, localPath, ibbUrl }) => ({ ibbUrl, directUrl, localPath })),
  { ibbUrl: 'https://ibb.co/bR1x3JxM', directUrl: '/assets/aistudio/jersey-sky-hd_b67aa74d.webp', localPath: '/assets/aistudio/jersey-sky-hd_b67aa74d.webp' },
  { ibbUrl: 'https://ibb.co/nNMcGKvZ', directUrl: '/assets/aistudio/Screenshot_20260727-082724__1__f290c750.jpg', localPath: '/assets/aistudio/Screenshot_20260727-082724__1__f290c750.jpg' },
  { ibbUrl: 'https://ibb.co/CKHHXqQW', directUrl: '/assets/aistudio/jersey-navy-hd_2e746c83.webp', localPath: '/assets/aistudio/jersey-navy-hd_2e746c83.webp' },
  { ibbUrl: 'https://ibb.co/pjgWFnMw', directUrl: '/assets/aistudio/jersey-red-hd_72b46f77.webp', localPath: '/assets/aistudio/jersey-red-hd_72b46f77.webp' },
  { ibbUrl: 'https://ibb.co/2YyWrJ5R', directUrl: 'https://i.ibb.co/n8b6ypR4/download-1-7db80afd.png', localPath: '/media/ibb/gallery-ibb-05.png' }
];

/* ============================================================================
   PHOTO GALLERY CAROUSEL & PINCH-ZOOM LIGHTBOX
   ============================================================================ */
const photoCarouselState: {
  currentIndex: number;
  totalSlides: number;
  autoPlay: boolean;
  timer: number | null;
  delay: number;
  touchStartX: number;
  touchEndX: number;
  isDragging: boolean;
  dragStartX: number;
  inViewport: boolean;
  initialized: boolean;
} = {
  currentIndex: 0,
  totalSlides: OFFICIAL_MEDIA_ARCHIVE.length,
  autoPlay: true,
  timer: null,
  delay: 3500,
  touchStartX: 0,
  touchEndX: 0,
  isDragging: false,
  dragStartX: 0,
  inViewport: false,
  initialized: false
};

const LQIP_CACHE = new Map<string, string>();
function getBlurredLqipUri(tone: 'emerald' | 'stadium' | 'studio' = 'emerald'): string {
  const cached = LQIP_CACHE.get(tone);
  if (cached) return cached;
  const palettes: Record<'emerald' | 'stadium' | 'studio', [string, string, string, string]> = {
    emerald: ['#022c22', '#047857', '#10b981', '#facc15'],
    stadium: ['#020617', '#064e3b', '#0f172a', '#34d399'],
    studio: ['#f8fafc', '#e2e8f0', '#cbd5e1', '#10b981']
  };
  const [c1, c2, c3, accent] = palettes[tone];
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 100" preserveAspectRatio="none"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="${c1}"/><stop offset="55%" stop-color="${c2}"/><stop offset="100%" stop-color="${c3}"/></linearGradient><filter id="b"><feGaussianBlur stdDeviation="14"/></filter></defs><rect width="160" height="100" fill="url(#g)"/><g filter="url(#b)" opacity="0.72"><ellipse cx="45" cy="36" rx="46" ry="28" fill="${c3}"/><ellipse cx="122" cy="70" rx="44" ry="30" fill="${accent}" opacity="0.35"/><circle cx="80" cy="50" r="24" fill="${c1}" opacity="0.45"/></g></svg>`;
  const uri = `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
  LQIP_CACHE.set(tone, uri);
  return uri;
}

function hydrateBlurUpImage(img: HTMLImageElement): void {
  if (!img || img.dataset.blurHydrating === '1' || img.dataset.blurLoaded === '1') return;
  const targetSrc = img.getAttribute('data-src');
  const stage = (img.closest('.blur-up-stage') as HTMLElement | null) || img.parentElement;

  const markReady = () => {
    if (img.dataset.blurLoaded === '1') return;
    const finish = () => {
      img.dataset.blurLoaded = '1';
      delete img.dataset.blurHydrating;
      img.classList.remove('blur-up-pending');
      img.classList.add('is-loaded');
      if (stage) stage.classList.add('is-loaded');
    };
    if (typeof img.decode === 'function') {
      img.decode().catch(() => undefined).finally(finish);
    } else {
      finish();
    }
  };

  if (targetSrc && img.getAttribute('src') !== targetSrc) {
    img.dataset.blurHydrating = '1';
    img.classList.add('blur-up-target', 'blur-up-pending');
    img.addEventListener('load', () => {
      if (img.getAttribute('src') === targetSrc || img.dataset.fb === '1') markReady();
    }, { once: true });
    img.addEventListener('error', () => {
      const fb = img.getAttribute('data-local-fallback');
      if (fb && !img.dataset.fb) {
        img.dataset.fb = '1';
        img.addEventListener('load', markReady, { once: true });
        img.src = fb;
      } else {
        markReady();
      }
    }, { once: true });
    img.removeAttribute('data-src');
    img.src = targetSrc;
    if (img.complete && img.naturalWidth > 0) markReady();
    return;
  }

  if (img.complete && img.naturalWidth > 0) {
    img.classList.add('blur-up-target', 'is-loaded');
    if (stage) stage.classList.add('is-loaded');
    img.dataset.blurLoaded = '1';
  } else {
    img.classList.add('blur-up-target', 'blur-up-pending');
    img.addEventListener('load', markReady, { once: true });
    img.addEventListener('error', markReady, { once: true });
  }
}

let blurUpObserver: IntersectionObserver | null = null;
let blurUpMutationInit = false;

function registerBlurUpImage(img: HTMLImageElement): void {
  if (!img || img.dataset.blurRegistered === '1') return;
  img.dataset.blurRegistered = '1';

  const isPriority = img.getAttribute('fetchpriority') === 'high' || img.getAttribute('loading') === 'eager';
  if (!isPriority && !img.getAttribute('loading')) img.setAttribute('loading', 'lazy');
  if (!img.getAttribute('decoding')) img.setAttribute('decoding', 'async');

  const stage = (img.closest('.blur-up-stage') as HTMLElement | null) || img.parentElement;
  if (stage) {
    stage.classList.add('blur-up-stage');
    if (!stage.querySelector(':scope > .blur-up-lqip-layer')) {
      const tone = (img.getAttribute('data-blur-tone') as 'emerald' | 'stadium' | 'studio') ||
        (img.closest('#simolatSportingJerseysGrid') ? 'studio' : img.closest('#hero') ? 'stadium' : 'emerald');
      const layer = document.createElement('span');
      layer.className = 'blur-up-lqip-layer';
      layer.setAttribute('aria-hidden', 'true');
      layer.style.backgroundImage = `url("${getBlurredLqipUri(tone)}")`;
      stage.insertBefore(layer, stage.firstChild);
    }
  }

  const hasDeferredSrc = Boolean(img.getAttribute('data-src'));
  if (isPriority && !hasDeferredSrc) {
    if (img.complete && img.naturalWidth > 0) {
      img.dataset.blurLoaded = '1';
      img.classList.add('blur-up-target', 'is-loaded');
      if (stage) stage.classList.add('is-loaded');
    } else {
      hydrateBlurUpImage(img);
    }
    return;
  }

  img.classList.add('blur-up-target', 'blur-up-pending');
  if (!hasDeferredSrc && img.complete && img.naturalWidth > 0) {
    img.dataset.blurLoaded = '1';
    img.classList.remove('blur-up-pending');
    img.classList.add('is-loaded');
    if (stage) stage.classList.add('is-loaded');
    return;
  }

  if (blurUpObserver) {
    blurUpObserver.observe(img);
  } else {
    hydrateBlurUpImage(img);
  }
}

export function initAutomatedBlurUpImages(): void {
  if (!blurUpObserver && 'IntersectionObserver' in window) {
    blurUpObserver = new IntersectionObserver((entries, obs) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const img = entry.target as HTMLImageElement;
        obs.unobserve(img);
        hydrateBlurUpImage(img);
      });
    }, { rootMargin: '300px 0px', threshold: 0.01 });
  }

  const selector = '#hero img, #gallery img, #simolatSportingJerseysGrid img, #technical-staff img.staff-card-photo-img, img[data-blur-up]';
  document.querySelectorAll<HTMLImageElement>(selector).forEach(registerBlurUpImage);

  if (!blurUpMutationInit && typeof MutationObserver !== 'undefined') {
    blurUpMutationInit = true;
    const mainRoot = document.getElementById('main-content') || document.body;
    const mo = new MutationObserver((mutations) => {
      mutations.forEach((m) => {
        m.addedNodes.forEach((node) => {
          if (!(node instanceof HTMLElement)) return;
          if (node.tagName === 'IMG') {
            const imgEl = node as HTMLImageElement;
            if (imgEl.matches(selector)) registerBlurUpImage(imgEl);
          } else {
            node.querySelectorAll<HTMLImageElement>(selector).forEach(registerBlurUpImage);
          }
        });
      });
    });
    mo.observe(mainRoot, { childList: true, subtree: true });
  }
}

export function updateCarouselTrack(): void {
  const track = document.getElementById('photoCarouselTrack');
  if (!track) return;
  track.style.transform = `translate3d(-${photoCarouselState.currentIndex * 100}%, 0, 0)`;
  const slides = track.querySelectorAll<HTMLElement>('.photo-carousel-slide');
  const total = slides.length || photoCarouselState.totalSlides;
  const preloadSet = new Set([
    photoCarouselState.currentIndex,
    (photoCarouselState.currentIndex + 1) % total,
    (photoCarouselState.currentIndex - 1 + total) % total
  ]);
  preloadSet.forEach((slideIdx) => {
    const img = slides[slideIdx]?.querySelector<HTMLImageElement>('img');
    if (img) hydrateBlurUpImage(img);
  });
  const dots = document.querySelectorAll('#carouselIndicators .carousel-dot');
  dots.forEach((dot, idx) => dot.classList.toggle('active', idx === photoCarouselState.currentIndex));
}

export function nextCarouselSlide(): void {
  photoCarouselState.currentIndex = (photoCarouselState.currentIndex + 1) % photoCarouselState.totalSlides;
  updateCarouselTrack();
}

export function prevCarouselSlide(): void {
  photoCarouselState.currentIndex = (photoCarouselState.currentIndex - 1 + photoCarouselState.totalSlides) % photoCarouselState.totalSlides;
  updateCarouselTrack();
}

export function pausePhotoCarousel(): void {
  if (photoCarouselState.timer !== null) {
    clearInterval(photoCarouselState.timer);
    photoCarouselState.timer = null;
  }
}

export function resetCarouselTimer(): void {
  pausePhotoCarousel();
  if (photoCarouselState.autoPlay && photoCarouselState.inViewport) {
    photoCarouselState.timer = window.setInterval(nextCarouselSlide, photoCarouselState.delay);
  }
}

export function resumePhotoCarousel(): void {
  if (photoCarouselState.autoPlay && photoCarouselState.inViewport) resetCarouselTimer();
}

export function goToCarouselSlide(idx: number): void {
  photoCarouselState.currentIndex = idx;
  updateCarouselTrack();
  resetCarouselTimer();
}

export function toggleCarouselAutoPlay(): void {
  photoCarouselState.autoPlay = !photoCarouselState.autoPlay;
  const text = document.getElementById('carouselPlayPauseText');
  if (photoCarouselState.autoPlay) {
    if (text) text.textContent = 'Auto-Play Active (3.5s)';
    resumePhotoCarousel();
    showClubToast('▶ Photo Gallery auto-play resumed.');
  } else {
    if (text) text.textContent = 'Auto-Play Paused';
    pausePhotoCarousel();
    showClubToast('⏸ Photo Gallery auto-play paused.');
  }
}

function handleSwipeGesture(): void {
  const dist = photoCarouselState.touchStartX - photoCarouselState.touchEndX;
  if (dist > 45) nextCarouselSlide();
  else if (dist < -45) prevCarouselSlide();
}

function setupCarouselSwipe(): void {
  const wrapper = document.getElementById('photoCarouselWrapper');
  if (!wrapper || wrapper.dataset.swipeInitialized) return;
  wrapper.dataset.swipeInitialized = 'true';
  wrapper.addEventListener('touchstart', (e) => { photoCarouselState.touchStartX = e.changedTouches[0].screenX; pausePhotoCarousel(); }, { passive: true });
  wrapper.addEventListener('touchend', (e) => { photoCarouselState.touchEndX = e.changedTouches[0].screenX; handleSwipeGesture(); resumePhotoCarousel(); }, { passive: true });
  wrapper.addEventListener('mousedown', (e) => { photoCarouselState.isDragging = true; photoCarouselState.dragStartX = e.clientX; pausePhotoCarousel(); });
  window.addEventListener('mouseup', (e) => {
    if (photoCarouselState.isDragging) {
      photoCarouselState.isDragging = false;
      const diff = e.clientX - photoCarouselState.dragStartX;
      if (diff < -50) nextCarouselSlide();
      else if (diff > 50) prevCarouselSlide();
      resumePhotoCarousel();
    }
  });
}

export function initPhotoCarousel(): void {
  if (photoCarouselState.initialized) return;
  const wrapper = document.getElementById('photoCarouselWrapper');
  if (!wrapper) return;
  photoCarouselState.initialized = true;
  updateCarouselTrack();
  setupCarouselSwipe();
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        photoCarouselState.inViewport = entry.isIntersecting;
        if (entry.isIntersecting && photoCarouselState.autoPlay) resetCarouselTimer();
        else pausePhotoCarousel();
      });
    }, { threshold: 0.1 });
    io.observe(wrapper);
  } else {
    photoCarouselState.inViewport = true;
    resumePhotoCarousel();
  }
}

let lightboxScale = 1, lightboxPanX = 0, lightboxPanY = 0, lightboxZoomInit = false;

function applyLightboxTransform(): void {
  const img = document.getElementById('photoLightboxImg');
  const badge = document.getElementById('lightboxZoomLevel');
  if (img) {
    if (lightboxScale <= 1) { lightboxPanX = 0; lightboxPanY = 0; }
    img.style.transform = `translate(${lightboxPanX}px, ${lightboxPanY}px) scale(${lightboxScale})`;
  }
  if (badge) badge.textContent = `${Math.round(lightboxScale * 100)}%`;
  const stage = document.getElementById('photoLightboxStage');
  if (stage) stage.style.cursor = lightboxScale > 1 ? 'move' : 'grab';
}

export function adjustLightboxZoom(delta: number): void {
  lightboxScale = Math.min(4, Math.max(1, +(lightboxScale + delta).toFixed(2)));
  applyLightboxTransform();
}

export function resetLightboxZoom(): void {
  lightboxScale = 1; lightboxPanX = 0; lightboxPanY = 0;
  applyLightboxTransform();
}

function ensureLightboxPinchZoom(): void {
  if (lightboxZoomInit) return;
  const stage = document.getElementById('photoLightboxStage');
  if (!stage) return;
  lightboxZoomInit = true;
  let initialDistance = 0, initialScale = 1, isDragging = false, dragStartX = 0, dragStartY = 0, startPanX = 0, startPanY = 0, lastTapTime = 0;
  const getTouchDist = (t1: Touch, t2: Touch) => Math.hypot(t2.clientX - t1.clientX, t2.clientY - t1.clientY);
  stage.addEventListener('touchstart', (e) => {
    if (e.touches.length === 2) {
      e.preventDefault();
      initialDistance = getTouchDist(e.touches[0], e.touches[1]);
      initialScale = lightboxScale; isDragging = false;
    } else if (e.touches.length === 1) {
      const now = Date.now();
      if (now - lastTapTime < 280) {
        e.preventDefault();
        if (lightboxScale > 1.1) resetLightboxZoom();
        else { lightboxScale = 2.2; applyLightboxTransform(); }
        lastTapTime = 0; return;
      }
      lastTapTime = now;
      if (lightboxScale > 1) {
        isDragging = true; dragStartX = e.touches[0].clientX; dragStartY = e.touches[0].clientY;
        startPanX = lightboxPanX; startPanY = lightboxPanY;
      }
    }
  }, { passive: false });
  stage.addEventListener('touchmove', (e) => {
    if (e.touches.length === 2 && initialDistance > 0) {
      e.preventDefault();
      lightboxScale = Math.min(4, Math.max(1, +(initialScale * (getTouchDist(e.touches[0], e.touches[1]) / initialDistance)).toFixed(3)));
      applyLightboxTransform();
    } else if (e.touches.length === 1 && isDragging && lightboxScale > 1) {
      e.preventDefault();
      const maxPan = (lightboxScale - 1) * 180;
      lightboxPanX = Math.min(maxPan, Math.max(-maxPan, startPanX + (e.touches[0].clientX - dragStartX)));
      lightboxPanY = Math.min(maxPan, Math.max(-maxPan, startPanY + (e.touches[0].clientY - dragStartY)));
      applyLightboxTransform();
    }
  }, { passive: false });
  stage.addEventListener('touchend', (e) => {
    if (e.touches.length < 2) initialDistance = 0;
    if (e.touches.length === 0) isDragging = false;
  });
  stage.addEventListener('wheel', (e) => { e.preventDefault(); adjustLightboxZoom(e.deltaY < 0 ? 0.25 : -0.25); }, { passive: false });
  stage.addEventListener('dblclick', () => {
    if (lightboxScale > 1.1) resetLightboxZoom();
    else { lightboxScale = 2.2; applyLightboxTransform(); }
  });
  stage.addEventListener('mousedown', (e) => {
    if (lightboxScale <= 1) return;
    isDragging = true; dragStartX = e.clientX; dragStartY = e.clientY;
    startPanX = lightboxPanX; startPanY = lightboxPanY;
  });
  window.addEventListener('mousemove', (e) => {
    if (!isDragging || lightboxScale <= 1) return;
    const maxPan = (lightboxScale - 1) * 180;
    lightboxPanX = Math.min(maxPan, Math.max(-maxPan, startPanX + (e.clientX - dragStartX)));
    lightboxPanY = Math.min(maxPan, Math.max(-maxPan, startPanY + (e.clientY - dragStartY)));
    applyLightboxTransform();
  });
  window.addEventListener('mouseup', () => { isDragging = false; });
}

export function openPhotoLightbox(title: string, desc: string, src: string): void {
  ensureLightboxPinchZoom();
  const modal = document.getElementById('photoLightboxModal');
  const img = document.getElementById('photoLightboxImg') as HTMLImageElement | null;
  const t = document.getElementById('photoLightboxTitle');
  const d = document.getElementById('photoLightboxDesc');
  resetLightboxZoom();
  if (img) {
    const entry = IMAGE_FALLBACKS.find((item) => item.directUrl === src || item.localPath === src || item.ibbUrl === src);
    img.dataset.fb = '';
    img.onerror = entry ? function (this: HTMLImageElement) {
      if (!this.dataset.fb) {
        this.dataset.fb = '1';
        this.src = this.src === entry.directUrl ? entry.localPath : entry.directUrl;
      }
    } : null;
    img.src = src.startsWith('/assets/') ? src : (entry ? entry.directUrl : src);
  }
  if (t) t.textContent = title;
  if (d) d.textContent = desc;
  if (modal) modal.classList.add('open');
  loadEffects().then((m) => m.playAcousticSound?.('whistle')).catch(() => {});
}

export function closePhotoLightbox(e?: Event): void {
  const target = e?.target as HTMLElement | null;
  if (e && target !== e.currentTarget && !target?.classList.contains('cinema-close-btn') && !target?.classList.contains('photo-close-action')) return;
  const modal = document.getElementById('photoLightboxModal');
  if (modal) modal.classList.remove('open');
  resetLightboxZoom();
}

/* ============================================================================
   JERSEY CUSTOMIZER (#liveShirtPreview 360° STUDIO) & MEGASTORE STOCK/CART
   ============================================================================ */
let currentShirtEdition = 'home', currentSize = 'L';

export function setShirtEdition(ed: string, btn?: HTMLElement | null): void {
  document.querySelectorAll('#btnKitHome, #btnKitAway, #btnKitThird').forEach((b) => b.classList.remove('active'));
  if (btn) btn.classList.add('active');
  currentShirtEdition = ed;
  const shirt = document.getElementById('liveShirtPreview');
  if (shirt) {
    shirt.classList.remove('home', 'away', 'third');
    shirt.classList.add(ed);
  }
}

export function updateLiveShirt(): void {
  const name = (document.getElementById('inputCustomName') as HTMLInputElement | null)?.value.trim() || 'NAME';
  const num = (document.getElementById('inputCustomNumber') as HTMLInputElement | null)?.value.trim() || '10';
  const nEl = document.getElementById('shirtBackNameText');
  const uEl = document.getElementById('shirtBackNumText');
  if (nEl) nEl.textContent = name.toUpperCase();
  if (uEl) uEl.textContent = num;
}

export function selectSize(sz: string, btn: HTMLElement): void {
  btn.parentElement?.querySelectorAll('.tab-btn').forEach((b) => b.classList.remove('active'));
  btn.classList.add('active');
  currentSize = sz;
}

export function triggerOrderJerseyBounce(): void {
  const orderButtons = document.querySelectorAll('.btn-order-jersey');
  const badge = document.getElementById('cartCountBadge');
  orderButtons.forEach((b) => b.classList.remove('jersey-bounce-active'));
  if (badge) badge.classList.remove('jersey-bounce-active');
  requestAnimationFrame(() => requestAnimationFrame(() => {
    orderButtons.forEach((b) => b.classList.add('jersey-bounce-active'));
    if (badge) badge.classList.add('jersey-bounce-active');
    setTimeout(() => {
      orderButtons.forEach((b) => b.classList.remove('jersey-bounce-active'));
      if (badge) badge.classList.remove('jersey-bounce-active');
    }, 800);
  }));
}

export function toggleCartDrawer(): void {
  const drawer = document.getElementById('cartDrawer');
  if (drawer) drawer.classList.toggle('open');
}

export function addCustomJerseyToCart(): void {
  const name = (document.getElementById('inputCustomName') as HTMLInputElement | null)?.value.trim().toUpperCase() || 'CUSTOM';
  const num = (document.getElementById('inputCustomNumber') as HTMLInputElement | null)?.value.trim() || '10';
  incrementCartUI({
    name: `Official 2026/27 ${currentShirtEdition.toUpperCase()} Kit`,
    details: `Custom: ${name} #${num} (Size ${currentSize})`,
    price: '€85.00'
  }, true);
  triggerOrderJerseyBounce();
  toggleCartDrawer();
  loadEffects().then((m) => m.triggerConfetti?.()).catch(() => {});
}

export async function checkoutCart(): Promise<void> {
  const { cartItemsStore, saveRecentUserOrder, parseJsonResponse } = await import('./shared');
  const totalEl = document.getElementById('cartSubtotal');
  const totalLabel = totalEl ? (totalEl.textContent || '€85.00') : '€85.00';
  let createdOrderNumber = '';
  try {
    const res = await fetch('/api/orders', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        customerName: 'Simolat Club Supporter',
        destination: 'Ikoyi SW, Lagos, Nigeria',
        totalLabel,
        items: cartItemsStore.slice()
      })
    });
    const data = await parseJsonResponse<{ ok?: boolean; order?: { orderNumber?: string } }>(res);
    if (data && data.ok && data.order && data.order.orderNumber) {
      createdOrderNumber = data.order.orderNumber;
      saveRecentUserOrder(createdOrderNumber);
    }
  } catch (err) {
    console.warn('Order API sync fallback triggered:', err instanceof Error ? err.message : err);
  }
  toggleCartDrawer();
  loadEffects().then((m) => m.triggerConfetti?.()).catch(() => {});
  if (createdOrderNumber) {
    showClubToast(`🛒 Order Confirmed (${createdOrderNumber})! Opening live shipping tracker...`);
    loadModals().then((m) => m.openOrderStatusModal?.(createdOrderNumber)).catch(() => {});
  } else {
    showClubToast('🛒 Order Confirmed! Your official Simolat Football Academy kit is being dispatched from St. Simolat Arena.');
  }
}

export function syncJerseyStockCard(card: Element | null): void {
  if (!card) return;
  const stock = Math.max(0, parseInt(card.getAttribute('data-stock') || '0', 10));
  const badge = card.querySelector('.jersey-stock-badge') as HTMLElement | null;
  const countdown = card.querySelector('.jersey-stock-countdown') as HTMLElement | null;
  const orderBtn = card.querySelector('.btn-order-jersey') as HTMLElement | null;
  const notifyBtn = card.querySelector('.btn-notify-stock') as HTMLElement | null;
  if (stock <= 0) {
    if (badge) { badge.textContent = 'Out of Stock (0)'; badge.classList.remove('low-stock-pulse'); badge.style.background = '#fef2f2'; badge.style.color = '#dc2626'; badge.style.border = '1px solid #ef4444'; }
    if (countdown) { countdown.textContent = '⛔ Sold Out (0 units left)'; countdown.classList.remove('low-stock-pulse'); countdown.style.background = 'rgba(15,23,42,0.55)'; countdown.style.color = '#fca5a5'; countdown.style.border = '1px solid rgba(239,68,68,0.5)'; }
    if (orderBtn) orderBtn.style.display = 'none';
    if (notifyBtn) notifyBtn.style.display = 'inline-flex';
    return;
  }
  if (orderBtn) orderBtn.style.display = 'inline-block';
  if (notifyBtn) notifyBtn.style.display = 'none';
  if (stock < 5) {
    const unitLabel = stock === 1 ? 'unit' : 'units';
    if (badge) { badge.textContent = `🔥 Only ${stock} Left!`; badge.classList.add('low-stock-pulse'); badge.style.background = '#fef2f2'; badge.style.color = '#dc2626'; badge.style.border = '1.5px solid #ef4444'; }
    if (countdown) { countdown.textContent = `🔥 Hurry! Only ${stock} ${unitLabel} left in stock`; countdown.classList.add('low-stock-pulse'); countdown.style.background = 'rgba(220,38,38,0.25)'; countdown.style.color = '#fecaca'; countdown.style.border = '1.5px solid #ef4444'; }
  } else {
    if (badge) { badge.textContent = `In Stock: ${stock}`; badge.classList.remove('low-stock-pulse'); badge.style.background = '#ecfdf5'; badge.style.color = '#047857'; badge.style.border = '1px solid #10b981'; }
    if (countdown) { countdown.textContent = `📦 Stock Countdown: ${stock} units left`; countdown.classList.remove('low-stock-pulse'); countdown.style.background = 'rgba(16,185,129,0.16)'; countdown.style.color = '#6ee7b7'; countdown.style.border = '1px solid rgba(16,185,129,0.45)'; }
  }
}

export function syncAllJerseyStockUI(): void {
  document.querySelectorAll('.sporting-jersey-card').forEach((card) => syncJerseyStockCard(card));
}

export function orderSportingJersey(jerseyName: string, priceNaira: number, clickedBtn: HTMLElement | null = null): void {
  const card = clickedBtn ? clickedBtn.closest('.sporting-jersey-card') : null;
  if (card) {
    const currentStock = Math.max(0, parseInt(card.getAttribute('data-stock') || '0', 10));
    if (currentStock <= 0) {
      syncJerseyStockCard(card);
      showClubToast(`⛔ ${jerseyName} is currently out of stock. Use "Email Me When Back in Stock" below!`);
      return;
    }
    card.setAttribute('data-stock', String(currentStock - 1));
    syncJerseyStockCard(card);
  }
  incrementCartUI({
    name: jerseyName,
    details: 'Official 2026/2027 Simolat Sporting Match Edition',
    price: `₦${Number(priceNaira).toLocaleString()}`
  }, false);
  showClubToast(`🛍️ Added ${jerseyName} — ₦${Number(priceNaira).toLocaleString()} (18,000 Naira) to your order!`);
  triggerOrderJerseyBounce();
  void getCartCount();
}

let shirtAutoRotateRaf: number | null = null;
let lastShirtFrameTime = 0, currentShirtAngle = 0, currentShirtZoom = 1, currentShirtViewMode = '3d';

function applyShirtTransform(opts: { instant?: boolean } = {}): void {
  const shirt = document.getElementById('liveShirtPreview');
  const shadow = document.getElementById('kit360Shadow');
  const normAngle = ((currentShirtAngle % 360) + 360) % 360;
  if (shirt) {
    if (opts.instant) shirt.classList.add('is-scrubbing');
    else shirt.classList.remove('is-scrubbing');
    const rad = (normAngle * Math.PI) / 180;
    const tiltX = currentShirtViewMode === '2d' ? 0 : (-3 + Math.sin(rad) * 2.5);
    const targetY = currentShirtViewMode === '2d' ? 180 : currentShirtAngle;
    const lightShift = 18 + ((Math.sin(rad) + 1) * 32);
    shirt.style.setProperty('--kit-light-pos', `${lightShift.toFixed(1)}%`);
    shirt.setAttribute('data-rotation-angle', String(Math.round(currentShirtAngle)));
    shirt.style.transform = `scale(${currentShirtZoom.toFixed(2)}) rotateX(${tiltX.toFixed(2)}deg) rotateY(${targetY.toFixed(1)}deg)`;
  }
  if (shadow) {
    const rad = (normAngle * Math.PI) / 180;
    const scaleX = (0.72 + Math.abs(Math.cos(rad)) * 0.28) * Math.min(1.25, 0.85 + currentShirtZoom * 0.15);
    const shiftX = Math.sin(rad) * 14;
    shadow.style.transform = `translateX(calc(-50% + ${shiftX.toFixed(1)}px)) scaleX(${scaleX.toFixed(2)})`;
  }
}

export function setShirtRotation(deg: number | string, opts: { instant?: boolean; fromSlider?: boolean; fromPreset?: boolean } = {}): void {
  if ((opts.fromSlider || opts.fromPreset) && shirtAutoRotateRaf !== null) {
    toggleShirtAutoRotate();
  }
  const rawAngle = Number(deg);
  const safeRaw = Number.isFinite(rawAngle) ? rawAngle : 0;
  const normAngle = ((safeRaw % 360) + 360) % 360;
  currentShirtAngle = opts.fromSlider && safeRaw === 360 ? 360 : normAngle;
  if (currentShirtViewMode === '2d' && Math.round(normAngle) !== 180) {
    currentShirtViewMode = '3d';
    const stage = document.getElementById('kit360Stage');
    const btn3D = document.getElementById('btnViewMode3D');
    const btn2D = document.getElementById('btnViewMode2D');
    if (stage) stage.classList.remove('kit-mode-2d');
    if (btn3D) { btn3D.classList.add('active'); btn3D.setAttribute('aria-pressed', 'true'); }
    if (btn2D) { btn2D.classList.remove('active'); btn2D.setAttribute('aria-pressed', 'false'); }
  }
  const displayAngle = Math.round(normAngle);
  const sliderVal = Math.round(currentShirtAngle);
  const slider = document.getElementById('shirtRotateSlider') as HTMLInputElement | null;
  const badge = document.getElementById('shirtAngleBadge');
  const sideLabel = currentShirtViewMode === '2d' ? '2D Flat Front'
    : normAngle >= 135 && normAngle <= 225 ? 'Front'
    : normAngle > 45 && normAngle < 135 ? 'Right Side'
    : normAngle > 225 && normAngle < 315 ? 'Left Side' : 'Back';
  applyShirtTransform(opts);
  if (slider) {
    if (!opts.fromSlider) slider.value = String(sliderVal);
    slider.setAttribute('aria-valuenow', String(sliderVal));
    slider.setAttribute('aria-valuetext', `${sliderVal} degrees, ${sideLabel} view`);
  }
  if (badge) {
    badge.textContent = `${sliderVal}° (${sideLabel})`;
  }
  document.querySelectorAll('.kit-angle-preset-btn').forEach((btn) => {
    const preset = Number(btn.getAttribute('data-preset-angle'));
    btn.classList.toggle('active', displayAngle === preset || (preset === 0 && displayAngle === 360));
  });
}

export function setShirtViewMode(mode: string): void {
  currentShirtViewMode = mode === '2d' ? '2d' : '3d';
  const stage = document.getElementById('kit360Stage');
  const btn3D = document.getElementById('btnViewMode3D');
  const btn2D = document.getElementById('btnViewMode2D');
  if (stage) stage.classList.toggle('kit-mode-2d', currentShirtViewMode === '2d');
  if (btn3D) {
    btn3D.classList.toggle('active', currentShirtViewMode === '3d');
    btn3D.setAttribute('aria-pressed', String(currentShirtViewMode === '3d'));
  }
  if (btn2D) {
    btn2D.classList.toggle('active', currentShirtViewMode === '2d');
    btn2D.setAttribute('aria-pressed', String(currentShirtViewMode === '2d'));
  }
  if (currentShirtViewMode === '2d') {
    if (shirtAutoRotateRaf !== null) toggleShirtAutoRotate();
    setShirtRotation(180);
  } else {
    applyShirtTransform();
  }
}

export function setShirtZoom(zoomVal: number | string, opts: { fromSlider?: boolean } = {}): void {
  const clamped = Math.min(1.85, Math.max(1, Number(zoomVal) || 1));
  currentShirtZoom = Math.round(clamped * 20) / 20;
  const pct = Math.round(currentShirtZoom * 100);
  const zoomSlider = document.getElementById('shirtZoomSlider') as HTMLInputElement | null;
  const zoomBadge = document.getElementById('shirtZoomBadge');
  if (zoomSlider && !opts.fromSlider) zoomSlider.value = String(pct);
  if (zoomBadge) zoomBadge.textContent = `${pct}%`;
  applyShirtTransform({ instant: false });
}

export function toggleShirtAutoRotate(): void {
  const btn = document.getElementById('btnPlayPause360');
  const shirt = document.getElementById('liveShirtPreview');
  if (shirtAutoRotateRaf !== null) {
    cancelAnimationFrame(shirtAutoRotateRaf);
    shirtAutoRotateRaf = null;
    if (shirt) shirt.classList.remove('is-scrubbing');
    if (btn) {
      btn.textContent = '▶ Play';
      btn.style.background = '#047857';
      btn.style.borderColor = '#064e3b';
      btn.setAttribute('aria-pressed', 'false');
    }
    return;
  }
  if (currentShirtViewMode === '2d') setShirtViewMode('3d');
  if (btn) {
    btn.textContent = '⏸ Pause';
    btn.style.background = '#b91c1c';
    btn.style.borderColor = '#991b1b';
    btn.setAttribute('aria-pressed', 'true');
  }
  lastShirtFrameTime = performance.now();
  const step = (now: number) => {
    const dt = Math.min(50, now - lastShirtFrameTime);
    lastShirtFrameTime = now;
    setShirtRotation((currentShirtAngle + dt * 0.09) % 360, { instant: true });
    shirtAutoRotateRaf = requestAnimationFrame(step);
  };
  shirtAutoRotateRaf = requestAnimationFrame(step);
}

let kitStageInitialized = false;
export function initKit360StageInteraction(): void {
  if (kitStageInitialized) return;
  const stage = document.getElementById('kit360Stage');
  if (!stage) return;
  kitStageInitialized = true;
  const grabLabel = document.getElementById('kitGrabLabel');
  setShirtRotation(0);
  let dragging = false, startX = 0, startAngle = 0;
  const onPointerDown = (e: PointerEvent) => {
    if (currentShirtViewMode === '2d') setShirtViewMode('3d');
    if (shirtAutoRotateRaf !== null) toggleShirtAutoRotate();
    dragging = true;
    startX = e.clientX;
    startAngle = currentShirtAngle;
    stage.classList.add('is-dragging');
    if (grabLabel) grabLabel.textContent = 'Rotating 360°...';
    if (stage.setPointerCapture) stage.setPointerCapture(e.pointerId);
  };
  const onPointerMove = (e: PointerEvent) => {
    if (!dragging) return;
    setShirtRotation(startAngle + (e.clientX - startX) * 0.9, { instant: true });
  };
  const onPointerUp = (e: PointerEvent) => {
    if (!dragging) return;
    dragging = false;
    stage.classList.remove('is-dragging');
    if (grabLabel) grabLabel.textContent = 'Drag 360° • Scroll to Zoom';
    const shirt = document.getElementById('liveShirtPreview');
    if (shirt) shirt.classList.remove('is-scrubbing');
    if (stage.releasePointerCapture && stage.hasPointerCapture && stage.hasPointerCapture(e.pointerId)) {
      stage.releasePointerCapture(e.pointerId);
    }
  };
  stage.addEventListener('pointerdown', onPointerDown);
  stage.addEventListener('pointermove', onPointerMove);
  stage.addEventListener('pointerup', onPointerUp);
  stage.addEventListener('pointercancel', onPointerUp);
  stage.addEventListener('wheel', (e) => {
    e.preventDefault();
    setShirtZoom(currentShirtZoom + (e.deltaY < 0 ? 0.1 : -0.1));
  }, { passive: false });
}

export function openRestockEmailPrompt(btnEl: HTMLElement): void {
  const card = btnEl.closest('.sporting-jersey-card');
  const box = card ? (card.querySelector('.restock-inline-box') as HTMLElement | null) : null;
  if (!box || !card) return;
  const jerseyId = card.getAttribute('data-jersey-id') || '';
  const jerseyName = card.getAttribute('data-jersey-name') || 'Simolat Jersey';
  box.style.display = 'block';
  box.innerHTML = `<form onsubmit="saveRestockEmail(event,'${jerseyId}','${jerseyName.replace(/'/g, "\\'")}')" style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;"><input type="email" required placeholder="Enter your email for restock alert..." style="flex:1;min-width:170px;background:#1e293b;border:1.5px solid #38bdf8;border-radius:8px;padding:8px 10px;font-size:.78rem;color:#fff;outline:none;"/><button type="submit" style="background:#0ea5e9;color:#fff;border:none;border-radius:8px;padding:8px 12px;font-size:.76rem;font-weight:900;cursor:pointer;">Save Alert</button></form>`;
}

export function saveRestockEmail(e: Event, jerseyId: string, jerseyName: string): void {
  e.preventDefault();
  const form = e.target as HTMLFormElement;
  const email = (form.querySelector('input[type="email"]') as HTMLInputElement | null)?.value.trim() || '';
  if (!email) return;
  const storageKey = 'simolat_jersey_restock_alerts';
  let alerts: Array<Record<string, string>> = [];
  try { alerts = JSON.parse(localStorage.getItem(storageKey) || '[]'); } catch { alerts = []; }
  alerts.push({ jerseyId, jerseyName, email, savedAt: new Date().toISOString() });
  localStorage.setItem(storageKey, JSON.stringify(alerts));
  const box = form.closest('.restock-inline-box');
  if (box) box.innerHTML = `<div style="font-size:.78rem;font-weight:800;color:#7dd3fc;">✅ Saved! We will email <strong>${email}</strong> when ${jerseyName} is back in stock.</div>`;
  showClubToast(`📧 Restock alert saved for ${email}!`);
}

export function openSizeGuideModal(): void {
  const modal = document.getElementById('jerseySizeGuideModal');
  if (modal) modal.classList.add('open');
}

export function closeSizeGuideModal(e?: Event): void {
  if (e && e.target !== e.currentTarget) return;
  const modal = document.getElementById('jerseySizeGuideModal');
  if (modal) modal.classList.remove('open');
}

let jerseyObserverInit = false;
export function initMediaSection(): void {
  initAutomatedBlurUpImages();
  initPhotoCarousel();
  initKit360StageInteraction();
  syncAllJerseyStockUI();
  if (!jerseyObserverInit) {
    jerseyObserverInit = true;
    const grid = document.getElementById('simolatSportingJerseysGrid');
    if (grid && typeof MutationObserver !== 'undefined') {
      const observer = new MutationObserver((mutations) => {
        mutations.forEach((m) => {
          if (m.type === 'attributes' && m.attributeName === 'data-stock') {
            syncJerseyStockCard(m.target as Element);
          }
        });
      });
      grid.querySelectorAll('.sporting-jersey-card').forEach((card) => {
        observer.observe(card, { attributes: true, attributeFilter: ['data-stock'] });
      });
    }
  }
}

Object.assign(window, {
  initPhotoCarousel,
  pausePhotoCarousel,
  resumePhotoCarousel,
  nextCarouselSlide,
  prevCarouselSlide,
  goToCarouselSlide,
  toggleCarouselAutoPlay,
  adjustLightboxZoom,
  resetLightboxZoom,
  openPhotoLightbox,
  closePhotoLightbox,
  setShirtEdition,
  updateLiveShirt,
  selectSize,
  addCustomJerseyToCart,
  toggleCartDrawer,
  checkoutCart,
  orderSportingJersey,
  setShirtViewMode,
  setShirtZoom,
  setShirtRotation,
  toggleShirtAutoRotate,
  openRestockEmailPrompt,
  saveRestockEmail,
  openSizeGuideModal,
  closeSizeGuideModal,
  initMediaSection,
  OFFICIAL_MEDIA_ARCHIVE,
  USER_STORED_IMAGE_URLS
});

if (document.readyState !== 'loading') {
  initMediaSection();
} else {
  document.addEventListener('DOMContentLoaded', initMediaSection, { once: true });
}
