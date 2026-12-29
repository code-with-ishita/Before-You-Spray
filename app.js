/* Page logic: home story, diagnosis, simulator and method page */
{
const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const pct = p => p >= 0.995 ? '>99%' : p < 0.01 ? '<1%' : Math.round(p * 100) + '%';
const pctWords = p => pct(p).replace('<', 'less than ').replace('>', 'more than ');
const cause = id => CAUSES.find(c => c.id === id), checkOf = id => CHECKS.find(c => c.id === id);
const calm = matchMedia('(prefers-reduced-motion: reduce)');
let state = {plant:'tomato', answers:{}, caseId:null, costs:{...DEFAULT_COSTS}, last:null, extra:false};
let playing = 0, page = 'home', lab = null;   // lab: the plant shown on the Evidence and Method pages
const cases = () => CASES[PLANT] || [], caseNow = () => cases().find(c => c.id === state.caseId), problems = () => CAUSES.length - 1;
const urgent = () => { const c = CAUSES.find(x => x.group === 'late'); return c ? c.name : ''; };   // the fast-spreading disease on this plant, if it has one
// Load a plant's problems and checks, and grow it in 3D
function setPlant(id) { usePlant(id); if (plant) plant.swap(); }

/* ---------- Backdrop and 3D plant ---------- */
const backdrop = `url(${foliage(1280, 800)})`;
for (const el of [$('scene'), $('stage'), ...document.querySelectorAll('.deepflat')]) el.style.backgroundImage = backdrop;
const plant = createPlant();
if (!plant) { document.body.classList.add('nogl'); const i = new Image(); i.alt = ''; i.src = leafPicture('magnesium', 'up'); i.className = 'still'; $('scene').prepend(i); }
const tagHTML = b => CAUSES.map((c, i) => `<span><b>${pct(b[i])}</b>${esc(c.name)}</span>`).join('');
function tags(box, b) { if (box.dataset.plant !== PLANT || !box.children.length) { box.innerHTML = tagHTML(b); box.dataset.plant = PLANT; } else CAUSES.forEach((c, i) => { box.children[i].firstChild.textContent = pct(b[i]); }); }

/* ---------- Pictures for each answer ---------- */
const img = (kind, view) => `<img alt="" src="${leafPicture(kind, view)}"${view === 'zoom' ? ' class="full"' : ''}>`;
const svg = s => `<svg viewBox="0 0 200 120" fill="none" stroke="#13231a" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${s}</svg>`;
const blade = (x, y, a, k, fill) => `<path transform="translate(${x} ${y}) rotate(${a}) scale(${k})" d="M0 0C8-12 26-16 46 0 26 16 8 12 0 0ZM0 0H40" fill="${fill}" stroke-width="${2 / k}"/>`;
const GREEN = '#7ba05e', SICK = '#dcb93c';
const sprig = f => svg('<path d="M100 112V14"/>' + [[92,1],[92,-1],[68,1],[68,-1],[44,1],[44,-1],[24,1],[24,-1]].map(([y, d], i) => blade(100, y, d > 0 ? -24 : 204, .92 - i * .05, f(i, d))).join(''));
const cloud = (x, y, f) => `<path d="M${x} ${y}h50a15 15 0 0 0 2-30 22 22 0 0 0-42-6 18 18 0 0 0-10 36Z" fill="${f}"/>`;
const rain = xs => xs.map(x => `<path d="M${x} 78l-5 15" stroke="#1f5f73" stroke-width="3"/>`).join('');
const sunny = (x, y) => `<circle cx="${x}" cy="${y}" r="15" fill="#dcb93c"/>` + [0,1,2,3,4,5,6,7].map(i => { const a = i * Math.PI / 4; return `<path d="M${x + 22 * Math.cos(a)} ${y + 22 * Math.sin(a)}L${x + 30 * Math.cos(a)} ${y + 30 * Math.sin(a)}"/>`; }).join('');
const soil = (f, extra) => svg(`<path d="M0 58H200V120H0Z" fill="${f}" stroke="none"/><path d="M0 58H200"/>${extra}<path d="M92 6V88a8 8 0 0 0 16 0V6" fill="#e8d3c0"/><path d="M96 84q4-5 8 0" />`);
const speed = hs => svg('<path d="M24 100H176M24 100V18"/>' + `<path d="M${hs.map((h, i) => `${24 + i * 50} ${100 - h}`).join('L')}" stroke="#c4371f" stroke-width="4"/>` + hs.map((h, i) => `<circle cx="${24 + i * 50}" cy="${100 - h}" r="4.5" fill="#c4371f" stroke="none"/>`).join(''));
const stem = brown => svg(`<path d="M16 30H184V90H16Z" fill="#7ba05e"/><path d="M16 42H184V78H16Z" fill="#e6edc9" stroke="none"/>${brown ? '<path d="M20 48H180M20 72H180" stroke="#7a4218" stroke-width="6"/>' : ''}`);
const paperPic = dots => svg('<path d="M38 22L170 14 178 104 30 108Z" fill="#fff"/>' + (dots ? [[62,46],[92,70],[118,38],[144,78],[76,90],[150,48]].map(([x, y]) => `<path d="M${x} ${y}q9-8 15 1" stroke-dasharray="2 4" stroke="#c4371f"/><circle cx="${x}" cy="${y}" r="3.2" fill="#c4371f" stroke="none"/>`).join('') : ''));
const finger = dust => svg((dust ? [[40,40],[64,78],[52,58],[92,34],[78,56],[30,70]].map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="${7 + i % 3 * 4}" fill="#fff" stroke="none"/>`).join('') : '') + `<path d="M200 74H134a14 14 0 0 1 0-28h66" fill="#e8d3c0"/><path d="M124 56q-3 4 0 8"/>` + (dust ? '<circle cx="128" cy="60" r="9" fill="#fff" stroke="none"/>' : ''));
const leafPlate = pic => `<svg viewBox="0 0 200 120"><rect width="200" height="120" fill="#7ba05e"/><path d="M0 62H200M40 62L70 10M90 62L122 8M60 62L90 114M110 62L142 116" stroke="#a5bd84" stroke-width="3" fill="none"/>${pic.replace(/<\/?svg[^>]*>/g, '')}</svg>`.replace('<svg viewBox="0 0 200 120">', '<svg viewBox="0 0 200 120" stroke="#13231a" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none">').replace('<rect ', '<rect stroke="none" ');
const strands = on => svg('<path d="M0 38H72q8 22 0 44H0Z" fill="#7ba05e"/><path d="M200 38H128q-8 22 0 44H200Z" fill="#7ba05e"/><ellipse cx="73" cy="60" rx="7" ry="22" fill="#e6edc9"/><ellipse cx="127" cy="60" rx="7" ry="22" fill="#e6edc9"/>' + (on ? [46, 56, 66, 75].map(y => `<path d="M75 ${y}Q100 ${y + 9} 125 ${y}" stroke="#fff" stroke-width="3.4"/><path d="M75 ${y}Q100 ${y + 9} 125 ${y}" stroke-width="1"/>`).join('') : ''));
const room = kind => svg(`<path d="M0 0H200V120H0Z" fill="${{sun:'#f6ecc4', bright:'#e9f0e4', dim:'#8d9c93'}[kind]}" stroke="none"/><path d="M22 14H84V74H22Z" fill="${{sun:'#fff7d0', bright:'#dcebf2', dim:'#aebdb8'}[kind]}"/><path d="M53 14V74M22 44H84"/>${kind === 'sun' ? '<path d="M84 14L190 96 130 104 22 74Z" fill="#dcb93c" opacity=".5" stroke="none"/><circle cx="38" cy="29" r="8" fill="#dcb93c"/>' : ''}<g transform="translate(${kind === 'dim' ? 22 : 0} 0)"><path d="M134 80h32l-5 26h-22Z" fill="#b9613d"/>${blade(150, 80, -118, .8, GREEN)}${blade(150, 80, -62, .8, GREEN)}${blade(150, 80, -90, .95, GREEN)}</g>`);
const crop = kind => svg(`<path d="M0 96H200V120H0Z" fill="#7d6048" stroke="none"/><path d="M0 96H200"/>` + (kind === 'young' ? '<path d="M100 96V62"/>' + blade(100, 74, -28, .8, GREEN) + blade(100, 74, 208, .8, GREEN) + blade(100, 62, -90, .7, GREEN) : '<path d="M100 96V24"/>' + [[82,-24,1],[82,204,1],[60,-24,.95],[60,204,.95],[38,-24,.8],[38,204,.8]].map(([y, a, k]) => blade(100, y, kind === 'end' ? (a < 0 ? 24 : 156) : a, k, kind === 'end' ? SICK : GREEN)).join('') + (kind === 'mid' ? [0,1,2,3,4].map(i => { const a = i * 1.257; return `<circle cx="${100 + 7 * Math.cos(a)}" cy="${18 + 7 * Math.sin(a)}" r="5.5" fill="#fff"/>`; }).join('') + '<circle cx="100" cy="18" r="4" fill="#dcb93c"/>' : '<ellipse cx="70" cy="108" rx="13" ry="8" fill="#d8b27a"/><ellipse cx="128" cy="109" rx="15" ry="8" fill="#d8b27a"/><ellipse cx="100" cy="110" rx="10" ry="6" fill="#d8b27a"/>')));
const clouds = {coolwet:() => svg(cloud(70, 66, '#a9b8b2') + rain([80, 98, 116]) + '<path d="M164 24v52" stroke-width="7" stroke="#fff"/><path d="M164 24v52M157 24v50a10 10 0 1 0 14 0V24a7 7 0 0 0-14 0Z"/><circle cx="164" cy="82" r="6" fill="#1f5f73" stroke="none"/>'), warmwet:() => svg(sunny(62, 40) + cloud(88, 70, '#dfe7e2') + rain([98, 116, 134])), hotdry:() => svg(sunny(100, 60)), mixed:() => svg(sunny(70, 46) + cloud(88, 84, '#dfe7e2'))};
const wilted = () => svg('<path d="M20 108H180M100 108C98 74 96 44 122 26"/>' + blade(122, 26, 62, 1, '#a3a95a') + blade(106, 46, 108, 1, '#a3a95a') + blade(100, 72, 58, .8, '#a3a95a'));
const firstSpot = {potato:'early', chilli:'bacterial', cucumber:'angular', rose:'blackspot', house:'leafspot'};
/* one picture for every answer, by check and answer */
const PIC = {
  main:{yellow:() => img('nitrogen'), spots:() => img(firstSpot[PLANT] || 'early'), curl:() => img(PLANT === 'chilli' ? 'thrips' : 'roll'), droop:wilted, speckle:() => img('mites'), powder:() => img('powder'), tips:() => img('tips'), sticky:() => img('cotton')},
  where:{old:() => sprig(i => i < 3 ? SICK : GREEN), new:() => sprig(i => i > 5 ? SICK : GREEN), all:() => sprig(() => SICK), side:() => sprig((i, d) => d > 0 ? SICK : GREEN)},
  yellow:{even:() => img('nitrogen'), veins:() => img('magnesium'), edges:() => img('virus'), halo:() => img('halo'), patch:() => img('downy'), mottle:() => img('mosaic'), none:() => img('healthy')},
  spot:{rings:() => img('early', 'zoom'), pale:() => img(PLANT === 'chilli' ? 'frogeye' : 'septoria', 'zoom'), dark:() => img(PLANT === 'house' ? 'leafspot' : 'bacterial', 'zoom'), wet:() => img('late', 'zoom'), boxed:() => img('downy', 'zoom'), holes:() => img('angular', 'zoom'), fringe:() => img('blackspot', 'zoom'), bumps:() => img('rust', 'zoom'), bleach:() => img('sunburn', 'zoom'), none:() => img('healthy', 'zoom')},
  under:{web:() => img('web'), fuzz:() => img('fuzz'), grey:() => img('grey'), dust:() => img('dust'), orange:() => img('orange'), fly:() => img('fly'), bugs:() => img('bugs'), cotton:() => img('cottonunder'), scar:() => img('scar'), clean:() => img('under')},
  paper:{yes:() => paperPic(true), no:() => paperPic(false)}, wipe:{yes:() => leafPlate(finger(true)), no:() => leafPlate(finger(false))},
  soil:{soggy:() => soil('#5b4331', [[34,80],[60,102],[140,78],[166,104],[126,104],[30,106]].map(([x, y]) => `<path d="M${x} ${y - 9}q8 10 0 15-8-5 0-15Z" fill="#8fc3d6" stroke="none"/>`).join('')), damp:() => soil('#7d6048', ''), dry:() => soil('#c3a988', '<path d="M22 58l13 24-9 24M150 58l-11 26 13 30M178 58l5 22"/>')},
  stem:{brown:() => stem(true), clean:() => stem(false)}, strand:{yes:() => strands(true), no:() => strands(false)},
  newleaf:{small:() => img(PLANT === 'house' ? 'dim' : PLANT === 'tomato' || PLANT === 'chilli' ? 'virus' : 'mosaic'), normal:() => img('healthy')},
  feel:{leathery:() => img('roll'), limp:() => img('limp'), crisp:() => img('dry'), sticky:() => img('aphid'), normal:() => img('healthy')},
  weather:clouds, light:{sun:() => room('sun'), bright:() => room('bright'), dim:() => room('dim')}, stage:{young:() => crop('young'), mid:() => crop('mid'), end:() => crop('end')},
  speed:{days:() => speed([6, 14, 40, 78]), weeks:() => speed([8, 16, 26, 38]), still:() => speed([14, 15, 14, 16])}
};

/* ---------- Panel pieces ---------- */
function gaugeNote(d) {
  if (d.action !== 'unsure') return '';
  if (d.groups.other >= .3) return `This number only covers the ${problems()} problems the app knows for this plant. The cause may be something else, so a spray cannot be ruled out yet.`;
  if (d.help >= d.high) return 'A spray may well help, but it is not clear yet which kind.';
  if (d.help <= d.low) return urgent() ? `A spray looks unlikely to help, but ${urgent().toLowerCase()} has not been ruled out yet.` : '';
  return '';
}
function gauge(d) {
  const lo = d.low * 100, hi = d.high * 100, h = Math.min(99, Math.max(1, d.help * 100));
  return `<div class="gauge"><h3>Chance that the right spray would help</h3>
    <div class="track" role="img" aria-label="${pct(d.help)} chance that the right spray would help. Below ${Math.round(lo)}% means don't spray. ${Math.round(hi)}% or more means a spray can help.">
      <div class="a" style="width:${lo}%">${lo > 17 ? "Don't" : 'No'}</div><div class="b" style="width:${hi - lo}%">Not sure yet</div><div class="c" style="width:${100 - hi}%">Can help</div>
      <em class="${h > 70 ? 'r' : ''}" style="left:${h}%"><span>${pct(d.help)}</span></em></div>
    ${gaugeNote(d) ? `<p>${gaugeNote(d)}</p>` : ''}<details ${state.open ? 'open' : ''} id="weigh"><summary>Change how the two mistakes are weighed</summary>
      <div class="slide"><label for="c1">A needless spray is <b>${['a small', 'a medium', 'a big', 'a very big', 'a huge'][Math.round((state.costs.needless - .8) / .2)]} problem</b> for me</label><input id="c1" type="range" min="0.8" max="1.6" step="0.2" value="${state.costs.needless}"></div>
      <div class="slide"><label for="c2">Missing a problem that needed treatment is <b>${state.costs.missed} times</b> as bad as a typical needless spray</label><input id="c2" type="range" min="2" max="6" step="1" value="${state.costs.missed}"></div>
      <p class="muted">Moving these sliders changes where the green and red zones begin. It does not change the evidence.</p></details></div>`;
}
function chips() {
  const e = Object.entries(state.answers); if (!e.length) return '';
  return `<div class="stack"><h3>Your answers</h3><p class="muted">Select one to go back to that check.</p><ul class="chips">${e.map(([id, k]) => `<li><button data-undo="${id}"><b>${k < 0 ? "Can't tell" : esc(checkOf(id).opts[k])}</b>${esc(SHORT[id])}</button></li>`).join('')}</ul></div>`;
}
const SHORT = {main:'What stands out',where:'Where it started',yellow:'Type of yellowing',spot:'Close look at a spot',under:'Under the leaf',paper:'White paper test',soil:'Soil test',stem:'Inside the stem',newleaf:'Newest leaves',feel:'How the leaf feels',weather:'Recent weather',speed:'How fast it spreads',wipe:'Powder test',strand:'Cut stem test',light:'Light',stage:'Time to harvest'};
function changed() {
  const l = state.last; if (!l) return '';
  const now = beliefFrom(state.answers), diff = now.map((p, i) => [p - l.before[i], i]).sort((a, b) => b[0] - a[0]);
  if (l.k < 0) return `<p class="note">No problem. The odds stay the same, and the app will try a different check.</p>`;
  const up = diff[0], dn = diff[diff.length - 1], say = ([, i]) => `<b>${esc(CAUSES[i].name)}</b> from ${pct(l.before[i])} to ${pct(now[i])}`;
  if (up[0] < .01 && dn[0] > -.01) return `<p class="note">That answer fits what the app already expected, so the odds barely moved.</p>`;
  return `<p class="note">That answer raised ${say(up)} and lowered ${say(dn)}.</p>`;
}
function why(st) {
  const list = st.ranked, top = st.next, row = r => `<div class="gain ${r === top ? 'now' : ''}"><span>${esc(SHORT[r.check.id])}</span><i><b style="width:${Math.max(2, r.share * 100)}%"></b></i><span>${Math.round(r.share * 100)}%</span></div>`;
  return `<div class="why rule"><h3>Why this check?</h3><p>${st.naming ? `A spray is already ruled out. This check should clear up about <b>${Math.round(top.share * 100)}%</b> of the doubt about the real cause.` : `The app expects this check to clear up about <b>${Math.round(top.share * 100)}%</b> of the remaining doubt. It cares most about whether to spray.`}</p>
    ${list.slice(0, 3).map(row).join('')}${list.length > 3 ? `<details><summary>Compare all ${list.length} remaining checks</summary><div class="stack">${list.slice(3).map(row).join('')}<p class="muted">A check that takes more work, like digging a finger into the soil, has to help more before it is chosen.</p></div></details>` : ''}</div>`;
}
function caseCard() {
  const c = caseNow(); if (!c) return '';
  return `<div class="case"><b>Practice plant: ${esc(c.name)}</b><span>${esc(c.intro)} Pick the highlighted answers, because they are what this plant shows.</span><div class="row"><button class="btn" id="play">${playing ? 'Pause' : 'Play it for me'}</button><button class="btn text" id="leave">Leave practice</button></div></div>`;
}
function question(st) {
  const c = st.next.check, cs = caseNow(), hint = cs ? caseAnswers(cs)[c.id] : null;
  return `<div class="stack"><h2 id="qh" tabindex="-1">${esc(c.q)}</h2><p class="muted">${esc(c.how)}</p></div>
    <div class="opts">${c.opts.map((o, k) => `<button class="opt ${hint === k ? 'hint' : ''}" data-k="${k}" data-c="${c.id}"><span class="pic" style="padding:0">${PIC[c.id][c.keys[k]]()}</span><span>${esc(o)}</span></button>`).join('')}</div>
    ${c.id === 'main' ? (cs ? '' : `<div class="row"><button class="btn" id="nomatch" aria-expanded="${!!state.nomatch}">None of these</button></div>${state.nomatch ? '<p class="note" id="nomatchnote" tabindex="-1"><b>This app cannot judge that problem.</b> It does not cover holes chewed by caterpillars or snails, or problems that only show on fruit, flowers or roots. Take clear photos and show the plant to a local expert before you buy a spray.</p>' : ''}`) : `<div class="row"><button class="btn ${hint === -1 ? 'solid' : ''}" data-k="-1" data-c="${c.id}">Can't tell</button></div>`}`;
}
function start() {
  return `<div class="stack"><h1>What's wrong with your plant?</h1><p>Choose your plant and answer 4 to 8 quick checks. You will find out whether a spray would help, and what to do next.</p></div>
    <div class="stack rule"><h2>Which plant is it?</h2><p class="muted">The problems, checks and advice change to match your choice.</p>${picker()}<p class="muted">${PLANT === 'house' ? 'Houseplant covers common leafy indoor plants, not cacti or succulents.' : `The app checks for ${problems()} common problems on ${PLANTS[PLANT].many}.`} Plant not listed? Please don't choose a similar one, because its problems may be different. Ask a local expert instead.</p></div>`;
}
const leafOf = {};
const healthyLeaf = id => leafOf[id] || (leafOf[id] = withPlant(id, () => leafPicture('healthy', 'up')));
const picker = () => `<div class="picks" role="group" aria-label="Choose your plant">${Object.entries(PLANTS).map(([id, p]) => `<button class="pick" data-plant="${id}" aria-pressed="${id === PLANT}"><img alt="" src="${healthyLeaf(id)}"><span>${esc(p.name)}</span></button>`).join('')}</div>`;
function practice() {
  return `<div class="stack rule"><h3>No sick plant? Borrow one</h3><p class="muted">These ${PLANT === 'house' ? 'houseplants' : PLANTS[PLANT].many} are invented examples. The app highlights the answers for you.</p><div class="row">${cases().map(c => `<button class="btn" data-case="${c.id}">${esc(c.name)}</button>`).join('')}</div></div>`;
}

/* ---------- Verdict ---------- */
function verdict(st) {
  const d = st.decision, order = st.belief.map((p, i) => [p, CAUSES[i]]).sort((a, b) => b[0] - a[0]), [p1, top] = order[0], startHelp = decide(PRIOR, state.costs).help;
  const inGroup = order.filter(([p, c]) => (d.action === 'unsure' || (d.action === 'spots' && c.group === 'spots') || c.group === d.action) && p >= .1).slice(0, 3);
  const own = d.action === top.group ? about(top.id) : {}, fast = urgent().toLowerCase();   // a problem can bring its own headline and explanation
  const lead = {none:["Don't spray", '', own.why || 'None of the likely causes can be fixed with a spray.'],
    spots:[own.title || 'Remove spotted leaves first. Then a spray can help.', 'red', own.lead || `This looks like a leaf disease. A spray protects healthy leaves, but it cannot heal spotted ones.${PLANT === 'tomato' ? ' Most garden tomatoes manage without it.' : ''}`],
    mites:[own.title || 'Use plain water first', 'blue', own.lead || 'This looks like spider mites. A strong jet of water knocks them off. If that is not enough, a soap spray can help, but the wrong insecticide can make them worse.'],
    late:['Act today', 'red', own.lead || 'This looks like late blight, which can kill a plant within 7 to 10 days in cool, wet weather and spread to others.'],
    unsure:["Not sure. Don't spray yet.", 'sun', fast && d.groups.late >= .1 ? `${urgent()} is still possible (${pct(d.groups.late)}), and it spreads fast. Show the plant to a local expert today.` : 'The clues do not point clearly enough to one answer. Show the plant to a local expert before you buy anything.']}[d.action];
  const show = d.action === 'unsure' ? inGroup.slice(0, 3) : [[p1, top]].concat(p1 < .6 ? inGroup.filter(x => x[1] !== top).slice(0, 1) : []);
  const c = caseNow(), src = [...new Set(show.flatMap(x => about(x[1].id).src))];
  const steps = d.action === 'unsure' ? ['Take clear photos of the whole plant, one affected leaf, and its underside.', 'Select "Copy report" below. Send the report and your photos to a farm advice service, garden centre or plant clinic.', 'Until then, water the soil rather than the leaves, and clean your hands and tools after touching the plant.'] : null;
  return `<div class="verdict ${lead[1]}"><h2 id="qh" tabindex="-1">${lead[0]}</h2><p>${lead[2]}</p>
      ${show.map(([p, x]) => `<div class="cause"><img alt="" src="${leafPicture(x.look)}"><div><strong>${esc(x.name)}, ${pct(p)} likely</strong><span>${esc(about(x.id).sign)}</span></div></div>`).join('')}</div>
    ${steps ? `<div class="stack"><h3>What to do now</h3><ol class="steps">${steps.map(s => `<li>${esc(s)}</li>`).join('')}</ol></div>` : show.map(([, x]) => `<div class="stack"><h3>${show.length > 1 ? 'If it is ' + esc(x.name.toLowerCase()) : 'What to do now'}</h3><ol class="steps">${about(x.id).todo.map(s => `<li>${esc(s)}</li>`).join('')}</ol></div>`).join('')}
    ${c ? `<div class="case"><b>${c.truth ? (c.truth === top.id && d.action !== 'unsure' ? 'Correct. ' : 'Not quite. ') + 'The true answer is ' + esc(cause(c.truth).name.toLowerCase()) + '.' : 'This plant was made to be confusing.'}</b><span>${c.truth ? `The app needed only ${Object.keys(state.answers).length} of its ${CHECKS.length} checks.` : 'Its clues contradict each other, so the right move is to say "not sure" instead of guessing.'}</span></div>` : ''}
    <p>Before the first check, the chance that the right spray would help was <b>${pctWords(startHelp)}</b>. After ${Object.keys(state.answers).length} checks, it is <b>${pctWords(d.help)}</b>.</p>
    <div class="row"><button class="btn solid" id="again">Check another plant</button><button class="btn" id="copy">Copy report</button>${st.next && !state.extra && !c ? '<button class="btn" id="more">Do one more check</button>' : ''}<span id="copied" aria-live="polite"></span></div>
    <textarea id="report" hidden readonly rows="10" aria-label="Report"></textarea>
    ${src.length ? `<details><summary>Sources for this advice</summary><ul class="plain">${src.map(k => `<li><a href="${SOURCES[k][1]}">${esc(SOURCES[k][0])}</a></li>`).join('')}</ul></details>` : ''}`;
}
function report() {
  const st = nextStep(state.answers, state.costs), o = st.belief.map((p, i) => [p, CAUSES[i].name]).sort((a, b) => b[0] - a[0]).slice(0, 3);
  return `${PLANTS[PLANT].name} report from Before You Spray\n\nWhat I saw:\n` + Object.entries(state.answers).map(([id, k]) => `- ${SHORT[id]}: ${k < 0 ? "can't tell" : checkOf(id).opts[k]}`).join('\n') + '\n\nMost likely causes:\n' + o.map(([p, n]) => `- ${n}: ${pct(p)}`).join('\n') + `\n\nChance that the right spray would help: ${pct(st.decision.help)}\n\nThese are estimates from an app, not a confirmed diagnosis.`;
}

/* ---------- The suspect plant beside the checks ---------- */
function movePlant(b) {
  const on = Object.keys(state.answers).length > 0, fallen = on ? b.filter(p => p < .015).length : 0, left = CAUSES.length - fallen;
  tags($('tagsApp'), b);
  $('plantcap').textContent = !on ? 'Each large leaf is a possible cause. Unlikely ones wither and fall.' : fallen ? `${left} possible ${left === 1 ? 'cause' : 'causes'} left on the plant, ${fallen} fallen` : `All ${CAUSES.length} causes are still possible`;
  $('flat').innerHTML = CAUSES.map((c, i) => `<li><span>${esc(c.name)}</span><i style="width:${(b[i] * 100).toFixed(1)}%"></i><span>${pct(b[i])}</span></li>`).join('');
  if (plant && page === 'diagnose') plant.show(b, on);
}

/* ---------- Render and events ---------- */
function render(focus) {
  let st = nextStep(state.answers, state.costs);
  const n = Object.keys(state.answers).length, asking = !st.done || (state.extra && st.next);
  $('panel').innerHTML = n === 0
    ? caseCard() + (state.caseId ? '' : start()) + (state.caseId ? '' : '<div class="rule"></div>') + question(st) + (state.caseId ? '' : practice())
    : asking ? caseCard() + changed() + question(st) + why(st) + gauge(st.decision) + chips() + `<div class="row"><button class="btn" id="again">Start over</button><span class="muted">Plant: ${esc(PLANTS[PLANT].name)}. Start over to change it.</span></div>`
    : verdict(st) + gauge(st.decision) + chips();
  movePlant(st.belief);
  if (focus) { const h = $('qh'); if (h) { h.focus({preventScroll:true}); const y = $('panel').getBoundingClientRect().top; if (y < (innerWidth < 700 ? $('stage').getBoundingClientRect().bottom - 2 : 60)) scrollTo({top:0, behavior:'auto'}); } }
  try { localStorage.setItem('bys', JSON.stringify({plant:state.plant, answers:state.answers, caseId:state.caseId, costs:state.costs})); } catch {}
}
function answer(id, k) { state.nomatch = false; state.last = {before:beliefFrom(state.answers), k}; state.answers[id] = k; state.extra = false; render(true); }
function reset(caseId = null) { stop(); state.nomatch = false; state.answers = {}; state.last = null; state.extra = false; state.caseId = caseId; render(true); }
function choose(id) { stop(); state.nomatch = false; state.plant = lab = id; state.answers = {}; state.last = null; state.extra = false; state.caseId = null; setPlant(id); render(); if (page === 'diagnose') frameApp(); }
function stop() { clearInterval(playing); playing = 0; }
function step() {
  const c = caseNow(), st = nextStep(state.answers, state.costs);
  if (!c || st.done) { stop(); render(); return; }
  answer(st.next.check.id, caseAnswers(c)[st.next.check.id]);
  if (nextStep(state.answers, state.costs).done) { stop(); }
}
$('panel').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.c) { stop(); answer(b.dataset.c, +b.dataset.k); }
  else if (b.dataset.plant) { choose(b.dataset.plant); const f = $('panel').querySelector(`[data-plant=${b.dataset.plant}]`); if (f) f.focus({preventScroll:true}); }
  else if (b.dataset.case) reset(b.dataset.case);
  else if (b.dataset.undo) { stop(); const id = b.dataset.undo; if (id === 'main') { state.answers = {}; } else { const keep = {}; for (const [q, k] of Object.entries(state.answers)) { if (q === id) break; keep[q] = k; } state.answers = keep; } state.last = null; state.extra = false; render(true); }
  else if (b.id === 'nomatch') { state.nomatch = !state.nomatch; render(); const f = $(state.nomatch ? 'nomatchnote' : 'nomatch'); if (f) f.focus({preventScroll:true}); }
  else if (b.id === 'again') reset();
  else if (b.id === 'leave') reset();
  else if (b.id === 'more') { state.extra = true; state.last = null; render(true); }
  else if (b.id === 'play') { if (playing) { stop(); render(); } else { playing = setInterval(step, 2600); step(); if (playing) { const p = $('play'); if (p) p.textContent = 'Pause'; } } }
  else if (b.id === 'copy') { const t = report(), show = () => { const r = $('report'); r.value = t; r.hidden = false; r.select(); $('copied').textContent = 'Select and copy the text below.'; }; try { navigator.clipboard.writeText(t).then(() => { $('copied').textContent = 'Report copied.'; }, show); } catch { show(); } }
});
$('panel').addEventListener('change', e => { if (e.target.id === 'c1' || e.target.id === 'c2') { state.costs[e.target.id === 'c1' ? 'needless' : 'missed'] = +e.target.value; state.open = true; const id = e.target.id; render(); const el = $(id); if (el) el.focus({preventScroll:true}); } });
$('panel').addEventListener('toggle', e => { if (e.target.id === 'weigh') state.open = e.target.open; }, true);

