/* ==========================================================================
   forms.js : sends website forms to HubSpot
   --------------------------------------------------------------------------
   What it does:
     Every form on the site (intake, onboarding, health check, free guides,
     checkout) calls kSubmit() from this file to send its answers to HubSpot.
   How to use it:
     kSubmit(formId, { property_name: value, ... })
       - formId  = the HubSpot form's ID (found in HubSpot > Marketing > Forms)
       - each key must match a HubSpot contact property's INTERNAL name exactly
     It finishes quietly on success, or stops with a plain-English error
     message the page can show the visitor.
   Safe to change:
     HUBSPOT_PORTAL_ID (only if the HubSpot account ever changes)
     MIN_SECONDS_BEFORE_SUBMIT (the spam timer)
   ========================================================================== */
(function(){

  /* ---- Settings ---------------------------------------------------------- */

  // The Karpos Consulting HubSpot account number
  var HUBSPOT_PORTAL_ID = "247909900";

  // Real people take a few seconds to fill out a form. Anything faster is a bot.
  var MIN_SECONDS_BEFORE_SUBMIT = 3;

  // The hidden "trap" field's name. People never see it, so only bots fill it in.
  // Keep words like "website", "name" or "email" out of it, or autofill could fill it in for a real person.
  var SPAM_TRAP_FIELD_NAME = "k_leave_blank";

  // When this page finished loading (used for the spam timer)
  var pageLoadedAt = Date.now();


  /* ---- Helpers ----------------------------------------------------------- */

  // Reads one browser cookie by name. HubSpot's "hubspotutk" cookie links
  // this form to the visitor's earlier page views in HubSpot.
  function readCookie(cookieName){
    var match = document.cookie.match(new RegExp("(?:^|;\\s*)" + cookieName + "=([^;]+)"));
    return match ? decodeURIComponent(match[1]) : "";
  }


  /* ---- Spam guard -------------------------------------------------------- */

  // Adds the hidden trap field to every form on the page (once per form).
  function addSpamTrapToForms(){
    var allForms = document.querySelectorAll("form");
    for (var i = 0; i < allForms.length; i++){
      // Skip forms that already have the trap
      if (allForms[i].querySelector("input[name='" + SPAM_TRAP_FIELD_NAME + "']")) continue;

      // Build the trap off-screen so people never see it or tab into it
      var trapWrapper = document.createElement("div");
      trapWrapper.setAttribute("aria-hidden", "true");
      trapWrapper.style.cssText = "position:absolute;left:-9999px;width:1px;height:1px;overflow:hidden";
      trapWrapper.innerHTML = '<label>Leave this empty<input type="text" name="' + SPAM_TRAP_FIELD_NAME + '" tabindex="-1" autocomplete="off"></label>';
      allForms[i].appendChild(trapWrapper);
    }
  }

  // Run the trap setup once the page is ready
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", addSpamTrapToForms);
  else addSpamTrapToForms();

  // True when the trap field was filled in, or the form was sent too fast
  function looksLikeBot(){
    var trapFields = document.querySelectorAll("input[name='" + SPAM_TRAP_FIELD_NAME + "']");
    for (var i = 0; i < trapFields.length; i++){
      if (trapFields[i].value) return true;
    }
    return (Date.now() - pageLoadedAt) < MIN_SECONDS_BEFORE_SUBMIT * 1000;
  }


  /* ---- kSubmit: send answers to HubSpot ---------------------------------- */

  window.kSubmit = async function(formId, answers){

    // Bots get a fake "success" so they move on. Nothing is sent to HubSpot.
    if (looksLikeBot()) { return {}; }

    // Turn the answers into HubSpot's format, leaving out blank answers
    var hubspotFields = Object.keys(answers)
      .filter(function(fieldName){
        var value = answers[fieldName];
        return value !== undefined && value !== null && String(value).trim() !== "";
      })
      .map(function(fieldName){
        return { name: fieldName, value: String(answers[fieldName]) };
      });

    // Tell HubSpot which page the form came from
    var pageInfo = { pageUri: location.href, pageName: document.title };
    var hubspotVisitorCookie = readCookie("hubspotutk");
    if (hubspotVisitorCookie) pageInfo.hutk = hubspotVisitorCookie;

    // Send it
    var response;
    try {
      response = await fetch("https://api.hsforms.com/submissions/v3/integration/submit/" + HUBSPOT_PORTAL_ID + "/" + formId, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ fields: hubspotFields, context: pageInfo })
      });
    } catch (networkError) {
      // The visitor's internet dropped, or HubSpot couldn't be reached
      throw new Error("We couldn't reach our form service. Check your connection and try again.");
    }

    // HubSpot answered, but said no (bad field name, missing required field, etc.)
    if (!response.ok) {
      var errorDetails = "";
      try {
        var errorBody = await response.json();
        errorDetails = (errorBody.errors || []).map(function(problem){ return problem.message; }).join(" ");
      } catch (readError) {}
      // The technical reason goes to the browser console for whoever is fixing it
      if (window.console) console.error("HubSpot form " + formId + " failed (" + response.status + "): " + errorDetails);
      // The visitor sees a plain message with a way to reach Alex
      throw new Error("Something went wrong sending your answers. Please try again, or email alex@karposconsulting.com and I'll take care of it.");
    }

    // Success
    try { return await response.json(); } catch (readError) { return {}; }
  };
})();
