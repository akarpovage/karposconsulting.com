/* Reads who this page is for.
   The "Karpos Intake Note" zap builds a link like /call-visuals/#for=... from someone's intake answers and puts it on
   their HubSpot deal. Everything after the # stays in the browser. With no #for=, the page shows the generic
   examples, with a menu to pick the kind of business.
   The owner sees this page on a shared screen: never add budget, revenue, prices or private notes to the link. */
window.PREP = (() => {
  const code = location.hash.match(/^#for=([\w-]+)$/)?.[1];
  if (!code) return null;
  let d;
  try { d = JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(code.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0)))) } catch { return null }
  const text = (v, max) => String(v ?? '').slice(0, max), list = v => Array.isArray(v) ? v : [];

  /* What each screen fixes, in one sentence */
  const FIX = {
    'automation': 'Every request gets a reply right away, and you get a reminder to follow up.',
    'scheduling': 'They pick from times you already opened up, and it goes on your calendar.',
    'getting-paid': 'The invoice goes out when the work is done, and late ones get a reminder.',
    'intake-form': "One form asks what you'd ask, so you know the job before you call.",
    'landing-page': 'One page says what you do and gives people one clear way to ask for it.',
    'google': 'Your profile gets filled in, so people who look you up see what you do.',
    'card-fees': 'You see where the fees go, and which part you can shop around.',
    'customer-list': 'Every customer is on one list, with what they need next.',
    'organizing-work': 'Everything that needs to get done is in one place you can open from your phone.',
    'before-after': 'See what the system can take over, and what still needs you.'
  };
  const presets = ['general', 'trades', 'landscaping', 'fitness', 'shop', 'office'];
  const preset = presets.includes(d.preset) ? d.preset : 'general', base = window.PRESETS[preset];
  const items = list(d.items).filter(i => i && FIX[i.screen]).slice(0, 5).map(i => ({ said: text(i.said, 130), fact: !!i.fact, screen: i.screen, fix: FIX[i.screen] }));
  const prep = { preset, fromLink: true, business: text(d.business, 70) || base.business, hide: d.cards ? [] : ['card-fees'] };

  if (items.length) prep.told = {
    title: 'What you told me',
    goal: d.goal ? `Why you booked this call: \u201c${text(d.goal, 200)}\u201d Here's what stood out from your answers.` : "Here's what stood out from your answers.",
    items
  };
  /* Where their customers come from: theirs first, then filled up to four from the examples */
  prep.sources = [...new Set([...list(d.sources).map(s => text(s, 17)), ...base.sources])].slice(0, 4);
  /* Where they keep track of work now, and "You" for everything if they work alone */
  const kept = [...new Set([...list(d.kept).map(s => text(s, 20)), 'In your head', 'Voicemail', 'Text message'])];
  prep.work = base.work.map((w, i) => [w[0], list(d.kept).length ? kept[i % kept.length] : w[1], d.solo ? 'You' : w[2], w[3], w[4]]);
  return prep;
})();
