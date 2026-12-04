import { useState } from 'react';
import { z } from 'zod';
import { lt, t } from '../i18n';
import { href } from '../lib/router';
import { findAcademy } from '../academy/academies';
import { findLesson, LESSONS } from '../academy';
import { ACADEMY_IDS, type AcademyId, type LessonInfo } from '../academy/types';
import { platform, portalConfigured } from './api';
import { dateTime, Feedback, Header, Pager, Panel, Request, useAction, useResource } from './ui';

const STATUS = ['internal', 'pending', 'revision', 'approved', 'rereview'] as const;
type ReviewStatus = (typeof STATUS)[number];
const statusLabel = (status: ReviewStatus) => t(`learning.review.states.${status}`);

const eventSchema = z.object({
  id: z.number().int().positive(), lesson: z.string(), version: z.number().int().positive(),
  status: z.enum(['pending', 'revision', 'approved']), reviewedAt: z.string(),
  actor: z.string().uuid().optional(), reviewerName: z.string().nullable().optional(), notes: z.string().optional(),
});
const reviewSchema = z.object({ canRequest: z.boolean(), canReview: z.boolean(), events: z.array(eventSchema) });
type ReviewData = z.infer<typeof reviewSchema>;
type ReviewEvent = z.infer<typeof eventSchema>;
const FLAG = z.boolean();

function reviewStatus(lesson: LessonInfo, event?: ReviewEvent): ReviewStatus {
  if (!event) return 'internal';
  return event.version === lesson.v ? event.status : 'rereview';
}

export function AcademyReview({ base, id }: { base: string[]; id?: string }) {
  const lesson = id ? findLesson(id) : undefined;
  return lesson ? <ReviewDetails key={lesson.id} lesson={lesson} base={base} /> : <ReviewQueue base={base} />;
}

function ReviewQueue({ base }: { base: string[] }) {
  const resource = useResource('academy_review_read', reviewSchema);
  const [query, setQuery] = useState('');
  const [academy, setAcademy] = useState<AcademyId | 'all'>('all');
  const [filter, setFilter] = useState<ReviewStatus | 'all'>('all');
  const [page, setPage] = useState(0);
  const size = 20;
  const needle = query.trim().toLocaleLowerCase();
  return <>
    <Header title={t('learning.review.title')} caption={t('learning.review.caption')} />
    <Request resource={resource}>{({ events }) => {
      const latest = new Map<string, ReviewEvent>();
      for (const event of events) if (!latest.has(event.lesson)) latest.set(event.lesson, event);
      const rows = LESSONS.filter((lesson) =>
        (academy === 'all' || lesson.academy === academy)
        && (filter === 'all' || reviewStatus(lesson, latest.get(lesson.id)) === filter)
        && [lesson.title.tr, lesson.title.en, lesson.id].some((value) => value.toLocaleLowerCase().includes(needle)));
      return <Panel>
        <div className="bt-controls">
          <label className="bt-search">{t('academy.search')}<input type="search" value={query} onChange={(e) => { setQuery(e.target.value); setPage(0); }} /></label>
          <label>{t('academy.academies')}
            <select value={academy} onChange={(e) => { setAcademy(e.target.value as AcademyId | 'all'); setPage(0); }}>
              <option value="all">{t('learning.review.all')}</option>
              {ACADEMY_IDS.map((key) => <option key={key} value={key}>{lt(findAcademy(key)?.title)}</option>)}
            </select>
          </label>
          <label>{t('learning.review.label')}
            <select value={filter} onChange={(e) => { setFilter(e.target.value as ReviewStatus | 'all'); setPage(0); }}>
              <option value="all">{t('learning.review.all')}</option>
              {STATUS.map((value) => <option key={value} value={value}>{statusLabel(value)}</option>)}
            </select>
          </label>
        </div>
        <div className="bt-scroll">
          <table className="bt-table">
            <thead><tr><th>{t('learning.kind.lesson')}</th><th>{t('learning.review.version')}</th><th>{t('learning.review.status')}</th></tr></thead>
            <tbody>{rows.slice(page * size, (page + 1) * size).map((lesson) =>
              <tr key={lesson.id}><th scope="row"><a href={href(...base, lesson.id)}>{lt(lesson.title)}</a></th><td>{lesson.v}</td><td>{statusLabel(reviewStatus(lesson, latest.get(lesson.id)))}</td></tr>
            )}</tbody>
          </table>
        </div>
        {!rows.length && <p className="bt-caption">{t('academy.empty')}</p>}
        <Pager page={page} size={size} total={rows.length} onPage={setPage} />
      </Panel>;
    }}</Request>
  </>;
}

