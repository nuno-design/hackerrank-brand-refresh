import { useEffect } from 'react';
import gsap from 'gsap';

export function ChakraLoadingMark() {
  return <div className="chakra-loading-mark" aria-hidden="true">{Array.from({length: 8}, (_, i) => <i key={i} style={{transform: `rotate(${i * 45}deg)`}} />)}</div>;
}

// Carry the same mark through a normal document navigation into Chakra.
export function ChakraNavigationTransition() {
  useEffect(() => {
    let curtain, tween;
    let leaving = false;
    const click = event => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const link = event.target.closest?.('a[href]');
      if (!link || link.target || link.hasAttribute('download')) return;
      const url = new URL(link.href, location.href);
      if (url.origin !== location.origin || url.pathname.replace(/\/$/, '') !== '/hiring/chakra' || location.pathname === url.pathname) return;
      if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      event.preventDefault();
      if (leaving) return;
      leaving = true;
      curtain = document.createElement('div');
      curtain.className = 'chakra-route-curtain';
      curtain.setAttribute('aria-hidden', 'true');
      curtain.innerHTML = '<div class="chakra-loading-mark">' + Array.from({length: 8}, (_, i) => '<i style="transform:rotate(' + i * 45 + 'deg)"></i>').join('') + '</div>';
      document.body.append(curtain);
      tween = gsap.fromTo(curtain, {opacity: 0}, {opacity: 1, duration: .32, ease: 'power2.inOut', onComplete: () => location.assign(url.href)});
    };
    const restore = () => { leaving = false; tween?.kill(); curtain?.remove(); };
    document.addEventListener('click', click);
    window.addEventListener('pageshow', restore);
    return () => { restore(); document.removeEventListener('click', click); window.removeEventListener('pageshow', restore); };
  }, []);
  return null;
}
