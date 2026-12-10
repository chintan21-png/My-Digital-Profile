import { useState, useEffect } from 'react';

/**
 * Layout-thrash-free scroll spy hook.
 * Caches section `offsetTop` positions on resize/mutation/fonts-ready instead of
 * reading layout geometry on every scroll frame.
 */
export const useScrollSpy = (sectionIds = [], offset = 120) => {
  const [activeId, setActiveId] = useState(sectionIds[0] || '');

  useEffect(() => {
    if (!sectionIds.length) return undefined;

    let rafId = null;
    let cachedOffsets = [];

    const measureOffsets = () => {
      cachedOffsets = sectionIds.map((id) => {
        const el = document.getElementById(id);
        return {
          id,
          top: el ? el.getBoundingClientRect().top + window.scrollY : Infinity,
        };
      });
    };

    const evaluate = () => {
      rafId = null;
      if (!cachedOffsets.length) measureOffsets();

      const scrollPosition = window.scrollY + offset;

      for (let i = cachedOffsets.length - 1; i >= 0; i--) {
        const item = cachedOffsets[i];
        if (item.top !== Infinity && scrollPosition >= item.top) {
          setActiveId((prev) => (prev === item.id ? prev : item.id));
          return;
        }
      }

      if (window.scrollY < 100 && sectionIds.length > 0) {
        const fallback = sectionIds[0];
        setActiveId((prev) => (prev === fallback ? prev : fallback));
      }
    };

    const handleScroll = () => {
      if (rafId === null) {
        rafId = window.requestAnimationFrame(evaluate);
      }
    };

    const handleRefresh = () => {
      measureOffsets();
      evaluate();
    };

    measureOffsets();
    evaluate();

    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', handleRefresh, { passive: true });

    const observer =
      typeof MutationObserver !== 'undefined'
        ? new MutationObserver(handleRefresh)
        : null;
    const mainEl = document.querySelector('main') || document.body;
    if (observer && mainEl) {
      observer.observe(mainEl, { childList: true, subtree: false });
    }
    document.fonts?.ready?.then(handleRefresh).catch(() => {});

    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleRefresh);
      observer?.disconnect();
      if (rafId !== null) window.cancelAnimationFrame(rafId);
    };
  }, [sectionIds, offset]);

  return activeId;
};
