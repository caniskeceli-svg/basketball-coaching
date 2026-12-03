export type PlayerBinding = { id: string; name: string; device: string };

const PLAYER_KEY = 'basket-taktik-platform.binding';
const uuid = /^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/;

export function playerBinding(): PlayerBinding | null {
  try {
    const data = JSON.parse(localStorage.getItem(PLAYER_KEY) ?? 'null') as Partial<PlayerBinding> | null;
    if (!data || typeof data.id !== 'string' || !uuid.test(data.id) || typeof data.device !== 'string'
      || !uuid.test(data.device) || typeof data.name !== 'string' || data.name.length > 24) return null;
    return { id: data.id, name: data.name, device: data.device };
  } catch {
    return null;
  }
}

export function savePlayerBinding(binding: PlayerBinding | null) {
  if (binding) localStorage.setItem(PLAYER_KEY, JSON.stringify(binding));
  else localStorage.removeItem(PLAYER_KEY);
}

export const managedWorkspace = typeof location !== 'undefined' && new URLSearchParams(location.search).get('oyuncu') === '1';
export const managedPlayer = managedWorkspace ? playerBinding() : null;

export function playerAppUrl() {
  const url = new URL(location.href);
  url.searchParams.set('oyuncu', '1');
  url.hash = '#/';
  return url.href;
}

export function portalUrl(segment: string) {
  const url = new URL(location.href);
  url.searchParams.delete('oyuncu');
  url.hash = '#/platform/' + encodeURIComponent(segment);
  return url.href;
}