function ReviewDetails({ lesson, base }: { lesson: LessonInfo; base: string[] }) {
  const [revision, setRevision] = useState(0);
  const resource = useResource('academy_review_read', reviewSchema, { p_lesson: lesson.id }, revision);
  return <>
    <Header title={lt(lesson.title)} caption={lt(findAcademy(lesson.academy)?.title) + ' · ' + t('learning.review.version') + ' ' + lesson.v}
      action={<a className="bt-button bt-secondary" href={href(...base)}>{t('learning.review.title')}</a>} />
    <Request resource={resource}>{(data) => {
      const newest = [...data.events].sort((a, b) => b.version - a.version || b.id - a.id)[0];
      return <>
        <Panel title={statusLabel(reviewStatus(lesson, newest))}>
          <p>{lt(lesson.goal)}</p>
          <div className="bt-actions">
            <a className="bt-button bt-secondary" href={href('ogren', lesson.id)} target="_blank" rel="noopener">{t('learning.review.openLesson')}</a>
            <button className="bt-button bt-secondary" onClick={() => setRevision((value) => value + 1)}>{t('learning.review.refresh')}</button>
          </div>
          <ReviewForm key={newest?.id ?? 'new'} lesson={lesson} data={data} latest={newest}
            changed={() => setRevision((value) => value + 1)} />
        </Panel>
        <Panel title={t('learning.review.history')}>
          {!data.events.length ? <p className="bt-caption">{t('learning.review.empty')}</p>
            : <ul className="bt-review-history">{data.events.map((event) => <li key={event.id}>
              <div><strong>{statusLabel(event.status)}</strong><span>v{event.version} · {dateTime(event.reviewedAt)}</span></div>
              {event.reviewerName && <p>{event.reviewerName}</p>}
              {event.notes && <p>{event.notes}</p>}
            </li>)}</ul>}
        </Panel>
      </>;
    }}</Request>
  </>;
}

function ReviewForm({ lesson, data, latest, changed }: { lesson: LessonInfo; data: ReviewData; latest?: ReviewEvent; changed: () => void }) {
  const action = useAction();
  const [notes, setNotes] = useState('');
  const current = latest?.version === lesson.v ? latest : undefined;
  const stale = (latest?.version ?? 0) > lesson.v;
  const canRequest = data.canRequest && current?.status !== 'pending' && !stale;
  const canDecide = data.canReview && current?.status === 'pending' && !stale;
  if (stale) return <p className="bt-caption">{t('learning.review.stale')}</p>;
  if (!canRequest && !canDecide) return null;
  const submit = (status: ReviewEvent['status']) => void action.run(async () => {
    await platform('academy_review_write', FLAG, {
      p_lesson: lesson.id, p_version: lesson.v, p_status: status, p_notes: notes, p_expected: current?.id ?? null,
    });
    setNotes('');
    changed();
  });
  return <div className="bt-form bt-review-form">
    <label>{t('learning.review.note')}
      <textarea value={notes} maxLength={1200} rows={4} onChange={(e) => setNotes(e.target.value)} />
    </label>
    <div className="bt-actions">
      {canRequest && <button type="button" className="bt-button bt-primary" disabled={action.busy}
        onClick={() => submit('pending')}>{t('learning.review.request')}</button>}
      {canDecide && <>
        <button type="button" className="bt-button bt-primary" disabled={action.busy || !notes.trim()}
          onClick={() => submit('approved')}>{t('learning.review.approve')}</button>
        <button type="button" className="bt-button bt-secondary" disabled={action.busy || !notes.trim()}
          onClick={() => submit('revision')}>{t('learning.review.revise')}</button>
      </>}
    </div>
    <Feedback notice={action.notice} />
  </div>;
}

/** A public approval flag omits author names, notes and the rest of the review queue. */
export function LessonApproval({ id, version, enabled }: { id: string; version: number; enabled: boolean }) {
  const result = useResource('academy_review_public', FLAG, { p_lesson: id, p_version: version }, 0, 'adult', enabled && portalConfigured());
  return <p className="hint">{result.data ? statusLabel('approved') : t('academy.reviewStatus.internal')}</p>;
}
