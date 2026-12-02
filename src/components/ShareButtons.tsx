import { useState } from 'react';
import type { Play } from '../plays/schema';
import { buildShareUrl } from '../share/link';
import { publicPlay } from '../share/privacy';
import { lt, t } from '../i18n';
import { Icon } from './Icon';
import { Modal } from './Modal';
import { CourtView } from '../court/CourtView';

/** Web Share API (telefonda WhatsApp dahil paylaşım menüsü), yoksa linki kopyalar. */
export function ShareButtons({ play, personal = false }: { play: Play; personal?: boolean }) {
  const [preview, setPreview] = useState(false);
  const [msg, setMsg] = useState('');
  const safe = personal ? publicPlay(play, t('share.geometryTitle')) : play;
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

  const controls = (
    <>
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
      {msg && <p className="toast" role="status">{msg}</p>}
    </>
  );
  return (
    <div className="share-box">
      <button className="btn btn-big" onClick={() => { setMsg(''); setPreview(true); }}>{t('share.openPreview')}</button>
      {preview && <Modal title={title} onClose={() => setPreview(false)}>
        {personal && <p>{t('share.geometryOnly')}</p>}
        <p className="hint">{t('share.audience')}</p>
        <p>{t('share.stepCount', { n: safe.steps.length })}</p>
        <div className="court-wrap"><CourtView court={safe.court} players={safe.steps[0]!.players} /></div>
        {controls}
      </Modal>}
    </div>
  );
}
