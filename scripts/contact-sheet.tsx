// Geliştirici aracı: bütün hazır oyunların her adımını tek bir HTML sayfasında gösterir.
// Kullanım: npm run plays:sheet -- <çıktı.html>
import { writeFileSync } from 'node:fs';
import { renderToStaticMarkup } from 'react-dom/server';
import { BUILTIN_PLAYS } from '../src/plays';
import { buildTimeline, finalFrame } from '../src/anim/timeline';
import { CourtView } from '../src/court/CourtView';
import { AppStateProvider } from '../src/state/AppState';
import { emptyData } from '../src/state/store';
import { lt } from '../src/i18n';

const out = process.argv[2] ?? 'contact-sheet.html';
let html = '<html><body style="font-family:sans-serif;background:#eee">';
for (const play of BUILTIN_PLAYS) {
  html += `<h2>${play.id}</h2><div style="display:flex;flex-wrap:wrap;gap:8px">`;
  play.steps.forEach((s, i) => {
    const tl = buildTimeline(i ? play.steps[i - 1]! : null, s);
    const f = finalFrame(s);
    const svg = renderToStaticMarkup(
      <AppStateProvider initial={{ data: emptyData(), source: 'empty', problems: [], writable: false }}>
        <CourtView court={play.court} players={f.players} ball={f.ball} arrows={tl.arrows} />
      </AppStateProvider>,
    );
    html += `<div style="width:${play.court === 'full' ? 220 : 300}px;background:#fff;padding:4px"><div>${svg}</div><small>${i + 1}. ${lt(s.text)}</small></div>`;
  });
  html += '</div>';
}
writeFileSync(out, html + '</body></html>');
