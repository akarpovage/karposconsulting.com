/* Runs the page: picks the example, fills in the words, and handles every button. */
{
const el = id => document.getElementById(id), all = s => [...document.querySelectorAll(s)];
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const pressed = (box, value) => box.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === value));
/* Makes typed-in text safe to show (intake answers come from other people) */
const esc = t => String(t ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const saved = { get: k => { try { return localStorage.getItem(k) } catch { return null } }, set: (k, v) => { try { localStorage.setItem(k, v) } catch {} } };

/* ---------- Which example are we showing? ---------- */
const PREP = window.PREP;                                  // null = generic version
let D;                                                     // the words on every screen right now
const load = key => { D = { ...(PRESETS[key] || PRESETS.general), ...(PREP || {}) }; D.form = { ...(PRESETS[key] || PRESETS.general).form, ...(PREP?.form || {}) }; };
load(PREP ? PREP.preset : saved.get('trade') || 'general');
el('art').innerHTML = ART;

/* ---------- Moving between screens ---------- */
const hidden = new Set([...(PREP?.hide || []), ...(PREP?.told ? [] : ['what-you-told-me'])]);
const allScenes = all('.scene').filter(s => !hidden.has(s.id.slice(2))), setOf = s => s.dataset.set || 'requests';
let now = 0, set = '', scenes = [], stops = [];
function useSet(name) {
  if (name === set) return; set = name; pressed(el('sets'), name);
  scenes = allScenes.filter(s => setOf(s) === name);
  el('stops').innerHTML = scenes.map(s => `<button aria-label="${s.dataset.name}"><span>${s.dataset.name}</span></button>`).join('');
  stops = [...el('stops').children]; stops.forEach((b, i) => b.onclick = () => show(i));
}
function show(i, writeHash = true) {
  now = Math.max(0, Math.min(scenes.length - 1, i));
  allScenes.forEach(s => s.classList.toggle('on', s === scenes[now]));
  stops.forEach((b, k) => { b.classList.toggle('seen', k <= now); k === now ? b.setAttribute('aria-current', 'step') : b.removeAttribute('aria-current') });
  el('back').disabled = now === 0; el('forward').textContent = now === scenes.length - 1 ? 'Start over' : 'Next';
  scrollTo(0, 0); if (writeHash) saveSpot(scenes[now].id.slice(2));
}
/* The address remembers the screen you're on. A page opened from someone's link keeps their link instead, so a refresh still works. */
function saveSpot(id) { if (!PREP?.fromLink) location.hash = id }
const goTo = id => { const s = allScenes.find(s => s.id === 's-' + id) || allScenes[0]; useSet(setOf(s)); show(scenes.indexOf(s), false) };
const next = () => show(now === scenes.length - 1 ? 0 : now + 1);
el('back').onclick = () => show(now - 1); el('forward').onclick = next;
el('sets').onclick = e => { if (e.target.dataset.v) { useSet(e.target.dataset.v); show(0) } };
addEventListener('keydown', e => { if (/INPUT|SELECT/.test(e.target.tagName)) return; if (e.key === 'ArrowRight' && now < scenes.length - 1) next(); if (e.key === 'ArrowLeft') show(now - 1) });
addEventListener('hashchange', () => { if (PREP?.fromLink || /^#for=/.test(location.hash)) location.reload(); else goTo(location.hash.slice(1)) });
el('full').onclick = () => { document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen?.().catch(() => {}) };

/* ---------- Business name ---------- */
const nameBox = el('bizname');
const paintName = () => { const name = (PREP ? PREP.business : nameBox.value.trim()) || D.business; all('[data-biz]').forEach(n => n.textContent = name); el('madefor').textContent = PREP ? name : '' };
nameBox.value = saved.get('bizname') || '';
nameBox.oninput = () => { paintName(); saved.set('bizname', nameBox.value) };
document.body.classList.toggle('custom', !!PREP);

/* ---------- Plays a list of steps one at a time ---------- */
const timers = {};
function play(key, count, wait, step) { stop(key); timers[key] = Array.from({ length: count }, (_, i) => setTimeout(() => step(i), calm ? 0 : i * wait + 150)) }
function stop(key) { (timers[key] || []).forEach(clearTimeout) }

/* ---------- The whole picture: the dot that travels the map ---------- */
let ride = 0;
el('follow').onclick = () => {
  const path = el('trip'), dot = el('dot'), length = path.getTotalLength(), start = performance.now(), mine = ++ride;
  const step = t => { if (mine !== ride) return; const p = calm ? 1 : Math.min(1, Math.max(0, (t - start) / 4500)), at = path.getPointAtLength(p * length);
    dot.setAttribute('cx', at.x); dot.setAttribute('cy', at.y); dot.setAttribute('opacity', 1); if (p < 1) requestAnimationFrame(step) };
  requestAnimationFrame(step);
};
el('tools').onclick = e => { const on = el('map').classList.toggle('tools'); e.target.setAttribute('aria-pressed', on); e.target.textContent = on ? 'Hide example tools' : 'Show example tools' };

/* ---------- Landing page compared with a regular website ---------- */
const parts = [["what", "What you do and where", "They can tell in a few seconds they're in the right place."], ["button", "One button", "Everything on the page points to the same next step."], ["proof", "Proof", "Your own photos and a review from a real customer."], ["area", "Where you work", "People outside your area know before they fill anything out."]];
el('points').innerHTML = parts.map(p => `<button aria-pressed="false" data-v="${p[0]}"><b>${p[1]}</b>${p[2]}</button>`).join('');
const light = key => { pressed(el('points'), key); all('[data-part]').forEach(n => n.classList.toggle('lit', n.dataset.part === key)) };
el('points').onclick = e => { const b = e.target.closest('button'); if (b) light(b.getAttribute('aria-pressed') === 'true' ? '' : b.dataset.v) };
const site = v => {
  pressed(el('siteswitch'), v); el('site').classList.toggle('regular', v === 'regular'); el('points').style.visibility = v === 'regular' ? 'hidden' : ''; light('');
  el('sitecopy').textContent = v === 'regular' ? `A regular website tells people everything about you. That's useful, but there are ten places to click, and most of them don't lead to ${D.ask}.` : `It gets one person to ask for one thing: ${D.ask}. Nothing else on the page competes with that button.`;
};
el('siteswitch').onclick = e => { if (e.target.dataset.v) site(e.target.dataset.v) };

/* ---------- Intake form that fills itself out ---------- */
const photo = () => `<svg viewBox="${ART_CROP[D.art]}" preserveAspectRatio="xMidYMid slice"><use href="#${D.art}" width="640" height="260"/></svg> photo.jpg`;
const blankForm = () => {
  stop('form'); el('fill').textContent = 'Fill it out';
  el('form').innerHTML = D.form.questions.map(q => `<div class="q">${esc(q[0])}<div></div></div>`).join('');
  el('why').innerHTML = D.form.questions.map(q => `<div><b>${esc(q[2])}</b><span>${esc(q[3])}</span></div>`).join('');
};
el('fill').onclick = () => {
  blankForm(); el('fill').textContent = 'Fill it out again';
  play('form', D.form.questions.length, 1100, i => { const q = el('form').children[i], a = D.form.questions[i][1]; q.classList.add('done'); q.lastChild.innerHTML = a === 'photo' ? photo() : esc(a); el('why').children[i].classList.add('done') });
};

/* ---------- What the automation does ---------- */
const events = [...el('events').children];
const clearEvents = () => { stop('send'); events.forEach(x => x.classList.remove('done')); el('events').style.setProperty('--p', '0%'); el('send').textContent = 'Send the form' };
el('send').onclick = () => { clearEvents(); el('send').textContent = 'Send it again'; play('send', 4, 1300, i => { events[i].classList.add('done'); el('events').style.setProperty('--p', [2, 27, 52, 100][i] + '%') }) };

/* ---------- Customer list ---------- */
let spot = 0;                                              // which column the example customer is in
const board = () => {
  el('board').innerHTML = D.stages.map((name, c) => {
    const here = D.others.filter(j => j[2] === c).map(j => `<div class="job"><b>${esc(j[0])}</b>${esc(j[1])}</div>`);
    if (spot === c) here.unshift(`<div class="job me"><b>${esc(D.customer)}</b>${esc(D.need)}</div>`);
    return `<div class="col"><h3>${esc(name)}<span>${here.length}</span></h3>${here.join('')}</div>`;
  }).join('');
  el('next').textContent = D.stageNotes[spot]; el('move').textContent = spot === 3 ? 'Start over' : 'Move them along';
};
el('move').onclick = () => { spot = (spot + 1) % 4; board() };

/* ---------- Before and after ---------- */
const split = v => {
  pressed(el('baswitch'), v); const on = v === 'after', chip = (t, moved) => `<span class="chip${moved ? ' moved' : ''}">${esc(t[0])}</span>`;
  const run = D.tasks.filter(t => on && t[1]), mine = D.tasks.filter(t => !(on && t[1]));
  el('you').innerHTML = mine.map(t => chip(t)).join(''); el('auto').innerHTML = run.map(t => chip(t, 1)).join('') || '<span class="empty">Nothing yet</span>';
  el('n-you').textContent = mine.length; el('n-auto').textContent = run.length;
};
el('baswitch').onclick = e => { if (e.target.dataset.v) split(e.target.dataset.v) };

/* ---------- Google profile, empty and filled in ---------- */
const google = v => {
  pressed(el('gswitch'), v);
  el('profile').innerHTML = v === 'full' ? `<span><b data-biz></b>Reviews from real customers<br>Open until 6, serves your town<br>${esc(D.profile)}</span><svg aria-hidden="true"><use href="#${D.art}"/></svg>` : '<span><b data-biz></b>No reviews yet<br>No hours, no photos</span><div class="blank"></div>';
  paintName();
};
el('gswitch').onclick = e => { if (e.target.dataset.v) google(e.target.dataset.v) };

/* ---------- The same six things, loose and in one list ---------- */
const organize = v => {
  pressed(el('wswitch'), v);
  el('work').innerHTML = v === 'loose' ? '<div class="work">' + D.work.map(w => `<div class="bit">${esc(w[0])}<small>${esc(w[1])}</small></div>`).join('') + '</div>'
    : '<div class="plan"><div><span></span><span>What</span><span>Who</span><span>When</span></div>' + D.work.map(w => `<div><i class="${w[4] ? 'ok' : ''}" role="img" aria-label="${w[4] ? 'Done' : 'Not done'}"></i><span>${esc(w[0])}</span><span>${esc(w[2])}</span><span>${esc(w[3])}</span></div>`).join('') + '</div>';
};
el('wswitch').onclick = e => { if (e.target.dataset.v) organize(e.target.dataset.v) };

/* ---------- Scheduling ---------- */
const busy = [0, 1, 4, 6, 7, 11, 12, 14, 18];              // spots that are already taken
const calendar = picked => {
  el('cal').innerHTML = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'].map(d => `<b>${d}</b>`).join('') + D.slots.flatMap((t, r) => [0, 1, 2, 3, 4].map(c => {
    const n = r * 5 + c; return n === 8 && picked ? `<span class="pick">${esc(D.customer)}</span>` : busy.includes(n) ? '<span class="busy">Booked</span>' : `<span>${esc(t)}</span>`;
  })).join('');
  el('book').textContent = picked ? 'Pick again' : 'Pick a time';
};
const steps = [...el('booked').children];
const clearBooking = () => { stop('book'); steps.forEach(s => s.classList.remove('done')); calendar(false) };
el('book').onclick = () => { clearBooking(); play('book', 4, 900, i => i ? steps[i - 1].classList.add('done') : calendar(true)) };

/* ---------- Getting paid ---------- */
const bill = [...el('paid').children], stamps = ['Draft', 'Sent', 'Reminder sent', 'Paid'];
const stamp = i => { el('stamp').textContent = stamps[i]; el('stamp').classList.toggle('hot', i === 3) };
const clearBill = () => { stop('paid'); bill.forEach(b => b.classList.remove('done')); stamp(0); el('finish').textContent = 'Finish the job' };
el('finish').onclick = () => { clearBill(); el('finish').textContent = 'Do it again'; play('paid', 4, 1400, i => { bill[i].classList.add('done'); stamp(i) }) };

/* ---------- Card fees. EXAMPLE RATES: change them here ----------
   bank = percent and dollars to the customer's bank and card brand; processor = percent and dollars to the processor */
const ways = [{ name: 'Flat rate', note: 'One rate for every card. 2.9% + 30 cents', bank: [1.8, .10], processor: [1.1, .20] }, { name: 'Interchange-plus', note: "The bank's cost, plus a set markup. 0.3% + 10 cents", bank: [1.8, .10], processor: [.3, .10] }, { name: 'Bank transfer (ACH)', note: 'No card involved. Up to $5 in this example', bank: [0, 0], processor: [1, 0], cap: 5 }];
const fees = v => {
  pressed(el('amounts'), String(v)); const cost = (r, cap = Infinity) => Math.min(cap, v * r[0] / 100 + r[1]), most = Math.max(...ways.map(w => cost(w.bank) + cost(w.processor, w.cap)));
  el('fees').innerHTML = ways.map(w => { const b = cost(w.bank), p = cost(w.processor, w.cap); return `<div class="fee"><div><b>${w.name}</b>${w.note}</div><div class="track"><i class="bank" style="width:${b / most * 100}%"></i><i style="width:${p / most * 100}%"></i></div><strong>$${(b + p).toFixed(2)}</strong></div>` }).join('');
};
el('amounts').onclick = e => { if (e.target.dataset.v) fees(+e.target.dataset.v) };

/* ---------- What you told me (only on a page made for one business) ---------- */
const told = () => {
  if (!D.told) return;
  el('told').innerHTML = D.told.items.map(t => { const s = document.getElementById('s-' + t.screen); return `<div>${t.fact ? `<strong>${esc(t.said)}</strong>` : `<q>${esc(t.said)}</q>`}<span>${esc(t.fix)}</span>${s ? `<button data-go="${esc(t.screen)}">${s.dataset.name}</button>` : ''}</div>` }).join('');
  el('told').onclick = e => { if (e.target.dataset.go) { goTo(e.target.dataset.go); saveSpot(e.target.dataset.go) } };
};

/* ---------- Fill in every screen ---------- */
function paint() {
  all('[data-t]').forEach(n => n.textContent = n.dataset.t.split('.').reduce((o, k) => o?.[k], D) ?? '');
  all('[data-art]').forEach(n => n.setAttribute('href', '#' + D.art)); all('[data-crop]').forEach(n => n.setAttribute('viewBox', ART_CROP[D.art]));
  el('amounts').innerHTML = D.amounts.map(a => `<button data-v="${+a}">$${(+a).toLocaleString('en-US')}</button>`).join('');
  nameBox.placeholder = D.business; spot = 0;
  told(); site('landing'); blankForm(); clearEvents(); board(); split('before'); google('empty'); organize('loose'); clearBooking(); clearBill(); fees(D.amounts[1]); paintName();
}
el('trade').innerHTML = Object.entries(PRESETS).map(([k, p]) => `<option value="${k}">${p.label}</option>`).join('');
el('trade').value = PRESETS[saved.get('trade')] ? saved.get('trade') : 'general';
el('trade').onchange = e => { saved.set('trade', e.target.value); load(e.target.value); paint() };
paint(); goTo(location.hash.slice(1));
}
