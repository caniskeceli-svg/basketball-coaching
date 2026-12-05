import { useMemo, useState } from 'react';
import { t } from '../i18n';
import { SkillCardBody, SkillHistory, SkillRateForm } from '../skills/SkillScreens';
import { sessions, weekCount } from '../skills/model';
import { platform, skillReadSchema, skillSavedSchema } from './api';
import { Feedback, Panel, Request, useAction, useResource } from './ui';
import { z } from 'zod';

/**
 * Yönetim panelinde oyuncunun Yetenek Kartı. Puanı yalnız yetkili hesap girer:
 * platform yöneticisi, oyuncunun okulu (yönetici/koç) ve okula kayıtlı olmayan oyuncunun velisi.
 * Okul oyuncusunun velisi yalnız görüntüler. Yetki sunucuda denetlenir.
 */
export function PlayerSkills({ player, name }: { player: string; name: string }) {
  const [revision, setRevision] = useState(0);
  const resource = useResource('skill_read', skillReadSchema, { p_player: player }, revision);
  const action = useAction();
  return (
    <Panel title={t('skills.portal.title')}>
      <div className="bt-skills" data-player-skills>
        <Request resource={resource}>{(data) => <SkillsBody data={data} name={name} busy={action.busy}
          save={(values, goals) => void action.run(async () => {
            await platform('skill_save', skillSavedSchema, { p_player: player, p_values: values, p_goals: goals });
            setRevision((n) => n + 1);
          }, t('skills.portal.saved'))}
          remove={(at) => void action.run(async () => {
            await platform('skill_delete', z.boolean(), { p_player: player, p_at: at });
            setRevision((n) => n + 1);
          }, t('skills.portal.deleted'))} key={revision} />}
        </Request>
        <Feedback notice={action.notice} />
      </div>
    </Panel>
  );
}

function SkillsBody({ data, name, busy, save, remove }: {
  data: { rater: number; progress: Record<string, number> }; name: string; busy: boolean;
  save: Parameters<typeof SkillRateForm>[0]['onSave']; remove: (at: number) => void;
}) {
  const list = useMemo(() => sessions(data.progress), [data.progress]);
  const hasCard = Object.keys(data.progress).some((k) => k.startsWith('sk:v:'));
  return (
    <>
      {hasCard ? <SkillCardBody progress={data.progress} playerName={name} /> : <p className="bt-empty">{t('skills.portal.empty')}</p>}
      {list.length > 0 && <p className="bt-caption">{t('skills.portal.training', { n: weekCount(list), t: list.length })}</p>}
      <SkillHistory progress={data.progress} />
      {data.rater > 0 ? (
        <details className="bt-skill-form" open={!hasCard}>
          <summary className="bt-button bt-primary">{t('skills.portal.rate')}</summary>
          <SkillRateForm progress={data.progress} busy={busy} onSave={save} onDelete={remove} />
        </details>
      ) : <p className="bt-caption">{t('skills.portal.readOnly')}</p>}
    </>
  );
}
