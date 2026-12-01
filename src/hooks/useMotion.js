import { useEffect, useLayoutEffect, useState } from 'react';

export function useReducedMotion() {
  const [reduced, setReduced] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  useEffect(() => { const media = window.matchMedia('(prefers-reduced-motion: reduce)'); const change = () => setReduced(media.matches); media.addEventListener('change', change); return () => media.removeEventListener('change', change); }, []);
  return reduced;
}

/** Reset only after a block leaves the viewport, so it can enter from either edge. */
export function applyRevealEntry(entry) {
  const el = entry.target;
  if (entry.isIntersecting) {
    if (typeof entry.boundingClientRect.top === 'number') el.dataset.enterFrom = entry.boundingClientRect.top < 0 ? 'up' : 'down';
    el.dataset.visible = 'true';
  }
  else { el.dataset.visible = 'false'; el.dataset.enterFrom = entry.boundingClientRect.bottom <= 0 ? 'up' : 'down'; }
}

export function useScrollMotion(reduced) {
  useLayoutEffect(() => {
    document.documentElement.dataset.reducedMotion = String(reduced);
    if (reduced || !('IntersectionObserver' in window)) return;
    const tracked = new Set();
    const selector = '.reveal, .gallery-card, .experience-row, .skill-group, .contact > *, .case-heading, .case-cover, .case-facts, .case-copy, .walkthrough, .case-next';
    const observer = new IntersectionObserver(entries => entries.forEach(applyRevealEntry), { threshold: 0 });
    const register = () => {
      tracked.forEach(el => { if (!el.isConnected) { observer.unobserve(el); tracked.delete(el); } });
      document.querySelectorAll(selector).forEach(el => {
        if (tracked.has(el)) return;
        tracked.add(el); const rect = el.getBoundingClientRect();
        el.dataset.enterFrom = rect.bottom <= 0 ? 'up' : 'down';
        el.dataset.visible = 'false';
        el.dataset.motion = 'reveal'; observer.observe(el);
      });
    };
    register(); const mutations = new MutationObserver(register); mutations.observe(document.getElementById('root') || document.body, {childList: true, subtree: true});
    return () => { observer.disconnect(); mutations.disconnect(); tracked.forEach(el => {delete el.dataset.motion; delete el.dataset.visible;}); };
  }, [reduced]);
}

export function useScrollProgress() {
  const [scrolled, setScrolled] = useState(false);
  const [active, setActive] = useState('work');
  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0; const y = window.scrollY, max = document.documentElement.scrollHeight - window.innerHeight;
      document.documentElement.style.setProperty('--scroll-progress', String(max > 0 ? Math.min(1, Math.max(0, y / max)) : 0));
      setScrolled(y > 80);
      const contact = document.getElementById('contact'), about = document.getElementById('about');
      setActive(document.getElementById('homeView')?.hidden ? 'work' : contact?.getBoundingClientRect().top < window.innerHeight * .55 ? 'contact' : about?.getBoundingClientRect().top < window.innerHeight * .55 ? 'about' : 'work');
    };
    const onScroll = () => { if (!frame) frame = requestAnimationFrame(update); };
    update(); window.addEventListener('scroll', onScroll, {passive:true}); window.addEventListener('resize', onScroll);
    return () => { cancelAnimationFrame(frame); window.removeEventListener('scroll', onScroll); window.removeEventListener('resize', onScroll); };
  }, []);
  return { scrolled, active };
}

export function useTilt(reduced) {
  return {
    onPointerMove(e) {
      if (reduced || e.pointerType !== 'mouse') return;
      const r = e.currentTarget.getBoundingClientRect();
      e.currentTarget.style.setProperty('--tilt-x', ((.5 - (e.clientY-r.top)/r.height)*3).toFixed(2)+'deg');
      e.currentTarget.style.setProperty('--tilt-y', (((e.clientX-r.left)/r.width-.5)*4).toFixed(2)+'deg');
    },
    onPointerLeave(e) { e.currentTarget.style.setProperty('--tilt-x','0deg');e.currentTarget.style.setProperty('--tilt-y','0deg'); },
  };
}