/* ---------- Test tab ---------- */
const METHODS = [['spray', 'Spray straight away', 'No checks'], ['first', 'Judge by first look', '1 check: what stands out most'], ['random', 'Same app, checks in random order'], ['ours', 'Before You Spray']];
const KEYS = [['right', 'Right call'], ['expert', 'Sent to an expert'], ['needless', 'Needless or wrong spray'], ['missed', 'Treatment missed']];
let result = null, resultFor = '', chosen = 'ours', seed = 1;
function showSim() {
  if (!result) return;
  const total = result[chosen].list.length;
  $('methods').innerHTML = METHODS.map(([id, name, note]) => { const m = result[id]; return `<button class="meth" aria-pressed="${id === chosen}" data-m="${id}"><span class="hd"><span>${name}</span><span>${Math.round(m.right / total * 100)}% right</span></span><span class="st">${KEYS.map(([k]) => `<span class="${k}" style="width:${m[k] / total * 100}%"></span>`).join('')}</span><span class="muted">${note || m.checks.toFixed(1) + ' checks on average to settle the spray question'}</span></button>`; }).join('');
  const m = result[chosen];
  $('dottitle').textContent = METHODS.find(x => x[0] === chosen)[1] + ': one dot for each of the 1,000 plants';
  const sorted = KEYS.flatMap(([k]) => Array(m[k]).fill(k));
  $('dots').innerHTML = sorted.map(k => `<i class="${k}"></i>`).join('');
  $('dots').setAttribute('aria-label', KEYS.map(([k, n]) => `${n}: ${m[k]}`).join(', '));
  $('key').innerHTML = KEYS.map(([k, n]) => `<div class="${k}"><b>${m[k]}</b><span>${n}</span></div>`).join('');
}
function finding() {
  const o = result.ours, f = result.first, r = result.random, cmp = (a, b, what) => a < b ? `${b - a} fewer ${what}` : a > b ? `${a - b} more ${what}` : `the same number of ${what}`, dc = r.checks - o.checks;
  $('finding').hidden = false;
  $('finding').innerHTML = `Compared with judging by first look, Before You Spray made <b>${cmp(o.needless, f.needless, 'needless or wrong sprays')}</b> and <b>${cmp(o.missed, f.missed, 'missed treatments')}</b> in this batch. Choosing the next check carefully, not at random, ${dc > .05 ? `saved about <b>${dc.toFixed(1)} checks per plant</b>` : 'made little difference to the number of checks'}.`;
}
const WRONG = {0:'exactly right', 25:'slightly wrong', 50:'moderately wrong', 75:'very wrong', 100:'extremely wrong'};
function labels() { $('o1').textContent = $('k1').value + '%'; $('o2').textContent = $('k2').value + '%'; $('o3').textContent = WRONG[$('k3').value]; }
let batch = 0;
function runSim() {
  labels(); const id = lab, mine = ++batch, steps = withPlant(id, () => simulateSteps({seed, misread:$('k1').value / 100, blank:$('k2').value / 100, wrongness:$('k3').value / 100}));
  $('simnote').textContent = 'Growing plants...';
  (function work() {   // a short burst at a time, so scrolling and buttons never freeze
    if (mine !== batch) return;
    const until = performance.now() + 24; let s;
    withPlant(id, () => { do s = steps.next(); while (!s.done && performance.now() < until); });
    if (!s.done) { $('growbar').style.width = s.value * 100 + '%'; setTimeout(work, 0); return; }
    resultFor = id; result = s.value; $('growbar').style.width = '0'; showSim(); finding();
    $('simnote').textContent = `Batch ${seed}: 1,000 sick ${PLANTS[id].many}. Every method saw the same plants and the same answers.`;
  })();
}
$('run').addEventListener('click', () => { seed++; runSim(); });
['k1', 'k2', 'k3'].forEach(i => { $(i).addEventListener('input', labels); $(i).addEventListener('change', runSim); });
$('methods').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { chosen = b.dataset.m; showSim(); const f = $('methods').querySelector(`[data-m=${chosen}]`); if (f) f.focus(); } });

