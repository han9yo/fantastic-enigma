// 전장 지형과 장애물. 규칙(sim.js)과 그림(land.js)이 같은 값을 씁니다. useMap으로 전장을 통째로 갈아 끼움
// 전장 크기는 useMap이 정함
let MW = 42, MH = 60, GX = MW * 2, GZ = MH * 2;
const CELL = 1, TOP = 2.6, hyp = Math.hypot;
const both = l => l.flatMap(([x, z, ...r]) => [[x, z, ...r], [-x, -z, ...r]]);
// 한 판 대결과 둘이 하기에서 쓰는 전장. 남쪽을 만들고 북쪽은 그대로 뒤집어 공평하게 함
const DUEL = {
  id: 'duel', sym: 1, b: [MW, MH], river: [0, 3, .12, 0], bridge: [-24, 0, 24], lakes: [], wood: .755, gap: 1.32, theme: 'green', houses: [], clear: [[0, 43, 15]],
  hq: [[0, 43], [0, -43]], hills: [[-22, 19, 9.5, 8], [28.5, 30, 8.5, 8]], ramps: [[-14.6, 21.6, -8.4, 24.6], [-23, 12.6, -23.6, 6.6], [21.8, 32.6, 15.6, 35.2], [28, 23, 27.2, 16.8]], ruins: both([[-34, 9, .4], [7, 22.5, 2.2]]), rocks: both([[-37, 33, 2], [19.5, 9, 1.4]]),
  paths: [[[0, 44], [0, 28], [1.5, 14], [0, 0]], [[0, 36], [-8.4, 24.6], [-14.6, 21.6], [-22, 18], [-23, 12.6], [-23.6, 6.6], [-24, -1]], [[0, 33], [11, 28], [17, 20], [22, 11], [24, 0]], [[11, 31], [15.6, 35.2], [21.8, 32.6], [28, 29], [28, 23], [27.2, 16.8], [24, 5]], [[0, 44], [-14, 46], [-28, 43]], [[0, 44], [16, 44], [30, 41]]],
  // 광산: x, z, 양. 보물 야영지: x, z, 단계
  nodes: both([[-9.5, 50, 1500], [9.5, 50, 1500], [-28.5, 45.5, 1200], [31, 44.5, 1200], [-25.5, 20, 1000], [12.5, 19, 1000], [-11, 8.2, 1800]]), camps: both([[34, 7.5, 3], [-23, 33.5, 1], [30, 30.5, 2]])
};
// 모험 전장. river: 가운데 z, 굽이, 촘촘함, 밀림(없으면 null). b: 쓸 수 있는 반너비·반길이. clear: 나무가 자라지 않는 빈터
const LANDS = {
  meadow: { id: 'meadow', b: [25, 30], river: null, bridge: [], lakes: [[-16.5, -7, 5.2]], wood: .70, gap: 1.5, theme: 'morning', hq: [[0, 15]], houses: [[-10, 7], [-14.5, 14.5], [10.5, 6.5], [15, 20]], clear: [[0, 15, 11], [-11, 10, 6.5], [11, 8, 5.5], [14, 20, 5], [0, -25, 6], [0, 0, 5]],
    hills: [[17, -7, 7.5, 7]], ramps: [[11.4, -4.4, 6, -1.6]], ruins: [], rocks: [[-20, 2, 1.5], [6, -18, 1.3]], paths: [[[0, 15], [1, 6], [-1.5, -5], [2, -16], [0, -33]], [[0, 12], [-10, 10.5], [-15, 17]], [[0, 11], [10.5, 9.8], [15, 16]], [[-.5, -1], [6, -1.6], [11.4, -4.4], [16, -7]]], nodes: [[-7.5, 23, 1400], [7.5, 23, 1400]], camps: [], fields: [[-19, 20.5, 5, 3.4, .2], [19.5, 11.5, 3.6, 5, -.1]] },
  river: { id: 'river', b: [35, 35], river: [-4, 2.4, .11, .6], bridge: [-15, 15], lakes: [], wood: .68, gap: 1.45, theme: 'night', hq: [[0, 22]], houses: [[-11.5, 13], [11.5, 13.5], [0, 10]], clear: [[0, 21, 13], [-12, 12, 6], [12, 12, 6], [-15, -30, 6], [15, -30, 6], [-15, 4, 5], [15, 4, 5]],
    hills: [[-27, 13, 7.5, 7], [27.5, 12, 7.5, 7]], ramps: [[-21, 14.6, -15.4, 16], [21.4, 13.6, 15.8, 15.4]], ruins: [[-4, -19, 1]], rocks: [[3, 2.5, 1.4], [-26, -14, 2], [27, -18, 1.8]], paths: [[[0, 22], [-6, 12], [-14, 7], [-15, -4], [-14, -18], [-15, -38]], [[0, 22], [6, 12], [14, 7], [15, -4], [16, -18], [15, -38]], [[-6, 16], [-15.4, 16], [-21, 14.6], [-27, 13]], [[6, 16], [15.8, 15.4], [21.4, 13.6], [27, 12]], [[0, 22], [0, 12.6]]], nodes: [[-8.5, 29.5, 1500], [8.5, 29.5, 1500], [-27, 26, 1100], [27, 26, 1100]], camps: [], fields: [] },
  autumn: { id: 'autumn', b: [36, 50], river: [6, 2, .1, 2], bridge: [-21, 9], lakes: [], wood: .36, gap: 1.62, maze: 3.1, theme: 'autumn', hq: [[0, 38]], houses: [], clear: [[0, 37, 13], [-22, 24, 6], [23, 17, 6], [-23, -12, 6.5], [18, -14, 6.5], [-2, -34, 7], [22, 36, 6], [-21, 40, 5.5]],
    hills: [], ramps: [], ruins: [[27, 2, .6]], rocks: [[-10, 16, 1.5], [3, -6, 1.6]], paths: [[[0, 38], [-4, 27], [-13, 22], [-22, 24]], [[0, 38], [5, 27], [14, 22], [23, 17]], [[-22, 24], [-25, 14], [-21, 6], [-18, -2], [-23, -12]], [[-4, 27], [3, 18], [9, 12], [9, 6], [12, -4], [18, -14]], [[23, 17], [16, 12], [9, 11]], [[-23, -12], [-14, -22], [-2, -34]], [[18, -14], [12, -25], [-2, -34]], [[-2, -34], [0, -54]], [[0, 38], [12, 38], [22, 36]], [[0, 38], [-12, 40], [-21, 40]]], nodes: [[-7.5, 45.5, 1500], [7.5, 45.5, 1500], [25, 39, 1200], [-25, 42, 1200]], camps: [], cages: [[-22, 24], [23, 17], [-23, -12], [18, -14]], fields: [] },
  ash: { id: 'ash', b: [37, 55], river: [11, 2.6, .1, 1], bridge: [-18, 16], lakes: [[-29, -34, 5], [29, -30, 4.5]], wood: .76, gap: 1.7, theme: 'ash', hq: [[0, 42]], houses: [], clear: [[0, 41, 14], [0, -40, 12], [0, -18, 8], [-18, 19, 6], [16, 19, 6], [-26, 40, 6], [26, 40, 6]],
    hills: [[-22, -12, 9.5, 8.5], [23, -10, 9, 8.5], [0, 27.5, 5.5, 4.5]], ramps: [[-15, -8, -9, -5.4], [16, -7, 10, -4.6], [-5, 29.4, -10.6, 31.6]], ruins: [[-31, 24, .5], [30, 22, 2]], rocks: [[-7, -2, 1.7], [31, 4, 2], [-33, 4, 2.2], [13, -27, 1.6], [-13, -26, 1.6]], paths: [[[0, 42], [-9, 33], [-15, 25], [-18, 18], [-18, 4], [-9, -5.4], [-2, -16], [0, -30], [0, -40]], [[0, 42], [9, 33], [14, 25], [16, 18], [16, 4], [10, -4.6], [2, -16]], [[-9, -5.4], [-15, -8], [-22, -12]], [[10, -4.6], [16, -7], [23, -10]], [[0, 42], [-26, 41]], [[0, 42], [26, 41]], [[-9, 33], [-5, 29.4], [0, 27.5]]], nodes: [[-8, 50, 1700], [8, 50, 1700], [-28, 43, 1500], [28, 43, 1500], [-10, 21.5, 1200], [9, 20.5, 1200]], camps: [], fields: [] }
};
for (const k in LANDS) { const m = LANDS[k]; m.sym = 0; m.hq[1] = m.hq[1] || [0, -m.b[1] + 8]; }
// 멀티플레이 전장: 모양(style) 네 가지를 인원수에 맞는 크기로 만듦. 본진 차례는 참가자 번호(짝수 아래, 홀수 위)
const ARENAS = [
  { k: 'river', name: '초원의 강', sub: '다리를 차지하는 싸움', theme: 'morning', river: [0, 3, .1, 0], X: [[-30, 0, 30], [-39, -13, 13, 39], [-48, -24, 0, 24, 48]], slot: ['node', 'hill'], wood: .7 },
  { k: 'snow', name: '눈 덮인 고개', sub: '높은 산줄기 사이로 난 길', theme: 'snow', river: null, X: [[-27, 0, 27], [-38, -13, 13, 38], [-48, -24, 0, 24, 48]], slot: ['ridge', 'ridge'], wood: .75 },
  { k: 'lava', name: '용암 벌판', sub: '다리가 적고 용암 호수가 있어요', theme: 'ash', river: [0, 2.6, .12, 0], X: [[-20, 20], [-32, 0, 32], [-46, -16, 16, 46]], slot: ['hill', 'lake'], wood: .78 },
  { k: 'forest', name: '단풍 숲', sub: '강이 없어 어디로든 갈 수 있어요', theme: 'autumn', river: null, X: [[-26, 0, 26], [-36, -12, 12, 36], [-46, -23, 0, 23, 46]], slot: ['node', 'lake'], wood: .5 }];
