import { useMemo, useState } from 'react';
import { Avatar } from '../components/Avatar';
import { href } from '../lib/router';
import { useAppState } from '../state/AppState';
import { LESSONS as ALL_LESSONS } from '../academy';
import { activeDays, groupBy, hardest, lastTwoWeeks, rate, sessions, tally, weekly, type Answer, type Tally } from '../stats/answers';
import { questionLabel } from '../stats/labels';
import { POSITIONS } from '../plays/schema';
import { t, tDyn } from '../i18n';

const pct = (x: Tally) => Math.round(rate(x) * 100);

/** Yatay çubuk: etiket, doğruluk çubuğu ve "%80 · 12 soru". */
function BarRow({ label, x }: { label: string; x: Tally }) {
  return (
    <li className="pbar" title={t('progress.barTitle', { pct: pct(x), ok: x.ok, n: x.n })}>
      <span className="pbar-label">{label}</span>
      <span className="pbar-track">{x.n > 0 && <i style={{ width: `${Math.max(3, pct(x))}%` }} className={rate(x) >= 0.75 ? 'good' : rate(x) >= 0.5 ? 'mid' : 'low'} />}</span>
      <span className="pbar-val">{x.n ? `%${pct(x)}` : '–'}<small>{t('progress.nQ', { n: x.n })}</small></span>
    </li>
  );
}

/** Haftalık doğruluk: tek seri sütun grafik (son 8 hafta). */
function WeeklyChart({ list, now }: { list: Answer[]; now: number }) {
  const weeks = weekly(list, now, 8);
  const W = 320, H = 150, top = 22, bottom = 118, gap = 8;
  const bw = (W - gap * (weeks.length - 1)) / weeks.length;
  const y = (r: number) => bottom - r * (bottom - top);
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="pchart" role="img" aria-label={t('progress.weeklyAria')}>
      {[0.5, 1].map((g) => (
        <g key={g}>
          <line x1={0} x2={W} y1={y(g)} y2={y(g)} className="pchart-grid" />
          <text x={W} y={y(g) - 3} textAnchor="end" className="pchart-axis">%{g * 100}</text>
        </g>
      ))}
      <line x1={0} x2={W} y1={bottom} y2={bottom} className="pchart-base" />
      {weeks.map((w, i) => {
        const x = i * (bw + gap);
        const d = new Date(w.start);
        const r = rate(w.tally);
        const h = bottom - y(r);
        return (
          <g key={w.start}>
            <title>{t('progress.weekTitle', { date: `${d.getDate()}.${d.getMonth() + 1}`, pct: pct(w.tally), n: w.tally.n })}</title>
            <rect x={x} y={top} width={bw} height={bottom - top} fill="transparent" />
            {w.tally.n > 0 ? (
              <>
                <path d={`M ${x} ${bottom} V ${bottom - h + 4} Q ${x} ${bottom - h} ${x + 4} ${bottom - h} H ${x + bw - 4} Q ${x + bw} ${bottom - h} ${x + bw} ${bottom - h + 4} V ${bottom} Z`} className="pchart-bar" />
                <text x={x + bw / 2} y={bottom - h - 5} textAnchor="middle" className="pchart-val">{pct(w.tally)}</text>
              </>
            ) : (
              <text x={x + bw / 2} y={bottom - 6} textAnchor="middle" className="pchart-axis">–</text>
            )}
            <text x={x + bw / 2} y={bottom + 14} textAnchor="middle" className="pchart-axis">{`${d.getDate()}.${d.getMonth() + 1}`}</text>
            <text x={x + bw / 2} y={bottom + 27} textAnchor="middle" className="pchart-axis">{w.tally.n ? t('progress.nShort', { n: w.tally.n }) : ''}</text>
          </g>
        );
      })}
    </svg>
  );
}

