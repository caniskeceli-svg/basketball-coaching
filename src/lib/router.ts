import { useEffect, useState } from 'react';

/** Hash tabanlı küçük yönlendirici: GitHub Pages'te sunucu ayarı gerektirmez. */
export function parseHash(hash: string): string[] {
  return hash.replace(/^#\/?/, '').split('/').filter(Boolean).map((s) => {
    try {
      return decodeURIComponent(s);
    } catch {
      return s;
    }
  });
}

export function useRoute(): string[] {
  const [route, setRoute] = useState(readRoute);
  useEffect(() => {
    const on = () => {
      setRoute(readRoute());
      window.scrollTo(0, 0);
    };
    window.addEventListener('hashchange', on);
    return () => window.removeEventListener('hashchange', on);
  }, []);
  return route;
}

let legacyFamilyLink = false;
function readRoute() {
  const parts = parseHash(window.location.hash);
  if (parts[0] === 'aile' && parts[1]) {
    // Old shared links contain a permanent credential. Drop it before rendering the route.
    window.history.replaceState(window.history.state, '', href('aile'));
    legacyFamilyLink = true;
  }
  if (parts[0] !== 'aile') legacyFamilyLink = false;
  if (legacyFamilyLink) return ['aile', 'legacy'];
  return parts;
}

export const href = (...parts: string[]) => '#/' + parts.map(encodeURIComponent).join('/');
export const go = (...parts: string[]) => {
  window.location.hash = href(...parts);
};
