/* ==========================================================================
   freeguides.js : free guide sign-up pop-up
   --------------------------------------------------------------------------
   What it does:
     Any button with a data-free-guide attribute opens a short pop-up asking
     for first name and email. The answers go to the HubSpot
     "Free Guide Request" form, then the pop-up shows the download link.
     The guide is never held back: if HubSpot can't be reached, the link
     still shows.
   How to add a guide button to a page:
     <button data-free-guide="Guide Name" data-url="LINK TO THE PDF">...</button>
   Needs:
     forms.js on the same page (it does the sending to HubSpot)
   Safe to change:
     FREE_GUIDE_FORM_ID, the wording inside the pop-up, the colors in the
     styles block
   ========================================================================== */
(function(){

  /* ---- Settings ---------------------------------------------------------- */

  // HubSpot "Free Guide Request" form ID (HubSpot > Marketing > Forms)
  var FREE_GUIDE_FORM_ID = "4f7381bb-398c-40c2-9cf7-cec1f09e80c8";


  /* ---- Pop-up styles (brand colors and rounded corners) ------------------ */

  var popupStyles = ''
    + '.fg-bg{position:fixed;inset:0;background:rgba(42,44,49,.55);display:flex;align-items:center;justify-content:center;padding:16px;z-index:1000}'
    + '.fg{background:#fff;border-radius:20px;max-width:440px;width:100%;padding:28px 26px 24px;position:relative;box-shadow:0 20px 60px rgba(0,0,0,.25)}'
    + '.fg::before{content:"";position:absolute;inset:0 0 auto 0;height:6px;border-radius:20px 20px 0 0;background:linear-gradient(110deg,#E8504A,#FFA36C)}'
    + '.fg h2{font-family:var(--f-display,serif);font-weight:400;font-size:26px;line-height:1.15;margin:4px 0 6px}'
    + '.fg p{color:var(--muted,#5A4E47);margin:0 0 16px;font-size:15px;line-height:1.5}'
    + '.fg label{display:block;font-size:14px;margin:0 0 6px}'
    + '.fg input{width:100%;box-sizing:border-box;font:inherit;font-size:16px;padding:12px 14px;border:1.5px solid #EBD8C6;border-radius:12px;margin-bottom:14px}'
    + '.fg .go{font:inherit;font-weight:500;border:0;border-radius:999px;padding:13px 22px;background:linear-gradient(110deg,#E8504A,#FFA36C);color:#2A2C31;cursor:pointer;text-decoration:none;display:inline-block}'
    + '.fg .x{position:absolute;top:12px;right:14px;border:0;background:none;font-size:24px;line-height:1;cursor:pointer;color:#5A4E47}'
    + '.fg .err{color:#A3352B;font-size:14px;margin:-6px 0 12px}'
    + '.fg .fine{font-size:12.5px;color:#5A4E47;margin:14px 0 0}';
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

  function openGuidePopup(guideButton){
    var guideName = guideButton.getAttribute("data-free-guide");
    var guideLink = guideButton.getAttribute("data-url");

    // Step 1: build the dark background and the sign-up form
    var popupBackground = document.createElement("div");
    popupBackground.className = "fg-bg";
    popupBackground.innerHTML = '<div class="fg" role="dialog" aria-modal="true" aria-labelledby="fg-h"><button class="x" type="button" aria-label="Close">&times;</button>'
      + '<h2 id="fg-h">' + makeSafeText(guideName) + '</h2><p>Free. Tell me where to send it and you can open it right away.</p>'
      + '<form novalidate><label for="fg-n">First name</label><input id="fg-n" type="text" autocomplete="given-name">'
      + '<label for="fg-e">Email</label><input id="fg-e" type="email" autocomplete="email"><p class="err" hidden></p>'
      + '<button class="go" type="submit">Get the free guide</button>'
      + '<p class="fine">You\'ll get the guide, a few short follow-up emails and my weekly email with practical tips. Unsubscribe anytime.</p></form></div>';
    document.body.appendChild(popupBackground);

    // Step 2: closing the pop-up (X button, Escape key, or clicking outside it)
    var closePopup = function(){
      popupBackground.remove();
      document.removeEventListener("keydown", closeOnEscape);
      guideButton.focus();   // put keyboard focus back where the visitor was
    };
    var closeOnEscape = function(keyEvent){ if (keyEvent.key === "Escape") closePopup(); };
    document.addEventListener("keydown", closeOnEscape);
    popupBackground.addEventListener("click", function(clickEvent){ if (clickEvent.target === popupBackground) closePopup(); });
    popupBackground.querySelector(".x").addEventListener("click", closePopup);

    var signupForm = popupBackground.querySelector("form");
    var errorMessage = popupBackground.querySelector(".err");
    popupBackground.querySelector("#fg-n").focus();

    // Step 3: when they hit "Get the free guide"
    signupForm.addEventListener("submit", function(submitEvent){
      submitEvent.preventDefault();
      var firstName = popupBackground.querySelector("#fg-n").value.trim();
      var email = popupBackground.querySelector("#fg-e").value.trim();

      // Check the answers before sending
      var problem = !firstName ? "Add your first name."
                  : !/^\S+@\S+\.\S+$/.test(email) ? "That email looks incomplete. Example: name@business.com"
                  : "";
      if (problem){ errorMessage.textContent = problem; errorMessage.hidden = false; return; }

      errorMessage.hidden = true;
      var submitButton = signupForm.querySelector(".go");
      submitButton.disabled = true;
      submitButton.textContent = "Sending...";

      // Step 4: swap the form for the download link (runs whether HubSpot worked or not)
      var showDownloadLink = function(){
        if (window.kTrack) kTrack("generate_lead", {form: "free_guide", guide: guideName});   // analytics event
        popupBackground.querySelector(".fg").innerHTML = '<button class="x" type="button" aria-label="Close">&times;</button><h2>It\'s yours, ' + makeSafeText(firstName) + '!</h2>'
          + '<p>Open it now and save a copy. If you get stuck on anything in it, book a free call and we\'ll work through it together.</p>'
          + '<a class="go" href="' + makeSafeText(guideLink) + '" target="_blank" rel="noopener" data-track="guide_download" data-guide="' + makeSafeText(guideName) + '">Open ' + makeSafeText(guideName) + '</a>';
        popupBackground.querySelector(".x").addEventListener("click", closePopup);
      };

      // No form ID or no forms.js on the page: skip HubSpot and just show the link
      if (!FREE_GUIDE_FORM_ID || !window.kSubmit){ showDownloadLink(); return; }

      // Send to HubSpot, then show the link either way
      kSubmit(FREE_GUIDE_FORM_ID, {
        firstname: firstName,
        email: email,
        lead_source: "free_download",
        free_guide: guideName
      }).then(showDownloadLink).catch(showDownloadLink);
    });
  }


  /* ---- Open the pop-up when any free guide button is clicked ------------- */

  document.addEventListener("click", function(clickEvent){
    var guideButton = clickEvent.target.closest && clickEvent.target.closest("[data-free-guide]");
    if (guideButton){
      clickEvent.preventDefault();
      openGuidePopup(guideButton);
    }
  });
})();
