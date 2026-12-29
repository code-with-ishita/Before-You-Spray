/* The diagnosis engine. It knows nothing about any one plant: usePlant() loads the problems and checks. */
let CAUSES = [], CHECKS = [], PRIOR = [], PLANT = 'tomato';
const sum = a => a.reduce((x, y) => x + y, 0);
const norm = a => { const s = sum(a); return a.map(x => x / s); };
function buildPlant(id) {
  const plant = PLANTS[id], causes = plant.problems.map(([key, common, change]) => ({...(PROBLEMS[key] || {}), ...(change || {}), id:key, prior:common}));
  causes.push({id:'other', name:'Something else', group:'other', prior:.6});   // expects nothing in particular
  const checks = Object.entries(plant.checks).map(([key, keys]) => {
    const words = {...ASK[key].o, ...((plant.words || {})[key] || {})}, p = {};
    for (const c of causes) p[c.id] = norm(keys.map(k => c.id === 'other' ? 1 : Math.max(1, (c[key] || USUAL[key] || {})[k] || 0))).map(x => x * 100);
    return {id:key, q:ASK[key].q, how:ASK[key].how, effort:ASK[key].effort, keys, opts:keys.map(k => words[k]), p};
  });
  return {causes:causes.map(c => ({id:c.id, name:c.name, group:c.group, look:c.look || c.id, prior:c.prior})), checks, prior:norm(causes.map(c => c.prior))};
}
const built = {};
function usePlant(id) { const b = built[id] || (built[id] = buildPlant(id)); PLANT = id; CAUSES = b.causes; CHECKS = b.checks; PRIOR = b.prior; }
// Run something for another plant, then switch back
function withPlant(id, run) { const now = PLANT; usePlant(id); try { return run(); } finally { usePlant(now); } }

/* ---------- Engine ---------- */
const SOFTEN = 0.85;      // clues overlap, so each answer counts slightly less than full weight
const ASK_COST = 0.35;    // cost of asking an expert, on the same scale as the two sliders
const DEFAULT_COSTS = {needless:1, missed:3};
const entropy = b => -sum(b.map(p => p > 0 ? p * Math.log2(p) : 0));
const chance = (check, cause, k) => check.p[cause.id][k] / 100;

// Bayes' rule: multiply each cause by how well it explains the answer, then rescale to 100%
function update(belief, check, k) {
  return norm(belief.map((b, i) => b * Math.pow(chance(check, CAUSES[i], k), SOFTEN)));
}
function beliefFrom(answers) {
  let b = PRIOR.slice();
  for (const [id, k] of Object.entries(answers)) if (k >= 0) b = update(b, CHECKS.find(c => c.id === id), k);
  return b;
}
const GROUPS = ['spots', 'mites', 'late', 'none', 'other'];
const groupChance = (belief, g) => sum(belief.map((b, i) => CAUSES[i].group === g ? b : 0));
/* Doubt has two parts: which action is right (80%) and which exact cause it is (20%).
   Weighting the action higher makes the app ask what settles the spray decision fastest. */
const doubt = (belief, w = 0.8) => w * entropy(GROUPS.map(g => groupChance(belief, g))) + (1 - w) * entropy(belief);
// Expected drop in doubt if we make this check, averaged over every answer we might get
function infoGain(belief, check, w) {
  let after = 0;
  check.opts.forEach((_, k) => {
    const pk = sum(belief.map((b, i) => b * chance(check, CAUSES[i], k)));
    if (pk > 0) after += pk * doubt(update(belief, check, k), w);
  });
  return Math.max(0, doubt(belief, w) - after);
}
function rankChecks(belief, answers, w = 0.8) {
  const h = doubt(belief, w) || 1;
  return CHECKS.filter(c => !(c.id in answers))
    .map(c => { const g = infoGain(belief, c, w); return {check:c, gain:g, share:g / h, score:g - c.effort / 2}; })
    .sort((a, b) => b.score - a.score);
}

/* Spray only when the expected cost of spraying is below the cost of asking an expert, and
   rule it out only when the expected cost of doing nothing is below that same line. */
