import { useMemo, useState } from 'react';
import tr from '../i18n/tr.json';
import { getLang, tDyn, t } from '../i18n';

const KEYS = Object.keys(tr.glossary.items);

export function Glossary() {
  const [q, setQ] = useState('');
  const items = useMemo(
    () =>
      KEYS.map((k) => ({ k, term: tDyn(`glossary.items.${k}.term`), def: tDyn(`glossary.items.${k}.def`) })).sort((a, b) =>
        a.term.localeCompare(b.term, getLang()),
      ),
    [],
  );
  const needle = q.trim().toLocaleLowerCase(getLang());
  const shown = needle ? items.filter((i) => (i.term + ' ' + i.def).toLocaleLowerCase(getLang()).includes(needle)) : items;
  return (
    <div className="page">
      <h1>{t('glossary.title')}</h1>
      <label className="field">
        <span className="sr-only">{t('glossary.search')}</span>
        <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder={t('glossary.searchPlaceholder')} />
      </label>
      <dl className="glossary">
        {shown.map((i) => (
          <div key={i.k} className="gloss-item">
            <dt>{i.term}</dt>
            <dd>{i.def}</dd>
          </div>
        ))}
      </dl>
      {!shown.length && <p className="hint">{t('glossary.empty')}</p>}
    </div>
  );
}
