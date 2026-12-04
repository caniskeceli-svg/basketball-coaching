import { lazy, Suspense } from 'react';
import { Loading } from '../../components/Loading';
import { getLang, lt, t } from '../../i18n';
import type { Block, Tx } from '../types';
import { TermText } from './DictionaryViews';

const SceneCourt = lazy(() => import('./blocks').then((m) => ({ default: m.SceneCourt })));

export function Speak({ text }: { text: Tx }) {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return null;
  const say = () => {
    try {
      const utterance = new SpeechSynthesisUtterance(lt(text));
      utterance.lang = getLang() === 'tr' ? 'tr-TR' : 'en-US';
      utterance.rate = 0.95;
      window.speechSynthesis.cancel();
      window.speechSynthesis.speak(utterance);
    } catch {
      /* konuşma desteklenmiyor */
    }
  };
  return <button type="button" className="btn btn-small speak-btn" onClick={say} aria-label={t('academy.speak')}>
    🔊 {t('academy.listen')}
  </button>;
}

export function LearnBlock({ b, onNext }: { b: Extract<Block, { t: 'learn' }>; onNext: () => void }) {
  return (
    <div className="why-card learn-card">
      {b.scene && <Suspense fallback={<Loading />}><SceneCourt scene={b.scene} you={b.you} /></Suspense>}
      <div className="learn-copy"><TermText value={lt(b.text)} /></div>
      <div className="btn-row">
        <Speak text={b.text} />
        <button className="btn btn-primary btn-big" onClick={onNext}>{t('learn.continue')}</button>
      </div>
    </div>
  );
}