function limits(costs) { return {low: ASK_COST / costs.missed, high: 1 - ASK_COST / costs.needless}; }
function decide(belief, costs) {
  const {low, high} = limits(costs);
  const g = {spots:groupChance(belief,'spots'), mites:groupChance(belief,'mites'), late:groupChance(belief,'late'), none:groupChance(belief,'none'), other:groupChance(belief,'other')};
  const help = g.spots + g.mites + g.late;
  let action = 'unsure';
  if (g.late >= 0.5) action = 'late';
  else if (g.late < 0.10 && g.spots >= high) action = 'spots';
  else if (g.late < 0.10 && g.mites >= high) action = 'mites';
  else if (help <= low && g.late < 0.03 && g.other < 0.30) action = 'none';
  return {action, help, groups:g, low, high};
}
const MIN_CHECKS = 4;     // never give a verdict on fewer answers than this
const MIN_GAIN = 0.03;    // stop asking when no check is expected to help
const NAME_AT = 0.65;     // once spraying is ruled out, keep checking until one cause is this likely
const MAX_CHECKS = 8;     // but do not keep people out in the garden for ever
function nextStep(answers, costs, order) {
  const belief = beliefFrom(answers), d = decide(belief, costs);
  const told = Object.values(answers).filter(k => k >= 0).length;
  // Stage 1 settles the spray decision. Stage 2 finds the real cause when no spray is needed.
  const naming = told >= MIN_CHECKS && d.action === 'none' && Math.max(...belief) < NAME_AT && Object.keys(answers).length < MAX_CHECKS;
  const ranked = rankChecks(belief, answers, naming ? 0 : 0.8);
  // the first question is always the simplest one: what stands out?
  const next = !('main' in answers) ? ranked.find(r => r.check.id === 'main') : order ? ranked.find(r => r.check.id === order.find(id => !(id in answers))) : ranked[0];
  const settled = told >= MIN_CHECKS && d.action !== 'unsure' && !naming;
  const done = settled || !next || (!order && next.gain < MIN_GAIN);
  return {belief, decision:d, ranked, next, done, naming};
}

/* ---------- Simulator ---------- */
function rng(seed) { let s = seed >>> 0; return () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function pick(weights, r) { let x = r() * sum(weights); for (let i = 0; i < weights.length; i++) { x -= weights[i]; if (x < 0) return i; } return weights.length - 1; }
const RIGHT = {spots:'spots', mites:'mites', late:'late', none:'none', other:'unsure'};
function judge(truth, action) {
  const want = RIGHT[truth.group];
  if (action === want) return 'right';
  if (action === 'unsure') return 'expert';
  if (action === 'none') return 'missed';     // told not to spray when treatment or expert help was needed
  return 'needless';                       // sprayed when no spray, or a different one, was needed
}
/* The simulated plants do NOT follow the app's own table: every number is shaken first ("wrongness"),
   then answers are misread or left blank. All methods face the same plants and the same answers. */
// Works in steps, so a page can stay responsive while it runs. simulate() below runs every step at once.
function* simulateSteps({n=1000, seed=1, misread=0.1, blank=0.1, wrongness=0.5, costs=DEFAULT_COSTS}) {
  const r = rng(seed), gauss = () => Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(2 * Math.PI * r());
  const world = CHECKS.map(c => CAUSES.map(z => norm(c.p[z.id].map(v => v * Math.exp(wrongness * gauss())))));
  const methods = {
    spray:{run:() => ['spots', 0]},
    first:{run:ans => { const b = beliefFrom({main:ans.main}); const top = CAUSES[b.indexOf(Math.max(...b))]; return [RIGHT[top.group], 1]; }},
    random:{run:(ans, order) => walk(ans, order)},
    ours:{run:ans => walk(ans)}
  };
  function walk(ans, order) {
    const a = {main:ans.main};
    for (;;) { const s = nextStep(a, costs, order); if (s.done || s.naming) return [s.decision.action, Object.keys(a).length]; a[s.next.check.id] = ans[s.next.check.id]; }
  }
  const out = {};
  for (const m in methods) out[m] = {right:0, expert:0, needless:0, missed:0, checks:0, list:[]};
  for (let i = 0; i < n; i++) {
    if (i && i % 20 === 0) yield i / n;
    const t = Math.floor(r() * CAUSES.length), ans = {};
    CHECKS.forEach((c, j) => {
      let k = pick(world[j][t], r);
      if (r() < misread) k = Math.floor(r() * c.opts.length);
      if (r() < blank && c.id !== 'main') k = -1;
      ans[c.id] = k;
    });
    const order = CHECKS.slice(1).map(c => [r(), c.id]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
    for (const m in methods) { const [action, used] = methods[m].run(ans, order), v = judge(CAUSES[t], action); out[m][v]++; out[m].checks += used; out[m].list.push(v); }
  }
  for (const m in out) out[m].checks /= n;
  return out;
}
function simulate(options) { const run = simulateSteps(options); for (;;) { const s = run.next(); if (s.done) return s.value; } }
usePlant('tomato');
