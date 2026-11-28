import { useEffect, useMemo, useRef, useState, type ImgHTMLAttributes } from 'react';

export type BlurPlaceholderTone = 'emerald' | 'stadium' | 'studio';

interface BlurUpImageProps extends Omit<ImgHTMLAttributes<HTMLImageElement>, 'src'> {
  src: string;
  alt: string;
  priority?: boolean;
  placeholderTone?: BlurPlaceholderTone;
  wrapperClassName?: string;
  rootMargin?: string;
}

function buildBlurredSvgPlaceholder(tone: BlurPlaceholderTone): string {
  const palettes: Record<BlurPlaceholderTone, [string, string, string, string]> = {
    emerald: ['#022c22', '#047857', '#10b981', '#facc15'],
    stadium: ['#020617', '#064e3b', '#0f172a', '#34d399'],
    studio: ['#f8fafc', '#e2e8f0', '#cbd5e1', '#10b981'],
  };
  const [c1, c2, c3, accent] = palettes[tone];
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 100" preserveAspectRatio="none"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="${c1}"/><stop offset="55%" stop-color="${c2}"/><stop offset="100%" stop-color="${c3}"/></linearGradient><filter id="b"><feGaussianBlur stdDeviation="14"/></filter></defs><rect width="160" height="100" fill="url(#g)"/><g filter="url(#b)" opacity="0.72"><ellipse cx="45" cy="36" rx="46" ry="28" fill="${c3}"/><ellipse cx="122" cy="70" rx="44" ry="30" fill="${accent}" opacity="0.35"/><circle cx="80" cy="50" r="24" fill="${c1}" opacity="0.45"/></g></svg>`;
  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
}

export function BlurUpImage({
  src,
  alt,
  priority = false,
  placeholderTone = 'emerald',
  wrapperClassName = '',
  className = '',
  rootMargin = '280px 0px',
  onLoad,
  onError,
  ...rest
}: BlurUpImageProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const imgRef = useRef<HTMLImageElement>(null);
  const [shouldLoad, setShouldLoad] = useState<boolean>(priority);
  const [isLoaded, setIsLoaded] = useState<boolean>(false);

  const lqipDataUri = useMemo(() => buildBlurredSvgPlaceholder(placeholderTone), [placeholderTone]);

  // Reset loaded state when src changes dynamically
  useEffect(() => {
    setIsLoaded(false);
    if (priority) setShouldLoad(true);
  }, [src, priority]);

  // Automated IntersectionObserver lazy-loading for non-priority images
  useEffect(() => {
    if (priority || shouldLoad) return;
    const node = containerRef.current;
    if (!node || typeof IntersectionObserver === 'undefined') {
      setShouldLoad(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setShouldLoad(true);
          observer.disconnect();
        }
      },
      { rootMargin, threshold: 0.01 }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [priority, shouldLoad, rootMargin]);

  // Handle cached / synchronously complete images smoothly
  useEffect(() => {
    const img = imgRef.current;
    if (!shouldLoad || !img) return;
    if (img.complete && img.naturalWidth > 0) {
      setIsLoaded(true);
    }
  }, [shouldLoad, src]);

  const handleImageLoad: React.ReactEventHandler<HTMLImageElement> = (e) => {
    const img = e.currentTarget;
    if (typeof img.decode === 'function') {
      img
        .decode()
        .catch(() => undefined)
        .finally(() => setIsLoaded(true));
    } else {
      setIsLoaded(true);
    }
    onLoad?.(e);
  };

  const handleImageError: React.ReactEventHandler<HTMLImageElement> = (e) => {
    setIsLoaded(true);
    onError?.(e);
  };

  return (
    <div ref={containerRef} className={`relative overflow-hidden ${wrapperClassName}`}>
      {/* Blurred LQIP Backdrop (fades out using GPU-composited opacity + transform) */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 bg-cover bg-center transition-[opacity,transform] duration-500 ease-out ${
          isLoaded ? 'opacity-0 scale-100' : 'opacity-100 scale-105'
        }`}
        style={{ backgroundImage: `url("${lqipDataUri}")` }}
      />

      {/* Progressive High-Res Image */}
      <img
        ref={imgRef}
        src={shouldLoad ? src : lqipDataUri}
        alt={alt}
        loading={priority ? 'eager' : 'lazy'}
        decoding="async"
        fetchPriority={priority ? 'high' : 'auto'}
        onLoad={shouldLoad ? handleImageLoad : undefined}
        onError={shouldLoad ? handleImageError : undefined}
        className={`transition-[opacity,transform] duration-500 ease-out ${
          isLoaded || (priority && !shouldLoad) ? 'opacity-100 scale-100' : 'opacity-0 scale-[1.03]'
        } ${className}`}
        {...rest}
      />
    </div>
  );
}
