import { useMemo, useState } from 'react';
import { decodePlay } from '../share/link';
import { PlayPlayer } from '../components/PlayPlayer';
import { newPlayId, saveMyPlay } from '../state/myPlays';
import { go, href } from '../lib/router';
import { lt, t } from '../i18n';

export function SharedPlay({ payload }: { payload: string }) {
  const play = useMemo(() => decodePlay(payload), [payload]);
  const [saved, setSaved] = useState(false);
  if (!play) {
    return (
      <div className="page">
        <h1>{t('share.badTitle')}</h1>
        <p>{t('share.badText')}</p>
        <a className="btn" href={href('izle')}>{t('watch.backToList')}</a>
      </div>
    );
  }
  return (
    <div className="page page-player">
      <p className="badge">{t('share.preview')}</p>
      <h1>{lt(play.title)}</h1>
      <p className="hint">{lt(play.summary)}</p>
      <PlayPlayer play={play} />
      <button
        className="btn btn-primary btn-big save-shared"
        disabled={saved}
        onClick={() => {
          const id = newPlayId();
          saveMyPlay({ ...play, id });
          setSaved(true);
          go('izle', id);
        }}
      >
        {t('share.save')}
      </button>
    </div>
  );
}
