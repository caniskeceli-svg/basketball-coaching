import { findBuiltin } from '../plays';
import { deleteMyPlay, isMyPlayId, useMyPlays } from '../state/myPlays';
import { ShareButtons } from '../components/ShareButtons';
import { startDraft } from './EditorHome';
import { copyOf } from '../editor/ops';
import { newPlayId } from '../state/myPlays';
import { go } from '../lib/router';
import { PlayPlayer } from '../components/PlayPlayer';
import { PlayFavButton, RelatedLessons } from './WatchList';
import { href } from '../lib/router';
import { lt, t } from '../i18n';
import { useRef } from 'react';
import { useAppState } from '../state/AppState';
import { recordPlatformEvent } from '../platform/outbox';
import { collectFeature } from '../platform/usage';

export function WatchPlay({ id }: { id: string }) {
  const [mine] = useMyPlays();
  const { profile } = useAppState();
  const watched = useRef('');
  const builtin = findBuiltin(id);
  const play = builtin ?? mine.find((p) => p.id === id);
  if (!play) {
    return (
      <div className="page">
        <p>{t('watch.notFound')}</p>
        <a className="btn" href={href('izle')}>{t('watch.backToList')}</a>
      </div>
    );
  }
  return (
    <div className="page page-player">
      <div className="title-row">
        <a className="icon-btn" href={href('izle')} aria-label={t('common.back')}>
          <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5 L8 12 L15 19" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" /></svg>
        </a>
        <h1>{lt(play.title)}</h1>
        <PlayFavButton id={play.id} />
      </div>
      <PlayPlayer play={play} onWatch={() => {
        if (builtin && watched.current !== id) {
          watched.current = id;
          recordPlatformEvent(profile?.id ?? null, { kind: 'tactic', ref: id });
          collectFeature('tactic:'+id+':watch');
        }
      }} />
      <a className="btn btn-lab" href={href('izle', 'lab', play.id)}>🧪 {t('lab.open')}</a>
      <RelatedLessons playId={play.id} />
      <details className="card">
        <summary>{t('watch.more')}</summary>
        <h2>{t('share.title')}</h2>
        <ShareButtons play={play} personal={!builtin} />
        <div className="btn-row">
          {isMyPlayId(play.id) ? (
            <>
              <button className="btn" onClick={() => startDraft(play)}>{t('editor.edit')}</button>
              <button className="btn btn-danger" onClick={() => { if (window.confirm(t('editor.deleteConfirm'))) { deleteMyPlay(play.id); go('izle'); } }}>{t('editor.delete')}</button>
            </>
          ) : (
            <button className="btn" onClick={() => startDraft(copyOf(play, newPlayId(), t('editor.copyName', { title: lt(play.title) })))}>{t('editor.copyStart')}</button>
          )}
        </div>
      </details>
    </div>
  );
}
