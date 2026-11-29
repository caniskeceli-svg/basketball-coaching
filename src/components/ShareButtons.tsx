import { useState } from 'react';
import type { Play } from '../plays/schema';
import { buildShareUrl, redactName } from '../share/link';
import { useAppState } from '../state/AppState';
import { lt, t } from '../i18n';
import { Icon } from './Icon';

/** Web Share API (telefonda WhatsApp dahil paylaşım menüsü), yoksa linki kopyalar. */
export function ShareButtons({ play }: { play: Play }) {
  const { profile } = useAppState();
  const [msg, setMsg] = useState('');
  const { play: safe, changed } = redactName(play, profile?.name, t('share.namePlaceholder'));
  const url = buildShareUrl(safe, window.location.href);
  const title = lt(safe.title);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setMsg(t('share.copied'));
    } catch {
      window.prompt(t('share.copyManual'), url);
    }
  };
  const share = async () => {
    if (navigator.share) {
      try {
        await navigator.share({ title, text: t('share.text', { title }), url });
        return;
      } catch (e) {
        if ((e as Error).name === 'AbortError') return;
      }
    }
    await copy();
  };

  return (
    <div className="share-box">
      <div className="btn-row">
        <button className="btn btn-primary" onClick={share}>
          <Icon name="share" /> {t('share.share')}
        </button>
        <a className="btn btn-whatsapp" href={`https://wa.me/?text=${encodeURIComponent(t('share.text', { title }) + ' ' + url)}`} target="_blank" rel="noopener noreferrer">
          {t('share.whatsapp')}
        </a>
        <button className="btn" onClick={copy}>
          <Icon name="copy" /> {t('share.copy')}
        </button>
      </div>
      {changed && <p className="hint">{t('share.nameRemoved')}</p>}
      {msg && <p className="toast" role="status">{msg}</p>}
    </div>
  );
}