/** Gelişim raporu: her oyuncunun cevap istatistikleri. */
export function Progress() {
  const { data, profile } = useAppState();
  const [pid, setPid] = useState(profile?.id ?? data.profiles[0]?.id ?? '');
  const who = data.profiles.find((p) => p.id === pid) ?? profile;
  const list = useMemo(() => data.answers[pid] ?? [], [data.answers, pid]);
  const now = Date.now();
  const all = tally(list);
  const { recent, before } = lastTwoWeeks(list, now);
  const days = activeDays(list, now);
  const lessonsDone = Object.keys(data.progress[pid] ?? {}).filter((id) => ALL_LESSONS.some((l) => l.id === id)).length;
  const byKind = groupBy(list, (a) => a.k);
  const byPos = groupBy(list.filter((a) => a.p > 0), (a) => String(a.p));
  const byRole = groupBy(list.filter((a) => a.q.startsWith('rol:')), (a) => a.q.slice(4));
  const hard = hardest(list, 6);
  const recentSessions = sessions(list, 8);
  const diff = recent.n && before.n ? pct(recent) - pct(before) : null;
  const zero: Tally = { n: 0, ok: 0 };

  return (
    <div className="page progress">
      <h1>{t('progress.title')}</h1>
      {data.profiles.length > 1 && (
        <div className="seg progress-who">
          {data.profiles.map((p) => (
            <button key={p.id} className={p.id === pid ? 'selected' : ''} aria-pressed={p.id === pid} onClick={() => setPid(p.id)}>
              <Avatar profile={p} size={28} />
              {p.name || t('profiles.noName')}
            </button>
          ))}
        </div>
      )}
      {list.length === 0 ? (
        <div className="card center">
          <p>{t('progress.empty', { name: who?.name || t('profiles.noName') })}</p>
          <div className="btn-row">
            <a className="btn btn-primary btn-big" href={href('quiz')}>{t('nav.quiz')}</a>
            <a className="btn btn-big" href={href('ogren')}>{t('nav.learn')}</a>
          </div>
        </div>
      ) : (
        <>
          <div className="stat-tiles">
            <div className="stat-tile"><b>%{pct(all)}</b><span>{t('progress.accuracy')}</span><small>{t('progress.okOfN', { ok: all.ok, n: all.n })}</small></div>
            <div className="stat-tile">
              <b>{recent.n ? `%${pct(recent)}` : '–'}</b>
              <span>{t('progress.last7')}</span>
              <small className={diff === null ? '' : diff >= 0 ? 'up' : 'down'}>
                {diff === null ? t('progress.nQ', { n: recent.n }) : diff >= 0 ? t('progress.up', { n: diff }) : t('progress.down', { n: -diff })}
              </small>
            </div>
            <div className="stat-tile"><b>{days.streak}</b><span>{t('progress.streak')}</span><small>{t('progress.daysTotal', { n: days.days })}</small></div>
            <div className="stat-tile"><b>{lessonsDone}/{ALL_LESSONS.length}</b><span>{t('progress.lessons')}</span><small>{t('progress.sessionsN', { n: sessions(list, 9999).length })}</small></div>
          </div>

          <section className="tour-block">
            <h2>{t('progress.weekly')}</h2>
            <p className="hint">{t('progress.weeklyHint')}</p>
            <WeeklyChart list={list} now={now} />
          </section>

          <section className="tour-block">
            <h2>{t('progress.byKind')}</h2>
            <ul className="pbars">
              <BarRow label={t('progress.kind.off')} x={byKind.get('off') ?? zero} />
              <BarRow label={t('progress.kind.def')} x={byKind.get('def') ?? zero} />
              <BarRow label={t('progress.kind.karar')} x={byKind.get('karar') ?? zero} />
            </ul>
          </section>

          <section className="tour-block">
            <h2>{t('progress.byPos')}</h2>
            <ul className="pbars">
              {POSITIONS.map((n) => (
                <BarRow key={n} label={`${n} – ${tDyn(`position.${n}`)}`} x={byPos.get(String(n)) ?? zero} />
              ))}
            </ul>
          </section>

          {byRole.size > 0 && (
            <section className="tour-block">
              <h2>{t('progress.byRole')}</h2>
              <p className="hint">{t('progress.byRoleHint')}</p>
              <ul className="pbars">
                {(['onBall', 'deny', 'helpMidline', 'helpPaint', 'postBehind', 'postSide'] as const).map((r) => (
                  <BarRow key={r} label={tDyn(`engine.short.${r}`)} x={byRole.get(r) ?? zero} />
                ))}
              </ul>
            </section>
          )}

          <section className="tour-block">
            <h2>{t('progress.hardest')}</h2>
            {hard.length === 0 ? (
              <p className="hint">{t('progress.noHard')}</p>
            ) : (
              <ul className="pbars">
                {hard.map((h) => (
                  <BarRow key={h.q} label={questionLabel(h.q)} x={h.tally} />
                ))}
              </ul>
            )}
          </section>

          <section className="tour-block">
            <h2>{t('progress.sessions')}</h2>
            <ul className="session-list">
              {recentSessions.map((s) => {
                const d = new Date(s.start);
                return (
                  <li key={s.g}>
                    <span>{d.toLocaleDateString('tr-TR', { day: 'numeric', month: 'short' })} {d.toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' })}</span>
                    <span>{t(s.s === 'quiz' ? 'nav.quiz' : 'progress.lesson')}</span>
                    <b className={rate(s.tally) >= 0.75 ? 'good' : rate(s.tally) >= 0.5 ? 'mid' : 'low'}>{s.tally.ok}/{s.tally.n}</b>
                  </li>
                );
              })}
            </ul>
          </section>
          <p className="hint">{t('progress.note')}</p>
        </>
      )}
    </div>
  );
}
