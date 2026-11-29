import { useState } from 'react';
import { BUILTIN_PLAYS } from '../plays';
import { blankPlay, copyOf } from '../editor/ops';
import { deleteMyPlay, newPlayId, useMyPlays } from '../state/myPlays';
import { readJSON, writeJSON } from '../state/storage';
import { go, href } from '../lib/router';
import { playSchema, type Play } from '../plays/schema';
import { DRAFT_KEY, Editor } from './Editor';
import { Icon } from '../components/Icon';
import { lt, t } from '../i18n';

export function startDraft(p: Play) {
  writeJSON(DRAFT_KEY, p);
  go('ciz', 'taslak');
}

export function EditorRoute({ sub }: { sub?: string }) {
  const [mine] = useMyPlays();
  if (sub === 'taslak') {
    const r = playSchema.safeParse(readJSON(DRAFT_KEY, null));
    if (r.success) return <Editor key={r.data.id} initial={r.data} />;
  }
  return <EditorHome mine={mine} />;
}

function EditorHome({ mine }: { mine: Play[] }) {
  const [copyFrom, setCopyFrom] = useState('');
  const all = [...mine, ...BUILTIN_PLAYS];
  const draft = playSchema.safeParse(readJSON(DRAFT_KEY, null));
  return (
    <div className="page">
      <h1>{t('editor.homeTitle')}</h1>
      {draft.success && (
        <a className="btn btn-big" href={href('ciz', 'taslak')}>
          {t('editor.continueDraft', { title: lt(draft.data.title) || t('editor.untitled') })}
        </a>
      )}
      <div className="tiles">
        <button className="tile" onClick={() => startDraft(blankPlay(newPlayId(), 'half', t('editor.untitled')))}>
          <Icon name="plus" size={32} />
          <b>{t('editor.newHalf')}</b>
        </button>
        <button className="tile" onClick={() => startDraft(blankPlay(newPlayId(), 'full', t('editor.untitled')))}>
          <Icon name="plus" size={32} />
          <b>{t('editor.newFull')}</b>
        </button>
      </div>
      <section className="card">
        <h2>{t('editor.copyTitle')}</h2>
        <label className="field">
          <span>{t('editor.copyPick')}</span>
          <select value={copyFrom} onChange={(e) => setCopyFrom(e.target.value)}>
            <option value="">—</option>
            {all.map((p) => (
              <option key={p.id} value={p.id}>{lt(p.title)}</option>
            ))}
          </select>
        </label>
        <button
          className="btn btn-primary"
          disabled={!copyFrom}
          onClick={() => {
            const src = all.find((p) => p.id === copyFrom);
            if (src) startDraft(copyOf(src, newPlayId(), t('editor.copyName', { title: lt(src.title) })));
          }}
        >
          <Icon name="copy" /> {t('editor.copyStart')}
        </button>
      </section>
      {mine.length > 0 && (
        <section>
          <h2>{t('category.mine')}</h2>
          <ul className="arrow-list">
            {mine.map((p) => (
              <li key={p.id}>
                <a href={href('izle', p.id)}>{lt(p.title)}</a>
                <span className="btn-row">
                  <button className="icon-btn" onClick={() => startDraft(p)} aria-label={t('editor.edit')}>
                    <Icon name="draw" />
                  </button>
                  <button className="icon-btn" onClick={() => window.confirm(t('editor.deleteConfirm')) && deleteMyPlay(p.id)} aria-label={t('editor.delete')}>
                    <Icon name="trash" />
                  </button>
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