const arenaOn = {}, arena = (k, n) => {
  const A = ARENAS.find(a => a.k === k) || ARENAS[0], id = A.k + n; if (arenaOn[id]) return arenaOn[id];
  const [W, D] = [[49, 70], [56, 80], [63, 90]][n - 1], X = A.X[n - 1], hz = Math.round(D * .3) + 1, F = hz + 13, ridge = A.slot[0] === 'ridge';
  const hq = n === 1 ? [[0, D - 18]] : n === 2 ? [[-24, D - 19], [24, D - 19]] : [[0, D - 17], [-40, D - 20], [40, D - 20]];
  const hills = [], ramps = [], lakes = [], nodes = [], camps = [], rocks = [], ruins = [], clear = hq.map(h => [...h, 15]), paths = [], E = W - 8;
  // 본진 광산: 지휘소마다 셋, 본진 사이에 넉넉한 광산
  hq.forEach(([x, z], i) => nodes.push([x - 9.5, z + 7.5, 2600], [x + 9.5, z + 7.5, 2600], [x + (i % 2 ? -12.5 : 12.5), z - 2.5, 2200]));
  if (n === 1) nodes.push([-31, D - 17, 2400], [33, D - 19, 2400]); else if (n === 2) nodes.push([0, D - 12, 3000]); else nodes.push([-20.5, D - 11, 2600], [20.5, D - 11, 2600]);
  // 길: 본진끼리, 앞길, 건너는 길
  const c0 = X[0], c1 = X[X.length - 1]; if (n > 1) paths.push([...hq].sort((a, b) => a[0] - b[0])); paths.push(X.map((c, i) => [c, F + (i % 2 ? 1.5 : -1)]));
  X.forEach((c, i) => paths.push([[c, F + (i % 2 ? 1.5 : -1)], [c + (i % 2 ? 1.6 : -1.6), hz + 1], [c, 9], [c, 0]])); hq.forEach(h => X.filter(c => Math.abs(c - h[0]) < (n === 1 ? 40 : 27)).forEach(c => paths.push([h, [(h[0] + c) / 2, (h[1] - 8 + F) / 2 + 3], [c, F]])));
  if (!A.river) paths.push([[c0, 0], [c1, 0]]); else paths.push([[c0, 9.5], [c1, 9.5]]);
  // 건너는 길 사이의 자리
  let t = 0; X.slice(1).forEach((c, i) => { const g = (X[i] + c) / 2, half = (c - X[i]) / 2, s = A.slot[(i + (n === 1 ? 0 : 1)) % 2];
    if (s === 'hill') { const rx = Math.min(8.5, half - 4.6); hills.push([g, hz, rx, 6.8]); ramps.push([g, hz + 4.9, g + 1, hz + 11], [g, hz - 4.9, g - 1, hz - 11]); }
    else if (s === 'ridge') { hills.push([g, 11.5, half - 3.4, 6.5]); ramps.push([g, 16, g + (i % 2 ? 1 : -1), 22]); i % 2 ? camps.push([g, hz + 5, t++ ? 1 : 2]) : nodes.push([g, hz + 5.5, 2400]); }
    else if (s === 'lake') { lakes.push([g, hz, Math.min(6.4, half - 5)]); if (half > 11) camps.push([g, hz - 11.5 > 10 ? hz - 11.5 : hz + 11, 2]); }
    else { nodes.push([g, hz + 3, 2400]); camps.push([g, hz - 8.5, t++ ? 1 : 2]); } });
  // 양쪽 끝: 한쪽은 보물, 한쪽은 광산
  nodes.push([E, 13, 2400], [-E, hz + 7, 2000], [E, hz + 14, 2000]); camps.push([-E, 12, 3], [E, hz + 3, 1]); if (n > 1) camps.push([-E, hz + 18, 1]); paths.push([[c1, F], [E - 3, hz + 11]], [[c0, F], [-E + 3, hz + 11]]);
  if (A.k === 'lava' && n === 1) { lakes.push([-33.5, hz + 2, 4.6]); camps.push([33, hz + 1, 1]); } if (n === 3) ruins.push([-20, D - 27, 1]); else ruins.push([n === 1 ? -17 : 2, n === 1 ? D - 30 : D - 26, .6]); rocks.push([W - 5, D - 8, 2], [-W + 6, D - 6, 2.2], [c1 + 6.5, hz + 8, 1.5]);
  return arenaOn[id] = { id, k: A.k, n, sym: 1, start: 600, pace: 1.2, rush: 540, b: [W, D], river: A.river, bridge: A.river ? X : [], lakes: both(lakes), wood: A.wood, gap: 1.36, theme: A.theme, houses: [], clear, hq: both(hq), hills, ramps, ruins: both(ruins), rocks: both(rocks), paths, nodes: both(nodes), camps: both(camps) };
};
let STONE = new Uint8Array(GX * GZ), BASE = new Float32Array(GX * GZ);
const MAP = {}, BRIDGE = [], TREE = [], river = x => MAP.river ? MAP.river[0] + MAP.river[1] * Math.sin(x * MAP.river[2] + MAP.river[3]) : 999;
const h21 = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); }, es = t => t * t * (3 - 2 * t), sst = (a, b, v) => es(Math.max(0, Math.min(1, (v - a) / (b - a)))), vn = (x, y) => { const i = Math.floor(x), j = Math.floor(y), a = es(x - i), b = es(y - j), p = h21(i, j), q = h21(i, j + 1); return (p + (h21(i + 1, j) - p) * a) * (1 - b) + (q + (h21(i + 1, j + 1) - q) * a) * b; };
const segD = (x, z, a, b) => { const dx = b[0] - a[0], dz = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz))); return hyp(x - a[0] - dx * t, z - a[1] - dz * t); };
const flip = z => MAP.sym && z < 0;
const pathD = (x, z) => { if (flip(z)) { x = -x; z = -z; } let m = 99; for (const p of MAP.paths) for (let i = 1; i < p.length; i++) m = Math.min(m, segD(x, z, p[i - 1], p[i])); return m; };
const hillS = (x, z) => { if (flip(z)) { x = -x; z = -z; } let s = -99; for (const [a, b, c, d] of MAP.hills) s = Math.max(s, (1 - hyp((x - a) / c, (z - b) / d)) * Math.min(c, d)); return s + (vn(x * .45 + 50, z * .45 + 90 * !MAP.sym) - .5) * 1.8 + (vn(x * 1.3 + 90, z * 1.3 + 90 * !MAP.sym) - .5) * .6; };
const rampD = (x, z) => { if (flip(z)) { x = -x; z = -z; } let m = 99; for (const [a, b, c, d] of MAP.ramps) m = Math.min(m, segD(x, z, [a, b], [c, d])); return m; };
// 물가까지의 거리(강과 호수). 2.7보다 작으면 물속
const wetD = (x, z) => { let d = Math.abs(z - river(x)); if (MAP.lakes.length && flip(z)) { x = -x; z = -z; } for (const [a, b, r] of MAP.lakes) d = Math.min(d, hyp(x - a, z - b) - r + 2.7 + (vn(x * .5 + 20, z * .5 + 70) - .5) * 1.2); return d; };
const landH = (x, z) => { const X = flip(z) ? -x : x, Z = MAP.sym ? Math.abs(z) : z; let h = sst(-.38, .38, hillS(X, Z)) * TOP; for (const [a, b, c, d] of MAP.ramps) { const L = hyp(c - a, d - b), ux = (c - a) / L, uz = (d - b) / L, t = ((X - a) * ux + (Z - b) * uz) / L, p = Math.abs((X - a) * uz - (Z - b) * ux); if (t > -.25 && t < 1.15 && p < 2.6) h += (TOP * (1 - es(Math.max(0, Math.min(1, t)))) - h) * (1 - sst(1.8, 2.6, p)); } return h + (vn(X * .3 + 60, Z * .3 + 90 * !MAP.sym) - .5) * .3 * (MAP.sym && !MAP.river ? sst(0, 4, Z) : 1) - 1.5 * (1 - sst(1.5, 3.1, wetD(x, z))); };
const landSlope = (x, z) => hyp(landH(x + .35, z) - landH(x - .35, z), landH(x, z + .35) - landH(x, z - .35)) / .7;
const outer = (x, z) => Math.max(Math.abs(x) - MAP.b[0], Math.abs(z) - MAP.b[1]);
const onHill = (x, z) => landH(x, z) > 1.7;
// 나무: x, z, 크기, 종류, 회전. STONE은 칸마다 막힌 이유: 1 물, 2 절벽, 3 나무, 4 바위, 5 광산
const useMap = m => {
  if (MAP.id === m.id) return false; for (const k in MAP) delete MAP[k]; Object.assign(MAP, m); { const a = m.sym ? m.b[0] : 42, b = m.sym ? m.b[1] : 60; if (a !== MW || b !== MH) { MW = a; MH = b; GX = a * 2; GZ = b * 2; STONE = new Uint8Array(GX * GZ); BASE = new Float32Array(GX * GZ); } } BRIDGE.length = TREE.length = 0; BRIDGE.push(...m.bridge); const S = MAP.sym, r = (i, j, k) => h21(i * 3.1 + k * 17, j * 5.7 + k * 31), onB = (x, z, w, d) => BRIDGE.some(b => Math.abs(x - b) < w && Math.abs(z - river(x)) < d);
  const free = (x, z) => pathD(x, z) > (m.maze || 2.7) && wetD(x, z) > 3.8 && rampD(x, z) > 3.6 && MAP.clear.every(n => hyp(n[0] - x, n[1] - z) > n[2] + (S ? 0 : (vn(x * .6, z * .6 + 40) - .5) * 2.4)) && MAP.nodes.every(n => hyp(n[0] - x, n[1] - z) > 5.6) && MAP.camps.every(n => hyp(n[0] - x, n[1] - z) > 6), ok = (x, z) => free(x, z) && MAP.rocks.every(n => hyp(n[0] - x, n[1] - z) > n[2] + 1) && MAP.ruins.every(n => hyp(n[0] - x, n[1] - z) > 3) && landSlope(x, z) < .5;
  const g = m.gap, l = [], W = Math.ceil((S ? MW + 5.5 : m.b[0] + 1) / g), D = Math.ceil((S ? MH + 9.9 : m.b[1] + 1) / g); for (let i = -W; i <= W; i++) for (let j = S ? 1 : -D; j < D; j++) { const x = i * g + (r(i, j, 1) - .5) * .8, z = j * g + (r(i, j, 2) - .5) * .8, edge = S ? Math.max(0, Math.abs(x) - MW + 3) * .2 + Math.max(0, z - MH + 3) * .2 : Math.max(0, outer(x, z) + 3) * .2, f = vn(x * .15 + 33, z * .15 + 8 + (S ? 0 : 50)) + edge; if (f < m.wood || hillS(x, z) > -1 && f < .9 || !ok(x, z)) continue; l.push([x, z, .78 + r(i, j, 3) * .42, vn(x * .09 + 70, z * .09 + (S ? 0 : 50)) > .5 ? (r(i, j, 4) < .8 ? 1 : 0) : r(i, j, 4) < .62 ? 0 : 2, r(i, j, 5) * 6.28]); }
  TREE.push(...(S ? l.flatMap(t => [t, [-t[0], -t[1], t[2], t[3], t[4] + 1]]) : l));
  for (let j = 0; j < GZ; j++) for (let i = 0; i < GX; i++) { const x = i + .5 - MW, z = j + .5 - MH; STONE[j * GX + i] = outer(x, z) > 0 ? 3 : wetD(x, z) < 2.7 && !onB(x, z, 1.6, 4) ? 1 : MAP.rocks.some(([a, b, r]) => hyp(a - x, b - z) < r + .3) || MAP.ruins.some(([a, b]) => hyp(a - x, b - z) < 2) ? 4 : MAP.nodes.some(([a, b]) => hyp(a - x, b - z) < 1.75) ? 5 : (landSlope(x, z) > .95 || Math.abs(hillS(x, z)) < .6 && rampD(x, z) > 1.7) && !onB(x, z, 1.6, 4.5) && wetD(x, z) > (S ? -1 : 3.3) ? 2 : m.maze && free(x, z) ? 3 : 0; }
  TREE.forEach(([x, z]) => { const i = Math.floor(x + MW), j = Math.floor(z + MH); for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) { const p = i + a, q = j + b; if (p >= 0 && q >= 0 && p < GX && q < GZ && !STONE[q * GX + p] && hyp(p + .5 - MW - x, q + .5 - MH - z) < .78) STONE[q * GX + p] = 3; } });
  // 막힌 칸 옆은 조금 비싸게 쳐서 모서리에 붙지 않게 함
  BASE.fill(1); for (let j = 0; j < GZ; j++) for (let i = 0; i < GX; i++) { if (STONE[j * GX + i]) BASE[j * GX + i] = 1e6; else for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) { const p = i + a, q = j + b; if (p < 0 || q < 0 || p >= GX || q >= GZ || STONE[q * GX + p]) BASE[j * GX + i] = 1.7; } }
  return true;
};
useMap(DUEL);