/* ---------- How it works tab ---------- */
const plantList = () => Object.entries(PLANTS).map(([id, p]) => `<option value="${id}">${esc(p.name)}</option>`).join('');
$('plantE').innerHTML = $('plantM').innerHTML = plantList();
function method() {   // the table and sources for the chosen plant
  const c = $('pickcheck'), old = c.value; c.innerHTML = CHECKS.map(x => `<option value="${x.id}">${esc(x.q)}</option>`).join(''); if (checkOf(old)) c.value = old; heat();
  $('srctitle').textContent = `Where the ${PLANTS[PLANT].name.toLowerCase()} facts come from`;
  $('sources').innerHTML = [...new Set(CAUSES.flatMap(x => about(x.id).src || []))].map(k => `<li><a href="${SOURCES[k][1]}">${esc(SOURCES[k][0])}</a></li>`).join('');
}
$('plantM').addEventListener('change', e => { lab = e.target.value; usePlant(lab); method(); });
$('plantE').addEventListener('change', e => { lab = e.target.value; usePlant(lab); runSim(); });
function heat() {
  const c = checkOf($('pickcheck').value);
  $('heat').innerHTML = `<thead><tr><th scope="col">If the cause is</th>${c.opts.map(o => `<th scope="col">${esc(o)}</th>`).join('')}</tr></thead><tbody>${CAUSES.map(z => `<tr><th scope="row">${esc(z.name)}</th>${c.p[z.id].map(v => `<td style="background:rgb(45 106 62/${(v >= 65 ? .88 + (v - 65) / 350 : v / 100 * .8 + .04).toFixed(2)});${v >= 65 ? 'color:#fff' : ''}">${Math.round(v)}%</td>`).join('')}</tr>`).join('')}</tbody>`;
}
$('pickcheck').addEventListener('change', heat);

