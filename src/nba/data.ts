import type { Position } from '../plays/schema';

/**
 * NBA yıldızları ve takımları: sadece ad, renk ve kısa bilgiler (logo ya da fotoğraf yok).
 * Türkçe metinler tr.json'da: nba.stars.<id>.{from,fact1,fact2,move}.
 * Videolar uygulamaya gömülmez; YouTube aramasına giden linklerdir (her zaman güncel, reklam/takip uygulamaya girmez).
 */

export type Team = { id: string; name: string; city: string; colors: [string, string]; conf: 'east' | 'west' };

export const TEAMS: Team[] = [
  { id: 'hawks', name: 'Hawks', city: 'Atlanta', colors: ['#E03A3E', '#C1D32F'], conf: 'east' },
  { id: 'celtics', name: 'Celtics', city: 'Boston', colors: ['#007A33', '#BA9653'], conf: 'east' },
  { id: 'nets', name: 'Nets', city: 'Brooklyn', colors: ['#000000', '#FFFFFF'], conf: 'east' },
  { id: 'hornets', name: 'Hornets', city: 'Charlotte', colors: ['#1D1160', '#00788C'], conf: 'east' },
  { id: 'bulls', name: 'Bulls', city: 'Chicago', colors: ['#CE1141', '#000000'], conf: 'east' },
  { id: 'cavaliers', name: 'Cavaliers', city: 'Cleveland', colors: ['#860038', '#FDBB30'], conf: 'east' },
  { id: 'mavericks', name: 'Mavericks', city: 'Dallas', colors: ['#00538C', '#B8C4CA'], conf: 'west' },
  { id: 'nuggets', name: 'Nuggets', city: 'Denver', colors: ['#0E2240', '#FEC524'], conf: 'west' },
  { id: 'pistons', name: 'Pistons', city: 'Detroit', colors: ['#C8102E', '#1D42BA'], conf: 'east' },
  { id: 'warriors', name: 'Warriors', city: 'Golden State', colors: ['#1D428A', '#FFC72C'], conf: 'west' },
  { id: 'rockets', name: 'Rockets', city: 'Houston', colors: ['#CE1141', '#000000'], conf: 'west' },
  { id: 'pacers', name: 'Pacers', city: 'Indiana', colors: ['#002D62', '#FDBB30'], conf: 'east' },
  { id: 'clippers', name: 'Clippers', city: 'Los Angeles', colors: ['#C8102E', '#1D428A'], conf: 'west' },
  { id: 'lakers', name: 'Lakers', city: 'Los Angeles', colors: ['#552583', '#FDB927'], conf: 'west' },
  { id: 'grizzlies', name: 'Grizzlies', city: 'Memphis', colors: ['#5D76A9', '#12173F'], conf: 'west' },
  { id: 'heat', name: 'Heat', city: 'Miami', colors: ['#98002E', '#F9A01B'], conf: 'east' },
  { id: 'bucks', name: 'Bucks', city: 'Milwaukee', colors: ['#00471B', '#EEE1C6'], conf: 'east' },
  { id: 'timberwolves', name: 'Timberwolves', city: 'Minnesota', colors: ['#0C2340', '#78BE20'], conf: 'west' },
  { id: 'pelicans', name: 'Pelicans', city: 'New Orleans', colors: ['#0C2340', '#C8102E'], conf: 'west' },
  { id: 'knicks', name: 'Knicks', city: 'New York', colors: ['#006BB6', '#F58426'], conf: 'east' },
  { id: 'thunder', name: 'Thunder', city: 'Oklahoma City', colors: ['#007AC1', '#EF3B24'], conf: 'west' },
  { id: 'magic', name: 'Magic', city: 'Orlando', colors: ['#0077C0', '#C4CED4'], conf: 'east' },
  { id: 'sixers', name: '76ers', city: 'Philadelphia', colors: ['#006BB6', '#ED174C'], conf: 'east' },
  { id: 'suns', name: 'Suns', city: 'Phoenix', colors: ['#1D1160', '#E56020'], conf: 'west' },
  { id: 'blazers', name: 'Trail Blazers', city: 'Portland', colors: ['#E03A3E', '#000000'], conf: 'west' },
  { id: 'kings', name: 'Kings', city: 'Sacramento', colors: ['#5A2D81', '#63727A'], conf: 'west' },
  { id: 'spurs', name: 'Spurs', city: 'San Antonio', colors: ['#000000', '#C4CED4'], conf: 'west' },
  { id: 'raptors', name: 'Raptors', city: 'Toronto', colors: ['#CE1141', '#000000'], conf: 'east' },
  { id: 'jazz', name: 'Jazz', city: 'Utah', colors: ['#002B5C', '#F9A01B'], conf: 'west' },
  { id: 'wizards', name: 'Wizards', city: 'Washington', colors: ['#002B5C', '#E31837'], conf: 'east' },
];

