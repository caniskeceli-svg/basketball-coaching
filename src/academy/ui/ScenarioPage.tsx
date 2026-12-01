import { href } from '../../lib/router';
import { t } from '../../i18n';
import { findScenario } from '../../match/scenario';
import { ScenarioRun } from './ScenarioRun';

/** #/ogren/senaryo/<id>: senaryoyu ders dışında tek başına oyna. */
export function ScenarioPage({ id }: { id: string }) {
  const sc = findScenario(id);
  if (!sc) return <p className="page">{t('academy.notFound')}</p>;
  return (
    <div className="page page-player">
      <ScenarioRun sc={sc} onDone={() => (window.location.hash = href('ogren', 'liste', 'senaryo'))} />
    </div>
  );
}