/* ---------- Home: text that lights up, sheets that turn, counters ---------- */
$('lit').innerHTML = $('lit').textContent.split(' ').map(w => `<span>${esc(w)}</span>`).join(' ');
const words = [...$('lit').children];
const SHEETS = [['nitrogen','The whole leaf fades, oldest leaves first','Low nitrogen','The plant is short of food.','Feed it. No spray needed.'],['magnesium','Yellow between the veins, veins stay green','Low magnesium','The plant is short of one nutrient.','Test the soil, then feed it.'],['water','Yellow and drooping, though it is watered daily','Too much water','The roots are short of air.','Stop watering and let the soil dry.'],['wilt','One side turns yellow before the other','Wilt disease','A fungus is blocking the stem from inside.','No spray reaches it. Remove the plant.'],['mites','Dusty, pale and covered in fine speckles','Spider mites','Tiny mites are sucking sap from the leaf.','Start with a strong jet of plain water.']];
$('specimens').innerHTML = SHEETS.map(([k, sign, name, why, act], i) => `<button class="spec" aria-pressed="false" aria-label="Leaf ${i + 1}: ${esc(sign)}. Turn over to see the cause."><span class="face"><img alt="" src="${leafPicture(k, 'up')}"><small>${esc(sign)}</small></span><span class="face back" aria-hidden="true"><strong>${esc(name)}</strong><span>${esc(why)}</span><em>${esc(act)}</em></span></button>`).join('');
const sheets = [...$('specimens').children];
function turn(el, on) { const i = sheets.indexOf(el), d = SHEETS[i]; el.setAttribute('aria-pressed', on); el.lastChild.setAttribute('aria-hidden', !on); el.setAttribute('aria-label', on ? `Leaf ${i + 1}: ${d[2]}. ${d[3]} ${d[4]}` : `Leaf ${i + 1}: ${d[1]}. Turn over to see the cause.`); const all = sheets.every(s => s.getAttribute('aria-pressed') === 'true'); $('flipall').setAttribute('aria-pressed', all); $('flipall').textContent = all ? 'Turn all sheets back' : 'Turn all sheets over'; }
$('specimens').addEventListener('click', e => { const b = e.target.closest('.spec'); if (b) turn(b, b.getAttribute('aria-pressed') !== 'true'); });
$('flipall').addEventListener('click', () => { const on = $('flipall').getAttribute('aria-pressed') !== 'true'; sheets.forEach((s, i) => setTimeout(turn, calm.matches ? 0 : i * 90, s, on)); });
if (matchMedia('(hover:hover)').matches && !calm.matches) for (const s of sheets) {
  s.addEventListener('pointermove', e => { const r = s.getBoundingClientRect(); s.style.setProperty('--ry', ((e.clientX - r.left) / r.width - .5) * 16 + 'deg'); s.style.setProperty('--rx', (.5 - (e.clientY - r.top) / r.height) * 12 + 'deg'); });
  s.addEventListener('pointerleave', () => { s.style.setProperty('--ry', '0deg'); s.style.setProperty('--rx', '0deg'); });
}
const counted = new IntersectionObserver(list => { for (const e of list) if (e.isIntersecting) { counted.unobserve(e.target); if (calm.matches) continue; const el = e.target, to = +el.dataset.to, dec = to % 1 ? 1 : 0, t0 = performance.now(); const tick = t => { const k = Math.min(1, Math.max(0, (t - t0) / 1100)), v = to * (1 - Math.pow(1 - k, 3)); el.textContent = v.toFixed(dec) + el.dataset.suf; if (k < 1) requestAnimationFrame(tick); }; requestAnimationFrame(tick); } }, {threshold:.6});
document.querySelectorAll('.num').forEach(n => counted.observe(n));

