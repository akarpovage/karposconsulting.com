/* ==========================================================================
   checkout.js : kit and Playbook checkout buttons
   --------------------------------------------------------------------------
   This file has two parts:
     Part 1: PAYMENT LINKS. Turns "Coming soon" buttons into live
             "Get the kit" / "Get the Playbook" buttons once a HubSpot payment
             link is pasted in below.
     Part 2: CHECKOUT POP-UP. Before sending a buyer to the payment page, asks
             for first name, email and what they're working on, and saves that
             to HubSpot so every buyer is in the CRM before they pay.
   Needs:
     forms.js on the same page (Part 2 uses it to send to HubSpot)
   Safe to change:
     The payment links, the prices, CHECKOUT_FORM_ID, the WORKING_ON_OPTIONS list, and
     the wording inside the pop-up
   ========================================================================== */


/* ==========================================================================
   PART 1: PAYMENT LINKS
   Paste each HubSpot payment link between the quotes. Leave it empty and the
   button stays "Coming soon". Fill one in and every button for that product
   on the site (Resource library, service pages) turns into a live checkout
   button. The product name on the left must match the button's
   data-product="..." text exactly.
   ========================================================================== */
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

/* PRICES shown next to each button and in the checkout pop-up. One list for the whole site.
   These only DISPLAY the price. HubSpot does the charging, so change it there first, then here.
   Kits and Playbooks only. Service prices never go on the website. */
var KARPOS_PRICES = {
  "The Start Strong Playbook": 97,
  "The Build Right Playbook": 97,
  "The Run Smoother Playbook": 97,
  "The Grow Smarter Playbook": 97,
  "Business Setup Kit": 27,
  "Tech Stack Kit": 27,
  "Claude Business Setup Kit": 47,
  "Product Roadmap Kit": 47,
  "Project Rhythm Kit": 27,
  "Inbox & Priorities Kit": 27,
  "Timeline Kit": 27,
  "Intake & Estimate Kit": 47,
  "Get Found Kit": 27,
  "Follow-Up & Reviews Kit": 47,
  "Fees & Reconciliation Kit": 47
};

/* The kits inside each Playbook. The site adds up their prices for the "$128 of kits included" line.
   Build Right is left out because it has one kit, which costs less than the Playbook. */
var KARPOS_KITS_INSIDE = {
  "The Start Strong Playbook": ["Business Setup Kit", "Tech Stack Kit", "Claude Business Setup Kit"],
  "The Run Smoother Playbook": ["Project Rhythm Kit", "Inbox & Priorities Kit", "Timeline Kit", "Intake & Estimate Kit"],
  "The Grow Smarter Playbook": ["Get Found Kit", "Follow-Up & Reviews Kit", "Fees & Reconciliation Kit"]
};

