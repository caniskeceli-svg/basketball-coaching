import { useState } from 'react';
import { DICTIONARY, findTerm } from '../academy/dictionary';
import { TermDefinition } from '../academy/ui/DictionaryViews';
import { getLang, lt, t } from '../i18n';
import { href } from '../lib/router';

export function Glossary({ id }: { id?: string }) {
  const [q, setQ] = useState('');
  const item = id ? findTerm(id) : undefined;
  if (item) return <div className="page dictionary-page">
    <a className="training-back" href={href('sozluk')}>{t('glossary.title')}</a>
    <h1>{lt(item.name)}</h1>
    <section className="card term-article"><TermDefinition item={item} /></section>
  </div>;
  const needle = q.trim();
  const matches = (s: string) => s.toLocaleLowerCase('tr').includes(needle.toLocaleLowerCase('tr'))
    || s.toLocaleLowerCase('en').includes(needle.toLocaleLowerCase('en'));
  const shown = [...DICTIONARY]
    .filter(({ name, definition, aliases }) => !needle || [name.tr, name.en, definition.tr, definition.en, ...(aliases ?? [])].some(matches))
    .sort((a, b) => lt(a.name).localeCompare(lt(b.name), getLang()));
  return (
    <div className="page dictionary-page">
      <h1>{t('glossary.title')}</h1>
      <label className="field">
        <span className="sr-only">{t('glossary.search')}</span>
        <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder={t('glossary.searchPlaceholder')} />
      </label>
      <div className="glossary">
        {shown.map((term) => (
          <article key={term.id} className="gloss-item">
            <a href={href('sozluk', term.id)}><strong>{lt(term.name)}</strong></a>
            <p>{lt(term.definition)}</p>
          </article>
        ))}
      </div>
      {!shown.length && <p className="hint">{t('glossary.empty')}</p>}
    </div>
  );
}