/* ---------- Home: the worked example, run by the real engine ---------- */
const STORY = [{q:'Before the first check', a:'One drooping tomato plant. Thirteen possible causes.', b:PRIOR, on:false}];
{ const c = CASES.tomato.find(x => x.id === 'droop'), a = {}; let n = 0; for (;;) { const st = nextStep(a, DEFAULT_COSTS); if (st.done) break; const id = st.next.check.id, k = c.a[id]; a[id] = k; STORY.push({q:`Check ${++n}: ${checkOf(id).q}`, a:checkOf(id).opts[k], b:beliefFrom(a), on:true}); }
  const b = beliefFrom(a), top = b.indexOf(Math.max(...b)); STORY.push({q:`Most likely cause: ${CAUSES[top].name.toLowerCase()}, ${pct(b[top])}`, a:"Don't spray. Let the soil dry.", b, on:true, end:true}); }
$('ticks').innerHTML = STORY.map(() => '<li></li>').join('');
let scene = '', stepNow = -1;
function showStep(i) {
  if (i === stepNow) return; stepNow = i; const s = STORY[i], h = decide(s.b, DEFAULT_COSTS).help, gone = s.on ? s.b.filter(p => p < .015).length : 0;
  $('stepbox').innerHTML = `<p class="q">${esc(s.q)}</p><p class="a">${esc(s.a)}</p><p class="q">${s.end ? 'The owner was about to water it again, which would have made it worse. A spray would have wasted money too.' : gone ? `${gone} of 13 causes now look very unlikely, so their leaves have fallen.` : i ? 'Nothing is ruled out yet, but the odds have moved.' : 'Would a spray help? At this point, nobody can say.'}</p>`;
  $('solvepct').textContent = pct(h); $('solvebar').style.width = Math.max(.6, h * 100) + '%'; [...$('ticks').children].forEach((t, k) => t.classList.toggle('on', k <= i));
  tags($('tagsHome'), s.b);
}
showStep(0);
function onScroll() {
  if (page !== 'home') return;
  const H = innerHeight, narrow = innerWidth < 700, a = $('lit').getBoundingClientRect(), t = (H * .86 - a.top) / (a.height + H * .34), n = calm.matches ? words.length : Math.floor(t * words.length);
  words.forEach((w, i) => w.classList.toggle('on', i <= n));
  const s = $('solve').getBoundingClientRect(), k = Math.min(1, Math.max(0, -s.top / (s.height - H))), i = Math.min(STORY.length - 1, Math.floor(k * STORY.length)), solving = s.top < H * .5 && s.bottom > H * .3, end = s.bottom <= H * .3;
  showStep(i);
  if (!plant) return;
  const now = solving ? 'solve' : end ? 'end' : 'hero', st = STORY[i];
  $('tagsHome').style.opacity = solving ? 1 : 0;
  if (solving) plant.show(st.b, st.on); else plant.show(PRIOR, false);
  const a0 = plant.aspect, back = Math.max(1, 1.42 / a0), side = d => -.118 * d * a0;   // step back on narrow windows, keep the plant to the right of the text
  plant.look(narrow ? {x:0, y:1.5, d:22, turn:now === 'solve' ? k * .5 - .2 : 0} : now === 'hero' ? {x:side(14.5 * back), y:3.3, d:14.5 * back - Math.min(1, Math.max(0, scrollY / H)) * 3} : now === 'solve' ? {x:side(15.6 * back), y:3.0, d:16.2 * back, turn:k * .55 - .25} : {x:side(14.5 * back), y:3.4, d:13.8 * back, turn:.35}, now !== scene && scene === '');
  scene = now;
  const covered = [...document.querySelectorAll('#home .sheet')].some(x => { const r = x.getBoundingClientRect(); return r.top <= 0 && r.bottom >= H; });
  plant.run(!covered && !document.hidden);
}
let asked = false;
const later = () => { if (!asked) { asked = true; requestAnimationFrame(() => { asked = false; onScroll(); }); } };
addEventListener('scroll', later, {passive:true}); addEventListener('resize', () => { later(); frameApp(); });
document.addEventListener('visibilitychange', () => { if (!plant) return; if (document.hidden) plant.run(false); else if (page === 'diagnose') plant.run(true); else onScroll(); });
$('toProblem').addEventListener('click', () => $('problem').scrollIntoView({behavior:calm.matches ? 'auto' : 'smooth'}));
/* six plants on the home page */
const NOTES = {tomato:'Tells harmless leaf roll from leaf curl virus.', potato:'Asks how close it is to harvest, because fading can be normal.', chilli:'Looks under curled leaves for signs of thrips.', cucumber:'Uses a cut stem test to spot bacterial wilt.', rose:'Separates black spot, rust and powdery mildew.', house:'Asks about light, not weather.'};
setTimeout(() => { $('six').innerHTML = Object.entries(PLANTS).map(([id, p]) => `<button class="pick big" data-plant="${id}"><img alt="" src="${healthyLeaf(id)}"><strong>${esc(p.name)}</strong><span>${NOTES[id]}</span></button>`).join(''); }, 60);
$('six').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.plant !== state.plant || Object.keys(state.answers).length) choose(b.dataset.plant); location.hash = '#diagnose'; });
$('demo').addEventListener('click', () => { choose('tomato'); reset('droop'); location.hash = '#diagnose'; setTimeout(() => { const p = $('play'); if (p) p.click(); }, 1600); });