export type Star = {
  id: string;
  name: string;
  position: Position;
  number: string;
  /** En çok tanındığı takım. */
  team: string;
  era: 'legend' | 'now';
  /** İmza hareketi için YouTube araması (İngilizce, en çok sonuç veren). */
  moveQuery: string;
  /** "Onun gibi çalış" araması. */
  drillQuery: string;
  turkish?: boolean;
};

export const STARS: Star[] = [
  { id: 'magic', name: 'Magic Johnson', position: 1, number: '32', team: 'lakers', era: 'legend', moveQuery: 'Magic Johnson no look passes', drillQuery: 'point guard passing drills for kids' },
  { id: 'curry', name: 'Stephen Curry', position: 1, number: '30', team: 'warriors', era: 'now', moveQuery: 'Stephen Curry deep threes', drillQuery: 'Stephen Curry ball handling drills for kids' },
  { id: 'luka', name: 'Luka Dončić', position: 1, number: '77', team: 'mavericks', era: 'now', moveQuery: 'Luka Doncic step back three', drillQuery: 'step back move tutorial for kids basketball' },
  { id: 'sga', name: 'Shai Gilgeous-Alexander', position: 1, number: '2', team: 'thunder', era: 'now', moveQuery: 'Shai Gilgeous-Alexander midrange moves', drillQuery: 'change of pace dribble drill for kids' },
  { id: 'jordan', name: 'Michael Jordan', position: 2, number: '23', team: 'bulls', era: 'legend', moveQuery: 'Michael Jordan fadeaway', drillQuery: 'fadeaway jump shot tutorial for kids' },
  { id: 'kobe', name: 'Kobe Bryant', position: 2, number: '24', team: 'lakers', era: 'legend', moveQuery: 'Kobe Bryant footwork moves', drillQuery: 'basketball footwork drills for kids' },
  { id: 'wade', name: 'Dwyane Wade', position: 2, number: '3', team: 'heat', era: 'legend', moveQuery: 'Dwyane Wade euro step', drillQuery: 'euro step layup tutorial for kids' },
  { id: 'edwards', name: 'Anthony Edwards', position: 2, number: '5', team: 'timberwolves', era: 'now', moveQuery: 'Anthony Edwards best dunks', drillQuery: 'explosive first step drill for kids basketball' },
  { id: 'lebron', name: 'LeBron James', position: 3, number: '23', team: 'lakers', era: 'now', moveQuery: 'LeBron James chase down blocks', drillQuery: 'transition layup drill for kids basketball' },
  { id: 'bird', name: 'Larry Bird', position: 3, number: '33', team: 'celtics', era: 'legend', moveQuery: 'Larry Bird best passes and shots', drillQuery: 'shooting form drill for kids basketball' },
  { id: 'tatum', name: 'Jayson Tatum', position: 3, number: '0', team: 'celtics', era: 'now', moveQuery: 'Jayson Tatum jab step', drillQuery: 'jab step move tutorial for kids basketball' },
  { id: 'hedo', name: 'Hedo Türkoğlu', position: 3, number: '15', team: 'magic', era: 'legend', moveQuery: 'Hedo Turkoglu game winners', drillQuery: 'pick and roll ball handler drill for kids', turkish: true },
  { id: 'duncan', name: 'Tim Duncan', position: 4, number: '21', team: 'spurs', era: 'legend', moveQuery: 'Tim Duncan bank shots', drillQuery: 'bank shot drill for kids basketball' },
  { id: 'dirk', name: 'Dirk Nowitzki', position: 4, number: '41', team: 'mavericks', era: 'legend', moveQuery: 'Dirk Nowitzki one leg fadeaway', drillQuery: 'one leg fadeaway tutorial for kids' },
  { id: 'giannis', name: 'Giannis Antetokounmpo', position: 4, number: '34', team: 'bucks', era: 'now', moveQuery: 'Giannis Antetokounmpo euro step dunks', drillQuery: 'long strides layup drill for kids' },
  { id: 'shaq', name: "Shaquille O'Neal", position: 5, number: '34', team: 'lakers', era: 'legend', moveQuery: "Shaquille O'Neal best dunks", drillQuery: 'post moves for kids basketball' },
  { id: 'hakeem', name: 'Hakeem Olajuwon', position: 5, number: '34', team: 'rockets', era: 'legend', moveQuery: 'Hakeem Olajuwon dream shake', drillQuery: 'drop step post move tutorial for kids' },
  { id: 'kareem', name: 'Kareem Abdul-Jabbar', position: 5, number: '33', team: 'lakers', era: 'legend', moveQuery: 'Kareem Abdul-Jabbar skyhook', drillQuery: 'hook shot tutorial for kids basketball' },
  { id: 'jokic', name: 'Nikola Jokić', position: 5, number: '15', team: 'nuggets', era: 'now', moveQuery: 'Nikola Jokic best passes', drillQuery: 'big man passing drills for kids' },
  { id: 'wemby', name: 'Victor Wembanyama', position: 5, number: '1', team: 'spurs', era: 'now', moveQuery: 'Victor Wembanyama blocks', drillQuery: 'shot blocking drill for kids basketball' },
  { id: 'alperen', name: 'Alperen Şengün', position: 5, number: '28', team: 'rockets', era: 'now', moveQuery: 'Alperen Sengun best passes and post moves', drillQuery: 'post footwork drills for kids', turkish: true },
];

