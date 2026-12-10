/* PAYMENT LINKS: paste each HubSpot payment link between the quotes. Leave it empty and the button stays "Coming soon".
   Fill one in and every button for that product on the site (Resource library, Start Strong page) turns into a live checkout button. */
var KARPOS_PAYMENT_LINKS = {
  "The Start Strong Playbook": "https://247909900.hs-sites-na2.com/hs/payments/4rNQchg2tTkj?referrer=PAYMENT_LINK",
  "The Build Right Playbook": "https://247909900.hs-sites-na2.com/hs/payments/6SXNDQk2?referrer=PAYMENT_LINK",
  "The Run Smoother Playbook": "https://247909900.hs-sites-na2.com/hs/payments/kSZ2xMr2YcJZxWJQ?referrer=PAYMENT_LINK",
  "The Grow Smarter Playbook": "https://247909900.hs-sites-na2.com/hs/payments/QYfkxX2TFpSXK?referrer=PAYMENT_LINK",
  "Business Setup Kit": "https://247909900.hs-sites-na2.com/hs/payments/KYZjVNzbC?referrer=PAYMENT_LINK",
  "Tech Stack Kit": "https://247909900.hs-sites-na2.com/hs/payments/rNJQH9GptKvykVs?referrer=PAYMENT_LINK",
  "Claude Business Setup Kit": "https://247909900.hs-sites-na2.com/hs/payments/kNQc7772kpq?referrer=PAYMENT_LINK",
  "Product Roadmap Kit": "https://247909900.hs-sites-na2.com/hs/payments/4rnD6KKW6?referrer=PAYMENT_LINK",
  "Project Rhythm Kit": "https://247909900.hs-sites-na2.com/hs/payments/qFGZrdWdp9zZp?referrer=PAYMENT_LINK",
  "Inbox & Priorities Kit": "https://247909900.hs-sites-na2.com/hs/payments/bthKsbX6M?referrer=PAYMENT_LINK",
  "Timeline Kit": "https://247909900.hs-sites-na2.com/hs/payments/qt9zFqdfzV?referrer=PAYMENT_LINK",
  "Intake & Estimate Kit": "https://247909900.hs-sites-na2.com/hs/payments/PfYwp4FHDHV?referrer=PAYMENT_LINK",
  "Get Found Kit": "https://247909900.hs-sites-na2.com/hs/payments/2pkRskF76dqyv?referrer=PAYMENT_LINK",
  "Follow-Up & Reviews Kit": "https://247909900.hs-sites-na2.com/hs/payments/nzWXJMZP6SDs?referrer=PAYMENT_LINK",
  "Fees & Reconciliation Kit": "https://247909900.hs-sites-na2.com/hs/payments/Nm6FPGDqC7ts?referrer=PAYMENT_LINK"
};
(function(){
  function swap(){
    document.querySelectorAll('button[data-product][disabled]').forEach(function(b){
      var name = b.getAttribute("data-product"), url = (KARPOS_PAYMENT_LINKS[name] || "").trim();
      if (!/^https:\/\//.test(url)) return;
      var a = document.createElement("a");
      a.className = b.className; a.href = url;
      a.setAttribute("data-track", "begin_checkout"); a.setAttribute("data-product", name);
      if (b.hasAttribute("data-loc")) a.setAttribute("data-loc", b.getAttribute("data-loc"));
      a.textContent = /Playbook/.test(name) ? "Get the Playbook" : "Get the kit";
      b.replaceWith(a);
      document.querySelectorAll('[data-soon-for]').forEach(function(n){ if (n.getAttribute("data-soon-for") === name) n.hidden = true; });
      document.querySelectorAll('[data-live-for]').forEach(function(n){ if (n.getAttribute("data-live-for") === name) n.hidden = false; });
    });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", swap); else swap();
})();

/* Karpos Consulting: short step before checkout.
   Any live checkout link (<a data-track="begin_checkout" data-product="..." href="PAYMENT LINK">) opens this first.
   It asks for first name, email and what they're working on, sends that to the HubSpot
   "Kit Checkout Started" form, then goes on to the payment page. "Skip" always goes straight to checkout.
   The follow-up emails for people who don't finish key off this form. Needs forms.js on the page. */
(function(){
  var FORM = "fa6bc82f-06f2-475d-b7f7-e13ce62f0920";
  var STAGES = [
    ["starting", "Starting a business"],
    ["launching", "Launching a new product or service"],
    ["organizing", "Getting organized"],
    ["growing", "Getting more customers"]
  ];
  var css = ''
    + '.ck-bg{position:fixed;inset:0;background:rgba(42,44,49,.55);display:flex;align-items:center;justify-content:center;padding:16px;z-index:1000}'
    + '.ck{background:#fff;border-radius:20px;max-width:460px;width:100%;padding:28px 26px 24px;position:relative;box-shadow:0 20px 60px rgba(0,0,0,.25);max-height:calc(100vh - 32px);overflow:auto}'
    + '.ck::before{content:"";position:absolute;inset:0 0 auto 0;height:6px;border-radius:20px 20px 0 0;background:var(--sun,linear-gradient(110deg,#E8504A,#FFA36C))}'
    + '.ck h2{font-family:var(--f-display,serif);font-weight:400;font-size:28px;line-height:1.15;margin:4px 0 6px}'
    + '.ck p{color:var(--muted,#5b5d63);margin:0 0 18px;font-size:15px;line-height:1.5}'
    + '.ck label{display:block;font-size:14px;margin:0 0 6px}'
    + '.ck input[type=text],.ck input[type=email]{width:100%;box-sizing:border-box;font:inherit;font-size:16px;padding:12px 14px;border:1.5px solid var(--border,#e4d9d2);border-radius:12px;margin-bottom:14px}'
    + '.ck .chips{display:grid;gap:8px;margin:0 0 18px}'
    + '.ck .chip{text-align:left;font:inherit;font-size:15px;padding:11px 14px;border:1.5px solid var(--border,#e4d9d2);border-radius:12px;background:#fff;cursor:pointer}'
    + '.ck .chip[aria-pressed=true]{border-color:#E8504A;background:#FFF4EE}'
    + '.ck .row{display:flex;align-items:center;gap:16px;flex-wrap:wrap}'
    + '.ck .go{font:inherit;font-weight:500;border:0;border-radius:999px;padding:13px 22px;background:var(--sun,linear-gradient(110deg,#E8504A,#FFA36C));color:#2A2C31;cursor:pointer}'
    + '.ck .skip{font:inherit;font-size:14px;color:var(--muted,#5b5d63);background:none;border:0;text-decoration:underline;cursor:pointer;padding:0}'
    + '.ck .x{position:absolute;top:14px;right:14px;border:0;background:none;font-size:22px;line-height:1;cursor:pointer;color:#5b5d63}'
    + '.ck .err{color:#B3261E;font-size:14px;margin:-6px 0 12px}'
    + '.ck .fine{font-size:12.5px;color:var(--muted,#5b5d63);margin:14px 0 0}';
  var st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);

  function esc(s){ return String(s).replace(/[&<>"]/g, function(c){ return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]; }); }

  function open(link){
    var product = link.getAttribute("data-product") || "Kit";
    var href = link.href, stage = "";
    var bg = document.createElement("div");
    bg.className = "ck-bg";
    bg.innerHTML = '<div class="ck" role="dialog" aria-modal="true" aria-labelledby="ck-h">'
      + '<button class="x" type="button" aria-label="Close">&times;</button>'
      + '<h2 id="ck-h">Great pick!</h2>'
      + '<p>Tell me who the <strong>' + esc(product) + '</strong> is for. You\'ll pay on the next screen, and your files open right after. A copy comes by email too.</p>'
      + '<form novalidate>'
      + '<label for="ck-f">First name</label><input id="ck-f" type="text" autocomplete="given-name">'
      + '<label for="ck-e">Email</label><input id="ck-e" type="email" autocomplete="email">'
      + '<label>What are you working on right now?</label><div class="chips">'
      + STAGES.map(function(s){ return '<button type="button" class="chip" aria-pressed="false" data-v="' + s[0] + '">' + s[1] + '</button>'; }).join("")
      + '</div><p class="err" hidden></p>'
      + '<div class="row"><button class="go" type="submit">Continue to checkout</button><button class="skip" type="button">Skip</button></div>'
      + '<p class="fine">I\'ll only email you about this purchase (plus one reminder if you don\'t finish) and practical tips. Unsubscribe anytime.</p>'
      + '</form></div>';
    document.body.appendChild(bg);
    var f = bg.querySelector("#ck-f"), e = bg.querySelector("#ck-e"), err = bg.querySelector(".err"), go = bg.querySelector(".go");
    f.focus();
    function close(){ bg.remove(); document.removeEventListener("keydown", onKey); }
    function onKey(ev){ if (ev.key === "Escape") close(); }
    document.addEventListener("keydown", onKey);
    bg.addEventListener("click", function(ev){ if (ev.target === bg) close(); });
    bg.querySelector(".x").addEventListener("click", close);
    bg.querySelector(".skip").addEventListener("click", function(){
      if (window.kTrack) kTrack("checkout_skip_details", {product: product});
      location.href = href;
    });
    bg.querySelectorAll(".chip").forEach(function(c){
      c.addEventListener("click", function(){
        bg.querySelectorAll(".chip").forEach(function(o){ o.setAttribute("aria-pressed", "false"); });
        c.setAttribute("aria-pressed", "true"); stage = c.getAttribute("data-v");
      });
    });
    bg.querySelector("form").addEventListener("submit", function(ev){
      ev.preventDefault();
      var fn = f.value.trim(), em = e.value.trim();
      var miss = !fn ? "Add your first name." : !/^\S+@\S+\.\S+$/.test(em) ? "That email looks incomplete. Example: name@business.com" : "";
      if (miss){ err.textContent = miss; err.hidden = false; return; }
      err.hidden = true; go.disabled = true; go.textContent = "One sec...";
      var done = function(){ location.href = href + (href.indexOf("?") < 0 ? "?" : "&") + "email=" + encodeURIComponent(em); };
      if (!window.kSubmit){ done(); return; }
      kSubmit(FORM, {firstname: fn, email: em, checkout_product: product, checkout_stage: stage})
        .then(function(){ if (window.kTrack) kTrack("checkout_details", {product: product, stage: stage}); })
        .catch(function(){})
        .then(done);
    });
  }

  document.addEventListener("click", function(ev){
    var a = ev.target.closest && ev.target.closest('a[data-track="begin_checkout"][href]');
    if (!a || ev.metaKey || ev.ctrlKey || ev.shiftKey) return;
    ev.preventDefault();
    open(a);
  });
})();