(function(){

  // Finds every "Coming soon" product button and swaps it for a live link
  function turnOnLiveCheckoutButtons(){
    document.querySelectorAll('button[data-product][disabled]').forEach(function(comingSoonButton){
      var productName = comingSoonButton.getAttribute("data-product");
      var paymentLink = (KARPOS_PAYMENT_LINKS[productName] || "").trim();

      // No real link pasted in yet: leave the "Coming soon" button alone
      if (!/^https:\/\//.test(paymentLink)) return;

      // Build the live button, copying the old button's look and tracking tags
      var liveButton = document.createElement("a");
      liveButton.className = comingSoonButton.className;
      liveButton.href = paymentLink;
      liveButton.setAttribute("data-track", "begin_checkout");   // analytics + opens the Part 2 pop-up
      liveButton.setAttribute("data-product", productName);
      if (comingSoonButton.hasAttribute("data-loc")) liveButton.setAttribute("data-loc", comingSoonButton.getAttribute("data-loc"));
      liveButton.textContent = /Playbook/.test(productName) ? "Get the Playbook" : "Get the kit";
      comingSoonButton.replaceWith(liveButton);

      // Put the price right before the button, on the same line
      if (KARPOS_PRICES[productName]){
        var price = document.createElement("span");
        price.className = "cost";
        price.textContent = "$" + KARPOS_PRICES[productName];
        if (liveButton.parentElement.classList.contains("buy-row")) liveButton.before(price);
        else { // Resource library cards: wrap the price and button in their own row
          var row = document.createElement("div");
          row.className = "cost-row";
          liveButton.replaceWith(row);
          row.append(price, liveButton);
        }

        // "$128 of kits included", only when the kits add up to more than the Playbook costs
        var kitsTotal = (KARPOS_KITS_INSIDE[productName] || []).reduce(function(total, kit){ return total + KARPOS_PRICES[kit]; }, 0);
        if (kitsTotal > KARPOS_PRICES[productName]){
          var worth = document.createElement("span");
          worth.className = "worth";
          worth.textContent = "$" + kitsTotal + " of kits included";
          price.before(worth);
        }
      }

      // Hide any "coming soon" notes for this product, and show its "available now" notes
      document.querySelectorAll('[data-soon-for]').forEach(function(note){
        if (note.getAttribute("data-soon-for") === productName) note.hidden = true;
      });
      document.querySelectorAll('[data-live-for]').forEach(function(note){
        if (note.getAttribute("data-live-for") === productName) note.hidden = false;
      });
    });
  }

  // Run once the page is ready
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", turnOnLiveCheckoutButtons);
  else turnOnLiveCheckoutButtons();
})();


/* ==========================================================================
   PART 2: CHECKOUT POP-UP
   Any live checkout link opens this pop-up first. All three answers are
   required (no skip). The answers go to the HubSpot "Kit Checkout Started"
   form, then the buyer goes on to the payment page. The follow-up emails for
   people who don't finish paying key off this form.
   ========================================================================== */
(function(){

  /* ---- Settings ---------------------------------------------------------- */

  // HubSpot "Kit Checkout Started" form ID (HubSpot > Marketing > Forms)
  var CHECKOUT_FORM_ID = "fa6bc82f-06f2-475d-b7f7-e13ce62f0920";

  // The "What are you working on right now?" choices.
  // Left = the value saved in HubSpot, right = what the buyer sees.
  var WORKING_ON_OPTIONS = [
    ["starting", "Starting a business"],
    ["launching", "Launching a new product or service"],
    ["organizing", "Getting organized"],
    ["growing", "Getting more customers"]
  ];


  /* ---- Pop-up styles (brand colors and rounded corners) ------------------ */

  var popupStyles = ''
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
    + '.ck .x{position:absolute;top:14px;right:14px;border:0;background:none;font-size:22px;line-height:1;cursor:pointer;color:#5b5d63}'
    + '.ck .err{color:#B3261E;font-size:14px;margin:-6px 0 12px}'
    + '.ck .fine{font-size:12.5px;color:var(--muted,#5b5d63);margin:14px 0 0}';
  var styleTag = document.createElement("style");
  styleTag.textContent = popupStyles;
  document.head.appendChild(styleTag);


  /* ---- Helpers ----------------------------------------------------------- */

  // Makes text safe to put inside the page (stops stray < > & " from breaking it)
  function makeSafeText(text){
    return String(text).replace(/[&<>"]/g, function(character){
      return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[character];
    });
  }


  /* ---- The pop-up -------------------------------------------------------- */

  function openCheckoutPopup(checkoutLink){
    var productName = checkoutLink.getAttribute("data-product") || "Kit";
    var paymentPageUrl = checkoutLink.href;
    var chosenWorkingOn = "";

    // Step 1: build the dark background and the form
    var popupBackground = document.createElement("div");
    popupBackground.className = "ck-bg";
    popupBackground.innerHTML = '<div class="ck" role="dialog" aria-modal="true" aria-labelledby="ck-h">'
      + '<button class="x" type="button" aria-label="Close">&times;</button>'
      + '<h2 id="ck-h">Great pick!</h2>'
      + '<p>Tell me who the <strong>' + makeSafeText(productName.replace(/^The /, '')) + '</strong>' + (KARPOS_PRICES[productName] ? ' ($' + KARPOS_PRICES[productName] + ')' : '') + ' is for. You\'ll pay on the next screen, and your files open right after. A copy comes by email too.</p>'
      + '<form novalidate>'
      + '<label for="ck-f">First name</label><input id="ck-f" type="text" autocomplete="given-name">'
      + '<label for="ck-e">Email</label><input id="ck-e" type="email" autocomplete="email">'
      + '<label>What are you working on right now?</label><div class="chips">'
      + WORKING_ON_OPTIONS.map(function(option){
          return '<button type="button" class="chip" aria-pressed="false" data-v="' + option[0] + '">' + option[1] + '</button>';
        }).join("")
      + '</div><p class="err" hidden></p>'
      + '<div class="row"><button class="go" type="submit">Continue to checkout</button></div>'
      + '<p class="fine">I\'ll only email you about this purchase (plus one reminder if you don\'t finish) and practical tips. Unsubscribe anytime.</p>'
      + '</form></div>';
    document.body.appendChild(popupBackground);

    var firstNameInput = popupBackground.querySelector("#ck-f");
    var emailInput = popupBackground.querySelector("#ck-e");
    var errorMessage = popupBackground.querySelector(".err");
    var continueButton = popupBackground.querySelector(".go");
    firstNameInput.focus();

    // Step 2: closing the pop-up (X button, Escape key, or clicking outside it)
    function closePopup(){
      popupBackground.remove();
      document.removeEventListener("keydown", closeOnEscape);
    }
    function closeOnEscape(keyEvent){ if (keyEvent.key === "Escape") closePopup(); }
    document.addEventListener("keydown", closeOnEscape);
    popupBackground.addEventListener("click", function(clickEvent){ if (clickEvent.target === popupBackground) closePopup(); });
    popupBackground.querySelector(".x").addEventListener("click", closePopup);

    // Step 3: picking one "What are you working on" choice (only one at a time)
    popupBackground.querySelectorAll(".chip").forEach(function(choiceButton){
      choiceButton.addEventListener("click", function(){
        popupBackground.querySelectorAll(".chip").forEach(function(otherChoice){ otherChoice.setAttribute("aria-pressed", "false"); });
        choiceButton.setAttribute("aria-pressed", "true");
        chosenWorkingOn = choiceButton.getAttribute("data-v");
      });
    });

    // Step 4: when they hit "Continue to checkout"
    popupBackground.querySelector("form").addEventListener("submit", function(submitEvent){
      submitEvent.preventDefault();
      var firstName = firstNameInput.value.trim();
      var email = emailInput.value.trim();

      // Check all three answers before sending
      var problem = !firstName ? "Add your first name."
                  : !/^\S+@\S+\.\S+$/.test(email) ? "That email looks incomplete. Example: name@business.com"
                  : !chosenWorkingOn ? "Pick what you're working on right now."
                  : "";
      if (problem){ errorMessage.textContent = problem; errorMessage.hidden = false; return; }

      errorMessage.hidden = true;
      continueButton.disabled = true;
      continueButton.textContent = "One sec...";

      // Step 5: go to the payment page, with their email filled in for them
      var goToPaymentPage = function(){
        location.href = paymentPageUrl + (paymentPageUrl.indexOf("?") < 0 ? "?" : "&") + "email=" + encodeURIComponent(email);
      };

      // No forms.js on the page: skip HubSpot and go straight to payment
      if (!window.kSubmit){ goToPaymentPage(); return; }

      // Save to HubSpot, log the analytics event, then go to payment.
      // If HubSpot fails, the buyer still gets to pay.
      kSubmit(CHECKOUT_FORM_ID, {
        firstname: firstName,
        email: email,
        checkout_product: productName,
        checkout_stage: chosenWorkingOn
      })
        .then(function(){ if (window.kTrack) kTrack("checkout_details", {product: productName, stage: chosenWorkingOn}); })
        .catch(function(){})
        .then(goToPaymentPage);
    });
  }


  /* ---- Open the pop-up when any live checkout link is clicked ------------ */

  document.addEventListener("click", function(clickEvent){
    var checkoutLink = clickEvent.target.closest && clickEvent.target.closest('a[data-track="begin_checkout"][href]');
    if (!checkoutLink) return;
    clickEvent.preventDefault();   // every checkout goes through the pop-up first, even a cmd/ctrl-click
    openCheckoutPopup(checkoutLink);
  });
})();