export const teamById = (id: string | null | undefined) => TEAMS.find((t) => t.id === id) ?? null;
export const starById = (id: string | null | undefined) => STARS.find((s) => s.id === id) ?? null;
export const starsOfPosition = (n: Position) => STARS.filter((s) => s.position === n);
export const starsOfTeam = (id: string) => STARS.filter((s) => s.team === id);

/** YouTube araması (video gömülmez, link dokununca YouTube'da açılır). */
export const ytSearch = (q: string) => `https://www.youtube.com/results?search_query=${encodeURIComponent(q)}`;

export type VideoLink = { key: 'best' | 'move' | 'drill' | 'highlights' | 'history' | 'latest'; url: string };

export function starVideos(s: Star): VideoLink[] {
  const plain = s.name.normalize('NFD').replace(/[̀-ͯ]/g, '').replace('ı', 'i').replace('ş', 's').replace('Ş', 'S');
  return [
    { key: 'best', url: ytSearch(`${plain} best plays`) },
    { key: 'move', url: ytSearch(s.moveQuery) },
    { key: 'drill', url: ytSearch(s.drillQuery) },
  ];
}

export function teamVideos(t: Team): VideoLink[] {
  const full = `${t.city} ${t.name}`;
  return [
    { key: 'latest', url: ytSearch(`${full} highlights`) },
    { key: 'history', url: ytSearch(`${full} greatest moments in history`) },
  ];
}
