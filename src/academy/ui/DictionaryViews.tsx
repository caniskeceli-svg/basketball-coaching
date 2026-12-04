import { useState } from 'react';
import { Modal } from '../../components/Modal';
import { getLang, lt } from '../../i18n';
import { href } from '../../lib/router';
import { findBuiltin } from '../../plays';
import { tx as T } from '../content/kit';
import { termsIn, type DictionaryEntry } from '../dictionary';
import { findLesson } from '../index';

export function TermDefinition({ item }: { item: DictionaryEntry }) {
  const otherLang = getLang() === 'tr' ? 'en' : 'tr';
  const links = item.links?.map((ref) => {
    const [kind, id] = ref.split(':') as ['lesson' | 'play', string];
    return kind === 'lesson' ? { name: findLesson(id)?.title, link: href('ogren', id) }
      : { name: findBuiltin(id)?.title, link: href('izle', id) };
  }) ?? [];
  return <>
    {lt(item.name) !== item.name[otherLang] && <p className="term-other"><strong lang={otherLang}>{item.name[otherLang]}</strong></p>}
    <p>{lt(item.definition)}</p>
    {item.definition[otherLang] !== lt(item.definition) && <details className="term-translation">
      <summary>{otherLang === 'en' ? 'English' : 'Türkçe'}</summary>
      <p lang={otherLang}>{item.definition[otherLang]}</p>
      {item.example && <p lang={otherLang}>{item.example[otherLang]}</p>}
    </details>}
    {item.example && <p className="term-example">{lt(item.example)}</p>}
    {links.length > 0 && <ul className="term-links">
      {links.map((link) => link.name && <li key={link.link}><a href={link.link}>{lt(link.name)}</a></li>)}
    </ul>}
  </>;
}

/** Terim açıklaması ders çalışmasını baştan başlatmadan açılır. */
export function TermText({ value }: { value: string }) {
  const [open, setOpen] = useState<DictionaryEntry>();
  const matches = termsIn(value, getLang());
  let from = 0;
  const parts = matches.map(({ item, start, end }) => {
    const leading = value.slice(from, start);
    from = end;
    return <span key={item.id}>{leading}<button type="button" className="term-inline" aria-haspopup="dialog" onClick={() => setOpen(item)}>
      {value.slice(start, end)}
    </button></span>;
  });
  return <>{parts}{value.slice(from)}
    {open && <Modal title={lt(open.name)} onClose={() => setOpen(undefined)}>
      <TermDefinition item={open} />
      <a href={href('sozluk', open.id)} className="btn">{lt(T('Sözlükte aç', 'Open in dictionary'))}</a>
    </Modal>}
  </>;
}