/* ---------- Navigation and start-up ---------- */
function frameApp() { if (!plant || page !== 'diagnose') return; const a = plant.aspect; plant.look({x:0, y:a > 1.1 ? 2.9 : 3.0, d:Math.max(a > 1.1 ? 14.2 : 15, 10.2 / Math.max(.4, a))}); }
function route(first) {
  const want = location.hash.slice(1); page = ['home', 'diagnose', 'evidence', 'method'].includes(want) ? want : 'home';
  for (const v of document.querySelectorAll('.view')) v.hidden = v.id !== page;
  for (const a of document.querySelectorAll('.bar nav a')) { if (a.hash === '#' + page) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); }
  if (first !== true) scrollTo(0, 0);
  if (page !== 'diagnose') stop();
  if (plant) plant.run(false);
  if (page === 'home') setPlant('tomato');   // the home page always tells the tomato story
  if (page === 'diagnose') setPlant(state.plant);
  if (page === 'evidence' || page === 'method') { lab = lab || state.plant; usePlant(lab); $('plantE').value = $('plantM').value = lab; if (page === 'method') method(); else if (resultFor !== lab) runSim(); }
  if (page === 'diagnose') { if (plant) { plant.mount($('stage'), $('tagsApp')); frameApp(); plant.run(true); } movePlant(beliefFrom(state.answers)); }
  if (page === 'home') { if (plant) plant.mount($('scene'), $('tagsHome')); scene = ''; onScroll(); }
}
addEventListener('hashchange', route);
function boot(saved) {
  try { if (!saved || !saved.answers) saved = JSON.parse(localStorage.getItem('bys') || 'null'); } catch {}
  if (saved && PLANTS[saved.plant]) state.plant = saved.plant;
  usePlant(state.plant);
  if (saved && saved.answers) { for (const [id, k] of Object.entries(saved.answers)) { const c = checkOf(id); if (c && Number.isInteger(k) && k >= -1 && k < c.opts.length) state.answers[id] = k; } if (cases().some(c => c.id === saved.caseId)) state.caseId = saved.caseId; const s = saved.costs; if (s && s.needless >= .8 && s.needless <= 1.6 && s.missed >= 2 && s.missed <= 6) state.costs = {needless:s.needless, missed:s.missed}; }
  labels(); render(); route(true);
}
const hot = self.claude?.hot;
hot?.snapshot?.(() => ({plant:state.plant, answers:state.answers, caseId:state.caseId, costs:state.costs}));
if (hot?.ready) hot.ready(boot); else boot(hot?.data);
}
